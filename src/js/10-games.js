/* ================= QUIZ CORE =================
   Every answer is judged with icon + word (markOpt/fbBadge: Correct / Not quite, Spanish small beneath), a short animation, a haptic tap
   and an optional soft sound (Settings). Interface words come from TXT; the words being quizzed are content. */
function mcq(c,dir){dir=dir||(Math.random()<0.5?"e2n":"n2e");const wrong=shuffle(DECK.filter(x=>x.id!==c.id&&x.cat===c.cat)).slice(0,3);
 const q=dir==="e2n"?c.es:c.en;const right=dir==="e2n"?c.en:c.es;
 const opts=shuffle([right,...wrong.map(w=>dir==="e2n"?w.en:w.es)]);
 return{q:q,say:dir==="e2n"?c.es:null,opts:opts,a:opts.indexOf(right),id:c.id,es:c.es}}
function listenQ(c){const wrong=shuffle(DECK.filter(x=>x.id!==c.id)).slice(0,3);const opts=shuffle([c.en,...wrong.map(w=>w.en)]);
 return{q:"♪ "+t("qz.listen"),say:c.es,listen:true,opts:opts,a:opts.indexOf(c.en),id:c.id,es:c.es}}
let QZ=null;
function quizRun(items,title,onEnd,trackRepair){QZ={items:items,i:0,score:0,title:title,onEnd:onEnd,rep:trackRepair};quizQ()}
/* a finished activity: big score, what it was, and one clear way on */
function endCard(score,total,title,extra,back){const pct=total?Math.round(score/total*100):0;
 return '<div class="card complete-card" aria-live="polite"><div class="cm-mascot">'+axolotl(pct>=60?"cheer":"idle",96)+'</div><div class="bigscore">'+score+(total?'/'+total:'')+'</div><h3>'+esc(title)+(total?' · '+pct+'%':'')+'</h3>'+(extra||"")+(back||'<button class="btn big wide" onclick="go(VIEW)">'+esc(t("qz.continue"))+ic("arrow")+'</button>')+'</div>'}
function quizQ(){const z=QZ;if(!z)return;if(z.i>=z.items.length){
 $("#view").innerHTML=endCard(z.score,z.items.length,z.title);
 z.onEnd(z.score,z.items.length);renderHeader();save();return}
 const it=z.items[z.i];
 $("#view").innerHTML='<div class="q-meta"><span>'+esc(z.title)+'</span><span>'+(z.i+1)+'/'+z.items.length+'</span></div><div class="progbar" aria-hidden="true"><i style="width:'+Math.round(z.i/z.items.length*100)+'%"></i></div>'
 +'<div class="q-word es">'+esc(it.q)+(it.say?' <button class="speak-ico" aria-label="'+esc(t("card.hear"))+'" onclick="speak(QZ.items[QZ.i].say)">'+ic("sound")+'</button>':"")+'</div>'
 +it.opts.map((o,i)=>'<button class="opt" onclick="quizAns('+i+',this)"><span class="opt-t">'+esc(o)+'</span></button>').join("");
 if(it.listen)speak(it.say)}
function quizAns(i,el){const z=QZ;if(!z)return;const it=z.items[z.i];const btns=document.querySelectorAll(".opt");btns.forEach(b=>b.onclick=null);
 if(i===it.a){markOpt(el,"ok");z.score++;if(z.rep&&it.id&&S.miss[it.id])S.miss[it.id]=Math.max(0,S.miss[it.id]-1)}
 else{markOpt(el,"bad");markOpt(btns[it.a],"ok",true);if(it.id)S.miss[it.id]=(S.miss[it.id]||0)+1}
 setTimeout(()=>{z.i++;quizQ()},1100)}
/* ================= VIEW: ARENA (under More) ================= */
/* a name in the interface language with the other language's name small beside it: Lightning (Rayo) */
function nm2(k){const o=UI.lang==="en"?"es":"en";return esc(t(k))+' <small lang="'+o+'">'+esc(TXT[o][k])+'</small>'}
const GAMES=[["rayo","gameRayo()","arena"],["oido","gameOido()","sound"],["trampa","gameTrampa()","x"],["build","gameBuild()","lessons"],["cog","gameCog()","check"],["raid","memoryRaid(true)","review"]];
function renderArena(){
 const feat=(k,fn,icn)=>'<button class="feat" onclick="'+fn+'"><span class="feat-ic">'+ic(icn)+'</span><span class="feat-t"><b>'+nm2("ar."+k)+'</b><span>'+esc(t("ar."+k+".b"))+'</span></span><span class="feat-go">'+esc(t("ar."+k+".btn"))+ic("arrow")+'</span></button>';
 $("#view").innerHTML=moreBack()+'<h2 class="sect"><small>'+esc(t("ar.kicker"))+'</small>'+esc(t("ar.title"))+'</h2><p class="muted" style="margin-bottom:14px">'+esc(t("ar.intro"))+'</p>'
 +feat("boss","renderBossList()","arena")+feat("skills","renderSkillTree()","codex")
 +'<h3 class="sect2">'+esc(t("ar.games"))+'</h3><ul class="gamelist">'+GAMES.map(g=>'<li><button onclick="'+g[1]+'"><span class="g-ic">'+ic(g[2])+'</span><span class="g-t"><b>'+nm2("gm."+g[0])+'</b><span class="muted">'+esc(t("gm."+g[0]+".d"))+'</span></span><span class="g-xp">'+esc(t("gm."+g[0]+".xp"))+'</span></button></li>').join("")+'</ul>'}
function gameDone(name,score,total,xpPer){S.stats.games++;day().game++;addXP(score*xpPer);questCheck();checkAch()}
function gameRayo(){const pool=shuffle(knownCards().length>=10?knownCards():unlocked()).slice(0,40);let i=0,score=0,t_=45,tm=null;const gen=NAVGEN;
 function tick(){if(gen!==NAVGEN)return;t_--;const b=$("#tbar");if(b)b.style.width=(t_/45*100)+"%";if(t_<=0)end();else tm=setTimeout(tick,1000)}
 function q(){if(gen!==NAVGEN)return;if(i>=pool.length)return end();const c=pool[i];const item=mcq(c);
  $("#view").innerHTML='<div class="q-meta"><span>'+esc(t("gm.rayo"))+'</span><span>'+esc(t("gm.pts",{n:score}))+'</span></div><div class="timerbar"><i id="tbar" style="width:'+(t_/45*100)+'%"></i></div><div class="q-word es">'+esc(item.q)+'</div>'+item.opts.map((o,j)=>'<button class="opt" onclick="window.__rayo('+j+','+item.a+')"><span class="opt-t">'+esc(o)+'</span></button>').join("")}
 window.__rayo=(j,a)=>{if(gen!==NAVGEN)return;if(j===a)score++;else{const c=pool[i];S.miss[c.id]=(S.miss[c.id]||0)+1}floatFb(j===a?"ok":"bad");i++;q()};
 function end(){clearTimeout(tm);window.__rayo=null;$("#view").innerHTML=endCard(score,0,t("gm.rayo.end"),'<p class="muted" style="margin-bottom:12px">'+esc(t("gm.xp",{n:score*2}))+'</p>',backBtn());gameDone("rayo",score,i,2)}
 q();tm=setTimeout(tick,1000)}
function backBtn(){return '<button class="btn big wide" onclick="renderArena()">'+esc(t("gm.back"))+ic("arrow")+'</button>'}
function gameOido(){const pool=shuffle(unlocked()).slice(0,8);quizRun(pool.map(c=>listenQ(c)),t("gm.oido"),(s,n)=>gameDone("oido",s,n,4),true)}
function gameTrampa(){const pool=shuffle(FF).slice(0,8);const items=pool.map(f=>{const wrong=shuffle(FF.filter(x=>x!==f)).slice(0,2).map(x=>x[2]);const opts=shuffle([f[2],f[1],...wrong.slice(0,2)]);return{q:f[0],opts:opts,a:opts.indexOf(f[2])}});
 quizRun(items,t("gm.trampa.t"),(s,n)=>gameDone("trampa",s,n,4))}
function gameCog(){const items=shuffle([...shuffle(CG).slice(0,6).map(w=>({w:w,cog:true})),...shuffle(FF).slice(0,6).map(f=>({w:f[0],cog:false,real:f[2]}))]);let i=0,score=0;
 function q(){if(i>=items.length){$("#view").innerHTML=endCard(score,12,t("gm.cog"),"",backBtn());gameDone("cog",score,12,3);return}
  const it=items[i];$("#view").innerHTML='<div class="q-meta"><span>'+esc(t("gm.cog"))+'</span><span>'+(i+1)+'/12 · '+esc(t("gm.pts",{n:score}))+'</span></div><div class="progbar" aria-hidden="true"><i style="width:'+Math.round(i/12*100)+'%"></i></div><div class="q-word es">'+esc(it.w)+'</div><p class="muted" style="text-align:center;margin-bottom:14px">'+esc(t("gm.cog.q"))+'</p><div class="grid2 keep"><button class="btn" onclick="window.__cog(true)">'+ic("check")+esc(t("gm.cog.yes"))+'</button><button class="btn ghost" onclick="window.__cog(false)">'+ic("x")+esc(t("gm.cog.no"))+'</button></div>';}
 window.__cog=(g)=>{const it=items[i],ok=g===it.cog;if(ok)score++;floatFb(ok?"ok":"bad");toast(ok?(it.cog?t("gm.cog.r1"):t("gm.cog.r2",{w:it.real})):(it.cog?t("gm.cog.r3"):t("gm.cog.r4",{w:it.real})));i++;q()};q()}
function gameBuild(){const pool=shuffle(PH.filter(p=>p[0]<=S.week&&p[1].split(" ").length>=4)).slice(0,5);let i=0,score=0,out=[];const gen=NAVGEN;
 function q(){if(gen!==NAVGEN)return;if(i>=pool.length){window.__bt=null;$("#view").innerHTML=endCard(score,5,t("gm.build"),"",backBtn());gameDone("build",score,5,10);return}
  out=[];const p=pool[i];const words=p[1].replace(/[¿¡]/g,"").split(" ");const tiles=shuffle(words.map((w,j)=>({w:w,j:j})));
  /* window callbacks below are gen-guarded via the closure check in q() (S13) */
  window.__bt=(k)=>{const tl=tiles[k];if(tl.used)return;tl.used=true;out.push(tl.w);draw(tiles,p)};
  window.__bres=()=>{tiles.forEach(x=>x.used=false);out=[];draw(tiles,p)};
  window.__bok=()=>{const target=p[1].replace(/[¿¡]/g,"");const ok=out.join(" ")===target;if(ok){score++;speak(p[1]);toast(t("gm.build.ok"))}else toast(t("gm.build.no",{p:p[1]}));floatFb(ok?"ok":"bad");i++;setTimeout(q,ok?700:1600)};
  function draw(tiles,p){$("#view").innerHTML='<div class="q-meta"><span>'+esc(t("gm.build"))+'</span><span>'+(i+1)+'/5</span></div><p class="muted" style="text-align:center">'+esc(p[2])+'</p><div class="build-out">'+out.map(w=>'<span class="tile">'+esc(w)+'</span>').join("")+'</div><div class="tiles">'+tiles.map((tl,k)=>'<button class="tile" '+(tl.used?"disabled":"")+' onclick="window.__bt('+k+')">'+esc(tl.w)+'</button>').join("")+'</div><div class="grid2 keep"><button class="btn ghost" onclick="window.__bres()">'+ic("replay")+esc(t("gm.build.reset"))+'</button><button class="btn" onclick="window.__bok()">'+ic("check")+esc(t("gm.build.confirm"))+'</button></div>';}
  draw(tiles,p)}
 q()}
function memoryRaid(manual){const m=masteredCards();if(m.length<5){if(manual)toast(t("gm.raid.few"));return}
 const pool=shuffle(m).slice(0,5);buddy(bi("gm.raid.say"));
 quizRun(pool.map(c=>mcq(c)),t("gm.raid"),(s,n)=>{addXP(s*5);if(s<n){pool.forEach(c=>{const st=S.cards[c.id];if(st){st.iv=Math.max(3,Math.round(st.iv/2));st.due=Date.now()+st.iv*864e5}});save()}},true)}
/* ================= WEEKLY TEST ================= */
function weekTest(n){buddy(pick(AN.test));const wk=DECK.filter(c=>c.wk===n);const vocabQ=shuffle(wk).slice(0,8).map(c=>mcq(c));
 const lisQ=shuffle(wk).slice(0,2).map(c=>listenQ(c));
 const gq=shuffle(GQ.filter(g=>g.w<=n&&g.w>n-6)).slice(0,2).map(g=>({q:g.q,opts:g.o,a:g.a}));
 quizRun(shuffle([...vocabQ,...lisQ,...gq]),t("gm.test",{n:n}),(s,tot)=>{const pct=s/tot;
  if(pct>=0.75){if(!S.weeksDone.includes(n))S.weeksDone.push(n);S.week=Math.max(S.week,Math.min(26,n+1));S.stats.tests++;addXP(80);addPesos(30);toast(t("gm.test.pass",{n:n}));buddy(pick(AN.win),bi(n+1<=26?"gm.test.next":"gm.test.final",{n:n+1}))}
  else{buddy(pick(AN.fail),bi("gm.test.retry"))}
  save()},true)}
/* ================= BOSS BATTLES & SKILL TREE (S9) ================= */
const BOSSWK=[4,8,13,18,22,26];
const BOSSES=[
 {ph:1,name:"El Trabalenguas",sub:"Guardián de los Sonidos y las Frases de Auxilio",
  intro:"The Guardian of Sounds bars the gate. His armor is five pure vowels — pierce it with clean pronunciation, escudero.",
  taunt:["¡Ja! A vowel slips from your grasp.","Your tongue trembles... press on!","Not bad for a peregrino."],
  defeat:"The Guardian dissolves into five clean vowels: a, e, i, o, u. Phase 1 is yours."},
 {ph:2,name:"El Tragón",sub:"Devorador de Rutinas y Taquerías",
  intro:"El Tragón has eaten every verb in the kitchen. Feed him the right conjugation or be the next dish.",
  taunt:["¡Más rápido, o te como!","Mmm, a mistake — delicious.","You cook with words. I respect that."],
  defeat:"El Tragón pushes away his plate, defeated and full. Phase 2 conquered."},
 {ph:3,name:"El Chofer Fantasma",sub:"Espectro de las Calles y del Pretérito",
  intro:"The Ghost Driver knows every street and every yesterday. Navigate his past tense or stay lost forever.",
  taunt:["¡Dabas vuelta donde no era!","The past does not forgive easily.","You found the corner. Barely."],
  defeat:"The Ghost Driver tips his hat and fades into the traffic. Phase 3 is behind you."},
 {ph:4,name:"La Comadre",sub:"Reina de las Opiniones y el Chisme",
  intro:"La Comadre has an opinion about everything, especially your Spanish. Out-argue her — with feeling.",
  taunt:["¡Ay, no estoy de acuerdo!","La neta, esa estuvo débil.","Hmph. You have a point."],
  defeat:"La Comadre nods, impressed, and spreads word that you can hold a conversation. Phase 4 done."},
 {ph:5,name:"El Rey del Albur",sub:"Monarca de la Jerga y el Doble Sentido",
  intro:"The King of Albures speaks in traps and punchlines. Read the street or become the joke, güey.",
  taunt:["¡No manches, casi!","Órale, that one you got.","¿Cómo crees? Try again."],
  defeat:"The King of Albures laughs and calls you cuate. Phase 5 — you speak like the barrio now."},
 {ph:6,name:"La Duda",sub:"El Jefe Final — tu propia voz interior",
  intro:"The last boss is La Duda: your own doubt, wearing your face. Everything you learned answers here. ¡Vámonos!",
  taunt:["\"You'll never sound native\" — she whispers.","Silence her with an answer.","She flickers. Keep going."],
  defeat:"La Duda vanishes. In her place, a mirror: you, speaking Spanish. Óralelandia is conquered, Leyenda."}
];
/* English gloss under each boss's Spanish subtitle (the names and subtitles are content) */
const BOSS_SUB_EN=["Guardian of Sounds and Emergency Phrases","Devourer of Routines and Taquerias","Ghost of the Streets and the Past Tense","Queen of Opinions and Gossip","Monarch of Slang and Double Meanings","The Final Boss: your own inner voice"];
let BOSS=null,BOSST=null;
function bossUnlocked(ph){return S.week>=BOSSWK[ph-1]}
function startBossArena(){renderBossList()}
function renderBossList(){var html='<button class="btn sm ghost more-back" onclick="renderArena()">'+ic("back")+esc(t("ar.kicker"))+'</button><h2 class="sect"><small>'+esc(t("ar.boss"))+'</small>'+esc(t("bs.title"))+'</h2>'
 +'<div class="note"><span>'+esc(t("bs.note"))+'</span><small lang="es">'+esc(TXT.es["bs.note"])+'</small></div>';
 html+='<ol class="bosspath">'+BOSSES.map(function(b){var un=bossUnlocked(b.ph);var done=(S.bossDone||[]).includes(b.ph);var best=(S.bossBest||{})[b.ph];
  return '<li class="boss'+(un?"":" sealed")+(done?" is-done":"")+'"><div class="boss-h"><span class="boss-n" aria-hidden="true"><span>'+b.ph+'</span></span><div><h3>'+esc(b.name)+'</h3><p class="muted">'+esc(b.sub)+'<br><i>'+esc(BOSS_SUB_EN[b.ph-1])+'</i></p></div></div>'
   +'<div class="boss-f"><span class="state '+(done?"ok":un?"prog":"")+'">'+ic(done?"check":un?"arrow":"clock")+esc(t(done?"bs.beaten":un?"bs.ready":"bs.sealed",{n:BOSSWK[b.ph-1]}))+'</span>'+(best?'<span class="muted">'+esc(t("bs.best",{n:best}))+'</span>':"")
   +(un?'<button class="btn sm '+(done?"ghost":"")+'" onclick="startBoss('+b.ph+')">'+esc(t(done?"bs.again":"bs.fight"))+'</button>':"")+'</div></li>'
 }).join("")+'</ol>';
 $("#view").innerHTML=html}
function bossConj(wkMax){var vi=Math.floor(Math.random()*CJ.length);var tenses=[0];if(wkMax>=5)tenses.push(3);if(wkMax>=11){tenses.push(1);tenses.push(2)}var ti=pick(tenses);var pi=Math.floor(Math.random()*6);var v=CJ[vi];var ans=v[2+ti][pi];
 var pool=[];for(var tt=0;tt<4;tt++)for(var p=0;p<6;p++){var f=v[2+tt][p];if(f!==ans&&pool.indexOf(f)<0)pool.push(f)}pool=shuffle(pool).slice(0,3);var opts=shuffle([ans].concat(pool));
 return{q:PERSONS[pi]+" + "+v[0]+" + "+pick(TENSE_CUES[ti]),opts:opts,a:opts.indexOf(ans),skill:"sk.gram"}}
function buildBossItems(ph){var wkMax=BOSSWK[ph-1];var pool=DECK.filter(function(c){return c.wk<=wkMax});var items=[];
 shuffle(pool).slice(0,4).forEach(function(c){items.push(Object.assign(mcq(c),{skill:"sk.vocab"}))});
 shuffle(pool).slice(0,2).forEach(function(c){items.push(Object.assign(listenQ(c),{skill:"sk.listen"}))});
 shuffle(GQ.filter(function(g){return g.w<=wkMax})).slice(0,2).forEach(function(g){items.push({q:g.q,opts:g.o,a:g.a,skill:"sk.gram"})});
 if(wkMax>=5){for(var n=0;n<2;n++)items.push(bossConj(wkMax))}
 shuffle(FF).slice(0,1).forEach(function(f){var opts=shuffle([f[2],f[1]].concat(shuffle(FF.filter(function(x){return x!==f})).slice(0,2).map(function(x){return x[2]}))).slice(0,4);if(opts.indexOf(f[2])<0)opts[0]=f[2];items.push({q:t("bs.q.trap",{w:f[0]}),opts:opts,a:opts.indexOf(f[2]),skill:"sk.street"})});
 if(wkMax>=19){shuffle(SL).slice(0,1).forEach(function(s){var opts=shuffle([s[1]].concat(shuffle(SL.filter(function(x){return x!==s})).slice(0,3).map(function(x){return x[1]})));items.push({q:t("bs.q.slang",{w:s[0].split(" / ")[0]}),opts:opts,a:opts.indexOf(s[1]),skill:"sk.street"})})}
 items=shuffle(items).slice(0,10);
 while(items.length<10){items.push(Object.assign(mcq(pick(pool)),{skill:"sk.vocab"}))}
 return items}
function bossBars(z){var b=BOSSES[z.ph-1];
 return '<div class="bar-row"><div class="bl"><span>'+esc(t("bs.you"))+'</span><b>'+z.php+'</b></div><div class="bar hp-you"><i style="width:'+z.php+'%"></i></div></div>'
 +'<div class="bar-row"><div class="bl"><span>'+esc(b.name)+'</span><b>'+z.bhp+'</b></div><div class="bar hp-boss"><i style="width:'+z.bhp+'%"></i></div></div>'}
function startBoss(ph){if(!bossUnlocked(ph))return toast(t("bs.locked"));var b=BOSSES[ph-1];BOSS={ph:ph,items:buildBossItems(ph),i:0,score:0,php:100,bhp:100,tmax:15,t:15};buddy(b.intro);bossQ()}
function bossTick(){if(!BOSS)return;BOSS.t--;var bar=$("#btbar");if(bar)bar.style.width=(BOSS.t/BOSS.tmax*100)+"%";if(BOSS.t<=0){clearInterval(BOSST);bossHit(-1)}}
function bossQ(){var z=BOSS;if(!z)return;if(z.i>=z.items.length||z.bhp<=0||z.php<=0)return bossEnd();
 var it=z.items[z.i],b=BOSSES[z.ph-1];z.t=z.tmax;clearInterval(BOSST);
 $("#view").innerHTML='<div class="q-meta"><span>'+esc(t("bs.meta",{name:b.name}))+'</span><span>'+esc(t("bs.prog",{i:z.i+1,n:z.items.length,s:z.score}))+'</span></div>'
 +bossBars(z)
 +'<div class="timerbar" style="margin-top:10px"><i id="btbar" style="width:100%"></i></div>'
 +'<div class="tag">'+esc(t(it.skill||"sk.vocab"))+'</div>'
 +'<div class="q-word es">'+esc(it.q)+(it.say?' <button class="speak-ico" aria-label="'+esc(t("card.hear"))+'" onclick="speak(BOSS.items[BOSS.i].say)">'+ic("sound")+'</button>':"")+'</div>'
 +it.opts.map(function(o,j){return '<button class="opt" onclick="window.__boss('+j+')"><span class="opt-t">'+esc(o)+'</span></button>'}).join("");
 if(it.listen)speak(it.say);BOSST=setInterval(bossTick,1000)}
window.__boss=function(j){bossHit(j)};
function bossHit(j){var z=BOSS;if(!z)return;clearInterval(BOSST);var it=z.items[z.i],b=BOSSES[z.ph-1];
 var btns=document.querySelectorAll(".opt");btns.forEach(function(x){x.onclick=null});
 if(j===it.a){z.score++;z.bhp=Math.max(0,z.bhp-13);if(it.id&&S.miss[it.id])S.miss[it.id]=Math.max(0,S.miss[it.id]-1);if(j>=0&&btns[j])markOpt(btns[j],"ok");if(Math.random()<0.5)buddy(pick(b.taunt))}
 else{z.php=Math.max(0,z.php-34);if(it.id)S.miss[it.id]=(S.miss[it.id]||0)+1;if(j>=0&&btns[j])markOpt(btns[j],"bad");if(btns[it.a])markOpt(btns[it.a],"ok",true);buddy(pick(b.taunt))}
 z.i++;setTimeout(bossQ,950)}
function bossEnd(){var z=BOSS;if(!z)return;clearInterval(BOSST);var b=BOSSES[z.ph-1],total=z.items.length,pct=z.score/total,win=pct>=0.8;
 if(win){S.bossDone=S.bossDone||[];if(!S.bossDone.includes(z.ph))S.bossDone.push(z.ph);S.bossBest=S.bossBest||{};S.bossBest[z.ph]=Math.max(S.bossBest[z.ph]||0,z.score);addXP(z.score*10+40);addPesos(50);buddy(b.defeat);checkAch()}
 else buddy(pick(AN.fail),bi("bs.fail"));
 $("#view").innerHTML='<div class="card complete-card boss-end '+(win?"win":"lose")+'" aria-live="polite"><div class="cm-mascot">'+axolotl(win?"cheer":"idle",96)+'</div><span class="state '+(win?"ok":"bad")+'">'+ic(win?"check":"x")+esc(t(win?"bs.victory":"bs.defeat"))+'</span><h3>'+esc(b.name)+'</h3><p class="muted">'+esc(t("bs.result",{s:z.score,n:total,p:Math.round(pct*100)}))+' · '+esc(t(win?"bs.badge":"bs.need"))+'</p>'+bossBars(z)+'<div class="grid2 keep" style="margin-top:14px;width:100%"><button class="btn ghost" onclick="renderBossList()">'+esc(t("bs.list"))+'</button><button class="btn" onclick="startBoss('+z.ph+')">'+esc(t("bs.again"))+'</button></div></div>';
 renderHeader();save();BOSS=null}
function knownSlang(){return knownCards().filter(function(c){return c.cat==="Jerga"||c.cat==="Dichos"}).length}
/* branch keys k stay as the Spanish identifiers (the data and tests use them); the screen shows English with the Spanish name small */
function skillTree(){var mast=masteredCards().length;
 var branches=[
  {k:"Vocabulario",g:"vocab",v:mast,u:"sk.u.vocab",th:[0,10,40,100,200,350]},
  {k:"Oído",g:"listen",v:(S.stats.dlg||0)+(S.stats.story||0),u:"sk.u.listen",th:[0,1,4,10,18,26]},
  {k:"Voz",g:"voice",v:(S.stats.shadow||0),u:"sk.u.voice",th:[0,5,20,50,100,180]},
  {k:"Gramática",g:"gram",v:(S.stats.conj||0),u:"sk.u.gram",th:[0,10,50,120,250,400]},
  {k:"Callejero",g:"street",v:knownSlang(),u:"sk.u.street",th:[0,3,10,20,35,50]}
 ];
 branches.forEach(function(b){var lv=0;for(var i=0;i<b.th.length;i++){if(b.v>=b.th[i])lv=i}b.lv=Math.min(lv,5);b.nextAt=b.th[Math.min(b.lv+1,5)]});
 return branches}
function renderSkillTree(){var br=skillTree();var totalLv=br.reduce(function(a,b){return a+b.lv},0);
 var icons={vocab:"lessons",listen:"sound",voice:"mic",gram:"codex",street:"cantina"};
 var html='<button class="btn sm ghost more-back" onclick="renderArena()">'+ic("back")+esc(t("ar.kicker"))+'</button><h2 class="sect"><small>'+esc(t("ar.skills"))+'</small>'+esc(t("sk.title"))+'</h2>'
 +'<div class="power"><span>'+esc(t("sk.power"))+'</span><b>'+totalLv+'/25</b></div>'
 +'<div class="sktree">'+br.map(function(b){var nodes="";for(var i=1;i<=5;i++)nodes+='<span class="node'+(i<=b.lv?" on":"")+'"></span>';
   return '<div class="branch"><div class="br-h"><span class="br-ico">'+ic(icons[b.g])+'</span><span class="br-name">'+nm2("sk."+b.g)+'</span><span class="state prog">'+esc(t("sk.level",{n:b.lv}))+'</span></div><div class="nodes" role="img" aria-label="'+esc(t("sk.level",{n:b.lv}))+'">'+nodes+'</div><div class="br-sub muted">'+b.v+' '+esc(t(b.u))+' · '+esc(b.lv<5?t("sk.next",{n:b.nextAt}):t("sk.max"))+'</div></div>'}).join("")+'</div>'
 +'<div class="note"><span>'+esc(t("sk.note"))+'</span><small lang="es">'+esc(TXT.es["sk.note"])+'</small></div>';
 $("#view").innerHTML=html}
