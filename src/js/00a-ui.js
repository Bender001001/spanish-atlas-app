/* ================= UI PREFERENCES, LANGUAGE, THEME, FEEDBACK EFFECTS =================
   Everything here is stored under its OWN localStorage key ("orale_ui"), never in the "orale_v1" save: the progress schema,
   its version and the recall card ids (sa:Lnn:rnn) are untouched, and an export/import of progress does not carry these.
   Shape: {lang:"en"|"es", theme:"auto"|"light"|"dark", game:bool (daily ring + streak), fx:bool (animation + haptics), sound:bool, intro:bool, iosTip:bool (install tip dismissed), rateHint:bool (rating hint shown), buddyDay:"YYYY-MM-DD" (Anselmo last spoke)}.
   Every browser/DOM call is guarded so the headless smoke test (a fake DOM) and file:// both work. */
const UI_KEY="orale_ui";
const UI_DEFAULT={lang:"en",theme:"auto",game:true,fx:true,sound:false,intro:false,iosTip:false,rateHint:false,buddyDay:""};
function loadUI(){let o={};try{const r=localStorage.getItem(UI_KEY);if(r)o=JSON.parse(r)||{}}catch(e){}
 const u=Object.assign({},UI_DEFAULT);
 if(o.lang==="en"||o.lang==="es")u.lang=o.lang;
 if(o.theme==="auto"||o.theme==="light"||o.theme==="dark")u.theme=o.theme;
 ["game","fx","sound","intro","iosTip","rateHint"].forEach(k=>{if(typeof o[k]==="boolean")u[k]=o[k]});if(typeof o.buddyDay==="string")u.buddyDay=o.buddyDay;return u}
let UI=loadUI();
function saveUI(){try{localStorage.setItem(UI_KEY,JSON.stringify(UI))}catch(e){}}
/* t("key", {n:3}): current language -> English -> the key itself. */
/* t() in a fixed language ("en"|"es"), for pairs that always show both */
function t0(l,k,v){let s=(TXT[l]||{})[k];if(s===undefined)s=TXT.en[k];if(s===undefined)s=k;return v?String(s).replace(/\{(\w+)\}/g,(m,n)=>n in v?v[n]:m):s}
function t(k,v){let s=(TXT[UI.lang]||{})[k];if(s===undefined)s=TXT.en[k];if(s===undefined)s=k;
 return v?String(s).replace(/\{(\w+)\}/g,(m,n)=>n in v?v[n]:m):s}
/* the saved default name "Escudero" is NOT a name the user chose, so it is never used in greetings or shown in Settings */
function userName(){const n=(typeof S!=="undefined"&&S&&S.name||"").trim();return n&&n!=="Escudero"?n:""}
function reduceMotion(){try{return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}}
function fxOn(){return UI.fx&&!reduceMotion()}
function darkNow(){if(UI.theme==="dark")return true;if(UI.theme==="light")return false;try{return !!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)}catch(e){return false}}
/* push the saved preferences onto the page: <html lang data-theme class>, body class, theme-color */
function applyUI(){try{const de=document.documentElement;if(de){de.lang=UI.lang;
  if(UI.theme==="auto")de.removeAttribute("data-theme");else de.setAttribute("data-theme",UI.theme);
  de.classList.toggle("no-fx",!UI.fx)}
 if(document.body&&document.body.classList)document.body.classList.toggle("hide-game",!UI.game);
 const m=document.querySelector('meta[name="theme-color"]');if(m&&m.setAttribute)m.setAttribute("content",darkNow()?"#0E1A33":"#FDF6E3")}catch(e){}}
function setUI(k,v){UI[k]=v;saveUI();applyUI()}
/* a CSS custom property of the current theme, for canvas drawing (charts); falls back when there is no style engine */
function cssv(n,fb){try{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||fb}catch(e){return fb}}
/* icons: one inline sprite in index.html (symbols named i-<name>); decorative unless the surrounding text says it */
function ic(name,cls){return '<svg class="ic'+(cls?" "+cls:"")+'" aria-hidden="true" focusable="false"><use href="#i-'+name+'"/></svg>'}
/* ---- answer feedback: a short animation + a haptic tap + an optional soft sound ----
   Colour is never the only signal: fbBadge() always carries an icon AND a word. */
/* words in the interface language, with the OTHER language's word small beneath (Correct / Correcto, Not quite / Todavía no) */
function fbBadge(kind){const k=kind==="ok"?"fb.ok":"fb.bad",o=UI.lang==="en"?"es":"en";
 return '<span class="fb '+(kind==="ok"?"ok":"bad")+'" role="status">'+ic(kind==="ok"?"check":"x")+'<span class="fb-w"><span>'+esc(t(k))+'</span><small lang="'+o+'">'+esc(TXT[o][k])+'</small></span></span>'}
/* iPhone/iPad Safari (not Chrome, Firefox or Edge on iOS) that is not opened from the Home Screen: Safari may clear such a site's saved data, so we suggest installing */
function iosSafariBrowser(ua){return /iPhone|iPad|iPod/.test(ua||"")&&!/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua||"")}
function installedApp(){try{if(typeof navigator!=="undefined"&&navigator.standalone)return true;return !!(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)}catch(e){return false}}
function showIosTip(){try{return !UI.iosTip&&iosSafariBrowser(navigator.userAgent)&&!installedApp()}catch(e){return false}}
function dismissIosTip(){UI.iosTip=true;saveUI();const e=document.getElementById("ios-tip");if(e&&e.remove)e.remove()}
/* a [English, Spanish] pair from one string key, for Anselmo's bubble */
function bi(k,v){const f=l=>String(TXT[l][k]).replace(/{(w+)}/g,(m,n)=>v&&n in v?v[n]:m);return [f("en"),f("es")]}
/* mark a quiz option as right or wrong with icon + word, plus the haptic/sound/animation */
function markOpt(btn,kind,quiet){if(!btn||!btn.classList)return;btn.classList.add(kind==="ok"?"right":"wrong");if(btn.insertAdjacentHTML)btn.insertAdjacentHTML("beforeend",fbBadge(kind));if(!quiet)feedback(kind,btn)}
let _actx=null;
function playTone(kind){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;_actx=_actx||new AC();if(_actx.state==="suspended"&&_actx.resume)_actx.resume();
 const now=_actx.currentTime,notes=kind==="ok"?[[523.25,0],[783.99,.11]]:[[246.94,0],[196,.13]];
 notes.forEach(n=>{const o=_actx.createOscillator(),g=_actx.createGain();o.type="sine";o.frequency.value=n[0];
  g.gain.setValueAtTime(0.0001,now+n[1]);g.gain.exponentialRampToValueAtTime(0.06,now+n[1]+.02);g.gain.exponentialRampToValueAtTime(0.0001,now+n[1]+.2);
  o.connect(g);g.connect(_actx.destination);o.start(now+n[1]);o.stop(now+n[1]+.22)})}catch(e){}}
function haptic(kind){try{if(typeof navigator!=="undefined"&&navigator.vibrate)navigator.vibrate(kind==="ok"?12:[16,50,16])}catch(e){}}
/* feedback("ok"|"bad", element?): called wherever an answer is judged. Settings -> "Animations and sound effects" off silences all of it. */
function feedback(kind,el){if(!UI.fx)return;
 if(el&&el.classList&&el.classList.remove&&fxOn()){const c=kind==="ok"?"fx-ok":"fx-bad";el.classList.remove("fx-ok","fx-bad");void el.offsetWidth;el.classList.add(c)}
 haptic(kind);if(UI.sound)playTone(kind)}
