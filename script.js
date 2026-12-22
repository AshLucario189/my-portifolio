const menuButton=document.querySelector(".menu-toggle");
const navLinks=document.querySelector(".nav-links");
menuButton.addEventListener("click",()=>{
  const open=navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Close navigation":"Open navigation");
});
navLinks.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded","false");
  menuButton.setAttribute("aria-label","Open navigation");
}));
document.querySelector("#year").textContent=new Date().getFullYear();

const progress=document.querySelector("#scroll-progress");
let ticking=false;
function updateProgress(){
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.width=(scrollable>0?(window.scrollY/scrollable)*100:0)+"%";
  ticking=false;
}
window.addEventListener("scroll",()=>{
  if(!ticking){window.requestAnimationFrame(updateProgress);ticking=true;}
},{passive:true});
updateProgress();

const revealTargets=document.querySelectorAll(".section-label,.about-layout,.about-facts,.section-intro,.skill-card,.project-card,.project-footnote,.contact-main,.contact-bottom");
revealTargets.forEach(el=>el.classList.add("reveal"));
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver((entries,obs)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("visible");obs.unobserve(entry.target);}
    });
  },{threshold:.12});
  revealTargets.forEach(el=>observer.observe(el));
}else{
  revealTargets.forEach(el=>el.classList.add("visible"));
}