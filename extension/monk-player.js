/* DayWrap Monk video player. The manifest is the extension point: new clips and event mappings are data-only additions. */
(()=>{
 const video=document.getElementById('monk-video'),stage=document.querySelector('.monk-stage'),label=document.getElementById('monk-response-label'),version=document.getElementById('monk-version');
 if(!video||!stage)return;
 let library=null,current=null,currentPriority=-1,ready=false;
 const byId=id=>library?.clips?.find(c=>c.id===id);
 function setLabel(clip){if(label)label.textContent=clip?.responseName||'Monk response';}
 function playClip(id,options={}){
  const clip=byId(id);if(!clip)return false;
  const priority=Number(clip.priority)||0;
  if(!options.force&&current&&!video.paused&&priority<currentPriority)return false;
  current=clip;currentPriority=priority;setLabel(clip);video.loop=!!clip.loop;
  video.src=chrome.runtime.getURL('monk/'+clip.file);video.load();
  const p=video.play();if(p?.catch)p.catch(()=>{stage.dataset.playback='tap-to-play';});
  stage.dataset.clip=clip.id;stage.dataset.playback='playing';return true;
 }
 function playEvent(event,options={}){return playClip(library?.events?.[event]||event,options);}
 video.addEventListener('ended',()=>{if(current?.loop)return;currentPriority=-1;const idle=library?.defaults?.idle;if(library?.defaults?.returnToIdle&&idle&&current?.id!==idle)playClip(idle,{force:true});});
 video.addEventListener('error',()=>{stage.dataset.playback='asset-error';});
 fetch(chrome.runtime.getURL('monk/monk-assets-v1.json')).then(r=>{if(!r.ok)throw Error('Monk asset manifest unavailable');return r.json();}).then(data=>{
  if(data.schemaVersion!==1||!Array.isArray(data.clips))throw Error('Unsupported monk library schema');
  library=data;ready=true;if(version)version.textContent='MONK NO.1 · LIBRARY '+data.libraryVersion;
  playEvent('popup_open',{force:true});
  window.DayWrapMonk={version:data.monkVersion,libraryVersion:data.libraryVersion,play:playEvent,playClip,library:()=>structuredClone(library),list:()=>library.clips.map(({id,displayName,responseName,tags})=>({id,displayName,responseName,tags})),ready:()=>ready};
 }).catch(error=>{console.error('[DayWrap Monk]',error);stage.dataset.playback='manifest-error';});
 chrome.runtime.onMessage.addListener(message=>{if(message?.type==='DW_MONK_EVENT'&&typeof message.event==='string')playEvent(message.event);});
})();