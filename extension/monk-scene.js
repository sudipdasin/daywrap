import { mountDayWrapMonk } from "./monk-model.js";
const canvas=document.getElementById("monk-scene");
const fallback=document.getElementById("monk-fallback");
const stage=document.querySelector(".monk-stage");
let api=null;
if(canvas&&stage){
  api=mountDayWrapMonk(canvas,fallback);
  if(api){
    stage.classList.add("monk-webgl-ready");
    window.DayWrapMonkScene=api;
    chrome.storage.local.get(["monkTheme"],r=>api.setTheme(r.monkTheme||"amber-cream"));
    const theme=document.getElementById("monk-theme");
    if(theme)theme.addEventListener("change",()=>api.setTheme(theme.value));
  } else {
    stage.classList.add("monk-webgl-fallback");
  }
}
