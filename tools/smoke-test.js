#!/usr/bin/env node
/* Headless runtime smoke test for app/orale.html (S6-aware). Run: node tools/smoke2.js */
const fs=require("fs"),path=require("path");
const APP=path.join(__dirname,"..","app","orale.html");
const html=fs.readFileSync(APP,"utf8");
const m=html.match(/<script>([\s\S]*)<\/script>/);
if(!m){console.error("FAIL: no <script> block found");process.exit(1)}
const els={};
function fake(){return{innerHTML:"",textContent:"",style:{},classList:{add(){},remove(){},toggle(){}},dataset:{},addEventListener(){},appendChild(){},remove(){},click(){},href:"",querySelectorAll:()=>[],getContext:()=>new Proxy({},{get:()=>()=>{}}),offsetWidth:300,value:"1"}}
global.document={addEventListener(){},querySelector:s=>els[s]||(els[s]=fake()),querySelectorAll:()=>[fake(),fake(),fake(),fake(),fake()],getElementById:()=>fake(),createElement:()=>fake(),body:Object.assign(fake(),{dataset:{}}),visibilityState:"visible"};
global.window=global;global.localStorage={_s:{},getItem(k){return this._s[k]||null},setItem(k,v){this._s[k]=v},removeItem(k){delete this._s[k]}};
global.speechSynthesis={getVoices:()=>[],cancel(){},speak(){}};global.SpeechSynthesisUtterance=function(){};
global.navigator={};global.scrollTo=()=>{};global.confirm=()=>true;global.prompt=()=>null;
global.setTimeout=()=>0;global.setInterval=()=>0;global.clearTimeout=()=>{};
const tests=`
console.log("deck:",DECK.length,"V:"+V.length,"PH:"+PH.length,"SL:"+SL.length,"ID:"+ID.length,"FF:"+FF.length,"FX:"+FX.length,"GQ:"+GQ.length,"CJ:"+CJ.length,"DLG:"+DLG.length,"ST:"+ST.length,"W:"+W.length,"v"+APP_VERSION);
grade(DECK[0].id,2);grade(DECK[1].id,0);grade(DECK[0].id,3);
if(S.xp<=0)throw new Error("XP not accruing");
S.week=26;if(unlocked().length!==DECK.length)throw new Error("unlock frontier broken");
const q1=mcq(DECK[5]);if(!(q1.opts.length===4&&q1.a>=0))throw new Error("mcq broken");
const l1=listenQ(DECK[10]);if(!(l1.opts.length===4&&l1.a>=0))throw new Error("listenQ broken");
renderPanel();renderLearn();renderArena();renderCodex();
renderLearn();if(document.querySelector("#view").innerHTML.indexOf("startStories")<0)throw new Error("Historias entry missing from Estudiar menu");
["jerga","dichos","trampas","gratis","datos","media"].forEach(t=>{CTAB=t;renderCantina()});
startReview();startNew();startShadow();shadowDone();startRepair();
weekTest(1);quizAns(QZ.items[0].a,{classList:{add(){}}});
gameOido();gameTrampa();gameCog();__cog(true);gameBuild();__bt(0);__bres();__bok();gameRayo();__rayo(0,0);
if(CJ.length!==12)throw new Error("CJ must have 12 verbs");
if(quests().length!==4)throw new Error("quests should have 4 daily missions");
startConj();conjSubmit();conjOptions();conjPick(0);
CQ.i=CQ.items.length;conjQ();
if(!(S.stats.conj>=10))throw new Error("conjugation stats not tracked");
if(DLG.length!==20)throw new Error("DLG must have 20 dialogues (8 Fable + 12 S5b batch)");
S.week=1;if(dlgUnlocked().length<1)throw new Error("week-1 dialogue should be unlocked");
S.week=26;const dl=dlgUnlocked();if(dl.length!==DLG.length)throw new Error("dialogue unlock frontier broken");
startListening();dlgPlay(0);dlgSpeakLine(0);DLGQ.li=DLG[0].lines.length;dlgLine();
QZ.i=QZ.items.length;quizQ();
if(!(S.stats.dlg>=1))throw new Error("dialogue stats not tracked");
if(!(S.dlgDone||[]).includes(0))throw new Error("dlgDone not tracked");
/* --- dialogue lines: a recording plays only in the speaker's own voice (even line = male/ald, odd line = female/claude-high); else device TTS --- */
(function(){
 var mk=Object.keys(AUDIO_MAP).find(function(k){return AUDIO_VOICE[AUDIO_MAP[k]]==="male"}),fk=Object.keys(AUDIO_MAP).find(function(k){return AUDIO_VOICE[AUDIO_MAP[k]]==="female"});
 if(!mk||!fk)throw new Error("real manifest must contain both a male (ald) and a female (claude-high) recording");
 var oA=global.Audio,oSp=speechSynthesis.speak,oL=DLG[0].lines.map(function(l){return l[1]}),au=[],tts=0,oSlow=S.slow;
 global.Audio=function(u){au.push(u);this.play=function(){};this.pause=function(){}};speechSynthesis.speak=function(){tts++};
 function line(li,text){DLG[0].lines[li][1]=text;DLGQ={i:0,li:li};au.length=0;tts=0;dlgSpeakLine(li)}
 S.slow=false;
 line(0,mk);if(au.join()!==AUDIO_MAP[mk]||tts!==0)throw new Error("matching voice (male line, ald file) must play the recording");
 line(1,mk);if(au.length!==0||tts!==1)throw new Error("mismatched voice (female line, ald file) must fall back to device TTS");
 line(1,fk);if(au.join()!==AUDIO_MAP[fk]||tts!==0)throw new Error("matching voice (female line, claude-high file) must play the recording");
 line(0,fk);if(au.length!==0||tts!==1)throw new Error("mismatched voice (male line, claude-high file) must fall back to device TTS");
 line(0,"zzz no recording zzz");if(au.length!==0||tts!==1)throw new Error("a dialogue line with no recording must use device TTS");
 S.slow=true;line(0,mk);if(au.join()!==AUDIO_SLOW_MAP[mk])throw new Error("Slow toggle must pick the slow file for a matching dialogue voice");
 line(1,mk);if(au.length!==0||tts!==1)throw new Error("Slow toggle must not override the voice check");
 S.slow=oSlow;global.Audio=oA;speechSynthesis.speak=oSp;DLG[0].lines.forEach(function(l,i){l[1]=oL[i]});
})();
/* --- Lecciones: list, lesson view, done mark, voices --- */
(function(){
 if(LESSONS.length!==10||LESSONS.map(function(l){return l.id}).join()!=="L01,L02,L03,L04,L05,L06,L07,L08,L09,L10")throw new Error("LESSONS must be L01..L10");
 renderLearn();if(document.querySelector("#view").innerHTML.indexOf("startLessons")<0)throw new Error("Lecciones entry missing from Estudiar menu");
 startLessons();var v=document.querySelector("#view").innerHTML;
 LESSONS.forEach(function(L){if(v.indexOf(esc(L.title))<0||v.indexOf(esc(L.goal))<0)throw new Error("lesson list must show title and goal of "+L.id)});
 if(v.indexOf(LESSON_BANNER)<0)throw new Error("lesson list banner missing");
 LESSONS.forEach(function(L){
  renderLesson(L.id);var h=document.querySelector("#view").innerHTML;
  if(h.indexOf("AI-drafted, not yet checked by a native speaker.")<0)throw new Error(L.id+": banner missing");
  if(L.think&&L.think.length&&!(h.indexOf(esc(t("lsn.think")))>=0&&h.indexOf(esc(t("lsn.think")))<h.indexOf(esc(t("lsn.new")))))throw new Error(L.id+": the think prompt must come first");
  if(h.indexOf(esc(L.title))<0||h.indexOf(esc(L.goal))<0||h.indexOf(esc(L.speaking))<0)throw new Error(L.id+": title/goal/speaking missing");
  ["new_language","dialogue","listening","recall"].forEach(function(sec){if(h.split("lessonSay('"+L.id+"','"+sec+"',").length-1!==L[sec].filter(function(x){return !(sec==="listening"&&x.choices)}).length)throw new Error(L.id+": every "+sec+" item must be tap-to-hear")});
  L.dialogue.forEach(function(x){if(h.indexOf(esc(x.speaker))<0)throw new Error(L.id+": dialogue speaker missing");if(x.voice!=="male_mx"&&x.voice!=="female_mx")throw new Error(L.id+": unresolved dialogue voice")});
  L.recall.forEach(function(x){if(h.indexOf(esc(x.en))<0)throw new Error(L.id+": recall item missing")});
  L.listening.forEach(function(x){if(!x.choices&&h.indexOf(esc(x.question))<0)throw new Error(L.id+": listening item missing")});
 });
/* a lesson dialogue line plays a recording only when its voice matches, else device TTS */
 var mk=Object.keys(AUDIO_MAP).find(function(k){return AUDIO_VOICE[AUDIO_MAP[k]]==="male"}),oA=global.Audio,oSp=speechSynthesis.speak,au=[],tts=0,L0=LESSONS[0],o0=L0.dialogue[0],oSlow=S.slow;
 global.Audio=function(u){au.push(u);this.play=function(){};this.pause=function(){}};speechSynthesis.speak=function(){tts++};S.slow=false;
 L0.dialogue[0]={speaker:"X",es:mk,en:"",voice:"male_mx"};lessonSay("L01","dialogue",0);if(au.join()!==AUDIO_MAP[mk]||tts!==0)throw new Error("lesson line, male voice + male recording must play the recording");
 au.length=0;tts=0;L0.dialogue[0]={speaker:"X",es:mk,en:"",voice:"female_mx"};lessonSay("L01","dialogue",0);if(au.length!==0||tts!==1)throw new Error("lesson line, female voice + male recording must fall back to device TTS");
 L0.dialogue[0]=o0;global.Audio=oA;speechSynthesis.speak=oSp;S.slow=oSlow;
 /* --- 2.6.0: Listen quiz (choices) and dialogue practice (roleplay): on for L01 only; other lessons keep Show answer --- */
 (function(){
  function bad(m){throw new Error("listen/speak: "+m)}
  var host={innerHTML:"",classList:{add(){},remove(){}},focus(){}},oGet=document.getElementById;document.getElementById=function(id){return id==="lq"||id==="rp"?host:oGet.call(document,id)};
  function H(){return host.innerHTML}
  renderLesson("L01");var v1=document.querySelector("#view").innerHTML;
  if(v1.indexOf('id="lq"')<0||v1.indexOf('id="rp"')<0||v1.indexOf("rpStart('L01')")<0)bad("L01 must show the quiz host and Practice the dialogue");
  renderLesson("L02");var v2=document.querySelector("#view").innerHTML;
  if(v2.indexOf('id="lq"')>=0||v2.indexOf("rpStart")>=0||v2.indexOf("<summary>"+esc(t("lsn.answer"))+"</summary>")<0)bad("L02 must keep today's Show answer mode and no role-play");
  /* quiz: right answer, wrong answer, retry, summary */
  renderLesson("L01");var it=lessonById("L01").listening;
  function pickRight(){var o=LQ.opts.indexOf(it[LQ.items[lqCurrent(LQ.st)]].answer);lqPick(o)}
  function pickWrong(){var o=LQ.opts.findIndex(function(x){return x!==it[LQ.items[lqCurrent(LQ.st)]].answer});lqPick(o)}
  if(H().indexOf("lqPick(")<0||H().indexOf("Question 1 of 3")<0||(H().split('class="opt lq-opt"').length-1)!==3)bad("quiz must show question 1 of 3 with 3 options: "+H().slice(0,300));
  pickRight();if(H().indexOf("fb ok")<0||H().indexOf("Correct")<0||H().indexOf("lqNext")<0)bad("a right answer shows Correct and Next");
  lqPick(0);if(LQ.picked!==LQ.opts.indexOf(it[0].answer)&&LQ.picked<0)bad("picked");
  lqNext();pickWrong();if(H().indexOf("fb bad")<0||H().indexOf("Not quite")<0||H().indexOf("Right answer:")<0)bad("a wrong answer shows Not quite and the right answer");
  lqNext();pickRight();lqNext();
  if(H().indexOf("Asked again")<0||H().indexOf("Question 3 of 3")<0&&H().indexOf("Question 2 of 3")<0)bad("the missed question must come back, marked Asked again: "+H().slice(0,400));
  pickRight();lqNext();if(H().indexOf("3 of 3, 1 retried")<0)bad("summary must read 3 of 3, 1 retried: "+H());
  lqStart("L01");var asks=0;while(!lqDone(LQ.st)){asks++;pickWrong();lqNext();if(asks>20)bad("quiz must end")}if(asks!==9||H().indexOf("0 of 3, 3 retried")<0)bad("always wrong: 9 asks then the summary, got "+asks+" "+H());
  /* dialogue practice: partner plays, learner taps the mic; no speech API -> record fallback, never blocked */
  var oSR=global.SpeechRecognition,oW=global.webkitSpeechRecognition,oNav=global.navigator,oA2=global.Audio,played=[];
  global.Audio=function(u){played.push(u);this.play=function(){};this.pause=function(){}};
  delete global.SpeechRecognition;delete global.webkitSpeechRecognition;
  rpStart("L01");if(H().indexOf("rpMic()")<0||H().indexOf("rpSkip()")<0||H().indexOf("Buenos días, Ana.")<0)bad("practice: partner line shown, mic and Skip offered: "+H().slice(0,500));
  rpMic();if(RP.phase!=="fb"||H().indexOf("This browser cannot check speech.")<0||H().indexOf("rpRecStart()")<0)bad("no SpeechRecognition -> fallback with a reason: "+H().slice(0,600));
  rpRecStart();if(H().indexOf("rpSaid()")<0||H().indexOf("rpTry()")<0||H().indexOf("Recording is not available")<0)bad("no recorder either: still I said it right + Try again");
  rpSaid();if(RP.k!==2&&RP.k!==3)bad("I said it right moves on, k="+RP.k);
  /* a recogniser: pass, fail with both buttons, permission error -> fallback */
  var made;global.webkitSpeechRecognition=function(){made=this;this.start=function(){};this.abort=function(){}};
  rpStart("L01");rpMic();if(!made||made.lang!=="es-MX")bad("recogniser must be es-MX");
  made.onresult({results:[[{transcript:"bien gracias y tu"}]]});if(H().indexOf("fb ok")<0||H().indexOf("Correct")<0||H().indexOf("rpFinishLine('ok')")<0)bad("pass shows Correct");
  rpFinishLine("ok");if(RP.k<2)bad("after a pass the partner replies");
  rpMic();made.onresult({results:[[{transcript:"hasta luego"}]]});
  if(H().indexOf("Not quite, try again")<0||H().indexOf("rpTry()")<0||H().indexOf("rpSaid()")<0||H().indexOf("fb bad")>=0||H().indexOf("Hasta luego, Carlos.")<0)bad("fail is amber, shows expected, offers both buttons: "+H());
  rpTry();rpMic();made.onerror({error:"not-allowed"});if(RP.phase!=="fb"||H().indexOf("permission was refused")<0)bad("permission denied -> fallback");
  rpSkip();if(RP.k<4)bad("Skip this line moves on");if(H().indexOf("Dialogue finished")<0)bad("the practice ends");
  /* offline and iPhone Home Screen go straight to the fallback */
  function setNv(o){Object.defineProperty(global,"navigator",{value:o,configurable:true,writable:true})}setNv({onLine:false,userAgent:""});rpStart("L01");rpMic();if(H().indexOf("no internet")<0)bad("offline reason");
  setNv({onLine:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",standalone:true});rpStart("L01");rpMic();if(H().indexOf("Home Screen")<0)bad("iOS Home Screen reason");
  setNv(oNav);global.Audio=oA2;if(oSR)global.SpeechRecognition=oSR;if(oW)global.webkitSpeechRecognition=oW;else delete global.webkitSpeechRecognition;
  document.getElementById=oGet;RP=null;LQ=null;
  /* Settings note on speech checking */
  openSettings();
 })();
 /* done mark: toggles, is saved in state, shows on list + lesson, and survives a save/load round trip */
 if(lessonDone("L01"))throw new Error("L01 must start not done");
 renderLesson("L01");lessonToggleDone("L01");
 if(!lessonDone("L01")||S.lessonsDone.join()!=="L01")throw new Error("done mark not stored in S.lessonsDone");
 if(document.querySelector("#view").innerHTML.indexOf(esc(t("lsn.marked")))<0)throw new Error("lesson view must show the done mark");
 renderLessonList();if(document.querySelector("#view").innerHTML.indexOf('<span class="state ok">')<0)throw new Error("list must show the done mark (icon + word chip)");
 saveNow();var back=migrate(JSON.parse(localStorage.getItem(KEY)));if(back.lessonsDone.join()!=="L01"||back.schema!==SCHEMA)throw new Error("done mark did not survive save/load");
 lessonToggleDone("L01");if(lessonDone("L01")||S.lessonsDone.length!==0)throw new Error("done mark must toggle off");
 lessonToggleDone("L02");lessonToggleDone("L02");lessonToggleDone("nope");if(S.lessonsDone.length!==0)throw new Error("unknown lesson id must be ignored");
 renderLesson("nope");
 S.lessonsDone=[];
})();
/* --- Design refresh: strings, language, storage separation, Today, next steps, feedback, intro --- */
(function(){
 var V_=function(){return document.querySelector("#view").innerHTML},M_=function(){return document.querySelector("#modal-root").innerHTML};
 /* one strings object, en and es with exactly the same keys, none empty, same {placeholders} */
 var ke=Object.keys(TXT.en).sort(),ks=Object.keys(TXT.es).sort();
 if(ke.join("|")!==ks.join("|"))throw new Error("TXT.en and TXT.es must have the same keys: "+ke.filter(function(k){return ks.indexOf(k)<0}).concat(ks.filter(function(k){return ke.indexOf(k)<0})).join(","));
 ke.forEach(function(k){if(!String(TXT.en[k]).trim()||!String(TXT.es[k]).trim())throw new Error("empty string for "+k);
  var ph=function(v){return (String(v).match(/[{][a-z]+[}]/g)||[]).sort().join()};if(ph(TXT.en[k])!==ph(TXT.es[k]))throw new Error("placeholders differ between en and es for "+k)});
 /* English is the default, interface prefs live under their OWN key and never touch orale_v1 */
 if(UI.lang!=="en"||t("nav.today")!=="Today")throw new Error("interface language must default to English");
 if(UI_KEY==="orale_v1"||KEY!=="orale_v1"||SCHEMA!==3)throw new Error("orale_v1 key/schema must be unchanged and the UI key separate");
 if(t("no.such.key")!=="no.such.key"||t("home.hello",{greet:"A",name:"B"})!=="A, B.")throw new Error("t() fallback or placeholder filling broken");
 UI.lang="es";saveUI();if(JSON.parse(localStorage.getItem(UI_KEY)).lang!=="es"||loadUI().lang!=="es")throw new Error("language not saved under orale_ui");
 saveNow();var raw=JSON.parse(localStorage.getItem(KEY));if("lang" in raw||"theme" in raw||"fx" in raw||raw.schema!==3)throw new Error("UI prefs leaked into orale_v1");
 UI.lang="en";saveUI();
 /* bilingual main navigation: Lessons / Lecciones, Review / Repaso, Today / Hoy (in either interface language) */
 ["en","es"].forEach(function(l){UI.lang=l;renderNav();var n=document.querySelector("#nav").innerHTML;
  ["Today","Hoy","Lessons","Lecciones","Review","Repaso"].forEach(function(w){if(n.indexOf(w)<0)throw new Error("nav ("+l+") must show "+w)});
  if(n.indexOf("Lessons / Lecciones")<0||n.indexOf("Review / Repaso")<0||n.indexOf("Today / Hoy")<0)throw new Error("nav aria-labels must be bilingual")});
 UI.lang="en";
 /* Today: one big Start Lesson 1, the 30-minute plan, the 3-line how-it-works card, ring + streak */
 S.lessonsDone=[];S.days={};renderPanel();var h=V_();
 if(h.indexOf("Start Lesson 1")<0||h.indexOf("openLesson(\x27L01\x27)")<0)throw new Error("Today must offer Start Lesson 1");
 if(h.indexOf(esc(t("home.plan")))<0||h.split("plan-step").length-1<3)throw new Error("Today must show the 3-step 30-minute plan");
 if(h.indexOf(esc(t("home.how")))<0||h.indexOf("how.3")>=0||h.indexOf(esc(t("how.3")))<0)throw new Error("Today must show the How a session works card");
 if(h.indexOf('class="ring')<0||h.indexOf("daystrip gm")<0)throw new Error("Today must show the daily ring and streak (hideable)");
 if(h.indexOf('<svg class="axolotl')<0)throw new Error("Today must show the axolotl");
 UI.lang="es";renderPanel();if(V_().indexOf("Empezar la Lecci")<0)throw new Error("Spanish interface: Empezar la Lección 1");UI.lang="en";
 /* finishing a lesson: completion screen with the axolotl and exactly one clear next step; the button then says Continue */
 S.week=26;var l1n=ATLAS_ALL.filter(function(c){return c.lesson==="L01"}).length;
 lessonFinish("L01");h=V_();
 if(!lessonDone("L01")||h.indexOf(esc(t("lsn.complete")))<0||h.indexOf('<svg class="axolotl cheer')<0)throw new Error("lesson completion screen broken");
 if(h.indexOf(l1n?"startNew('L01')":"openLesson(\x27L02\x27)")<0||h.indexOf(esc(t("lsn.next")))<0)throw new Error("completion must give a next step");
 S.cards={};renderPanel();if(V_().indexOf("Continue Lesson 2")<0||V_().indexOf("openLesson(\x27L02\x27)")<0)throw new Error("after L01 the home button must say Continue Lesson 2");
 /* review session end also gives a next step */
 Q=[];QI=0;showCard();if(V_().indexOf("Continue Lesson 2")<0)throw new Error("end of a review session must offer the next step");
 S.lessonsDone=[];S.cards={};S.days={};
 /* lesson screen: icon + word self-check, answer feedback badge never colour-only */
 renderLesson("L01");h=V_();
 if(h.indexOf("lsnCheck(this,\x27ok\x27")<0||h.indexOf("lsnCheck(this,\x27bad\x27")<0)throw new Error("lesson self-check buttons missing");
 if(fbBadge("ok").indexOf("#i-check")<0||fbBadge("ok").indexOf(">"+t("fb.ok")+"<")<0||fbBadge("bad").indexOf("#i-x")<0||fbBadge("bad").indexOf(">"+t("fb.bad")+"<")<0)throw new Error("feedback badge must carry an icon AND a word");
 /* effects: haptic + sound respect the Settings toggles */
 var vib=0;navigator.vibrate=function(){vib++};UI.fx=true;UI.sound=false;feedback("ok");feedback("bad");
 if(vib!==2)throw new Error("feedback should vibrate when effects are on");
 UI.fx=false;feedback("ok");if(vib!==2)throw new Error("effects off must silence the haptic tap");UI.fx=true;delete navigator.vibrate;
 /* settings: new toggles saved to orale_ui, not orale_v1 */
 UI.game=false;UI.fx=false;UI.sound=true;UI.theme="dark";saveUI();var u=loadUI();if(u.game||u.fx||!u.sound||u.theme!=="dark")throw new Error("UI prefs round trip failed");
 UI=Object.assign({},UI_DEFAULT);saveUI();
 openSettings();var sm=M_();["st-lang","st-theme","st-game","st-fx","st-sound"].forEach(function(id){if(sm.indexOf(id)<0)throw new Error("settings missing "+id)});closeModal();
 /* first run: a 3-card intro, skippable, ending at Lesson 1 */
 UI.intro=false;showIntro();if(M_().indexOf(esc(t("intro.1.t")))<0)throw new Error("intro card 1 missing");
 INTROI=1;introCard();if(M_().indexOf(esc(t("intro.2.t")))<0)throw new Error("intro card 2 missing");
 INTROI=2;introCard();if(M_().indexOf(esc(t("intro.3.t")))<0||M_().indexOf("introGo()")<0)throw new Error("intro card 3 missing");
 INTROI=0;introCard();if(M_().indexOf("introSkip()")<0)throw new Error("intro must be skippable");
 introSkip();if(!UI.intro||!loadUI().intro)throw new Error("intro skip must be remembered");
 UI=Object.assign({},UI_DEFAULT);UI.intro=true;saveUI();S.lessonsDone=[];
})();
/* --- Design refresh, phase 2: 4 tabs + More, greeting, bilingual answer words, tour, Anselmo, no leftover Spanish interface --- */
(function(){
 var V_=function(){return document.querySelector("#view").innerHTML};
 UI.lang="en";renderNav();var nv=document.querySelector("#nav").innerHTML;
 if(nv.split("<button").length-1!==4)throw new Error("the bottom nav must have exactly 4 tabs");
 ["today","lessons","review","more"].forEach(function(k){if(nv.indexOf(TXT.en["nav."+k])<0)throw new Error("nav tab missing: "+k)});
 ["Arena","Codex","Cantina"].forEach(function(w){if(nv.indexOf(">"+w)>=0)throw new Error(w+" must live under More, not in the nav")});
 if(!MORE_VIEWS.every(function(v){return navOn("more",v)===true})||navOn("more","panel"))throw new Error("More must stay highlighted inside Arena/Codex/Cantina only");
 renderMore();var mv=V_();
 ["go('arena')","go('codex')","go('cantina')","openSettings()","openTutorial()","showIntro()"].forEach(function(x){if(mv.indexOf(x)<0)throw new Error("More is missing "+x)});
 [TXT.en["more.arena.d"],TXT.en["more.codex.d"],TXT.en["more.cantina.d"]].forEach(function(x){if(mv.indexOf(esc(x))<0)throw new Error("More subtitle missing: "+x)});
 /* Audio check: listed under More, own storage key, flags toggle and copy */
 if(mv.indexOf("go('audiocheck')")<0)throw new Error("More is missing Audio check");
 if(!navOn("more","audiocheck"))throw new Error("More must stay highlighted inside Audio check");
 if(FLAG_KEY==="orale_v1"||FLAG_KEY===UI_KEY)throw new Error("audio flags need their own localStorage key");
 if(AUDIO_CHECK.length<200||AUDIO_CHECK.filter(function(r){return r[3]===0}).length<10||AUDIO_CHECK[0][3]!==0)throw new Error("AUDIO_CHECK must list the flagged lines first");
 var rawBefore=localStorage.getItem(KEY);go("audiocheck");var ach=V_();
 if(ach.indexOf("acFlag('"+AUDIO_CHECK[0][0]+"')")<0||ach.indexOf("acPlay('"+AUDIO_CHECK[0][0]+"',true)")<0||ach.indexOf("acCopy()")<0)throw new Error("Audio check rows need play, slow and Sounds wrong controls and a Copy button");
 AFLAGS={};acFlag(AUDIO_CHECK[0][0]);acFlag(AUDIO_CHECK[5][0]);
 if(JSON.parse(localStorage.getItem(FLAG_KEY)).ids.length!==2||!audioFlagged("audio/slow/"+AUDIO_CHECK[0][0]+".mp3"))throw new Error("flags not stored under their own key");
 if(flagsText().split(String.fromCharCode(10)).length!==3||flagsText().indexOf(AUDIO_CHECK[0][0]+" | "+AUDIO_CHECK[0][1])<0)throw new Error("Copy my flags text wrong: "+flagsText());
 if(localStorage.getItem(KEY)!==rawBefore)throw new Error("orale_v1 must not change when flags change");
 acFlag(AUDIO_CHECK[5][0]);if(flagCount()!==1)throw new Error("flag toggle off failed");AFLAGS={};saveFlags();
 /* Sounds wrong: a flagged recording is not played, the device voice is used; Reset flags brings it back */
 var fk=Object.keys(AUDIO_MAP)[0],fp=AUDIO_MAP[fk],fau=[],ftts=0,fA=global.Audio,fSp=speechSynthesis.speak,fSlow=S.slow;
 global.Audio=function(u){fau.push(u);this.play=function(){};this.pause=function(){}};speechSynthesis.speak=function(){ftts++};S.slow=false;AFLAGS={};
 speak(fk);if(fau.length!==1||fau[0]!==fp||ftts!==0)throw new Error("unflagged line must play its recording");
 AFLAGS[audioId(fp)]=1;speak(fk);if(fau.length!==1||ftts!==1)throw new Error("a line flagged Sounds wrong must use the device voice, not its recording");
 S.slow=true;speak(fk);if(fau.length!==1||ftts!==2)throw new Error("a flagged line must not play its slow recording either");
 openSettings();var M2=document.querySelector("#modal-root").innerHTML;if(M2.indexOf(esc(t("set.flags.note")))<0||M2.indexOf("resetFlags()")<0)throw new Error("Settings needs the flags note and a Reset flags button");
 resetFlags();if(flagCount()!==0||JSON.parse(localStorage.getItem(FLAG_KEY)).ids.length!==0)throw new Error("Reset flags must clear the stored flags");
 S.slow=false;speak(fk);if(fau.length!==2)throw new Error("after Reset flags the recording must play again");
 global.Audio=fA;speechSynthesis.speak=fSp;S.slow=fSlow;closeModal();
 /* greeting: no name until the user sets one; the saved default "Escudero" is never used */
 var nm=S.name;S.name="Escudero";renderPanel();var g0=V_();
 if(g0.indexOf("Escudero")>=0||g0.indexOf("Good ")<0||userName()!=="")throw new Error("the default name Escudero must not appear in the greeting");
 S.name="Ana";renderPanel();if(V_().indexOf(", Ana.")<0)throw new Error("a chosen name must appear in the greeting");S.name=nm;
 /* answer words: Correct / Not quite with the Spanish word small beneath; options get the words too */
 var okb=fbBadge("ok"),nob=fbBadge("bad");
 if(okb.indexOf(">Correct<")<0||okb.indexOf(">Correcto<")<0||okb.indexOf("<small")<0||nob.indexOf(">Not quite<")<0||nob.indexOf(">"+TXT.es["fb.bad"]+"<")<0)throw new Error("fbBadge: English word with the Spanish word small");
 var opt={cls:[],html:"",classList:{add:function(c){this.p.cls.push(c)},p:null},insertAdjacentHTML:function(w,h){this.html+=h}};opt.classList.p=opt;
 markOpt(opt,"ok");if(opt.cls.join()!=="right"||opt.html.indexOf("Correct")<0)throw new Error("a right option must get the word Correct");
 var o2={cls:[],html:"",classList:{add:function(c){o2.cls.push(c)}},insertAdjacentHTML:function(w,h){o2.html+=h}};markOpt(o2,"bad");if(o2.cls.join()!=="wrong"||o2.html.indexOf("Not quite")<0)throw new Error("a wrong option must get the words Not quite");
 /* tour: matches the new tabs, English by default, Spanish when asked */
 openTutorial();if(TUT.length!==9)throw new Error("tour must have 9 pages");
 var all=TUT.map(function(p){return p[0]+" "+p[1]}).join(" ");
 if(/Panel|Estudiar|Estudia/.test(all)||all.indexOf("More")<0||all.indexOf("Today")<0||all.indexOf("Review")<0)throw new Error("tour text must describe the new tabs");
 UI.lang="es";openTutorial();if(TUT[0][0].indexOf("Bienvenido")<0)throw new Error("Spanish tour missing");UI.lang="en";openTutorial();
 /* Anselmo: every line is [English, Spanish]; the bubble shows both, the Spanish one small */
 Object.keys(AN).forEach(function(k){AN[k].forEach(function(m){if(!Array.isArray(m)||!m[0]||!m[1])throw new Error("AN."+k+" lines must be [English, Spanish] pairs")})});
 buddy(pick(AN.win));var bt=document.querySelector("#buddy-txt").innerHTML;if(bt.indexOf("bd-en")<0||bt.indexOf("bd-es")<0)throw new Error("the bubble must show English and a small Spanish line");
 buddy(pick(AN.fail),bi("bs.fail"));
 /* settings: a Replay intro button, and no gear that reads like a sun */
 openSettings();var st=document.querySelector("#modal-root").innerHTML;if(st.indexOf("showIntro()")<0||st.indexOf(esc(t("set.replay")))<0)throw new Error("Settings needs a Replay intro button");closeModal();
 if(renderHeader.toString().indexOf("gear")>=0)throw new Error("the settings icon must not be the old gear");
 /* nothing of the old Spanish interface is left on the remaining screens (content words are not interface) */
 var OLD=["Volver","Escuchar","Siguiente","Anterior","Repasar","Aprender","Pelear","Fase ","Cabina","Ajustes","Confirmar","Reiniciar","Descartar","Panel","Estudiar"];
 var scan=function(name,fn){fn();var h=V_().replace(/<small lang="es">.*?<[/]small>/g,"");OLD.forEach(function(w){if(h.indexOf(w)>=0)throw new Error(name+" still has Spanish interface text: "+w)})};
 S.week=26;S.lessonsDone=[];
 scan("Arena",renderArena);scan("Bosses",renderBossList);scan("Skill tree",renderSkillTree);scan("Review hub",renderLearn);scan("More",renderMore);
 scan("Codex",renderCodex);
 ["jerga","dichos","trampas","gratis","datos","media"].forEach(function(tb){CTAB=tb;scan("Cantina "+tb,renderCantina)});CTAB="jerga";
 scan("Stories",renderStoryList);scan("Dialogues",renderDlgList);scan("Shadow booth",shadowCard);
 scan("Conjugation",function(){startConj()});scan("Analytics",function(){ADEMO=null;renderAnalytics()});ADEMO=null;
 scan("Today",renderPanel);
 /* Spanish interface still works end to end on the same screens */
 UI.lang="es";["renderArena","renderBossList","renderSkillTree","renderCodex","renderCantina","renderMore","renderStoryList","renderDlgList","shadowCard","renderAnalytics","renderPanel","renderLearn"].forEach(function(fn){global[fn]?global[fn]():eval(fn+"()")});
 if(V_().length<100)throw new Error("Spanish interface renders nothing");
 UI=Object.assign({},UI_DEFAULT);UI.intro=true;saveUI();S.week=1;
})();
/* --- Atlas cards (lesson recall items) in the review scheduler --- */
(function(){
 var sv={w:S.week,c:S.cards,m:S.miss,d:S.lessonsDone,t:S.atlasText,r:S.atlasRetired,days:S.days};
 S.week=26;S.cards={};S.miss={};S.lessonsDone=[];S.atlasText={};S.atlasRetired=[];S.days={};
 var l1=ATLAS_ALL.filter(function(c){return c.lesson==="L01"}),n1=LESSONS[0].recall.length;
 if(!ATLAS_ALL.length||ATLAS_ALL.some(function(c){return c.cat!=="Atlas"||!/^sa:L[0-9][0-9]:r[0-9][0-9]$/.test(c.id)||BYID[c.id]!==c}))throw new Error("Atlas cards: id/category/BYID broken");
 if(ATLAS_SKIPPED.length+ATLAS_ALL.length!==LESSONS.reduce(function(a,L){return a+L.recall.length},0))throw new Error("every recall item is either an Atlas card or logged as skipped");
 if(l1.length+ATLAS_SKIPPED.filter(function(s){return /^sa:L01:/.test(s[0])}).length!==n1)throw new Error("L01 recall accounting");
 /* duplicates of legacy cards are skipped; the rest are kept */
 if(ATLAS_ALL.some(function(c){return DECK.some(function(d){return atlasNorm(d.es)===atlasNorm(c.es)})}))throw new Error("an Atlas card duplicates a legacy card");
 if(!ATLAS_SKIPPED.some(function(s){return s[1]==="Hola"&&s[2]==="voc.hola"}))throw new Error("L01 'Hola' must be skipped as the legacy card voc.hola");
 /* out of every game/heatmap/category path */
 if(DECK.some(function(c){return c.atlas})||unlocked().some(function(c){return c.atlas})||knownCards().some(function(c){return c.atlas}))throw new Error("Atlas cards must not be in DECK/unlocked/known (games, heatmap, categories)");
 /* before a lesson is done: nothing */
 if(newCards().some(function(c){return c.atlas})||dueCards().some(function(c){return c.atlas}))throw new Error("Atlas cards must stay out of the scheduler until the lesson is marked done");
 lessonToggleDone("L01");
 var nw=newCards().filter(function(c){return c.atlas});
 if(nw.length!==l1.length||nw.some(function(c){return c.lesson!=="L01"}))throw new Error("marking L01 done must add exactly L01's Atlas cards to the new pile");
 /* daily new-card limit still applies, and it counts Atlas cards */
 S.days={};startNew();if(!(Q.length>0&&Q.length<=15))throw new Error("startNew must respect the 15/day limit");
 var d0=day();d0.nw=14;startNew();if(Q.length!==1)throw new Error("with 14 new cards taken today only 1 more is allowed");
 d0.nw=0;
 Q=[nw[0]];QMODE="new";QI=0;showCard();if(document.querySelector("#view").innerHTML.indexOf("Atlas")<0)throw new Error("review card must show the Atlas category");
 if(day().nw!==1)throw new Error("an Atlas card must count toward the daily new-card limit");
 ans(2);var id=nw[0].id;
 if(!S.cards[id]||S.atlasText[id]!==atlasNorm(nw[0].es))throw new Error("grading an Atlas card must store its state and text");
 if(newCards().some(function(c){return c.id===id}))throw new Error("a graded Atlas card is no longer new");
 S.cards[id].due=Date.now()-1;if(!dueCards().some(function(c){return c.id===id}))throw new Error("a due Atlas card must be in the review queue");
 if(buildReviewCSV(S).indexOf(id+",")<0)throw new Error("Atlas reviews must be exported in the CSV log");
 renderPanel();renderLearn();renderAnalytics();startRepair();
 /* un-marking hides the cards but keeps their schedule; re-marking brings it back */
 lessonToggleDone("L01");if(dueCards().some(function(c){return c.atlas})||newCards().some(function(c){return c.atlas})||!S.cards[id])throw new Error("un-marking must hide Atlas cards and keep their state");
 lessonToggleDone("L01");if(!dueCards().some(function(c){return c.id===id}))throw new Error("re-marking must restore the Atlas schedule");
 /* ids are the data's permanent ids: every card id is its recall item's id, and a schedule follows the id (an edited text keeps it) */
 if(ATLAS_ALL.some(function(c){return !LESSONS.some(function(L){return L.recall.some(function(r){return r.id===c.id&&r.es===c.es})})}))throw new Error("Atlas card ids must be the data's recall ids");
 if(ATLAS_ALL.some(function(c){return "pos" in c})||typeof atlasReconcile!=="undefined")throw new Error("position-id fallback must be gone");
 S.week=sv.w;S.cards=sv.c;S.miss=sv.m;S.lessonsDone=sv.d;S.atlasText=sv.t;S.atlasRetired=sv.r;S.days=sv.days;Q=[];
})();
/* --- Post-lesson sessions start with that lesson's own recall cards (Atlas), never an older-deck card first --- */
(function(){
 var sv={w:S.week,c:S.cards,m:S.miss,d:S.lessonsDone,t:S.atlasText,days:S.days,cr:S.created};
 function reset(){S.week=26;S.cards={};S.miss={};S.lessonsDone=[];S.atlasText={};S.days={}}
 function view(){return document.querySelector("#view").innerHTML}
 function fail(m){throw new Error("post-lesson session: "+m)}
 /* every session that starts after a lesson is done must open on, and consist of, that lesson's cards; run many times because the old code shuffled */
 function mustStartWithLesson(lid,label){
  var own=ATLAS_ALL.filter(function(c){return c.lesson===lid&&!S.cards[c.id]}).map(function(c){return c.id}).sort();
  if(!own.length)fail(label+": "+lid+" has no recall cards to test with");
  if(!newCards().some(function(c){return !c.atlas}))fail(label+": the test needs older-deck new cards to be available");
  for(var i=0;i<30;i++){
   S.days={};
   if(label==="completion")startNew(lid);else startNew();
   if(!Q.length)fail(label+": empty session");
   if(!Q[0].atlas||Q[0].lesson!==lid)fail(label+": first card is "+Q[0].id+", not a "+lid+" recall card");
   if(Q.some(function(c){return !c.atlas||c.lesson!==lid}))fail(label+": the session holds a non-"+lid+" card before More cards");
   if(Q.map(function(c){return c.id}).sort().join()!==own.slice(0,15).join())fail(label+": the session must be exactly "+lid+"'s unlearned recall cards")}
 }
 reset();lessonToggleDone("L01");lessonToggleDone("L02");
 /* the lesson-complete button, the Review button and the Today button all go through startNew; the newest done lesson comes first */
 renderLessonComplete("L02");if(view().indexOf("startNew(\x27L02\x27)")<0)fail("the lesson-complete button must call startNew('L02')");
 mustStartWithLesson("L02","completion");
 mustStartWithLesson("L02","review/today");
 /* finish L02's cards: the end screen offers More cards; nothing from the older deck was shown before that */
 S.days={};startNew("L02");var n2=Q.length,ids=Q.map(function(c){return c.id});
 for(var k=0;k<n2;k++){if(!Q[QI].atlas||Q[QI].lesson!=="L02")fail("card "+(k+1)+" is not an L02 card");ans(2)}
 if(view().indexOf("moreCards()")<0)fail("the end of a lesson session must offer a More cards button");
 if(S.cards[ids[0]]===undefined)fail("graded lesson cards must be saved");
 /* More cards, and only then, adds older-deck cards (never L02's own, already learned) */
 moreCards();if(!Q.length||Q.some(function(c){return c.atlas&&c.lesson==="L02"}))fail("More cards must add older cards");
 if(Q.length>Math.max(0,15-n2))fail("More cards must respect the 15 a day limit");
 /* L02 learned: the next lesson's cards (L01) come first, then the old deck */
 S.days={};startNew();if(!Q[0].atlas||Q[0].lesson!=="L01")fail("with L02 learned, L01's cards come next");
 /* a recall id never changes */
 if(ids.some(function(id){return !/^sa:L02:r[0-9][0-9]$/.test(id)||!BYID[id]}))fail("recall ids must stay sa:Lnn:rnn");
 /* no lesson done: the old behaviour (no lesson cards, no More cards button) */
 reset();S.days={};startNew();if(!Q.length||Q.some(function(c){return c.atlas}))fail("with no lesson done there are no Atlas cards");
 if(view().indexOf("moreCards()")>=0)fail("no More cards button outside a lesson session");
 /* --- Home: plan, ring and next step stay visible; rewards go in a collapsed section for the first 7 days --- */
 reset();var d0=new Date();
 function ago(n){var x=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-n);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")}
 function rw(h){var a=h.indexOf('<details class="rewards"');if(a<0)return null;var b=h.indexOf("</details>",a),tag=h.slice(a,h.indexOf(">",a));return{all:h.slice(a,b+10),isOpen:(" "+tag.slice(8).split('"').filter(function(x,i){return i%2===0}).join("")+" ").indexOf(" open ")>=0}}
 S.created=ago(0);renderPanel();var h1=view(),w1=rw(h1);
 if(!w1)fail("Home needs a Progress and rewards <details class=rewards>");
 if(w1.isOpen)fail("Progress and rewards must be collapsed on day 1");
 if(w1.all.indexOf("Progress and rewards")<0||w1.all.indexOf("Progreso y recompensas")<0)fail("rewards section needs the English label and the Spanish name");
 ["quest","chest","ach-chips","rw-level","rw-xp"].forEach(function(k){if(w1.all.indexOf('data-rw="'+k+'"')<0)fail("rewards section is missing "+k)});
 ["next-card","daystrip",'plan"'].forEach(function(k){if(h1.indexOf(k)<0)fail("Home must keep "+k+" visible");if(w1.all.indexOf(k)>=0)fail(k+" must not be inside the rewards section")});
 if(h1.replace(w1.all,"").indexOf('data-rw=')>=0)fail("rewards content must live only inside the collapsed section");
 S.created=ago(6);renderPanel();if(rw(view()).isOpen)fail("still collapsed on day 7");
 S.created=ago(7);renderPanel();if(!rw(view()).isOpen)fail("open from day 8");
 UI.lang="es";S.created=ago(0);renderPanel();if(view().indexOf("Progreso y recompensas")<0)fail("Spanish interface lost the section");UI=Object.assign({},UI_DEFAULT);UI.intro=true;saveUI();
 /* --- 2.5.0: day-1 warm-up is a neutral skip, never a green Done --- */
 function step1(h){var a=h.indexOf('<li class="plan-step'),b=h.indexOf("</li>",a);return h.slice(a,b)}
 reset();S.created=ago(0);S.stats.reviews=0;renderPanel();var s1=step1(view());
 if(s1.indexOf("is-skip")<0||s1.indexOf("Nothing due today, skip")<0)fail("day 1 with no cards due must show the neutral skip state");
 if(s1.indexOf("is-done")>=0||s1.indexOf("state ok")>=0||s1.indexOf("Done")>=0)fail("the skip state must not look like Done");
 S.stats.reviews=5;renderPanel();if(step1(view()).indexOf("is-done")<0)fail("after real reviews, nothing due is a genuine Done");
 S.stats.reviews=0;UI.lang="es";renderPanel();if(step1(view()).indexOf("Nada pendiente hoy, omítelo")<0)fail("Spanish skip text missing");UI.lang="en";
 /* --- 2.5.0: Progress and rewards: English names, the Spanish name small beneath (achievements, level, chest, missions) --- */
 reset();S.created=ago(0);S.xp=0;renderPanel();var rw2=rw(view()).all;
 ACH.forEach(function(a){if(rw2.indexOf(esc(ACH_EN[a[0]]))<0)fail("achievement "+a[0]+" has no English name");if(rw2.indexOf(esc(a[1]))<0)fail("achievement "+a[0]+" lost its Spanish name");if(ACH_EN[a[0]]===a[1])fail("achievement "+a[0]+" English name equals Spanish")});
 if(rw2.indexOf('<span class="rw-en">First Words</span><small class="rw-es" lang="es">Primeras Palabras</small>')<0)fail("achievement chip must be English with the Spanish name small beneath");
 if(rw2.indexOf("Level 1 · Pilgrim")<0||rw2.indexOf("Nivel 1 · Peregrino")<0)fail("level must show the English rank with the Spanish one beneath");
 ["Daily chest","Cofre del día","Today's missions","Misiones de hoy"].forEach(function(k){if(rw2.indexOf(k)<0)fail("rewards section lost "+k)});
 /* --- 2.5.0: iPhone Safari install tip: only on iPhone/iPad Safari, not installed, until dismissed --- */
 var UA_SAFARI="Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
 if(!iosSafariBrowser(UA_SAFARI)||iosSafariBrowser(UA_SAFARI+" CriOS/120")||iosSafariBrowser("Mozilla/5.0 (Linux; Android 14) Chrome/120")||iosSafariBrowser("Mozilla/5.0 (Windows NT 10.0) Chrome/120"))fail("iosSafariBrowser must be true for iPhone Safari only");
 var nav0=global.navigator;function setNav(o){Object.defineProperty(global,"navigator",{value:o,configurable:true,writable:true})}setNav({userAgent:UA_SAFARI});UI.iosTip=false;reset();S.created=ago(0);renderPanel();
 if(view().indexOf('id="ios-tip"')<0||view().indexOf("Add to Home Screen so your progress is kept safe")<0)fail("iPhone Safari, not installed: the tip must show "+showIosTip()+" "+UI.iosTip+" "+navigator.userAgent+" "+installedApp()+view().slice(0,200));
 setNav({userAgent:UA_SAFARI,standalone:true});renderPanel();if(view().indexOf("ios-tip")>=0)fail("no tip when launched from the Home Screen");
 setNav({userAgent:UA_SAFARI});dismissIosTip();if(!UI.iosTip||JSON.parse(localStorage.getItem(UI_KEY)).iosTip!==true)fail("dismissing the tip must be remembered in orale_ui");renderPanel();if(view().indexOf("ios-tip")>=0)fail("dismissed tip must not come back");
 setNav({userAgent:"Mozilla/5.0 (Windows NT 10.0) Chrome/120"});UI.iosTip=false;renderPanel();if(view().indexOf("ios-tip")>=0)fail("no tip off iOS");setNav(nav0);UI.iosTip=true;
 /* --- 2.5.0: the rating hint is shown in the first session that has rating buttons, once --- */
 reset();UI.rateHint=false;var c0=DECK[0];Q=[c0,DECK[1]];QI=0;QMODE="rev";showCard();
 if(view().indexOf('id="rate-hint"')<0||view().indexOf("Again: I forgot it.")<0)fail("first session must show the rating hint");
 if(view().indexOf("rate-hint")>view().indexOf("srs-btns"))fail("the hint goes above the rating buttons");
 if(JSON.parse(localStorage.getItem(UI_KEY)).rateHint!==true)fail("rating hint seen flag must be stored in orale_ui");
 QI=1;showCard();if(view().indexOf('id="rate-hint"')<0)fail("the hint stays for the rest of the first session");
 closeRateHint();QI=0;showCard();if(view().indexOf("rate-hint")>=0)fail("a closed hint must not come back in the same session");
 Q=[c0];QI=0;showCard();if(view().indexOf("rate-hint")>=0)fail("the hint must not show in a later session");
 UI.rateHint=false;Q=[c0];QI=0;showCard();Q=[c0];QI=0;showCard();UI.rateHint=true;
 /* --- 2.5.0: Anselmo speaks at most once a day, in the page flow (never over the plan or the main button) --- */
 var shown=0,bd=document.querySelector("#buddy");bd.classList={add(){shown++},remove(){}};
 UI.buddyDay="";buddy(["First","Primero"]);buddy(["Second","Segundo"]);buddy(pick(AN.win));
 if(shown!==1)fail("Anselmo must show once per day at most, showed "+shown);if(UI.buddyDay!==today()||JSON.parse(localStorage.getItem(UI_KEY)).buddyDay!==today())fail("the day Anselmo spoke must be stored in orale_ui");
 UI.buddyDay=ago(1);buddy(["Next day","Otro día"]);if(shown!==2)fail("Anselmo may speak again on a new day");
 bd.classList={add(){},remove(){},toggle(){}};UI.buddyDay=today();
 (function(){var css=require("fs").readFileSync(require("path").join(__dirname,"..","src","style.css"),"utf8"),idx=require("fs").readFileSync(require("path").join(__dirname,"..","src","index.html"),"utf8");
  var rule=/#buddy\\{[^}]*\\}/.exec(css)[0];if(/position:\\s*fixed|position:\\s*absolute/.test(rule))fail("the bubble must not float over the page");
  var bx=/#buddy \\.bx\\{[^}]*\\}/.exec(css)[0],wh=/width:(\\d+)px;height:(\\d+)px/.exec(bx);if(!wh||+wh[1]<44||+wh[2]<44)fail("Anselmo's close button must be at least 44x44");
  if(idx.indexOf('id="buddy"')>idx.indexOf('id="view"'))fail("the bubble sits above the page content, not below it")})();
 S.week=sv.w;S.cards=sv.c;S.miss=sv.m;S.lessonsDone=sv.d;S.atlasText=sv.t;S.days=sv.days;S.created=sv.cr;Q=[];
})();
/* --- S6 Story Mode --- */
if(ST.length!==6)throw new Error("ST must have exactly 6 stories");
S.week=3;if(storyUnlocked().length!==0)throw new Error("no story should be unlocked before week 4");
S.week=4;if(storyUnlocked().length<1)throw new Error("story 1 should unlock at week 4");
S.week=26;if(storyUnlocked().length!==ST.length)throw new Error("story unlock frontier broken");
startStories();
if(document.querySelector("#view").innerHTML.indexOf("crónicas")<0&&document.querySelector("#view").innerHTML.indexOf("cr")<0)throw new Error("story list did not render");
storyOpen(0);storyIntro();STQ.pi=0;storyPage();storySpeak(0);
STQ.pi=1;storyPage();
STQ.pi=ST[0].paras.length;storyPage();
if(!(QZ&&QZ.items.length===5))throw new Error("story comprehension check must have 5 questions");
quizAns(QZ.items[0].a,{classList:{add(){}}});
QZ.i=QZ.items.length;quizQ();
if(!(S.stats.story>=1))throw new Error("story stats not tracked");
if(!(S.storyDone||[]).includes(0))throw new Error("storyDone not tracked");
storyOpen(5);storyIntro();STQ.pi=ST[5].paras.length;storyPage();QZ.i=QZ.items.length;quizQ();
if((S.storyDone||[]).indexOf(5)<0)throw new Error("second story not tracked");
if(recSupported())throw new Error("recSupported should be false with no mediaDevices stub (matches the real file:// fallback path)");
recReset();recDiscard();startShadow();
global.MediaRecorder=function(stream,opts){this.mimeType=(opts&&opts.mimeType)||"";this.start=()=>{};this.stop=function(){if(this.onstop)this.onstop()}};
MediaRecorder.isTypeSupported=()=>true;
URL.createObjectURL=()=>"blob:mock";URL.revokeObjectURL=()=>{};
global.Audio=function(u){this.src=u;this.play=()=>{}};
navigator.mediaDevices={getUserMedia:()=>Promise.resolve({getTracks:()=>[{stop(){}}]})};
if(!recSupported())throw new Error("recSupported should detect the mocked MediaRecorder");
shadowCard();recStart();recDiscard();recReset();
memoryRaid(true);openChest();
/* --- S8 Analytics v2 --- */
if(!Array.isArray(S.log)||S.log.length<3)throw new Error("review log not recording (expected >=3 entries from earlier grades)");
if(!S.log.every(r=>Array.isArray(r)&&r.length===3&&typeof r[0]==="number"))throw new Error("review log entry shape broken");
renderAnalytics();
if(!weekHeatmap(S).includes('class="hm"'))throw new Error("week heatmap broken");
if((weekHeatmap(S).match(/class="cell/g)||[]).length!==26)throw new Error("heatmap must have 26 week cells");
const pj=hoursProjection(S);if(typeof pj.note!=="string"||typeof pj.eta!=="string")throw new Error("hours projection broken");
const csv=buildReviewCSV(S).trim().split("\\n");
if(csv[0]!=="fecha,tarjeta_id,espanol,ingles,calificacion")throw new Error("CSV header broken");
if(csv.length!==S.log.length+1)throw new Error("CSV row count mismatch");
if(!/^\\d{4}-\\d{2}-\\d{2},[a-z]+\\.[a-z0-9~-]+,/.test(csv[1]))throw new Error("CSV row format broken");
exportReviewCSV();
analyticsDemo();if(!ADEMO)throw new Error("demo data path did not activate");
if(!(ADEMO.log.length>200&&Object.keys(ADEMO.cards).length>100))throw new Error("demo seed too small to exercise charts");
renderAnalytics();drawRetention(ADEMO);drawDueLoad(ADEMO);
analyticsDemo();if(ADEMO)throw new Error("demo toggle-off broken");
if(S.log.length>4500)throw new Error("log prune not applied");
openTutorial();TUTI=TUT.length-1;tutPage();tutDone();
if(!S.tut)throw new Error("tutorial flag not set");
/* --- backup/persistence (fork) --- */
if(persistStorage()!==false)throw new Error("persistStorage must be a silent no-op without navigator.storage");
var _pc=0;navigator.storage={persist:()=>{_pc++;return Promise.resolve(true)}};
if(persistStorage()!==true||_pc!==1)throw new Error("persistStorage must call navigator.storage.persist()");
var _dl=null;URL.createObjectURL=function(b){_dl=b;return "blob:mock"};exportData();
if(!_dl||_dl.type!=="application/json")throw new Error("exportData must build a JSON Blob download");
/* --- export / import round trip (2.5.0): the file is an envelope round the unchanged orale_v1 save; import = check, confirm, then replace --- */
(function(){var eq=require("assert").deepStrictEqual,RB=global.Blob,text=null,loc=global.location,keep=JSON.parse(JSON.stringify(S));
 global.Blob=function(parts,o){text=parts.join("");return new RB(parts,o)};global.location={reload(){global.__reloaded=(global.__reloaded|0)+1}};
 try{
 S=migrate({xp:4242,pesos:77,streak:3,cards:{"voc.hola":{e:2.6,iv:9,reps:4,lapses:1,due:1700000000000}},miss:{"voc.hola":2},lessonsDone:["L01","L02"],days:{"2026-01-02":{min:12,rev:3,game:0,shadow:0,nw:1,chest:false,conj:0,dlg:0,story:0}},stats:{reviews:12,games:0,shadow:0,tests:0,conj:0,dlg:0,story:0},name:"Ana"});
 var orig=JSON.parse(JSON.stringify(S));
 URL.createObjectURL=function(){return "blob:mock"};exportData();
 var file=JSON.parse(text);
 if(file.format!=="orale-progress"||file.exportVersion!==1||file.schema!==SCHEMA||file.app!==APP_VERSION||!file.exportedAt)throw new Error("export envelope must carry format, exportVersion, schema, app and date");
 eq(file.data,orig);if(file.data.schema!==3)throw new Error("orale_v1 schema number must not change");
 eq(Object.keys(file.data).sort(),Object.keys(fresh()).sort());
 /* change progress on the device, then import the file */
 S.xp=1;S.cards={};S.lessonsDone=[];saveNow();var before=localStorage.getItem(KEY);global.__reloaded=0;
 importText(text);
 if(!PENDING_IMPORT||S.xp!==1||global.__reloaded)throw new Error("import must stop at a confirm step and change nothing yet");
 var mh=document.querySelector("#modal-root").innerHTML;if(mh.indexOf("importApply()")<0||mh.indexOf("importCancel()")<0||mh.indexOf("4242")<0)throw new Error("confirm step needs Replace and Cancel buttons and the file's summary");
 importCancel();if(PENDING_IMPORT||S.xp!==1||global.__reloaded)throw new Error("Cancel must leave progress alone");
 importText(text);importApply();
 if(!global.__reloaded)throw new Error("a confirmed import reloads the app");
 eq(S,orig);eq(JSON.parse(localStorage.getItem(KEY)),orig);
 if(localStorage.getItem(PREIMPORT_KEY)!==before)throw new Error("the progress being replaced must be kept as a safety copy");
 /* the checks */
 function rejects(txt,why){global.__reloaded=0;PENDING_IMPORT=null;S.xp=orig.xp;var r=parseImport(txt);if(r.ok||r.why!==why)throw new Error("parseImport must reject with "+why+": "+txt.slice(0,50)+" got "+JSON.stringify(r).slice(0,60));importText(txt);if(PENDING_IMPORT||global.__reloaded)throw new Error("a rejected file must not reach the confirm step")}
 rejects("not json","bad");rejects("[1,2]","bad");rejects("123","bad");
 rejects(JSON.stringify({format:"orale-progress",exportVersion:99,data:orig}),"newer");
 rejects(JSON.stringify({format:"orale-progress",exportVersion:1,data:Object.assign({},orig,{schema:SCHEMA+1})}),"newer");
 rejects(JSON.stringify(Object.assign({},orig,{schema:SCHEMA+1})),"newer");
 rejects(JSON.stringify({format:"something-else",exportVersion:1,data:orig}),"foreign");
 rejects(JSON.stringify({hello:"world"}),"foreign");
 rejects(JSON.stringify({format:"orale-progress",exportVersion:1,data:Object.assign({},orig,{cards:[1]})}),"bad");
 /* an old bare backup (the save object alone, even from before schema 1) still imports */
 var bare=parseImport(JSON.stringify(orig));if(!bare.ok)throw new Error("an old bare backup must still import");
 var legacy=parseImport(JSON.stringify({xp:777}));if(!legacy.ok||migrate(legacy.data).xp!==777)throw new Error("a minimal old save must still import");
 importText(JSON.stringify({xp:777}));importApply();if(S.xp!==777||!global.__reloaded)throw new Error("bare import must load after confirm");
 }finally{global.Blob=RB;global.location=loc;PENDING_IMPORT=null;S=migrate(keep)}
})();
/* --- Slow toggle: default off, round-trips through Ajustes save --- */
if(S.slow!==false)throw new Error("S.slow must default to false");
var _sv=VOICES;var _els={"#st-name":{value:"X"},"#st-voice":{value:""},"#st-week":{value:"1"},"#st-slow":{checked:true}};var _q=document.querySelector;document.querySelector=function(s){return _els[s]||_q.call(document,s)};
saveSettings();if(S.slow!==true)throw new Error("saveSettings must store the Slow checkbox");
_els["#st-slow"].checked=false;saveSettings();if(S.slow!==false)throw new Error("saveSettings must clear Slow");
document.querySelector=_q;
/* --- S9 Boss Battles & Skill Tree --- */
if(BOSSES.length!==6)throw new Error("boss roster must be 6 (one per phase)");
renderArena();var _av=document.querySelector("#view").innerHTML;if(_av.indexOf("renderBossList")<0||_av.indexOf("renderSkillTree")<0)throw new Error("Arena missing boss/skill-tree launchers");
if(skillTree().length!==5)throw new Error("skill tree must have 5 branches");
renderSkillTree();
S.week=3;if(bossUnlocked(1))throw new Error("boss 1 should be locked before week 4");
S.week=4;if(!bossUnlocked(1))throw new Error("boss 1 should unlock at week 4");
S.week=26;if(!bossUnlocked(6))throw new Error("boss 6 should unlock at week 26");
renderBossList();
startBoss(1);
if(!(BOSS&&BOSS.items.length===10))throw new Error("boss fight must build 10 mixed-skill items");
if(!BOSS.items.every(function(it){return it.opts&&it.opts.length>=2&&it.a>=0}))throw new Error("boss items malformed");
var _g=0;while(BOSS&&BOSS.i<BOSS.items.length&&_g<40){_g++;bossHit(BOSS.items[BOSS.i].a)}
bossEnd();
if(!(S.bossDone||[]).includes(1))throw new Error("boss victory (>=80%) not recorded in bossDone");
if(!S.ach.includes("b1"))throw new Error("phase-1 boss badge (b1) not awarded on victory");
startBoss(2);bossHit(-1);bossHit(-1);bossHit(-1);bossEnd();
if((S.bossDone||[]).includes(2))throw new Error("a lost boss must not be marked defeated");
/* --- S10 PWA --- */
if(typeof pwaInit!=="function")throw new Error("pwaInit missing");
if(pwaInit()!==false)throw new Error("pwaInit must be a silent no-op without serviceWorker support (the file:// double-click path)");
navigator.serviceWorker={register:u=>{global.__swURL=u;return Promise.resolve()}};
global.location={protocol:"https:"};
if(pwaInit()!==true)throw new Error("pwaInit should register on https with serviceWorker support");
if(!/sw\\.js\\?v=/.test(__swURL||""))throw new Error("service worker must be registered version-aware (sw.js?v=APP_VERSION)");
if(!(__swURL||"").includes(APP_VERSION))throw new Error("registered sw version must match APP_VERSION");
global.location={protocol:"file:"};
if(pwaInit()!==false)throw new Error("pwaInit must refuse to register on file://");
console.log("PASS: smoke test (all views, games, SRS, test, story mode, boss battles, skill tree, tutorial, chest, raid, pwa guard)");
`;
/* --- S10 PWA sibling files (node-side static checks) --- */
try{
 const mf=JSON.parse(fs.readFileSync(path.join(__dirname,"..","app","manifest.webmanifest"),"utf8"));
 if(mf.start_url!=="./orale.html"||mf.display!=="standalone")throw new Error("manifest start_url/display wrong");
 const ia=(sz,pu)=>(mf.icons||[]).some(i=>i.sizes===sz+"x"+sz&&i.type==="image/png"&&i.purpose===pu&&fs.existsSync(path.join(__dirname,"..","app",i.src))&&fs.readFileSync(path.join(__dirname,"..","app",i.src)).readUInt32BE(16)===sz);
 if(!ia(192,"any")||!ia(512,"any")||!ia(512,"maskable"))throw new Error("manifest needs real 192 and 512 PNG icons plus a 512 maskable one");
 if(mf.theme_color!=="#1A4B8C")throw new Error("manifest theme_color must be cobalt #1A4B8C");
 const hd=fs.readFileSync(path.join(__dirname,"..","app","orale.html"),"utf8");
 ["apple-mobile-web-app-capable","apple-mobile-web-app-title","apple-mobile-web-app-status-bar-style"].forEach(n=>{if(!hd.includes('name="'+n+'"'))throw new Error("head missing "+n)});
 if(!/rel="apple-touch-icon" href="icons\/apple-touch-icon\.png"/.test(hd)||!hd.includes('name="theme-color" content="#1A4B8C"'))throw new Error("head needs a PNG apple-touch-icon and the cobalt theme-color");
 const swt=fs.readFileSync(path.join(__dirname,"..","app","sw.js"),"utf8");
 mf.icons.filter(i=>/\.png$/.test(i.src)).concat([{src:"icons/apple-touch-icon.png"}]).forEach(i=>{if(!swt.includes('"./'+i.src+'"'))throw new Error("sw.js must precache "+i.src)});
 const sw=fs.readFileSync(path.join(__dirname,"..","app","sw.js"),"utf8");
 new Function(sw); // syntax check only — never executed here
 if(!sw.includes('searchParams.get("v")')||!sw.includes('"orale-v"'))throw new Error("sw.js cache is not version-aware");
 if(!sw.includes("caches.delete"))throw new Error("sw.js must retire old version caches on activate");
 const icon=fs.readFileSync(path.join(__dirname,"..","app","icon.svg"),"utf8");
 if(!icon.includes("<svg")||!icon.includes("viewBox"))throw new Error("icon.svg malformed");
 if(!html.includes('rel="manifest"')||!html.includes('name="theme-color"'))throw new Error("orale.html missing manifest/theme-color head links");
 console.log("PASS: pwa static checks (manifest, sw.js, icon.svg, head links)");
}catch(e){console.error("FAIL:",e.message);process.exit(1)}
try{eval(m[1].replace('"use strict";','')+tests)}catch(e){console.error("FAIL:",e.message);process.exit(1)}
