/* ================= VIEW: TODAY (home) =================
   Layout, top to bottom: greeting -> "up next" lesson card with ONE big button (Start Lesson 1, later Continue Lesson N) and the axolotl
   -> daily ring + streak strip (hidden by Settings) -> today's 30-minute plan as a timeline -> "How a session works" -> "More progress"
   (the older dashboard: stats, missions, chart, analysis, categories, weak spots, achievements; restyled in Phase 2).
   The ring counts minutes the app has been open today (S.days[today].min, already tracked), so nothing new is saved in orale_v1. */
const DAY_GOAL=30;
function nextLesson(){return LESSONS.find(l=>!lessonDone(l.id))||null}
function lessonNum(id){return parseInt(String(id).replace(/\D/g,""),10)||0}
function ringSVG(min){const r=26,c=2*Math.PI*r,p=Math.max(0,Math.min(1,min/DAY_GOAL)),full=p>=1;
 return '<svg class="ring'+(full?" full":"")+'" width="68" height="68" viewBox="0 0 68 68" role="img" aria-label="'+esc(t("plan.ring",{m:Math.round(min)}))+'"><circle cx="34" cy="34" r="'+r+'" class="ring-bg"/>'
  +'<circle cx="34" cy="34" r="'+r+'" class="ring-fg" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 34 34)"/>'
  +'<text x="34" y="39.5" text-anchor="middle" class="ring-n">'+Math.round(min)+'</text></svg>'}
/* skip=true: nothing to do here yet (e.g. no review cards exist on day 1). A neutral grey state, never the green Done tick. */
function planStep(n,title,desc,mins,done,onclick,skip){
 if(skip)return '<li class="plan-step is-skip"><button onclick="'+onclick+'"><span class="ps-mark" aria-hidden="true">'+n+'</span>'
  +'<span class="ps-body"><b>'+esc(title)+'</b><span class="muted">'+esc(desc)+'</span></span>'
  +'<span class="ps-side"><span class="ps-min">'+esc(t("plan.min",{n:mins}))+'</span><span class="state skip">'+esc(t("plan.skip"))+'</span></span></button></li>';
 return '<li class="plan-step'+(done?" is-done":"")+'"><button onclick="'+onclick+'"><span class="ps-mark" aria-hidden="true">'+(done?ic("check"):n)+'</span>'
  +'<span class="ps-body"><b>'+esc(title)+'</b><span class="muted">'+esc(desc)+'</span></span>'
  +'<span class="ps-side"><span class="ps-min">'+esc(t("plan.min",{n:mins}))+'</span><span class="state '+(done?"ok":"todo")+'">'+ic(done?"check":"clock")+esc(t(done?"plan.done":"plan.todo"))+'</span></span></button></li>'}
/* subtitle under the greeting: before anything is done it says Day 1 (first day only) and Ready to start; after that Day N plus the cards waiting */
function dayNum(){const c=String(S.created||today()).split("-").map(Number),a=new Date(c[0],c[1]-1,c[2]),b=new Date();return Math.max(1,Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-a)/864e5)+1)}
function homeSub(due,started){const n=dayNum(),did=started||(S.stats&&S.stats.reviews>0);
 if(!did)return (n===1?t("home.day",{n:1})+" · ":"")+t("home.ready");
 return t("home.day",{n:n})+" · "+(due?t("home.due",{n:due}):t("home.caught"))}
function renderPanel(){const d=day(),due=dueCards().length,nw=newCards().length,mast=masteredCards().length,known=knownCards().length;
 const hrs=Object.values(S.days).reduce((a,x)=>a+x.min,0)/60,min=d.min||0;
 const gh=new Date().getHours(),greet=t(gh<12?"greet.morning":gh<19?"greet.afternoon":"greet.evening");
 const L=nextLesson(),n=L?lessonNum(L.id):0,started=(S.lessonsDone||[]).length>0;
 /* no cards due and the learner has never reviewed one (day 1): the warm-up is "nothing due, skip", not a green Done */
 const skipRev=due===0&&!(S.stats&&S.stats.reviews>0);
 let h='<div class="t-top"><h1 class="t-h">'+esc(userName()?t("home.hello",{greet:greet,name:userName()}):t("home.hello0",{greet:greet}))+'</h1><p class="muted">'+esc(homeSub(due,started))+'</p></div>';
 if(showIosTip())h+='<section class="ios-tip card" id="ios-tip" role="note"><div><b>'+esc(t("ios.tip"))+'</b><p class="muted">'+esc(t("ios.tip.b"))+'</p></div><button class="btn sm" onclick="dismissIosTip()">'+esc(t("ios.tip.ok"))+'</button></section>';
 /* up-next card: one big button */
 h+='<section class="next-card"><svg class="tile-strip" aria-hidden="true" focusable="false"><rect width="100%" height="14" fill="url(#pat-tile)"/></svg><div class="nx-row"><div class="nx-txt">';
 if(L){h+='<span class="kick">'+esc(t("lsn.kicker",{n:n}))+'</span><h2>'+esc(L.title)+'</h2><p>'+esc(L.goal)+'</p>'}
 else h+='<h2>'+esc(t("home.alldone"))+'</h2><p>'+esc(due?t("home.due",{n:due}):t("home.caught"))+'</p>';
 h+='</div><div class="nx-mascot">'+axolotl("idle",92)+'</div></div>'
  +(L?'<button class="btn big wide" id="home-cta" onclick="openLesson(\''+L.id+'\')">'+esc(t(started?"home.continue":"home.start",{n:n}))+ic("arrow")+'</button>'
     :'<button class="btn big wide" id="home-cta" onclick="'+(due?"startReview()":"go(\'learn\')")+'">'+esc(t("home.review",{n:due}))+ic("arrow")+'</button>')+'</section>';
 /* daily ring + streak (Settings can hide both) */
 h+='<section class="daystrip gm" aria-label="'+esc(t("home.plan"))+'">'+ringSVG(min)+'<div class="ds-txt"><b>'+esc(t("plan.ring",{m:Math.round(min)}))+'</b>'
  +'<span class="state streak">'+ic("flame")+esc(S.streak?t("home.streak",{n:S.streak}):t("home.streak0"))+(S.bestStreak>S.streak?" · "+esc(t("home.streak.best",{n:S.bestStreak})):"")+'</span></div></section>';
 if(min>=DAY_GOAL)h+='<section class="rest-banner gm" role="status"><span class="state rest">'+ic("moon")+esc(t("home.rest"))+'</span><span>'+esc(t("home.rest.d"))+'</span></section>';
 /* today's plan */
 h+='<h2 class="sect2">'+esc(t("home.plan"))+'</h2><ol class="plan">'
  +planStep(1,t("plan.review"),due?t("plan.review.n",{n:due}):skipRev?t("plan.review.skip.d"):t("plan.review.0"),7,due===0&&!skipRev,due?"startReview()":"go(\'learn\')",skipRev)
  +planStep(2,L?t("plan.lesson",{n:n,title:L.title}):t("home.alldone"),t("plan.lesson.d"),18,!L,L?"openLesson(\'"+L.id+"\')":"startLessons()")
  +planStep(3,t("plan.speak"),t("plan.speak.d"),5,!L,L?"openLesson(\'"+L.id+"\')":"startLessons()")+'</ol>';
 /* how a session works */
 h+='<section class="how"><h3>'+esc(t("home.how"))+'</h3><ol><li><span>1</span>'+esc(t("how.1"))+'</li><li><span>2</span>'+esc(t("how.2"))+'</li><li><span>3</span>'+esc(t("how.3"))+'</li></ol></section>';
 /* the older dashboard, below the fold */
 const l=lvlOf(S.xp),lo=LV[l-1],hi=LV[l]||LV[11]+3000,pc=Math.min(100,Math.round((S.xp-lo)/(hi-lo)*100));
 /* "Progress and rewards": level, XP and money, the daily chest, today's missions and achievements. English label, the Spanish name small beneath.
    Collapsed by default for the first 7 days of use (dayNum() 1 to 7), open from day 8; the plan, the ring and the next-step card above never move. */
 const lab=(k,v)=>{const f=g=>String(TXT[g][k]).replace(/{([^}]+)}/g,(m,n)=>v&&n in v?v[n]:m);return '<span class="rw-en">'+esc(f("en"))+'</span><small class="rw-es" lang="es">'+esc(f("es"))+'</small>'};
 const pair=(en,es)=>'<span class="rw-en">'+esc(en)+'</span><small class="rw-es" lang="es">'+esc(es)+'</small>';
 const lvl=l_=>'<span class="rw-pair"><b>'+esc(t0("en","hdr.level",{n:l_,rank:RANKS_EN[l_-1]}))+'</b><small lang="es">'+esc(t0("es","hdr.level",{n:l_,rank:RANKS[l_-1]}))+'</small></span>';
 h+='<details class="rewards"'+(dayNum()>7?" open":"")+'><summary><span class="rw-sum">'+lab("home.rewards")+'</span></summary>'
  +'<div class="card" data-rw="rw-level"><div class="spread"><b class="rw-lab">'+lab("rw.level")+'</b>'+lvl(l)+'</div><div class="bar" style="margin-top:8px"><i style="width:'+pc+'%"></i></div></div>'
  +'<div class="card" data-rw="rw-xp"><div class="spread"><b class="rw-lab">'+lab("rw.xp")+'</b><span>'+S.xp+' XP · $'+S.pesos+'</span></div></div>'
  +'<div class="card" data-rw="chest"><div class="spread"><b class="rw-lab">'+lab("rw.chest")+'</b><span class="state '+(d.chest?"ok":"todo")+'">'+ic(d.chest?"check":"clock")+esc(t(d.chest?"rw.chest.open":"rw.chest.shut"))+'</span></div></div>'
 +'<div class="card" data-rw="quest"><h3 class="rw-lab">'+lab("quest.title")+'</h3>'+quests().map(x=>'<div class="quest'+(x.done?" done":"")+'"><div class="chk" aria-hidden="true">'+(x.done?ic("check"):"")+'</div><div class="qt">'+esc(x.t)+' <span class="muted">('+x.p+')</span></div><div class="qxp">+'+x.xp+'</div></div>').join("")+'<p class="muted" style="margin-top:8px">'+esc(t("quest.hint"))+'</p></div>'
 +'<div class="card" data-rw="ach-chips"><h3 class="rw-lab">'+lab("ach.title",{n:S.ach.length,m:ACH.length})+'</h3>'+ACH.map(a=>'<span class="chip'+(S.ach.includes(a[0])?" got":"")+'" title="'+esc(a[2])+'">'+(S.ach.includes(a[0])?ic("check"):"")+pair(achEn(a),a[1])+'</span>').join("")+'</div></details>';
 h+='<h2 class="sect2">'+esc(t("home.more"))+'</h2>'
  +'<div class="card">'
  +'<div class="statrow"><div><span class="n">'+known+'</span><span class="l">'+esc(t("home.words"))+'</span></div><div><span class="n">'+mast+'</span><span class="l">'+esc(t("home.mastered"))+'</span></div><div><span class="n">'+hrs.toFixed(1)+'h</span><span class="l">'+esc(t("home.total"))+'</span></div></div></div>';
 h+='<div class="grid2" style="margin-bottom:12px"><button class="btn ghost wide" onclick="startReview()">'+esc(t("rev.srs.btn",{n:due}))+'</button><button class="btn ghost wide" onclick="startNew()">'+esc(t("rev.new.btn",{n:Math.min(nw,15)}))+'</button></div>';
 h+='<div class="card"><h3>'+esc(t("chart.days"))+'</h3><canvas class="chart" id="ch-days"></canvas></div>';
 h+='<div class="card"><h3>'+esc(t("an.title"))+'</h3><p class="muted">'+esc(t("an.body"))+'</p><button class="btn ghost wide" style="margin-top:10px" onclick="ADEMO=null;renderAnalytics()">'+esc(t("an.btn"))+'</button></div>';
 h+='<div class="card"><h3>'+esc(t("cat.title"))+'</h3>'+catBars()+'</div>';
 const weak=Object.entries(S.miss).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
 h+='<div class="card"><h3>'+esc(t("weak.title"))+'</h3>'+(weak.length?weak.map(w=>{const c=BYID[w[0]];return c?'<div class="spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="es">'+esc(c.es)+'</span><span class="muted">'+esc(c.en)+' · '+esc(t("weak.miss",{n:w[1]}))+'</span></div>':""}).join("")+'<button class="btn sm ghost" style="margin-top:10px" onclick="startRepair()">'+esc(t("weak.fix"))+'</button>':'<p class="muted">'+esc(t("weak.none"))+'</p>')+'</div>';
 $("#view").innerHTML=h;drawDays();questCheck()}
/* ================= VIEW: MORE (Arena, Codex, Cantina, then Settings, Help, Replay intro) ================= */
function moreBack(){return '<button class="btn sm ghost more-back" onclick="go(\'more\')">'+ic("back")+esc(t("more.back"))+'</button>'}
function renderMore(){
 const row=(fn,icn,k,cls)=>'<li class="'+(cls||"")+'"><button onclick="'+fn+'"><span class="mr-ic">'+ic(icn)+'</span><span class="mr-t"><b>'+esc(t("more."+k))+'</b><span class="muted">'+esc(t("more."+k+".d"))+'</span></span>'+ic("arrow","go")+'</button></li>';
 $("#view").innerHTML='<h2 class="sect"><small>'+esc(t("more.kicker"))+'</small>'+esc(t("more.title"))+'</h2>'
  +'<ul class="morelist">'+row("go(\'arena\')","arena","arena","big")+row("go(\'codex\')","codex","codex","big")+row("go(\'cantina\')","cantina","cantina","big")+'</ul>'
  +'<ul class="morelist small">'+row("go(\'audiocheck\')","sound","audiocheck")+row("openSettings()","sliders","settings")+row("openTutorial()","help","help")+row("showIntro()","replay","intro")+'</ul>'}
