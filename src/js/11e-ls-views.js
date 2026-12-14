/* ================= LISTEN QUIZ + DIALOGUE PRACTICE (views for a lesson; the pure parts are in 11d-ls-pure.js) =================
   Listen: a listening item that has "choices" (3 options, one equal to its answer) becomes a one-question-at-a-time quiz; items without
   "choices" keep the old Show-answer mode (renderLesson). Speak: a lesson with "roleplay":{user:"<speaker>"} gets "Practice the dialogue".
   Nothing here is saved: no new fields in orale_v1 and none in orale_ui. Speech checking uses the browser's SpeechRecognition (es-MX), started only
   from a tap; where it is missing or fails, the learner records themselves with MediaRecorder and compares with the model. Progress is never blocked. */
/* ---------- Listen quiz ---------- */
let LQ=null;
function lqItems(L){return L.listening.map((x,i)=>i).filter(i=>Array.isArray(L.listening[i].choices))}
function lqStart(id){const L=lessonById(id);if(!L)return;const items=lqItems(L);LQ=items.length?{id:id,items:items,st:lqNew(items.length),opts:null,picked:-1}:null;lqRender()}
function lqRender(){const host=document.getElementById("lq");if(!host||!LQ)return;const L=lessonById(LQ.id),st=LQ.st;
 if(lqDone(st)){const sm=lqSummary(st);
  host.innerHTML='<div class="lq-sum" aria-live="polite"><span class="state '+(sm.right===sm.total?"ok":"streak")+'">'+ic(sm.right===sm.total?"check":"replay")+esc(t("lq.done"))+'</span>'
   +'<p class="lq-score">'+esc(t(sm.retried?"lq.sum.m":"lq.sum",{r:sm.right,n:sm.total,m:sm.retried}))+'</p>'
   +'<button class="btn ghost sm" onclick="lqStart(\''+LQ.id+'\')">'+ic("replay")+esc(t("lq.redo"))+'</button></div>';return}
 const idx=LQ.items[lqCurrent(st)],it=L.listening[idx],asked=st.asks[idx]||0;
 if(!LQ.opts)LQ.opts=lsShuffle(it.choices);
 const answered=LQ.picked>=0,ok=answered&&LQ.opts[LQ.picked]===it.answer,done=st.total-new Set(st.queue).size;
 let h='<div class="lq-meta"><span>'+esc(t("lq.n",{i:Math.min(done+1,st.total),n:st.total}))+'</span>'+(asked?'<span class="state streak">'+ic("replay")+esc(t("lq.asked"))+'</span>':"")+'</div>'
  +lsnSay(LQ.id,"listening",idx,t("lsn.listen.play"),"","play")+'<p class="q">'+esc(it.question)+'</p><div class="lq-opts" role="group" aria-label="'+esc(it.question)+'">'
  +LQ.opts.map((o,j)=>'<button class="opt lq-opt'+(answered?(o===it.answer?" right":(j===LQ.picked?" wrong":"")):"")+'"'+(answered?" disabled":"")+' onclick="lqPick('+j+')"><span class="opt-t">'+esc(o)+'</span>'
   +(answered&&j===LQ.picked?fbBadge(ok?"ok":"bad"):(answered&&o===it.answer?'<span class="fb ok">'+ic("check")+'<span class="fb-w"><span>'+esc(t("lq.right.chip"))+'</span></span></span>':""))+'</button>').join("")+'</div>';
 if(answered)h+='<div class="lq-fb" aria-live="polite">'+(ok?"":'<p class="lq-ans">'+esc(t("lq.right",{a:it.answer}))+'</p>')+'<p class="es muted lq-script">'+esc(it.script)+'</p>'
   +'<button class="btn wide" id="lq-next" onclick="lqNext()">'+esc(t(st.queue.length===1&&(ok||asked+1>=LQ_MAX_ASKS)?"lq.result":"lq.next"))+ic("arrow")+'</button></div>';
 host.innerHTML=h;if(answered){const n=document.getElementById("lq-next");if(n&&n.focus)try{n.focus({preventScroll:true})}catch(e){}}}
function lqPick(j){if(!LQ||LQ.picked>=0)return;const L=lessonById(LQ.id),it=L.listening[LQ.items[lqCurrent(LQ.st)]];if(j<0||j>=LQ.opts.length)return;
 LQ.picked=j;const ok=LQ.opts[j]===it.answer;lqRender();feedback(ok?"ok":"bad",document.querySelector(".lq-opt.right,.lq-opt.wrong"))}
function lqNext(){if(!LQ||LQ.picked<0)return;const L=lessonById(LQ.id),it=L.listening[LQ.items[lqCurrent(LQ.st)]];
 LQ.st=lqAnswer(LQ.st,LQ.opts[LQ.picked]===it.answer);LQ.opts=null;LQ.picked=-1;lqRender()}
/* ---------- Dialogue practice (role-play) ---------- */
let RP=null;
function rpSR(){return typeof window!=="undefined"?(window.SpeechRecognition||window.webkitSpeechRecognition):null}
/* why speech checking cannot be used right now ("" when it can). Errors reported later by the recogniser use the same keys. */
function rpWhyNot(){if(!rpSR())return "nosr";try{if(navigator.onLine===false)return "offline";if(iosSafariBrowser(navigator.userAgent||"")&&installedApp())return "ios"}catch(e){}return ""}
function rpAbort(){if(!RP)return;RP.tok=(RP.tok||0)+1;try{if(RP.sr)RP.sr.abort()}catch(e){}try{if(RP.mr&&RP.mr.state!=="inactive")RP.mr.stop()}catch(e){}rpStopStream();rpFreeUrl();RP.sr=null}
function rpStopStream(){try{if(RP&&RP.stream)RP.stream.getTracks().forEach(x=>x.stop())}catch(e){}if(RP)RP.stream=null}
function rpFreeUrl(){try{if(RP&&RP.url&&typeof URL!=="undefined")URL.revokeObjectURL(RP.url)}catch(e){}if(RP)RP.url=null}
function rpStart(id){const L=lessonById(id);if(!L||!L.roleplay)return;rpAbort();
 RP={id:id,user:L.roleplay.user,steps:rpSteps(L.dialogue,L.roleplay.user),k:0,hist:[],phase:"say",tok:(RP?RP.tok:0)+1,fallback:"",res:null,sr:null,mr:null,stream:null,url:null};
 rpGo(0)}
function rpHost(){return RP&&document.getElementById("rp")}
function rpLine(i){const L=lessonById(RP.id);return L.dialogue[i]}
/* move to step k: partner lines are played; the learner's line waits for a tap on the mic */
function rpGo(k){if(!RP)return;RP.k=k;RP.res=null;RP.phase=RP.fallback?"fb":"say";rpAbortAudio();
 if(k>=RP.steps.length)return rpRender();
 const s=RP.steps[k];
 if(!s.mine){lessonSay(RP.id,"dialogue",s.i);RP.hist.push({i:s.i,mine:false});
  if(k+1<RP.steps.length&&RP.steps[k+1].mine)return rpGo(k+1);RP.phase="partner"}
 rpRender()}
function rpAbortAudio(){try{stopAudio()}catch(e){}if(RP&&RP.pb){try{RP.pb.pause()}catch(e){}RP.pb=null}}
function rpPartnerNext(){if(RP)rpGo(RP.k+1)}
function rpFinishLine(status){if(!RP)return;const s=RP.steps[RP.k];if(!s||!s.mine)return;rpAbort();RP.tok++;RP.hist.push({i:s.i,mine:true,st:status});rpGo(RP.k+1)}
function rpSkip(){rpFinishLine("skip")}
function rpSaid(){rpFinishLine("said")}
function rpTry(){if(!RP)return;rpAbort();RP.tok++;RP.res=null;RP.phase=RP.fallback?"fb":"say";rpRender()}
function rpPlayModel(){if(RP){const s=RP.steps[RP.k];if(s)lessonSay(RP.id,"dialogue",s.i)}}
function rpPlayPartner(i){lessonSay(RP.id,"dialogue",i)}
/* ---- checking by SpeechRecognition (started from a tap only) ---- */
function rpMic(){if(!RP||RP.phase==="listening")return;const why=rpWhyNot();if(why)return rpFallback(why);
 const SR=rpSR(),tok=++RP.tok,exp=rpLine(RP.steps[RP.k].i).es;let r;
 try{r=new SR();r.lang="es-MX";r.interimResults=false;r.continuous=false;r.maxAlternatives=3}catch(e){return rpFallback("err")}
 let got=false,failed=false;
 r.onresult=ev=>{if(!RP||RP.tok!==tok)return;got=true;const alts=[];try{const a=ev.results[0];for(let i=0;i<a.length;i++)alts.push(a[i].transcript)}catch(e){}
  RP.res=lsBest(alts,exp);RP.phase="result";rpRender()};
 r.onerror=ev=>{if(!RP||RP.tok!==tok)return;const er=ev&&ev.error||"";if(er==="no-speech"||er==="aborted")return;failed=true;
  rpFallback(er==="not-allowed"||er==="service-not-allowed"?"denied":(er==="network"?"offline":"err"))};
 r.onend=()=>{if(!RP||RP.tok!==tok||got||failed)return;RP.res={heard:"",ratio:0,pass:false,hit:0,total:0};RP.phase="result";rpRender()};
 RP.sr=r;RP.phase="listening";rpRender();
 try{r.start()}catch(e){rpFallback("err")}}
/* ---- fallback: record the learner and compare with the model ---- */
function rpFallback(why){if(!RP)return;rpAbort();RP.tok++;RP.fallback=why;RP.phase="fb";rpRender()}
function rpRecStart(){if(!RP)return;const tok=++RP.tok;
 if(typeof MediaRecorder==="undefined"||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){RP.phase="norec";return rpRender()}
 navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{if(!RP||RP.tok!==tok){stream.getTracks().forEach(x=>x.stop());return}
  const chunks=[],mr=new MediaRecorder(stream);RP.stream=stream;RP.mr=mr;
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=()=>{if(!RP||RP.tok!==tok)return;rpStopStream();rpFreeUrl();try{RP.url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||"audio/mp4"}))}catch(e){RP.url=null}RP.phase=RP.url?"recorded":"norec";rpRender()};
  mr.start();RP.phase="recording";rpRender()}).catch(()=>{if(!RP||RP.tok!==tok)return;RP.phase="norec";rpRender()})}
function rpRecStop(){if(RP&&RP.mr&&RP.mr.state!=="inactive")try{RP.mr.stop()}catch(e){}}
function rpPlayMine(){if(!RP||!RP.url||typeof Audio==="undefined")return;rpAbortAudio();try{const a=new Audio(RP.url);RP.pb=a;a.play()}catch(e){}}
/* ---- drawing ---- */
function rpBubble(h){const L=lessonById(RP.id),x=L.dialogue[h.i],f=x.voice==="female_mx";
 return '<div class="bubble '+(h.mine?"me":"them")+' rp-b"><span class="who">'+esc(x.speaker)+(h.mine?" · "+esc(t("rp.you")):"")+'</span>'
  +'<button class="say line" onclick="rpPlayPartner('+h.i+')" aria-label="'+esc(t("lsn.hear"))+'">'+ic("sound")+'<span class="say-t"><span class="es">'+esc(x.es)+'</span><span class="muted">'+esc(x.en)+'</span></span></button>'
  +(h.mine?'<span class="rp-st">'+(h.st==="ok"?'<span class="state ok">'+ic("check")+esc(t("fb.ok"))+'</span>':(h.st==="said"?'<span class="state ok">'+ic("check")+esc(t("rp.said.chip"))+'</span>':'<span class="state rest">'+esc(t("rp.skipped"))+'</span>'))+'</span>':"")+'</div>'}
function rpRender(){const host=rpHost();if(!host)return;const L=lessonById(RP.id);
 let h='<div class="rp-card"><p class="rp-h">'+esc(t("rp.h",{name:RP.user}))+'</p><div class="chat rp-chat">'+RP.hist.map(rpBubble).join("")+'</div>';
 if(RP.k>=RP.steps.length){
  h+='<div class="rp-end" aria-live="polite"><span class="state ok">'+ic("check")+esc(t("rp.done"))+'</span><button class="btn ghost sm" onclick="rpStart(\''+RP.id+'\')">'+ic("replay")+esc(t("rp.again"))+'</button></div></div>';host.innerHTML=h;return}
 const s=RP.steps[RP.k];
 if(!s.mine)h+='<button class="btn wide" onclick="rpPartnerNext()">'+esc(t("rp.cont"))+ic("arrow")+'</button>';
 else{const x=L.dialogue[s.i],ph=RP.phase,res=RP.res;
  h+='<div class="rp-you"><span class="kick">'+esc(t("rp.you"))+' · '+esc(RP.user)+'</span><p class="rp-es es">'+esc(x.es)+'</p><p class="muted rp-en">'+esc(x.en)+'</p>'
   +(ph==="recorded"?"":'<button class="btn ghost sm" onclick="rpPlayModel()">'+ic("sound")+esc(t("rp.model"))+'</button>')+'</div>';
  if(RP.fallback&&(ph==="fb"||ph==="recording"||ph==="recorded"||ph==="norec"))h+='<p class="rp-why" role="note">'+ic("help")+'<span>'+esc(t("rpw."+RP.fallback))+' '+esc(t("rp.fb"))+'</span></p>';
  if(ph==="say")h+='<button class="btn big wide rp-mic" onclick="rpMic()">'+ic("mic")+esc(t("rp.mic"))+'</button>';
  else if(ph==="listening")h+='<button class="btn big wide rp-mic is-on" disabled aria-live="polite">'+ic("mic")+esc(t("rp.listening"))+'</button>';
  else if(ph==="result"){const ok=res.pass;
   h+='<div class="rp-res '+(ok?"is-ok":"is-warn")+'" aria-live="polite">'+(ok?fbBadge("ok"):'<span class="fb warn" role="status">'+ic("replay")+'<span class="fb-w"><span>'+esc(t("rp.notq"))+'</span></span></span>')
    +'<p class="rp-row"><b>'+esc(t("rp.heard"))+'</b> <span class="es">'+(res.heard?esc(res.heard):'<i>'+esc(t("rp.nothing"))+'</i>')+'</span></p>'
    +'<p class="rp-row"><b>'+esc(t("rp.expected"))+'</b> <span class="es">'+esc(x.es)+'</span></p></div>'
    +(ok?'<button class="btn wide" onclick="rpFinishLine(\'ok\')">'+esc(t("rp.cont"))+ic("arrow")+'</button>'
         :'<div class="rp-btns"><button class="btn" onclick="rpTry()">'+ic("replay")+esc(t("rp.retry"))+'</button><button class="btn ghost" onclick="rpSaid()">'+ic("check")+esc(t("rp.said"))+'</button></div>')}
  else if(ph==="fb")h+='<button class="btn big wide rp-mic" onclick="rpRecStart()">'+ic("mic")+esc(t("rp.rec"))+'</button>';
  else if(ph==="recording")h+='<button class="btn big wide rp-mic is-on" onclick="rpRecStop()" aria-live="polite">'+ic("mic")+esc(t("rp.stop"))+'</button>';
  else if(ph==="recorded"||ph==="norec"){
   if(ph==="recorded")h+='<div class="rp-cmp"><button class="btn ghost sm" onclick="rpPlayMine()">'+ic("play")+esc(t("rp.mine"))+'</button><button class="btn ghost sm" onclick="rpPlayModel()">'+ic("sound")+esc(t("rp.model"))+'</button></div>';
   else h+='<p class="rp-why" role="note">'+ic("help")+'<span>'+esc(t("rp.norec"))+'</span></p>';
   h+='<div class="rp-btns"><button class="btn" onclick="rpSaid()">'+ic("check")+esc(t("rp.said"))+'</button><button class="btn ghost" onclick="rpTry()">'+ic("replay")+esc(t("rp.retry"))+'</button></div>'}
  if(ph!=="result"||!res.pass)h+='<button class="btn ghost sm rp-skip" onclick="rpSkip()">'+esc(t("rp.skip"))+'</button>'}
 host.innerHTML=h+'</div>'}
