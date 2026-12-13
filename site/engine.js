(() => {
"use strict";
const THEMES = {
  meadow:{name:"Meadow",bg:"#f4f6ec",surface:"#ffffff",ink:"#243126",muted:"#68766b",accent:"#91b85b",soft:"#e7efd9"},
  sunrise:{name:"Sunrise",bg:"#fff4e9",surface:"#fffdf9",ink:"#422d2b",muted:"#8b7068",accent:"#ef936e",soft:"#ffe4d6"},
  ocean:{name:"Ocean",bg:"#edf5f8",surface:"#ffffff",ink:"#1d3440",muted:"#66808b",accent:"#4b9db5",soft:"#dceef3"},
  lavender:{name:"Lavender",bg:"#f4f0fa",surface:"#fff",ink:"#352d47",muted:"#786d8c",accent:"#9a82c8",soft:"#ece4f7"},
  citrus:{name:"Citrus",bg:"#f8f6e9",surface:"#fffef8",ink:"#35351e",muted:"#77754e",accent:"#b5a83c",soft:"#f0edc9"},
  rose:{name:"Rose",bg:"#fbf0f2",surface:"#fff",ink:"#402b34",muted:"#8b6b78",accent:"#d77f9a",soft:"#f6e0e7"},
  graphite:{name:"Graphite",bg:"#eef0f2",surface:"#fff",ink:"#252a31",muted:"#69727e",accent:"#657f9c",soft:"#e0e7ef"},
  clay:{name:"Clay",bg:"#f5eee5",surface:"#fffaf3",ink:"#3d3026",muted:"#83705e",accent:"#b77b52",soft:"#eee0d1"},
  midnight:{name:"Midnight",bg:"#17212b",surface:"#202d39",ink:"#f3f6f8",muted:"#aab8c4",accent:"#b8dc76",soft:"#2d3c49"}
};
const fmt = s => {s=Math.max(0,Math.round(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h? h+"h "+m+"m":m+"m";};
function insight(data) {
 const entries=Object.entries(data.sites||{}).sort((a,b)=>b[1]-a[1]);
 const total=data.activeSeconds||0, top=entries[0]?.[0]||"your browser";
 const variants=[
  ["The Curious Cartographer","You gave "+top+" the biggest slice of your day. Every good journey starts with a curious click.","A small discovery can become tomorrow's big idea."],
  ["The Flow Gardener","You made room for "+fmt(total)+" of active browsing. Keep the useful parts growing.","Protect one little pocket of uninterrupted time tomorrow."],
  ["The Tab Tamer","You opened "+(data.tabsOpened||0)+" tabs and closed "+(data.tabsClosed||0)+". Progress is a practice, not a perfect score.","Close one loop before opening another."]
 ];
 const n=(new Date().getDate()+new Date().getMonth())%variants.length;
 return {archetype:total<1800?"The Gentle Starter":variants[n][0],line:total?variants[n][1]:"Your story is just getting started. Browse a little, then come back for your first wrap.",nudge:variants[n][2],top};
}
function draw(data,themeId="meadow",mask=false) {
 const t=THEMES[themeId]||THEMES.meadow, c=document.createElement("canvas");c.width=1080;c.height=1350;
 const x=c.getContext("2d");x.fillStyle=t.bg;x.fillRect(0,0,1080,1350);
 x.fillStyle=t.accent;x.beginPath();x.arc(920,170,250,0,Math.PI*2);x.globalAlpha=.12;x.fill();x.globalAlpha=1;
 x.fillStyle=t.ink;x.font="700 34px Arial";x.fillText("daywrap ✳",76,94);
 x.fillStyle=t.muted;x.font="500 20px Arial";x.textAlign="right";x.fillText(new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase(),1004,92);x.textAlign="left";
 const i=insight(data);
 x.fillStyle=t.accent;x.font="700 23px Arial";x.fillText(i.archetype.toUpperCase(),76,230);
 x.fillStyle=t.ink;x.font="700 82px Arial";x.fillText("Your day,",76,365);x.font="italic 700 82px Georgia";x.fillText("wrapped.",76,455);
 x.fillStyle=t.surface;x.beginPath();x.roundRect(68,510,944,250,32);x.fill();
 x.fillStyle=t.ink;x.font="700 96px Arial";x.fillText(fmt(data.activeSeconds),110,635);
 x.fillStyle=t.muted;x.font="600 22px Arial";x.fillText("FOREGROUND BROWSER TIME",114,690);
 x.fillStyle=t.ink;x.font="600 28px Arial";x.fillText(i.line.slice(0,62),76,835);
 x.fillStyle=t.muted;x.font="22px Arial";x.fillText(i.nudge,76,885);
 x.fillStyle=t.ink;x.font="700 21px Arial";x.fillText("YOUR TOP PLACES",76,1000);
 const sites=Object.entries(data.sites||{}).sort((a,b)=>b[1]-a[1]).slice(0,4);
 sites.forEach(([name,secs],k)=>{const y=1060+k*53;x.fillStyle=t.ink;x.font="24px Arial";x.fillText(String(k+1).padStart(2,"0")+"  "+(mask?"A little corner of the internet":name),76,y);x.textAlign="right";x.fillStyle=t.muted;x.font="22px Arial";x.fillText(fmt(secs),1004,y);x.textAlign="left";});
 x.fillStyle=t.muted;x.font="18px Arial";x.fillText("MADE WITH DAYWRAP · YOUR DATA STAYS YOURS",76,1288);
 return c;
}
window.DayWrapEngine={THEMES,fmt,insight,draw};
})();