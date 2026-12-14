"use strict";
const get = id => document.getElementById(id);
const reel = get("reel"), toggle = get("toggle");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
function updateCover(){
  toggle.setAttribute("aria-label", reel.paused ? "Play cover video" : "Pause cover video");
  toggle.querySelector("use").setAttribute("href", reel.paused ? "#play" : "#pause");
}
let autoCover = !motion.matches;
toggle.onclick = () => {
  autoCover = reel.paused;
  if (autoCover) reel.play().catch(updateCover); else reel.pause();
};
reel.addEventListener("play",updateCover);
reel.addEventListener("pause",updateCover);
const descriptions = {
  crossing: get("takeaway").textContent,
  gap: "AGILE+ORCA takes a lateral detour. STREAM-Nav turns sideways and steps through the central opening as the two pedestrians converge.",
  overtaking: "Watch the robot’s arms as it overtakes a pedestrian while others approach. STREAM-Nav maintains a continuous stride with alternating arm swing. The arms stay nearly fixed with AGILE+ORCA."
};
const clips=[reel,get("scene"),get("comparison")];
const observer = new IntersectionObserver(entries=>{
  for (const e of entries) {
    const video=e.target;
    if(e.intersectionRatio<0.12) video.pause();
    else if(e.intersectionRatio>=0.35 && video===reel && autoCover) reel.play().catch(updateCover);
  }
},{threshold:[0,0.12,0.35]});
clips.forEach(video=>observer.observe(video));
function choose(button,key,video){
 const group=button.parentElement;
 group.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
 video.pause(); video.poster="media/"+key+".jpg";
 video.src="media/"+key+".mp4";
 video.load();
 video.play().catch(()=>{});
}
document.querySelectorAll("[data-scene]").forEach(b=>b.onclick=()=>{
 get("scene").setAttribute("aria-label",b.querySelector("strong").textContent+" simulation");
 choose(b,b.dataset.scene,get("scene"));
});
document.querySelectorAll("[data-pair]").forEach(b=>b.onclick=()=>{
 get("comparison").setAttribute("aria-label",b.textContent+". AGILE+ORCA on the left and STREAM-Nav on the right.");
 choose(b,b.dataset.pair,get("comparison"));
 get("takeaway").textContent=descriptions[b.dataset.pair];
});
get("copybtn").onclick=async()=>{
 const label=get("copybtn").querySelector("span");
 try{await navigator.clipboard.writeText(get("bib").textContent);label.textContent="Copied";}
 catch{
   const range=document.createRange(); range.selectNodeContents(get("bib"));
   const s=window.getSelection();s.removeAllRanges();s.addRange(range);
   label.textContent=document.execCommand("copy")?"Copied":"Text selected";
 }
 setTimeout(()=>{label.textContent="Copy BibTeX";},2200);
};
