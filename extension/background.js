const DAY=86400000, MIN=60000, MAX_RECOVER_SECONDS=90;
const key=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const domain=url=>{try{const u=new URL(url);return ["http:","https:"].includes(u.protocol)?u.hostname.replace(/^www\./,""):"browser";}catch{return "browser";}};
const blank=date=>({date,activeSeconds:0,sites:{},hourly:Array(24).fill(0),tabsOpened:0,tabsClosed:0});
const state={active:null,focused:false,idle:true,meta:{}};
let writeChain=Promise.resolve();
const serialized=fn=>{const next=writeChain.then(fn,fn);writeChain=next.catch(()=>{});return next;};
async function load(){const v=await chrome.storage.local.get(["days","settings","tabMeta","checkpoint"]);return {days:v.days||{},settings:{hideSites:false,theme:"meadow",idleSeconds:60,zombieHours:24,retentionDays:30,...v.settings},meta:v.tabMeta||{},checkpoint:v.checkpoint||null};}
async function save(s){await chrome.storage.local.set({days:s.days,settings:s.settings,tabMeta:s.meta,checkpoint:state.active?{tabId:state.active.id,domain:state.active.domain,at:state.active.at,focused:state.focused,idle:state.idle}:null});}
function addInterval(days,site,startMs,endMs){
 let cursor=startMs;
 while(cursor<endMs){
  const d0=new Date(cursor),hour=d0.getHours(),boundary=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate(),hour+1,0,0,0).getTime();
  const stop=Math.min(endMs,boundary),seconds=(stop-cursor)/1000,k=key(d0),d=days[k]||blank(k);
  d.activeSeconds+=seconds;d.sites[site]=(d.sites[site]||0)+seconds;d.hourly[hour]+=seconds;days[k]=d;cursor=stop;
 }
}
async function flush(now=Date.now()){
 if(!state.active||!state.focused||state.idle)return;
 return serialized(async()=>{
  if(!state.active||!state.focused||state.idle)return;
  const started=state.active.at,creditedEnd=Math.min(now,started+MAX_RECOVER_SECONDS*1000),s=await load();
  if(creditedEnd>started)addInterval(s.days,state.active.domain,started,creditedEnd);
  // Commit aggregates and the advanced checkpoint together to prevent double-counting after a crash.
  state.active.at=now;
  await save(s);
 });
}
async function activate(tabId){
 await flush();
 if(!state.focused||state.idle){state.active=null;return;}
 try{const t=await chrome.tabs.get(tabId);state.active={id:tabId,domain:domain(t.url),at:Date.now()};const s=await load();s.meta[tabId]={...(s.meta[tabId]||{openedAt:Date.now()}),lastActiveAt:Date.now()};await save(s);}catch{state.active=null;}
}
async function refresh(){
 const wins=await chrome.windows.getLastFocused().catch(()=>null);state.focused=!!wins?.focused;
 const s=await load(),idle=await chrome.idle.queryState(s.settings.idleSeconds).catch(()=>"idle");state.idle=idle!=="active";
 const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
 if(tab?.id!=null)await activate(tab.id);else state.active=null;
}
async function init(){
 const s=await load();state.meta=s.meta;chrome.idle.setDetectionInterval(s.settings.idleSeconds);
 const wins=await chrome.windows.getLastFocused().catch(()=>null),[tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
 state.focused=!!wins?.focused;state.idle=(await chrome.idle.queryState(s.settings.idleSeconds).catch(()=>"idle"))!=="active";
 if(tab?.id!=null&&state.focused&&!state.idle){
  const cp=s.checkpoint;
  if(cp&&cp.tabId===tab.id&&cp.focused&&!cp.idle&&cp.domain===domain(tab.url)){
   state.active={id:tab.id,domain:cp.domain,at:Math.max(Date.now()-MAX_RECOVER_SECONDS*1000,Number(cp.at)||Date.now())};
   await flush();
  }
  state.active={id:tab.id,domain:domain(tab.url),at:Date.now()};
 }else state.active=null;
 const fresh=await load();await save(fresh);
 chrome.alarms.create("dw-tick",{periodInMinutes:1});
}
chrome.runtime.onInstalled.addListener(()=>init().catch(()=>{}));
chrome.runtime.onStartup.addListener(()=>init().catch(()=>{}));
chrome.alarms.onAlarm.addListener(a=>{if(a.name==="dw-tick")(async()=>{if(!state.active)await refresh();await flush();})().catch(()=>{});});
chrome.tabs.onActivated.addListener(i=>activate(i.tabId).catch(()=>{}));
chrome.tabs.onUpdated.addListener((id,change)=>{if(change.url&&state.active?.id===id)flush().then(async()=>{if(state.active){state.active.domain=domain(change.url);state.active.at=Date.now();const s=await load();await save(s);}}).catch(()=>{});});
chrome.windows.onFocusChanged.addListener(()=>{flush().then(refresh).catch(()=>{});});
chrome.idle.onStateChanged.addListener(v=>{flush().then(()=>{state.idle=v!=="active";return refresh();}).catch(()=>{});});
chrome.tabs.onCreated.addListener(t=>serialized(async()=>{const s=await load(),k=key(),d=s.days[k]||blank(k);d.tabsOpened++;s.days[k]=d;s.meta[t.id]={openedAt:Date.now(),lastActiveAt:0};await save(s);}).catch(()=>{}));
chrome.tabs.onRemoved.addListener(id=>flush().then(()=>serialized(async()=>{const s=await load(),k=key(),d=s.days[k]||blank(k);d.tabsClosed++;s.days[k]=d;delete s.meta[id];if(state.active?.id===id)state.active=null;await save(s);})).then(refresh).catch(()=>{}));
function validateBackup(data){
 if(!data||typeof data!=="object"||Array.isArray(data)||!data.days||typeof data.days!=="object"||Array.isArray(data.days))throw Error("Invalid backup: missing daily records.");
 const days={};
 for(const [date,raw] of Object.entries(data.days)){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+"T00:00:00.000Z").toISOString().slice(0,10)!==date||!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Invalid backup: malformed day record.");
  const activeSeconds=Number(raw.activeSeconds||0),tabsOpened=Number(raw.tabsOpened||0),tabsClosed=Number(raw.tabsClosed||0);
  if(![activeSeconds,tabsOpened,tabsClosed].every(n=>Number.isFinite(n)&&n>=0))throw Error("Invalid backup: invalid day totals.");
  if(raw.sites!==undefined&&(!raw.sites||typeof raw.sites!=="object"||Array.isArray(raw.sites)))throw Error("Invalid backup: invalid site totals.");
  const sites={};for(const [site,value] of Object.entries(raw.sites||{})){const n=Number(value);if(!Number.isFinite(n)||n<0)throw Error("Invalid backup: invalid site duration.");sites[site]=n;}
  const hourly=raw.hourly===undefined?Array(24).fill(0):raw.hourly;
  if(!Array.isArray(hourly)||hourly.length!==24||!hourly.every(v=>Number.isFinite(Number(v))&&Number(v)>=0))throw Error("Invalid backup: hourly data must contain 24 non-negative values.");
  days[date]={date,activeSeconds,sites,hourly:hourly.map(Number),tabsOpened,tabsClosed};
 }
 if(data.schemaVersion!==undefined&&data.schemaVersion!==1)throw Error("Unsupported backup schema version.");
 const allowed=["hideSites","theme","idleSeconds","zombieHours","retentionDays"],settings={};
 for(const name of allowed)if(data.settings&&Object.hasOwn(data.settings,name))settings[name]=data.settings[name];
 if(settings.hideSites!==undefined&&typeof settings.hideSites!=="boolean")throw Error("Invalid backup: hideSites must be boolean.");
 if(settings.theme!==undefined&&!["meadow","sunrise","ocean","lavender","citrus","rose","graphite","clay","midnight"].includes(settings.theme))throw Error("Invalid backup: unknown theme.");
 for(const [name,min,max] of [["idleSeconds",15,300],["zombieHours",1,720],["retentionDays",1,3650]])if(settings[name]!==undefined&&(!Number.isFinite(settings[name])||settings[name]<min||settings[name]>max))throw Error("Invalid backup: "+name+" is outside the supported range.");
 return {days,settings};
}
chrome.runtime.onMessage.addListener((m,_sender,reply)=>{
 (async()=>{await flush();const s=await load(),k=key(),d=s.days[k]||blank(k);
  if(m.type==="DW_GET"){const tabs=await chrome.tabs.query([]),z=tabs.filter(t=>{const q=s.meta[t.id];return q&&!t.active&&!t.pinned&&!t.audible&&Date.now()-Math.max(q.openedAt||0,q.lastActiveAt||0)>s.settings.zombieHours*3600000;});reply({ok:true,today:d,days:s.days,settings:s.settings,tabCount:tabs.length,zombieCount:z.length,zombies:z.map(t=>({id:t.id,title:t.title,domain:domain(t.url)}))});}
  if(m.type==="DW_SETTINGS"){s.settings={...s.settings,...m.settings};chrome.idle.setDetectionInterval(s.settings.idleSeconds);await save(s);reply({ok:true});}
  if(m.type==="DW_ZAP"){await chrome.tabs.remove(m.ids||[]).catch(()=>{});reply({ok:true});}
  if(m.type==="DW_CLEAR"){await chrome.storage.local.clear();state.active=null;reply({ok:true});}
  if(m.type==="DW_BACKUP"){reply({ok:true,data:{schemaVersion:1,exportedAt:new Date().toISOString(),days:s.days,settings:s.settings}});}
  if(m.type==="DW_IMPORT"){const backup=validateBackup(m.data);const settings={...s.settings,...backup.settings};await chrome.storage.local.set({days:backup.days,settings,checkpoint:null});chrome.idle.setDetectionInterval(settings.idleSeconds);reply({ok:true,importedDays:Object.keys(backup.days).length});}
 })().catch(e=>reply({ok:false,error:String(e)}));return true;
});
init().catch(()=>{});
