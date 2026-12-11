const $ = id => document.getElementById(id);
const fmt = ms => { const m = Math.floor(ms / 60000); const h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
let recap;
function drawCard(data) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const c = canvas.getContext("2d");
  c.fillStyle = "#d6f36a"; c.fillRect(0,0,1080,1350);
  c.fillStyle = "#20231e"; c.font = "500 28px monospace"; c.fillText("DAYWRAP ✳",80,95); c.textAlign="right"; c.fillText("YOUR DAILY RECAP",1000,95); c.textAlign="left";
  c.font="500 25px monospace"; c.fillText(new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase(),80,245);
  c.font="700 112px Arial"; c.fillText("Your day,",80,405); c.font="italic 700 112px Georgia"; c.fillText("wrapped.",80,520);
  c.font="700 118px Arial"; c.fillText(fmt(data.today.activeMs),80,720);
  c.font="28px Arial"; c.fillText("FOREGROUND BROWSER TIME",80,775);
  c.font="500 27px monospace"; c.fillText("WHERE YOU WENT",80,890);
  const entries = data.sites.slice(0,5);
  entries.forEach(([site,ms],i)=>{const y=960+i*62;c.font="30px Arial";c.fillText(`${String(i+1).padStart(2,"0")}   ${site}`,80,y);c.textAlign="right";c.font="28px monospace";c.fillText(fmt(ms),1000,y);c.textAlign="left";});
  c.font="500 22px monospace";c.fillText(`${data.tabCount} TABS OPEN  ·  ${data.zombieCount} ZOMBIE TABS`,80,1240);
  c.font="20px monospace";c.fillText("MADE WITH DAYWRAP  ·  YOUR DATA STAYS YOURS",80,1295);
  return canvas;
}
function load() {
  chrome.runtime.sendMessage({type:"DAYWRAP_GET"}, response => {
    if (chrome.runtime.lastError || !response?.ok) { $("status").textContent="Could not load today's recap."; return; }
    recap=response;
    $("date").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase();
    $("time").textContent=fmt(response.today.activeMs);
    $("tabs").textContent=response.tabCount;
    $("zombies").textContent=response.zombieCount;
    $("opened").textContent=response.today.tabsOpened;
    $("sites").innerHTML="";
    const settings = chrome.storage.local.get("hideSites");
    response.sites.forEach(([site,ms],i)=>{const li=document.createElement("li");li.textContent=`${site} — ${fmt(ms)}`; $("sites").appendChild(li);});
    if (!response.sites.length) $("sites").innerHTML="<li>No browsing data yet — check back after a little browsing.</li>";
  });
}
$("download").addEventListener("click",()=>{if(!recap)return;const canvas=drawCard(recap);const a=document.createElement("a");a.download="daywrap-daily-card.png";a.href=canvas.toDataURL("image/png");a.click();$("status").textContent="Your 1080 × 1350 card is ready.";});
load();