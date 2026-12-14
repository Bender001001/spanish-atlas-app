/* ================= VIEW: LESSONS (curriculum lessons) =================
   LESSONS is inlined by tools/build.js from curriculum/L<nn>.json (validated there). This file holds NO lesson text:
   only interface words (from TXT) around the data. Every dialogue line carries its own "voice" ("male_mx" | "female_mx") from the data.
   Audio goes through speak() with speakerVoice, so a recording plays only when it was recorded in that voice, else device TTS.
   The only thing saved is S.lessonsDone (ids of lessons marked done); LESSONS itself is defined in 06a-data-lessons.js.
   Screens: the lesson list is a path (the next lesson is the big one); a lesson mixes layouts on purpose (phrase rows, chat bubbles,
   a reveal-and-check listening block, a speaking band); finishing a lesson shows the axolotl and ONE clear next step. */
const LESSON_BANNER="AI-drafted, not yet checked by a native speaker.";
function lessonById(id){return LESSONS.find(l=>l.id===id)}
function lessonDone(id){return (S.lessonsDone||[]).includes(id)}
function lessonSay(id,sec,i){const L=lessonById(id);if(!L||!L[sec]||!L[sec][i])return;const it=L[sec][i];
 if(sec==="dialogue"){const f=it.voice==="female_mx";speak(it.es,DLR,f?1.3:1,dlgVoiceFor(f?1:0),undefined,f?"female":"male")}
 else speak(sec==="listening"?it.script:it.es)}
function lessonToggleDone(id){if(!lessonById(id))return;if(!Array.isArray(S.lessonsDone))S.lessonsDone=[];
 const i=S.lessonsDone.indexOf(id);if(i<0)S.lessonsDone.push(id);else S.lessonsDone.splice(i,1);
 save();renderLesson(id);const n=i<0?ATLAS_ALL.filter(c=>c.lesson===id&&!S.cards[c.id]).length:0;
 toast(i<0?t("lsn.marked")+(n?" · "+t("lsn.cards",{n:n}):""):t("lsn.removed"))}
/* The big "Mark lesson done" button: marks it (once), counts today for the streak, and shows the completion screen with the next step. */
function lessonFinish(id){const L=lessonById(id);if(!L)return;
 if(!lessonDone(id)){if(!Array.isArray(S.lessonsDone))S.lessonsDone=[];S.lessonsDone.push(id);markActive();renderHeader();save()}
 renderLessonComplete(id)}
function openLesson(id){go("lessons");renderLesson(id)}
function startLessons(){go("lessons")}
function lessonBanner(){return '<div class="lesson-banner" role="note">'+esc(LESSON_BANNER)+'</div>'}
/* ---- lesson list: a path; the next lesson is large, the rest are quiet rows ---- */
function renderLessonList(){
 const nx=nextLesson(),doneN=(S.lessonsDone||[]).filter(id=>lessonById(id)).length;
 let h='<h2 class="sect"><small>'+esc(t("lsn.list.kicker"))+'</small>'+esc(t("lsn.list.title"))+'</h2>'+lessonBanner()
  +'<p class="muted" style="margin:10px 0 14px">'+esc(t("lsn.list.count",{n:doneN,m:LESSONS.length}))+'</p><ol class="lpath">';
 LESSONS.forEach(L=>{const done=lessonDone(L.id),next=nx&&nx.id===L.id;
  h+='<li class="lrow'+(done?" is-done":"")+(next?" is-next":"")+'"><button onclick="renderLesson(\''+L.id+'\')" aria-label="'+esc(t("lsn.open"))+': '+esc(L.title)+'">'
   +'<span class="lnum" aria-hidden="true">'+(done?ic("check"):"<span>"+lessonNum(L.id)+"</span>")+'</span>'
   +'<span class="lbody"><span class="lt">'+esc(L.id)+' · '+esc(L.title)+'</span><span class="muted">'+esc(L.goal)+'</span></span>'
   +(done?'<span class="state ok">'+ic("check")+esc(t("lsn.done.chip"))+'</span>':ic("arrow","go"))+'</button></li>'});
 $("#view").innerHTML=h+'</ol>';window.scrollTo(0,0)}
/* ---- one lesson ---- */
function lsnSay(id,sec,i,txt,sub,cls){return '<button class="say '+(cls||"")+'" onclick="lessonSay(\''+id+'\',\''+sec+'\','+i+')" aria-label="'+esc(t("lsn.hear"))+'">'+ic("sound")+'<span class="say-t"><span class="es">'+esc(txt)+'</span>'+(sub?'<span class="muted">'+esc(sub)+'</span>':"")+'</span></button>'}
function lsnCheckRow(id,sec,i){return '<div class="chk-row" data-sec="'+sec+'" data-i="'+i+'"><button class="chk ok" onclick="lsnCheck(this,\'ok\',\''+id+'\')">'+ic("check")+esc(t("lsn.gotit"))+'</button><button class="chk bad" onclick="lsnCheck(this,\'bad\',\''+id+'\')">'+ic("x")+esc(t("lsn.notyet"))+'</button></div>'}
/* self-check after revealing an answer: icon + word (never colour alone), a short animation, a haptic tap, optional sound */
function lsnCheck(btn,kind,id){const row=btn.parentNode,host=row&&row.parentNode;if(!row)return;
 row.innerHTML=fbBadge(kind)+(kind==="bad"?'<button class="chk again" onclick="lessonSay(\''+id+'\',\''+row.dataset.sec+'\','+row.dataset.i+')">'+ic("sound")+esc(t("lsn.again"))+'</button>':"");
 feedback(kind,host)}
function renderLesson(id){const L=lessonById(id);if(!L)return renderLessonList();rpAbort();RP=null;
 const done=lessonDone(L.id),n=lessonNum(L.id),secs=[];
 let h='<div class="lsn-top"><button class="btn sm ghost" onclick="renderLessonList()">'+ic("back")+esc(t("lsn.back"))+'</button>'+(done?'<span class="state ok">'+ic("check")+esc(t("lsn.marked"))+'</span>':"")+'</div>'
  +'<div class="lsn-head"><svg class="tile-strip" aria-hidden="true" focusable="false"><rect width="100%" height="14" fill="url(#pat-tile)"/></svg><span class="kick">'+esc(t("lsn.kicker",{n:n}))+'</span><h1>'+esc(L.title)+'</h1><p class="lead">'+esc(L.goal)+'</p></div>'+lessonBanner();
 const sec=(key,title,hint,body,cls)=>{secs.push([key,title]);return '<section class="lsec '+(cls||"")+'" id="lsn-'+key+'"><h2>'+esc(title)+'</h2>'+(hint?'<p class="muted hint">'+esc(hint)+'</p>':"")+body+'</section>'};
 if((L.think||[]).length)h+=sec("think",t("lsn.think"),"",L.think.map(x=>'<div class="think-i"><p>'+esc(x.prompt)+'</p>'+(x.answer?'<details><summary>'+esc(t("lsn.answer"))+'</summary><p>'+esc(x.answer)+'</p></details>':"")+'</div>').join(""),"think");
 h+=sec("new",t("lsn.new"),t("lsn.new.h"),'<div class="phrases">'+L.new_language.map((x,i)=>lsnSay(L.id,"new_language",i,x.es,x.en,"phrase")).join("")+'</div>');
 h+=sec("dlg",t("lsn.dlg"),t("lsn.dlg.h"),'<div class="chat">'+L.dialogue.map((x,i)=>{const f=x.voice==="female_mx";
  return '<div class="bubble '+(f?"them":"me")+'"><span class="who">'+esc(x.speaker)+' · '+esc(t(f?"lsn.voice.f":"lsn.voice.m"))+'</span>'+lsnSay(L.id,"dialogue",i,x.es,x.en,"line")+'</div>'}).join("")+'</div>');
 const lqI=lqItems(L);
 h+=sec("listen",t("lsn.listen"),"",(lqI.length?'<div class="lq" id="lq"></div>':"")+L.listening.map((x,i)=>Array.isArray(x.choices)?"":'<div class="listen-i">'+lsnSay(L.id,"listening",i,t("lsn.listen.play"),"","play")+'<p class="q">'+esc(x.question)+'</p><details><summary>'+esc(t("lsn.answer"))+'</summary><p>'+esc(x.answer)+'</p><p class="es muted">'+esc(x.script)+'</p></details>'+lsnCheckRow(L.id,"listening",i)+'</div>').join(""));
 h+=sec("recall",t("lsn.recall"),t("lsn.recall.h"),L.recall.map((x,i)=>'<details class="recall-i"><summary>'+esc(x.en)+'</summary>'+lsnSay(L.id,"recall",i,x.es,"","phrase")+lsnCheckRow(L.id,"recall",i)+'</details>').join(""));
 h+='<section class="lsec speak" id="lsn-speak"><h2>'+ic("mic")+esc(t("lsn.speak"))+'</h2><p class="muted hint">'+esc(t("lsn.speak.h"))+'</p><p class="speak-t">'+esc(L.speaking)+'</p>'+(L.roleplay?'<button class="btn big wide rp-open" onclick="rpStart(\''+L.id+'\')">'+ic("mic")+esc(t("rp.btn"))+'</button><div id="rp" aria-live="polite"></div>':"")+'</section>';secs.push(["speak",t("lsn.speak")]);
 /* jump bar (inserted after the header) */
 const jump='<div class="jump" role="group" aria-label="'+esc(t("lsn.steps"))+'">'+secs.map(s=>'<a href="#lsn-'+s[0]+'" onclick="event.preventDefault();var e=document.getElementById(\'lsn-'+s[0]+'\');if(e)e.scrollIntoView()">'+esc(s[1])+'</a>').join("")+'</div>';
 h=h.replace('</p></div>'+lessonBanner(),()=>'</p></div>'+lessonBanner()+jump);
 h+='<div class="lsn-end"><button class="btn big wide" id="lesson-done" aria-pressed="'+done+'" onclick="lessonFinish(\''+L.id+'\')">'+(done?ic("check")+esc(t("lsn.marked")):esc(t("lsn.mark")))+'</button>'
  +(done?'<button class="btn sm ghost" onclick="lessonToggleDone(\''+L.id+'\')">'+esc(t("lsn.unmark"))+'</button>':"")+'</div>';
 $("#view").innerHTML=h;lqStart(id);window.scrollTo(0,0)}
/* ---- completion: axolotl + the next step ---- */
function renderLessonComplete(id){const L=lessonById(id);if(!L)return renderLessonList();
 const cards=ATLAS_ALL.filter(c=>c.lesson===id&&!S.cards[c.id]).length,nx=nextLesson();
 let next;
 if(cards>0)next=['<button class="btn big wide" onclick="startNew(\''+id+'\')">'+esc(t("lsn.next.cards",{n:cards}))+ic("arrow")+'</button>'];
 else if(nx)next=['<button class="btn big wide" onclick="openLesson(\''+nx.id+'\')">'+esc(t("lsn.next.lesson",{n:lessonNum(nx.id)}))+ic("arrow")+'</button>'];
 else next=['<button class="btn big wide" onclick="go(\'panel\')">'+esc(t("lsn.next.home"))+ic("arrow")+'</button>'];
 $("#view").innerHTML='<section class="complete" aria-live="polite"><div class="cm-mascot">'+axolotl("cheer",150)+'</div><span class="state ok">'+ic("check")+esc(t("lsn.complete"))+'</span><h1>'+esc(t("lsn.complete.b",{title:L.title}))+'</h1>'
  +(cards?'<p class="muted">'+esc(t("lsn.cards",{n:cards}))+'</p>':"")
  +'<p class="kick next-k">'+esc(t("lsn.next"))+'</p>'+next.join("")
  +'<button class="btn ghost wide" onclick="go(\'panel\')">'+esc(t("lsn.next.home"))+'</button></section>';
 window.scrollTo(0,0);feedback("ok",$(".cm-mascot"))}
