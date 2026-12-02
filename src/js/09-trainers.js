/* ================= SHADOW BOOTH =================
   Drills (shadowing, conjugation, dialogues, stories) open from the Review tab. Interface words come from TXT; the phrases,
   verb forms, dialogues and stories are content and stay Spanish. */
let SHR=0.85,CURP=null;
function startShadow(){go("learn");shadowCard()}
function speedBtns(v,lbl){return '<div class="speed" role="group" aria-label="'+esc(t("sh.speedl"))+'"><button class="btn ghost sm" onclick="'+v+'=Math.max(0.55,'+v+'-0.1);toast(t(\'sh.speed\',{n:'+v+'.toFixed(2)}))">'+esc(t("sh.slower"))+'</button><button class="btn ghost sm" onclick="'+v+'=Math.min(1.3,'+v+'+0.1);toast(t(\'sh.speed\',{n:'+v+'.toFixed(2)}))">'+esc(t("sh.faster"))+'</button></div>'}
function backRev(){return '<button class="btn sm ghost more-back" onclick="renderLearn()">'+ic("back")+esc(t("nav.review"))+'</button>'}
function shadowCard(){recReset();const pool=PH.filter(p=>p[0]<=S.week);const p=pick(pool);CURP=p;
 $("#view").innerHTML=backRev()+'<h2 class="sect"><small>'+esc(t("sh.kicker"))+'</small>'+esc(t("sh.title"))+'</h2>'
 +'<section class="booth"><div class="booth-phrase es">'+esc(p[1])+'</div><p class="muted">'+esc(p[2])+'</p>'
 +'<div class="booth-ctl"><button class="btn big" onclick="speak('+JSON.stringify(p[1]).replace(/"/g,"&quot;")+',SHR)">'+ic("sound")+esc(t("card.hear"))+'</button>'+speedBtns("SHR")+'</div>'
 +'<div id="rec-area">'+recArea()+'</div></section>'
 +'<ol class="steps"><li>'+esc(t("sh.s1"))+'</li><li>'+esc(t("sh.s2"))+'</li><li>'+esc(t("sh.s3"))+'</li></ol>'
 +'<div class="grid2 keep"><button class="btn ghost" onclick="shadowCard()">'+esc(t("sh.other"))+'</button><button class="btn" onclick="shadowDone()">'+ic("check")+esc(t("sh.done"))+'</button></div>';}
function shadowDone(){S.stats.shadow++;day().shadow++;addXP(8);toast(t("sh.xp"));floatFb("ok");questCheck();shadowCard()}
/* ================= SPEECH PRACTICE v2 (recording) ================= */
let REC={stream:null,recorder:null,chunks:[],url:null,recording:false};
function recSupported(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)}
let NAVGEN=0; /* S13: bumped on every route change; timed flows capture it and no-op when stale */
function recReset(){NAVGEN++;QZ=null;CQ=null;BOSS=null;clearInterval(BOSST);if(REC.url)URL.revokeObjectURL(REC.url);if(REC.stream)REC.stream.getTracks().forEach(tr=>tr.stop());REC={stream:null,recorder:null,chunks:[],url:null,recording:false}}
function renderRecArea(){const el=$("#rec-area");if(el)el.innerHTML=recArea()}
function recArea(){
 if(!recSupported())return '<p class="muted" style="margin-top:14px">'+esc(t("rec.na"))+'</p>';
 if(REC.recording)return '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn rec-stop" onclick="recStop()">'+ic("x")+esc(t("rec.stop"))+'</button></div><p class="muted" style="text-align:center;margin-top:6px">'+esc(t("rec.going"))+'</p>';
 if(REC.url)return '<div class="grid2" style="margin-top:14px"><button class="btn ghost" onclick="recPlay()">'+ic("play")+esc(t("rec.play"))+'</button><button class="btn ghost" onclick="speak('+JSON.stringify(CURP[1]).replace(/"/g,"&quot;")+',SHR)">'+ic("sound")+esc(t("rec.compare"))+'</button></div><button class="btn sm ghost wide" style="margin-top:8px" onclick="recDiscard()">'+ic("replay")+esc(t("rec.discard"))+'</button>';
 return '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" onclick="recStart()">'+ic("mic")+esc(t("rec.start"))+'</button></div>';
}
async function recStart(){
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  REC.stream=stream;REC.chunks=[];
  const mime=(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported("audio/webm"))?"audio/webm":"";
  REC.recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
  REC.recorder.ondataavailable=e=>{if(e.data&&e.data.size>0)REC.chunks.push(e.data)};
  REC.recorder.onstop=()=>{const blob=new Blob(REC.chunks,{type:(REC.recorder.mimeType||"audio/webm")});REC.url=URL.createObjectURL(blob);if(REC.stream)REC.stream.getTracks().forEach(tr=>tr.stop());REC.stream=null;REC.recording=false;renderRecArea()};
  REC.recorder.start();REC.recording=true;renderRecArea();
 }catch(e){toast(t("rec.err"))}
}
function recStop(){if(REC.recorder&&REC.recording)REC.recorder.stop()}
function recPlay(){if(REC.url){const a=new Audio(REC.url);a.play()}}
function recDiscard(){recReset();renderRecArea()}
/* ================= CONJUGATION TRAINER ================= */
function stripAccents(s){return String(s).normalize("NFD").replace(/[̀-ͯ]/g,"")}
function conjNorm(s){return stripAccents(s).trim().toLowerCase().replace(/\s+/g," ")}
function conjBuild(n){const items=[],used=new Set();
 function pushCombo(vi,ti,pi){const key=vi+"-"+ti+"-"+pi;if(used.has(key))return false;used.add(key);const v=CJ[vi];items.push({vi:vi,ti:ti,pi:pi,id:"cj"+vi+"_"+ti+"_"+pi,cue:pick(TENSE_CUES[ti]),ans:v[2+ti][pi]});return true}
 const weak=shuffle(Object.keys(S.miss).filter(k=>k.indexOf("cj")===0&&S.miss[k]>0));
 weak.slice(0,Math.min(3,n)).forEach(id=>{const m=id.match(/^cj(\d+)_(\d+)_(\d+)$/);if(m)pushCombo(+m[1],+m[2],+m[3])});
 let guard=0;while(items.length<n&&guard<500){guard++;pushCombo(Math.floor(Math.random()*CJ.length),Math.floor(Math.random()*4),Math.floor(Math.random()*6))}
 return shuffle(items)}
let CQ=null,CQOPTS=[];
function startConj(){go("learn");CQ={items:conjBuild(10),i:0,score:0};conjQ()}
/* the tense in English with its Spanish name small: Present (Presente) */
function tenseTag(ti){return '<span class="tag">'+esc(t("tn."+ti))+' <small lang="es">'+esc(TENSE_NAMES[ti])+'</small></span>'}
function conjHead(z,it,v){return '<div class="q-meta"><span>'+esc(t("cj.title"))+'</span><span>'+(z.i+1)+'/'+z.items.length+'</span></div><div class="progbar" aria-hidden="true"><i style="width:'+Math.round(z.i/z.items.length*100)+'%"></i></div>'
 +'<div class="cj-q">'+tenseTag(it.ti)+'<div class="q-word" style="margin:12px 0">'+esc(PERSONS[it.pi])+' + <span class="es">'+esc(v[0])+'</span> + '+esc(it.cue)+'</div></div>'}
function conjQ(){const z=CQ;if(!z)return;if(z.i>=z.items.length)return conjEnd();
 const it=z.items[z.i],v=CJ[it.vi];
 $("#view").innerHTML=conjHead(z,it,v)
 +'<div class="card" style="text-align:center"><button class="speak-ico" aria-label="'+esc(t("card.hear"))+'" onclick="speak('+JSON.stringify(PERSONS[it.pi]+" "+v[0]+" "+it.cue).replace(/"/g,"&quot;")+')">'+ic("sound")+'</button>'
 +'<div style="margin-top:14px"><input type="text" id="cj-in" aria-label="'+esc(t("cj.ph"))+'" placeholder="'+esc(t("cj.ph"))+'" autocomplete="off" autocapitalize="off" onkeydown="if(event.key===\'Enter\')conjSubmit()"></div>'
 +'<div class="grid2 keep" style="margin-top:12px"><button class="btn ghost" onclick="conjOptions()">'+esc(t("cj.opts"))+'</button><button class="btn" onclick="conjSubmit()">'+esc(t("cj.ok"))+'</button></div></div>';}
function conjDistractors(it){const v=CJ[it.vi],ans=it.ans;let pool=[];
 for(let tt=0;tt<4;tt++)for(let p=0;p<6;p++){const f=v[2+tt][p];if(f!==ans&&pool.indexOf(f)<0)pool.push(f)}
 pool=shuffle(pool);let guard=0;
 while(pool.length<3&&guard<50){guard++;const ov=CJ[Math.floor(Math.random()*CJ.length)];const f=ov[2+it.ti][it.pi];if(f!==ans&&pool.indexOf(f)<0)pool.push(f)}
 return pool.slice(0,3)}
function conjOptions(){const z=CQ,it=z.items[z.i],v=CJ[it.vi];CQOPTS=shuffle([it.ans].concat(conjDistractors(it)));
 $("#view").innerHTML=conjHead(z,it,v)
 +CQOPTS.map((o,i)=>'<button class="opt" onclick="conjPick('+i+')"><span class="opt-t">'+esc(o)+'</span></button>').join("")}
function conjPick(i){conjGrade(CQOPTS[i]===CQ.items[CQ.i].ans)}
function conjSubmit(){const el=$("#cj-in");conjGrade(conjNorm(el?el.value:"")===conjNorm(CQ.items[CQ.i].ans))}
function conjGrade(correct){const z=CQ,it=z.items[z.i];
 if(correct){z.score++;if(S.miss[it.id])S.miss[it.id]=Math.max(0,S.miss[it.id]-1)}
 else{S.miss[it.id]=(S.miss[it.id]||0)+1}
 $("#view").innerHTML='<div class="card complete-card cj-res '+(correct?"win":"lose")+'" aria-live="polite">'+fbBadge(correct?"ok":"bad")+'<div class="q-word es">'+esc(it.ans)+'</div></div>';
 feedback(correct?"ok":"bad",$(".cj-res"));
 speak(it.ans);setTimeout(()=>{z.i++;conjQ()},1300)}
function conjEnd(){const z=CQ,total=z.items.length;S.stats.conj=(S.stats.conj||0)+total;day().conj=(day().conj||0)+1;addXP(z.score*4);questCheck();checkAch();
 $("#view").innerHTML=endCard(z.score,total,t("cj.end"),'<p class="muted" style="margin-bottom:12px">'+esc(t("gm.xp",{n:z.score*4}))+'</p>','<button class="btn big wide" onclick="renderLearn()">'+esc(t("card.back"))+ic("arrow")+'</button>');
 if(z.score===total)buddy(pick(AN.win));else if(z.score<total*0.5)buddy(pick(AN.fail));
 renderHeader();save()}
/* ================= LISTENING LAB (dialogues) ================= */
let DLR=0.9,DLGQ=null;
function dlgUnlocked(){return DLG.map((d,i)=>({d:d,i:i})).filter(x=>x.d.wk<=S.week)}
function startListening(){go("learn");renderDlgList()}
function renderDlgList(){const items=dlgUnlocked();
 $("#view").innerHTML=backRev()+'<h2 class="sect"><small>'+esc(t("dl.kicker"))+'</small>'+esc(t("dl.title"))+'</h2>'
 +(items.length?'<ol class="lpath">'+items.map(x=>{const dn=(S.dlgDone||[]).includes(x.i);return '<li class="lrow'+(dn?" is-done":"")+'"><button onclick="dlgPlay('+x.i+')" aria-label="'+esc(t("dl.play"))+': '+esc(x.d.t)+'"><span class="lnum" aria-hidden="true">'+(dn?ic("check"):"<span>"+(x.i+1)+"</span>")+'</span><span class="lbody"><span class="lt">'+esc(x.d.t)+' <span class="tag">'+esc(t("card.week",{n:x.d.wk}))+'</span></span><span class="muted">'+esc(x.d.note)+'</span></span>'+(dn?'<span class="state ok">'+ic("check")+esc(t("lsn.done.chip"))+'</span>':ic("arrow","go"))+'</button></li>'}).join("")+'</ol>':'<p class="muted">'+esc(t("dl.none"))+'</p>')}
function dlgPlay(i){DLGQ={i:i,li:0};dlgLine()}
function dlgVoiceFor(ch){if(ch===1&&VOICES.length>1){const alt=VOICES.find(v=>v!==bestVoice());if(alt)return alt}return bestVoice()}
function dlgSpeakLine(li){const d=DLG[DLGQ.i];const ln=d.lines[li];speak(ln[1],DLR,li%2===0?1:1.3,dlgVoiceFor(li%2),undefined,li%2===0?"male":"female")}
function dlgLine(){const z=DLGQ,d=DLG[z.i];
 if(z.li>=d.lines.length)return dlgMCQ();
 const ln=d.lines[z.li];
 $("#view").innerHTML='<div class="q-meta"><span>'+esc(d.t)+'</span><span>'+(z.li+1)+'/'+d.lines.length+'</span></div><div class="progbar" aria-hidden="true"><i style="width:'+Math.round(z.li/d.lines.length*100)+'%"></i></div>'
 +'<div class="chat"><div class="bubble '+(z.li%2===0?"me":"them")+' big"><span class="who">'+esc(ln[0])+' · '+esc(t(z.li%2===0?"lsn.voice.m":"lsn.voice.f"))+'</span><div class="q-word es" style="margin:8px 0">'+esc(ln[1])+'</div><div class="muted">'+esc(ln[2])+'</div></div></div>'
 +'<div class="booth-ctl"><button class="btn big" onclick="dlgSpeakLine('+z.li+')">'+ic("sound")+esc(t("card.hear"))+'</button>'+speedBtns("DLR")+'</div>'
 +'<div class="grid2 keep" style="margin-top:14px"><button class="btn ghost" '+(z.li===0?"disabled":"")+' onclick="DLGQ.li--;dlgLine()">'+ic("back")+esc(t("dl.prev"))+'</button><button class="btn" onclick="DLGQ.li++;dlgLine()">'+esc(t(z.li===d.lines.length-1?"dl.q":"dl.next"))+ic("arrow")+'</button></div>';
 dlgSpeakLine(z.li)}
function dlgMCQ(){const z=DLGQ,d=DLG[z.i];
 const items=d.mcqs.map((m,j)=>({q:m.q,opts:m.o,a:m.a,id:"dlg"+z.i+"_"+j}));
 quizRun(items,t("qz.comp",{t:d.t}),(score,total)=>{S.stats.dlg=(S.stats.dlg||0)+1;day().dlg=(day().dlg||0)+1;S.dlgDone=S.dlgDone||[];if(!S.dlgDone.includes(z.i))S.dlgDone.push(z.i);addXP(score*6);buddy(score===total?pick(AN.win):pick(AN.fail));checkAch();save()},true)}
/* ================= STORY MODE (S6) ================= */
let STR=0.92,STQ=null;
function storyUnlocked(){return ST.map((s,i)=>({s:s,i:i})).filter(x=>x.s.wk<=S.week)}
function startStories(){go("learn");renderStoryList()}
function renderStoryList(){const items=storyUnlocked();const done=S.storyDone||[];
 let html=backRev()+'<h2 class="sect"><small>'+esc(t("st.kicker"))+'</small>'+esc(t("st.title"))+'</h2>'
 +'<div class="note"><span>'+esc(t("st.note"))+'</span><small lang="es">'+esc(TXT.es["st.note"])+'</small></div>';
 if(!items.length){html+='<p class="muted">'+esc(t("st.none"))+'</p>'}
 else{html+='<ol class="lpath">'+items.map(x=>{const dn=done.includes(x.i);return '<li class="lrow'+(dn?" is-done":"")+'"><button onclick="storyOpen('+x.i+')" aria-label="'+esc(t("st.read"))+': '+esc(x.s.t)+'"><span class="lnum" aria-hidden="true">'+(dn?ic("check"):"<span>"+(x.i+1)+"</span>")+'</span><span class="lbody"><span class="lt">'+esc(x.s.t)+' <span class="tag">'+esc(t("st.phase",{p:x.s.ph||"?",w:x.s.wk}))+'</span></span><span class="muted">'+esc(x.s.note)+'</span></span>'+(dn?'<span class="state ok">'+ic("check")+esc(t("st.readdone"))+'</span>':ic("arrow","go"))+'</button></li>'}).join("")+'</ol>'}
 const next=ST.map((s,i)=>({s:s,i:i})).find(x=>x.s.wk>S.week);
 if(next)html+='<div class="card locked-card"><h3>'+ic("clock")+'??? <span class="tag">'+esc(t("card.week",{n:next.s.wk}))+'</span></h3><p class="muted">'+esc(t("st.next",{n:next.s.wk}))+'</p></div>';
 $("#view").innerHTML=html}
function storyOpen(i){STQ={i:i,pi:0};storyIntro()}
function storyIntro(){const s=ST[STQ.i];
 $("#view").innerHTML='<div class="q-meta"><span>'+esc(t("st.meta"))+'</span><span>'+esc(t("st.phase",{p:s.ph||"?",w:s.wk}))+'</span></div>'
 +'<h2 class="sect" style="margin-top:2px">'+esc(s.t)+'</h2>'
 +'<div class="note"><span>'+esc(s.quest)+'</span></div>'
 +'<div class="card"><p class="muted">'+esc(s.note)+'</p><p class="muted" style="margin-top:8px">'+esc(t("st.intro",{p:s.paras.length,q:s.mcqs.length}))+'</p><div class="grid2 keep" style="margin-top:12px"><button class="btn ghost" onclick="renderStoryList()">'+ic("back")+esc(t("gm.back"))+'</button><button class="btn" onclick="STQ.pi=0;storyPage()">'+esc(t("st.begin"))+'</button></div></div>';
 buddy(bi("st.say"))}
function storySpeak(pi){const s=ST[STQ.i];speak(s.paras[pi],STR,1,bestVoice())}
function storyPage(){const z=STQ,s=ST[z.i];
 if(z.pi>=s.paras.length)return storyMCQ();
 $("#view").innerHTML='<div class="q-meta"><span>'+esc(s.t)+'</span><span>'+esc(t("st.par",{i:z.pi+1,n:s.paras.length}))+'</span></div><div class="progbar" aria-hidden="true"><i style="width:'+Math.round(z.pi/s.paras.length*100)+'%"></i></div>'
 +'<article class="storypage"><p class="story-para es">'+esc(s.paras[z.pi])+'</p></article>'
 +'<div class="booth-ctl"><button class="btn big" onclick="storySpeak('+z.pi+')">'+ic("sound")+esc(t("card.hear"))+'</button>'+speedBtns("STR")+'</div>'
 +'<div class="grid2 keep" style="margin-top:14px"><button class="btn ghost" '+(z.pi===0?"disabled":"")+' onclick="STQ.pi--;storyPage()">'+ic("back")+esc(t("dl.prev"))+'</button><button class="btn" onclick="STQ.pi++;storyPage()">'+esc(t(z.pi===s.paras.length-1?"dl.q":"dl.next"))+ic("arrow")+'</button></div>';
 storySpeak(z.pi)}
function storyMCQ(){const z=STQ,s=ST[z.i];
 const items=s.mcqs.map((m,j)=>({q:m.q,opts:m.o,a:m.a,id:"st"+z.i+"_"+j}));
 quizRun(items,t("qz.comp",{t:s.t}),function(score,total){S.stats.story=(S.stats.story||0)+1;day().story=(day().story||0)+1;S.storyDone=S.storyDone||[];if(!S.storyDone.includes(z.i))S.storyDone.push(z.i);addXP(score*8);buddy(score>=4?pick(AN.win):pick(AN.fail));checkAch();save()},true)}
