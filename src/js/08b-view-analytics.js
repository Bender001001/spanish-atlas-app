/* ================= VIEW: ANALYTICS (opened from Today -> More progress) =================
   Interface words from TXT. Chart colours are read from the current theme (cssv), so light and dark both stay readable;
   the heatmap uses four lightness steps AND prints every percentage, so colour is never the only signal.
   The CSV export keeps its original Spanish column names and grade words (a data format, not interface). */
let ADEMO=null;
function AS(){return ADEMO||S}
function dayKey(back){const d=new Date(Date.now()-back*864e5);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function analyticsDemo(){ADEMO=ADEMO?null:seedDemoState();renderAnalytics();toast(ADEMO?t("an.demo.on"):t("an.demo.off"))}
function seedDemoState(){const d=fresh();d.week=14;let rnd=42;const rand=()=>{rnd=(rnd*1103515245+12345)%2147483648;return rnd/2147483648};
 const e0=eday();
 for(let i=89;i>=0;i--){if(rand()<0.82){const rev=8+Math.floor(rand()*22);d.days[dayKey(i)]={min:25+Math.floor(rand()*50),rev:rev,game:1,shadow:1,nw:5,chest:false,conj:1,dlg:0};
  for(let r=0;r<rev;r++){const ok=rand()<(0.62+(89-i)/89*0.25);d.log.push([e0-i,V[Math.floor(rand()*300)][3],ok?(rand()<0.5?2:3):(rand()<0.6?1:0)])}}}
 DECK.slice(0,420).forEach(c=>{if(rand()<0.8){const iv=[1,2,4,8,15,25,40][Math.floor(rand()*7)];d.cards[c.id]={e:2.5,iv:iv,reps:3,lapses:0,due:Date.now()+(Math.floor(rand()*15)-2)*864e5}}});
 return d}
function hoursProjection(st){const tot=Object.values(st.days).reduce((a,x)=>a+x.min,0);let recent=0;for(let i=0;i<28;i++)recent+=(st.days[dayKey(i)]||{min:0}).min;
 const pace=Math.round(recent/28);const remain=Math.max(0,170*60-tot);
 if(remain<=0)return{pace:pace,eta:t("an.done"),note:t("an.done.n")};
 if(pace<1)return{pace:0,eta:"—",note:t("an.none")};
 const days=Math.ceil(remain/pace);const eta=new Date(Date.now()+days*864e5);let fmt;try{fmt=eta.toLocaleDateString(UI.lang==="es"?"es-MX":"en-US",{day:"numeric",month:"short",year:"numeric"})}catch(e){fmt=eta.toISOString().slice(0,10)}
 return{pace:pace,eta:fmt,note:t("an.proj",{pace:pace,days:days,plan:Math.ceil(remain/60)})}}
function weekHeatmap(st){const per={};DECK.forEach(c=>{per[c.wk]=per[c.wk]||[0,0];per[c.wk][1]++;const cs=st.cards[c.id];if(cs&&cs.iv>=7)per[c.wk][0]++});
 let cells="";for(let w=1;w<=26;w++){const p=per[w]||[0,0];const pct=p[1]?p[0]/p[1]:0;const locked=w>st.week;
  const lv=pct===0?0:pct<0.25?1:pct<0.5?2:pct<0.75?3:4;
  cells+='<div class="cell l'+lv+(locked?" lk":"")+'" title="'+esc(t("an.hm.cell",{w:w,a:p[0],b:p[1]})+(locked?t("an.locked"):""))+'"><b>'+w+'</b>'+Math.round(pct*100)+'%</div>'}
 return '<div class="hm">'+cells+'</div>'}
function buildReviewCSV(st){const G=["otra_vez","dificil","bien","facil"];let csv="fecha,tarjeta_id,espanol,ingles,calificacion\n";
 (st.log||[]).forEach(r=>{const c=BYID[r[1]];csv+=edayISO(r[0])+","+r[1]+",\""+String(c?c.es:"?").replace(/"/g,'""')+"\",\""+String(c?c.en:"?").replace(/"/g,'""')+"\","+(G[r[2]]||r[2])+"\n"});return csv}
function exportReviewCSV(){const st=AS();if(!(st.log||[]).length)return toast(t("an.empty"));
 const blob=new Blob(["﻿"+buildReviewCSV(st)],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download="orale-repasos-"+today()+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast(t("an.csvdone",{n:st.log.length}))}
function renderAnalytics(){const st=AS();const hrs=Object.values(st.days).reduce((a,x)=>a+x.min,0)/60;const proj=hoursProjection(st);
 let html='<h2 class="sect"><small>'+esc(t("an.kicker"))+'</small>'+esc(t("an.title2"))+'</h2>';
 html+='<div class="grid2 keep" style="margin-bottom:12px"><button class="btn sm ghost" onclick="ADEMO=null;go(\'panel\')">'+ic("back")+esc(t("an.back"))+'</button><button class="btn sm ghost" onclick="analyticsDemo()">'+esc(t(ADEMO?"an.mine":"an.demo"))+'</button></div>';
 if(ADEMO)html+='<div class="note"><span>'+t("an.demonote")+'</span></div>';
 html+='<div class="statrow big"><div><span class="n">'+hrs.toFixed(1)+'h</span><span class="l">'+esc(t("an.s.goal"))+'</span></div><div><span class="n">'+proj.pace+'</span><span class="l">'+esc(t("an.s.pace"))+'</span></div><div><span class="n eta">'+esc(proj.eta)+'</span><span class="l">'+esc(t("an.s.eta"))+'</span></div></div>';
 html+='<div class="card"><h3>'+esc(t("an.h170"))+'</h3><div class="bar" style="height:12px"><i style="width:'+Math.min(100,hrs/170*100).toFixed(1)+'%"></i></div><p class="muted" style="margin-top:8px">'+esc(proj.note)+'</p></div>';
 html+='<div class="card"><h3>'+esc(t("an.ret"))+'</h3><p class="muted">'+esc(t("an.ret.b"))+'</p><canvas class="chart" id="ch-ret" role="img" aria-label="'+esc(t("an.ret"))+'" style="height:150px"></canvas></div>';
 html+='<div class="card"><h3>'+esc(t("an.load"))+'</h3><p class="muted">'+esc(t("an.load.b"))+'</p><canvas class="chart" id="ch-due" role="img" aria-label="'+esc(t("an.load"))+'" style="height:150px"></canvas></div>';
 html+='<div class="card"><h3>'+esc(t("an.hm"))+'</h3><p class="muted">'+esc(t("an.hm.b"))+'</p>'+weekHeatmap(st)+'<div class="legend"><span><i class="l0"></i>'+esc(t("an.lg0"))+'</span><span><i class="l1"></i>&lt;25%</span><span><i class="l2"></i>&lt;50%</span><span><i class="l3"></i>&lt;75%</span><span><i class="l4"></i>≥75%</span></div></div>';
 html+='<div class="card"><h3>'+esc(t("an.log"))+'</h3><p class="muted">'+esc(t("an.log.b",{n:(st.log||[]).length}))+'</p><button class="btn ghost wide" style="margin-top:10px" onclick="exportReviewCSV()" '+((st.log||[]).length?"":"disabled")+'>'+esc(t("an.csv"))+'</button></div>';
 $("#view").innerHTML=html;drawRetention(st);drawDueLoad(st)}
/* chart palette from the live theme */
function chartPalette(){return{text:cssv("--text","#14213D"),muted:cssv("--muted","#4A5573"),line:cssv("--prog","#1A4B8C"),dot:cssv("--streak","#F5A623"),bad:cssv("--bad","#A8123A"),font:'700 20px Nunito, ui-rounded, system-ui, sans-serif'}}
function drawRetention(st){const cv=$("#ch-ret");if(!cv||!cv.getContext)return;const ctx=cv.getContext("2d");const W2=cv.width=cv.offsetWidth*2,H2=cv.height=300,C=chartPalette();
 const e0=eday();const agg={};(st.log||[]).forEach(r=>{if(r[0]>e0-90){const k=e0-r[0];agg[k]=agg[k]||[0,0];agg[k][1]++;if(r[2]>0)agg[k][0]++}});
 const pts=[];for(let i=89;i>=0;i--){if(agg[i])pts.push([89-i,agg[i][0]/agg[i][1]])}
 if(!pts.length){ctx.fillStyle=C.muted;ctx.font=C.font;ctx.textAlign="center";ctx.fillText(t("an.c.none"),W2/2,H2/2);return}
 const x=i=>10+i/89*(W2-20),y=p=>H2-26+((-p)*(H2-52));
 ctx.strokeStyle=C.muted;ctx.globalAlpha=.55;ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(0,y(0.85));ctx.lineTo(W2,y(0.85));ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
 ctx.strokeStyle=C.line;ctx.lineWidth=4;ctx.beginPath();pts.forEach((p,ix)=>{ix?ctx.lineTo(x(p[0]),y(p[1])):ctx.moveTo(x(p[0]),y(p[1]))});ctx.stroke();
 ctx.fillStyle=C.dot;ctx.strokeStyle=C.text;ctx.lineWidth=1.5;pts.forEach(p=>{ctx.beginPath();ctx.arc(x(p[0]),y(p[1]),5,0,7);ctx.fill();ctx.stroke()});
 ctx.fillStyle=C.muted;ctx.font=C.font;ctx.textAlign="left";ctx.fillText(t("an.c.ago"),10,H2-6);ctx.textAlign="right";ctx.fillText(t("an.c.today"),W2-10,H2-6);
 const last=pts[pts.length-1];ctx.fillStyle=C.text;ctx.fillText(Math.round(last[1]*100)+"%",W2-10,Math.max(20,y(last[1])-12))}
function drawDueLoad(st){const cv=$("#ch-due");if(!cv||!cv.getContext)return;const ctx=cv.getContext("2d");const W2=cv.width=cv.offsetWidth*2,H2=cv.height=300,C=chartPalette();
 const now=Date.now();const buckets=new Array(14).fill(0);
 Object.entries(st.cards).forEach(([id,c])=>{const card=BYID[id];if(!card||card.wk>st.week)return;const dd=Math.floor((c.due-now)/864e5);if(dd<0)buckets[0]++;else if(dd<14)buckets[dd]++});
 const max=Math.max(5,...buckets);const bw=W2/14;
 buckets.forEach((v,i)=>{const h=v/max*(H2-64);ctx.fillStyle=i===0?C.bad:C.line;ctx.beginPath();ctx.roundRect(i*bw+bw*0.2,H2-30-h,bw*0.6,Math.max(h,3),6);ctx.fill();
  ctx.fillStyle=C.muted;ctx.font=C.font;ctx.textAlign="center";ctx.fillText(i===0?t("an.c.today"):"+"+i,i*bw+bw/2,H2-8);
  if(v){ctx.fillStyle=C.text;ctx.fillText(v,i*bw+bw/2,H2-38-h)}})}
