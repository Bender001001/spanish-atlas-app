/* ================= VIEWS UNDER MORE: CODEX and CANTINA =================
   Interface words come from TXT; the plan, slang, sayings, facts and media lists are content data (01-03) and are shown as they are.
   Codex = the 26-week plan as an accordion of phases; Cantina = tabs of cards. Both open from the More tab and have a back button. */
const PHASES_EN=["Survival","Daily Life","In the Street","Conversation","Street Spanish","Final Polish"];
function renderCodex(){
 let html=moreBack()+'<h2 class="sect"><small>'+esc(t("cx.kicker"))+'</small>'+esc(t("cx.title"))+'</h2>'
  +'<section class="method"><h3>'+esc(t("cx.method"))+'</h3><p>'+t("cx.method.b")+'</p></section>'
  +'<div class="note"><span>'+esc(t("cx.note"))+'</span><small lang="es">'+esc(TXT.es["cx.note"])+'</small></div><div class="codex">';
 PHASES.forEach(p=>{const done=W.filter(w=>w.ph===p[0]&&S.weeksDone.includes(w.n)).length,tot=W.filter(w=>w.ph===p[0]).length;
  html+='<div class="phase" id="ph'+p[0]+'"><button aria-expanded="false" onclick="var e=document.getElementById(\'ph'+p[0]+'\');e.classList.toggle(\'open\');this.setAttribute(\'aria-expanded\',e.classList.contains(\'open\'))"><span class="ph-n" aria-hidden="true"><span>'+p[0]+'</span></span><span class="ph-t"><b>'+esc(t("cx.phase",{n:p[0]}))+' · '+esc(p[1])+' <i>'+esc(PHASES_EN[p[0]-1]||"")+'</i></b><span class="muted">'+esc(p[2])+'</span></span><span class="state '+(done===tot?"ok":"")+'">'+(done===tot?ic("check"):"")+done+'/'+tot+'</span></button><div class="ph-body">';
  W.filter(w=>w.ph===p[0]).forEach(w=>{const dn=S.weeksDone.includes(w.n),op=w.n<=S.week;
   html+='<div class="wk'+(dn?" done":"")+'"><div class="wk-t"><span>'+esc(t("cx.week",{n:w.n}))+' · '+esc(w.t)+'</span><span class="state '+(dn?"ok":op?"prog":"")+'">'+ic(dn?"check":op?"arrow":"clock")+esc(t(dn?"cx.passed":op?"cx.open":"cx.locked"))+'</span></div><p>'+esc(w.g)+'</p><p class="mission"><b>'+esc(t("cx.mission"))+'</b> '+esc(w.m)+'</p><ul>'+w.r.map(r=>'<li><a href="'+esc(r[1])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a></li>').join("")+'</ul>'+(op?'<button class="btn sm" onclick="weekTest('+w.n+')">'+esc(t(dn?"cx.retest":"cx.test"))+'</button>':"")+'</div>'});
  html+='</div></div>'});
 html+='</div><div class="note"><span>'+esc(EXT)+'</span></div>';
 $("#view").innerHTML=html;
 const cur=W.find(w=>w.n===S.week);if(cur){const e=document.getElementById("ph"+cur.ph);if(e){e.classList.add("open");const b=e.querySelector?e.querySelector("button"):null;if(b&&b.setAttribute)b.setAttribute("aria-expanded","true")}}}
let CTAB="jerga";
function renderCantina(){const tabs=[["jerga","cn.t.slang"],["dichos","cn.t.sayings"],["trampas","cn.t.traps"],["gratis","cn.t.free"],["datos","cn.t.facts"],["media","cn.t.media"]];
 const say=(w)=>'<button class="speak-ico" aria-label="'+esc(t("card.hear"))+'" onclick="speak('+JSON.stringify(w).replace(/"/g,"&quot;")+')">'+ic("sound")+'</button>';
 let html=moreBack()+'<h2 class="sect"><small>'+esc(t("cn.kicker"))+'</small>'+esc(t("cn.title"))+'</h2><div class="subtabs" role="tablist">'+tabs.map(x=>'<button role="tab" aria-selected="'+(CTAB===x[0])+'" class="'+(CTAB===x[0]?"on":"")+'" onclick="CTAB=\''+x[0]+'\';renderCantina()">'+esc(t(x[1]))+'</button>').join("")+'</div>';
 if(CTAB==="jerga")html+='<p class="muted tab-intro">'+esc(t("cn.slang.i"))+'</p>'+SL.map(s=>'<div class="slang-card"><div class="spread"><span class="sw">'+esc(s[0])+'</span>'+say(s[0].split(" / ")[0])+'</div><div class="sm">'+esc(s[1])+'</div><div class="sx">'+esc(s[2])+'</div></div>').join("");
 if(CTAB==="dichos")html+='<p class="muted tab-intro">'+esc(t("cn.say.i"))+'</p>'+ID.map(s=>'<div class="slang-card"><div class="spread"><span class="sw">'+esc(s[0])+'</span>'+say(s[0])+'</div><div class="sx">'+esc(t("cn.literal"))+': '+esc(s[1])+'</div><div class="sm">→ '+esc(s[2])+'</div></div>').join("");
 if(CTAB==="trampas")html+='<p class="muted tab-intro">'+esc(t("cn.trap.i"))+'</p><div class="ff-row ff-head"><span>'+esc(t("cn.trap.w"))+'</span><span>'+esc(t("cn.trap.l"))+'</span><span>'+esc(t("cn.trap.m"))+'</span></div>'+FF.map(f=>'<div class="ff-row"><b>'+esc(f[0])+'</b><span class="no">'+ic("x")+esc(f[1])+'</span><span class="si">'+ic("check")+esc(f[2])+'</span></div>').join("");
 if(CTAB==="gratis")html+='<p class="muted tab-intro">'+esc(t("cn.free.i"))+'</p>'+CG.map(c=>'<span class="chip">'+esc(c)+'</span>').join("")+'<p class="muted" style="margin-top:14px">'+esc(t("cn.free.r"))+'</p>';
 if(CTAB==="datos")html+='<p class="muted tab-intro">'+esc(t("cn.fact.i"))+'</p>'+FX.map((f,i)=>'<div class="fact'+(i>=S.factIdx?" locked":"")+'">'+(i<S.factIdx?esc(f):ic("clock")+esc(t("cn.fact.lock",{n:i+1})))+'</div>').join("");
 if(CTAB==="media"){const item=(c)=>'<p class="media-i"><a href="'+esc(c[1])+'" target="_blank" rel="noopener"><b>'+esc(c[0])+'</b></a><br><span class="muted">'+esc(c[2])+'</span></p>';
  html+='<div class="card"><h3>'+esc(t("cn.m.ch"))+'</h3>'+MED.channels.map(item).join("")+'</div>'
   +'<div class="card"><h3>'+esc(t("cn.m.songs"))+'</h3>'+MED.songs.map(s=>'<p class="media-i"><a href="'+esc(yt(s[0]+" "+s[1]+" letra"))+'" target="_blank" rel="noopener"><b>'+esc(s[0])+'</b> · '+esc(s[1])+'</a><br><span class="muted">'+esc(s[2])+'</span></p>').join("")+'<p class="muted">'+esc(t("cn.m.songs.t"))+'</p></div>'
   +'<div class="card"><h3>'+esc(t("cn.m.series"))+'</h3>'+MED.series.map(s=>'<p class="media-i"><b>'+esc(s[0])+'</b> <span class="tag">'+esc(s[1])+'</span><br><span class="muted">'+esc(s[2])+'</span></p>').join("")+'<p class="muted">'+esc(t("cn.m.series.t"))+'</p></div>'
   +'<div class="card"><h3>'+esc(t("cn.m.movies"))+'</h3>'+MED.movies.map(s=>'<p class="media-i"><b>'+esc(s[0])+'</b> <span class="tag">'+esc(s[1])+'</span><br><span class="muted">'+esc(s[2])+'</span></p>').join("")+'</div>'}
 $("#view").innerHTML=html}
