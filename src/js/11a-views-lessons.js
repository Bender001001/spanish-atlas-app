/* ================= VIEW: LECCIONES (curriculum lessons, read-only) =================
   LESSONS is inlined by tools/build.js from curriculum/L<nn>.json (validated there). This file holds NO lesson text.
   Every dialogue line arrives with a resolved "voice" ("male_mx" | "female_mx"): its own, or the build's speaker table.
   Audio goes through speak() with speakerVoice, so a recording plays only when it was recorded in that voice, else device TTS.
   The only thing saved here is S.lessonsDone (ids of lessons marked done); LESSONS itself is defined in 06a-data-lessons.js. */
const LESSON_BANNER="AI-drafted, not yet checked by a native speaker.";
function lessonById(id){return LESSONS.find(l=>l.id===id)}
function lessonDone(id){return (S.lessonsDone||[]).includes(id)}
function lessonSay(id,sec,i){const L=lessonById(id);if(!L||!L[sec]||!L[sec][i])return;const it=L[sec][i];
 if(sec==="dialogue"){const f=it.voice==="female_mx";speak(it.es,DLR,f?1.3:1,dlgVoiceFor(f?1:0),undefined,f?"female":"male")}
 else speak(sec==="listening"?it.script:it.es)}
function lessonToggleDone(id){if(!lessonById(id))return;if(!Array.isArray(S.lessonsDone))S.lessonsDone=[];
 const i=S.lessonsDone.indexOf(id);if(i<0)S.lessonsDone.push(id);else S.lessonsDone.splice(i,1);
 save();renderLesson(id);const n=i<0?ATLAS_ALL.filter(c=>c.lesson===id&&!S.cards[c.id]).length:0;
 toast(i<0?"Lección marcada como hecha"+(n?" · "+n+" tarjetas nuevas en Estudiar":""):"Marca quitada")}
function lessonBanner(){return '<div class="lesson-banner" role="note">'+esc(LESSON_BANNER)+'</div>'}
function startLessons(){go("learn");renderLessonList()}
function renderLessonList(){
 let h='<h2 class="sect"><small>Estudiar · Lecciones</small>Las lecciones</h2>'+lessonBanner()
  +'<p class="muted" style="margin:10px 0">'+(S.lessonsDone||[]).filter(id=>lessonById(id)).length+' de '+LESSONS.length+' hechas.</p>'
  +'<button class="btn sm ghost" onclick="renderLearn()">← Volver a Estudiar</button>';
 LESSONS.forEach(L=>{h+='<div class="card"><div class="spread"><h3>'+esc(L.id)+' · '+esc(L.title)+'</h3>'+(lessonDone(L.id)?'<span class="chip" style="border-color:var(--mari);color:var(--mari)">✓ hecha</span>':"")+'</div>'
  +'<p class="muted">'+esc(L.goal)+'</p><button class="btn ghost wide" style="margin-top:10px" onclick="renderLesson(\''+L.id+'\')">Abrir lección</button></div>'});
 $("#view").innerHTML=h;window.scrollTo(0,0)}
function renderLesson(id){const L=lessonById(id);if(!L)return renderLessonList();
 const say=(sec,i,txt,sub)=>'<button class="btn ghost wide lsn-say" style="text-align:left;margin-top:6px" onclick="lessonSay(\''+L.id+'\',\''+sec+'\','+i+')" aria-label="Escuchar"><span class="es">▶ '+esc(txt)+'</span>'+(sub?'<br><span class="muted">'+esc(sub)+'</span>':"")+'</button>';
 let h='<h2 class="sect"><small>Lecciones · '+esc(L.id)+'</small>'+esc(L.title)+'</h2>'+lessonBanner()
  +'<div class="grid2" style="margin:10px 0"><button class="btn sm ghost" onclick="renderLessonList()">← Lecciones</button>'
  +'<button class="btn sm '+(lessonDone(L.id)?"":"ghost")+'" id="lesson-done" aria-pressed="'+lessonDone(L.id)+'" onclick="lessonToggleDone(\''+L.id+'\')">'+(lessonDone(L.id)?"✓ Hecha":"Marcar como hecha")+'</button></div>'
  +'<div class="card"><h3>Meta</h3><p>'+esc(L.goal)+'</p></div>';
 if((L.think||[]).length)h+='<div class="card"><h3>Piensa primero</h3>'+L.think.map(t=>'<div style="margin-top:8px"><p>'+esc(t.prompt)+'</p>'+(t.answer?'<details><summary class="muted">Ver respuesta</summary><p>'+esc(t.answer)+'</p></details>':"")+'</div>').join("")+'</div>';
 h+='<div class="card"><h3>Lenguaje nuevo</h3><p class="muted">Toca para escuchar.</p>'+L.new_language.map((x,i)=>say("new_language",i,x.es,x.en)).join("")+'</div>';
 h+='<div class="card"><h3>Diálogo</h3><p class="muted">Cada línea con su voz.</p>'+L.dialogue.map((x,i)=>'<div style="margin-top:8px"><span class="tag">'+esc(x.speaker)+' · '+(x.voice==="female_mx"?"voz de mujer":"voz de hombre")+'</span>'+say("dialogue",i,x.es,x.en)+'</div>').join("")+'</div>';
 h+='<div class="card"><h3>Escucha</h3>'+L.listening.map((x,i)=>'<div style="margin-top:8px">'+say("listening",i,"Escuchar")+'<p>'+esc(x.question)+'</p><details><summary class="muted">Ver respuesta</summary><p>'+esc(x.answer)+'</p><p class="es muted">'+esc(x.script)+'</p></details></div>').join("")+'</div>';
 h+='<div class="card"><h3>Recuerda</h3><p class="muted">Dilo en español antes de abrir.</p>'+L.recall.map((x,i)=>'<details style="margin-top:6px"><summary>'+esc(x.en)+'</summary>'+say("recall",i,x.es)+'</details>').join("")+'</div>';
 h+='<div class="card"><h3>Habla</h3><p>'+esc(L.speaking)+'</p></div>';
 $("#view").innerHTML=h;window.scrollTo(0,0)}
