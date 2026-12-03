/* ================= VIEW: PANEL ================= */
/* renderPanel() (Today) lives in 08a-view-today.js */
function catBars(){const cats={};unlocked().forEach(c=>{cats[c.cat]=cats[c.cat]||[0,0];cats[c.cat][1]++;const st=S.cards[c.id];if(st&&st.iv>=7)cats[c.cat][0]++});
 return Object.entries(cats).map(([k,v])=>{const pc=v[1]?Math.round(v[0]/v[1]*100):0;return '<div class="bar-row"><div class="bl"><span>'+esc(t("cat."+k))+'</span><b>'+pc+'%</b></div><div class="bar"><i style="width:'+pc+'%"></i></div></div>'}).join("")}
function drawDays(){const cv=$("#ch-days");if(!cv)return;const ctx=cv.getContext("2d");const W2=cv.width=cv.offsetWidth*2,H2=cv.height=260;
 const days=[];for(let i=13;i>=0;i--){const d=new Date(Date.now()-i*864e5);const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");days.push([k.slice(8),(S.days[k]||{min:0}).min])}
 const max=Math.max(60,...days.map(d=>d[1]));const bw=W2/14;
 const cMut=cssv("--muted","#8b94a6"),cGoal=cssv("--streak","#F5A623"),cPart=cssv("--prog","#1A4B8C");ctx.strokeStyle=cMut;ctx.setLineDash([6,6]);ctx.beginPath();const ty=H2-30-(60/max)*(H2-50);ctx.moveTo(0,ty);ctx.lineTo(W2,ty);ctx.stroke();ctx.setLineDash([]);
 days.forEach((d,i)=>{const h=(d[1]/max)*(H2-50);ctx.fillStyle=d[1]>=60?cGoal:cPart;ctx.beginPath();ctx.roundRect(i*bw+bw*0.2,H2-30-h,bw*0.6,Math.max(h,3),6);ctx.fill();ctx.fillStyle=cMut;ctx.font="20px monospace";ctx.textAlign="center";ctx.fillText(d[0],i*bw+bw/2,H2-8)})}
/* Analytics lives in 08b-view-analytics.js */
/* ================= VIEW: LEARN (SRS) ================= */
function renderLearn(){const due=dueCards().length,nw=Math.min(newCards().length,15);
 const card=(k,btn,fn,cls,dis)=>'<div class="card"><h3>'+esc(t("rev."+k))+'</h3><p class="muted">'+esc(t("rev."+k+".b",{w:S.week}))+'</p><button class="btn '+cls+' wide" style="margin-top:10px" onclick="'+fn+'" '+(dis?"disabled":"")+'>'+esc(btn)+'</button></div>';
 $("#view").innerHTML='<h2 class="sect"><small>'+esc(t("rev.kicker"))+'</small>'+esc(t("rev.title"))+'</h2>'
 +card("srs",t("rev.srs.btn",{n:due}),"startReview()","",!due)
 +card("new",t("rev.new.btn",{n:nw}),"startNew()","ghost",!nw)
 +card("repair",t("rev.repair.btn"),"startRepair()","ghost")
 +card("shadow",t("rev.shadow.btn"),"startShadow()","ghost")
 +card("conj",t("rev.conj.btn"),"startConj()","ghost")
 +card("dlg",t("rev.dlg.btn"),"startListening()","ghost")
 +card("story",t("rev.story.btn"),"startStories()","ghost")
 +card("lessons",t("rev.lessons.btn"),"startLessons()","ghost")}
let Q=[],QI=0,QMODE="rev";
/* One-line hint above Again / Hard / Good / Easy, for the FIRST session that shows those buttons only (UI.rateHint, orale_ui). It stays for the rest of that session unless closed. */
let HINTQ=null,HINTOFF=false;
function rateHintOn(){if(!UI.rateHint){UI.rateHint=true;saveUI();HINTQ=Q;HINTOFF=false}return HINTQ===Q&&!HINTOFF}
function closeRateHint(){HINTOFF=true;const e=document.getElementById("rate-hint");if(e&&e.remove)e.remove()}
function startReview(){go("learn");Q=shuffle(dueCards());QMODE="rev";QI=0;if(!Q.length)return toast(t("rev.none"));showCard()}
/* New cards. After a lesson is marked done its own recall cards (Atlas, sa:Lnn:rnn) come FIRST and ALONE, in lesson order: the lesson in the argument
   (the lesson-complete button), else the most recently marked done lesson that still has unseen recall cards. Older-deck cards are added only when the user
   taps "More cards" at the end of that session (moreCards). With no such lesson it is the old behaviour: a shuffle of every new card. Daily limit: 15 either way. */
function lessonPending(id){return ATLAS_ALL.filter(c=>c.lesson===id&&!S.cards[c.id])}
function pendingLesson(){const d=S.lessonsDone||[];for(let i=d.length-1;i>=0;i--)if(lessonPending(d[i]).length)return d[i];return null}
let QLESSON=null;
function startNew(lid){go("learn");const room=Math.max(0,15-day().nw);
 const id=typeof lid==="string"&&lessonDone(lid)&&lessonPending(lid).length?lid:pendingLesson();
 QLESSON=id;Q=(id?lessonPending(id):shuffle(newCards())).slice(0,room);QMODE="new";QI=0;if(!Q.length)return toast(t("rev.limit"));showCard()}
/* older-deck cards (never the lesson's own, they are learned by now), still inside the 15 a day limit */
function moreCardsList(){return unlocked().filter(c=>!S.cards[c.id])}
function moreCards(){const room=Math.max(0,15-day().nw);QLESSON=null;Q=shuffle(moreCardsList()).slice(0,room);QMODE="new";QI=0;if(!Q.length)return toast(t("rev.limit"));showCard()}
/* After any activity there is ONE obvious next step: the next lesson to do, else cards still due, else back to Today. */
function nextStepBtn(){const L=nextLesson(),due=dueCards().length;
 if(L)return '<button class="btn big wide" onclick="openLesson(\''+L.id+'\')">'+esc(t((S.lessonsDone||[]).length?"home.continue":"home.start",{n:lessonNum(L.id)}))+ic("arrow")+'</button>';
 if(due)return '<button class="btn big wide" onclick="startReview()">'+esc(t("home.review",{n:due}))+ic("arrow")+'</button>';
 return '<button class="btn big wide" onclick="go(\'panel\')">'+esc(t("lsn.next.home"))+ic("arrow")+'</button>'}
function showCard(){if(QI>=Q.length){$("#view").innerHTML='<div class="card complete-card" aria-live="polite"><div class="cm-mascot">'+axolotl("cheer",110)+'</div><span class="state ok">'+ic("check")+esc(t("card.end"))+'</span><p class="muted" style="margin:10px 0 14px">'+esc(t("card.end.b",{n:Q.length}))+'</p>'+(QMODE==="new"&&QLESSON&&moreCardsList().length&&day().nw<15?'<button class="btn wide" style="margin-bottom:10px" onclick="moreCards()">'+esc(t("card.more"))+ic("arrow")+'</button><p class="muted" style="margin:0 0 12px">'+esc(t("card.more.b"))+'</p>':"")+nextStepBtn()+'<button class="btn ghost wide" style="margin-top:10px" onclick="renderLearn()">'+esc(t("card.back"))+'</button></div>';if(Math.random()<0.5)buddy(pick(AN.win));renderHeader();return}
 const c=Q[QI];if(QMODE==="new"&&!S.cards[c.id])day().nw++;
 $("#view").innerHTML='<div class="q-meta"><span>'+(QI+1)+' / '+Q.length+'</span><span>'+esc(t("cat."+c.cat))+' · '+(c.atlas?esc(c.lesson):esc(t("card.week",{n:c.wk})))+'</span></div>'
 +'<div class="fc-stage"><div class="fc" id="fc" onclick="this.classList.toggle(\'flip\')"><div class="fc-face"><div class="fc-word es">'+esc(c.es)+'</div>'+(c.ex?'<div class="fc-sub">'+esc(c.ex)+'</div>':"")+'<button class="speak-ico" aria-label="'+esc(t("card.hear"))+'" onclick="event.stopPropagation();speak(BYID[\''+c.id+'\'].es)">'+ic("sound")+'</button><div class="fc-hint">'+esc(t("card.say"))+'</div></div><div class="fc-face back"><div class="fc-word">'+esc(c.en)+'</div><div class="fc-sub es">'+esc(c.es)+'</div></div></div></div>'
 +(rateHintOn()?'<div class="rate-hint" id="rate-hint" role="note"><span>'+esc(t("rate.hint"))+'</span><button class="hint-x" onclick="closeRateHint()" aria-label="'+esc(t("rate.hint.x"))+'">×</button></div>':"")
 +'<div class="srs-btns"><button class="b0" onclick="ans(0)">'+ic("x")+esc(t("card.again"))+'<small>'+esc(t("card.again.i"))+'</small></button><button class="b1" onclick="ans(1)">'+ic("check")+esc(t("card.hard"))+'<small>'+esc(t("card.hard.i"))+'</small></button><button class="b2" onclick="ans(2)">'+ic("check")+esc(t("card.good"))+'<small>'+ivPreview(c.id,2)+'</small></button><button class="b3" onclick="ans(3)">'+ic("check")+esc(t("card.easy"))+'<small>'+ivPreview(c.id,3)+'</small></button></div>';
 speak(c.es)}
function ivPreview(id,g){const st=S.cards[id];if(!st||st.iv===0)return t("card.days",{n:g===2?2:4});const iv=g===2?Math.round(st.iv*st.e):Math.round(st.iv*st.e*1.35);return t("card.days",{n:iv})}
/* grading a card: a short floating badge (icon + word) plus the haptic tap / optional sound; "Again" = Not quite, the rest = Correct */
function ans(g){const c=Q[QI];grade(c.id,g);if(g===0){Q.splice(Math.min(QI+3,Q.length),0,c)}QI++;showCard();floatFb(g===0?"bad":"ok")}
function floatFb(kind){feedback(kind);if(!UI.fx)return;const e=document.createElement("div");e.className="fb-float fx-"+kind;e.innerHTML=fbBadge(kind);document.body.appendChild(e);setTimeout(()=>e.remove(),1100)}
function startRepair(){go("learn");const weak=Object.entries(S.miss).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>BYID[x[0]]).filter(Boolean);
 if(!weak.length)return toast(t("rev.repair.none"));
 quizRun(shuffle(weak).map(c=>mcq(c)),"Reparación",(score,total)=>{addXP(score*4);buddy(score===total?pick(AN.win):pick(AN.fail))},true)}
