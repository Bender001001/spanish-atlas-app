/* ================= PWA (S10) ================= */
function pwaInit(){/* Register the service worker ONLY when it can actually work: needs browser support
 and an http(s) origin. Double-clicked from disk (file://) this is a silent no-op — the
 single-file offline path stays exactly as it always was. */
 if(!("serviceWorker" in navigator))return false;
 if(typeof location==="undefined"||(location.protocol!=="https:"&&location.protocol!=="http:"))return false;
 navigator.serviceWorker.register("sw.js?v="+APP_VERSION).catch(()=>{});return true}
/*! INIT */
setInterval(()=>{if(document.visibilityState==="visible"){day().min+=0.5;save()}},30000);
document.addEventListener("keydown",e=>{var fc=document.getElementById("fc");if(!fc)return;if(e.key===" "||e.code==="Space"){e.preventDefault();fc.classList.toggle("flip")}else if(e.key>="1"&&e.key<="4"){ans(+e.key-1)}});
pwaInit();persistStorage();
document.querySelector("#btn-help").addEventListener("click",openTutorial);
applyUI();renderNav();{const av=$("#buddy-av");if(av)av.innerHTML=axolotl("scribe",48)}renderHeader();go("panel");
/* First run only: a skippable 3-card intro, then straight to Lesson 1. Anyone who already has progress (or saw the old tutorial) never sees it. */
const HAS_PROGRESS=S.tut||S.xp>0||Object.keys(S.cards||{}).length>0||(S.lessonsDone||[]).length>0;
if(!UI.intro&&HAS_PROGRESS){UI.intro=true;saveUI()}
if(!UI.intro){setTimeout(showIntro,300)}else{setTimeout(()=>{buddy(pick(AN.greet))},900);}
if(Math.random()<0.3)setTimeout(()=>memoryRaid(false),4000);
