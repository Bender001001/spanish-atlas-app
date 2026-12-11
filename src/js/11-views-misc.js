/* ================= SETTINGS ================= */
function openSettings(){const vops=VOICES.map(v=>'<option value="'+esc(v.name)+'"'+(S.voice===v.name?" selected":"")+'>'+esc(v.name)+' ('+v.lang+')</option>').join("");
 const radio=(name,val,label,cur)=>'<label class="seg"><input type="radio" name="'+name+'" value="'+val+'"'+(cur===val?" checked":"")+'><span>'+esc(label)+'</span></label>';
 const chk=(id,label,on)=>'<label class="chk-l"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+'><span>'+esc(label)+'</span></label>';
 modal('<h3>'+esc(t("set.title"))+'</h3>'
  +'<fieldset class="fs"><legend class="fl">'+esc(t("set.lang"))+'</legend><div class="segs">'+radio("st-lang","en",t("set.lang.en"),UI.lang)+radio("st-lang","es",t("set.lang.es"),UI.lang)+'</div></fieldset>'
  +'<fieldset class="fs"><legend class="fl">'+esc(t("set.theme"))+'</legend><div class="segs">'+radio("st-theme","auto",t("set.theme.auto"),UI.theme)+radio("st-theme","light",t("set.theme.light"),UI.theme)+radio("st-theme","dark",t("set.theme.dark"),UI.theme)+'</div></fieldset>'
  +chk("st-game",t("set.game"),UI.game)+chk("st-fx",t("set.fx"),UI.fx)+chk("st-sound",t("set.sound"),UI.sound)+'<p class="muted" style="margin:2px 0 4px">'+esc(t("set.fx.note"))+'</p>'
  +'<fieldset class="fs"><legend class="fl">'+esc(t("set.speech"))+'</legend><p class="muted" style="margin:0 0 4px">'+esc(t("set.speech.note"))+'</p></fieldset>'
  +'<label class="fl" for="st-name">'+esc(t("set.name"))+'</label><input type="text" id="st-name" value="'+esc(userName())+'" placeholder="'+esc(t("set.name.ph"))+'" autocomplete="off"><p class="muted" style="margin:4px 0 0">'+esc(t("set.name.note"))+'</p>'
  +'<label class="fl" for="st-voice">'+esc(t("set.voice"))+'</label><select id="st-voice"><option value="">'+esc(t("set.voice.auto"))+'</option>'+vops+'</select>'
  +chk("st-slow",t("set.slow"),S.slow)
  +'<p class="muted" style="margin:2px 0 6px">'+esc(t("set.flags.note"))+'</p><button class="btn ghost sm" id="st-flags" style="width:100%" onclick="resetFlags()">'+esc(t("set.flags.reset",{n:flagCount()}))+'</button>'
  +'<label class="fl" for="st-week">'+esc(t("set.week"))+'</label><select id="st-week">'+Array.from({length:26},(_,i)=>'<option '+(S.week===i+1?"selected":"")+'>'+(i+1)+'</option>').join("")+'</select>'
  +'<label class="fl">'+esc(t("set.backup"))+'</label><p class="muted" style="margin:0 0 6px">'+esc(t("set.backup.note"))+'</p><div class="grid2"><button class="btn ghost sm" onclick="exportData()">'+esc(t("set.export"))+'</button><button class="btn ghost sm" onclick="importData()">'+esc(t("set.import"))+'</button></div><button class="btn ghost sm" style="margin-top:8px;width:100%" onclick="importPaste()">'+esc(t("set.paste"))+'</button>'
  +'<button class="btn ghost sm" style="margin-top:12px;width:100%" onclick="closeModal();showIntro()">'+esc(t("set.replay"))+'</button><div class="grid2" style="margin-top:12px"><button class="btn ghost" onclick="resetAll()">'+esc(t("set.reset"))+'</button><button class="btn" onclick="saveSettings()">'+esc(t("set.save"))+'</button></div>')}
$("#btn-settings").addEventListener("click",openSettings);
function resetFlags(){if(!flagCount())return toast(t("ac.none"));if(!confirm(t("set.flags.confirm",{n:flagCount()})))return;AFLAGS={};saveFlags();const b=document.getElementById("st-flags");if(b)b.textContent=t("set.flags.reset",{n:0});toast(t("set.flags.done"))}
function resetAll(){if(confirm(t("set.confirm"))){RESETTING=true;if(_saveT)clearTimeout(_saveT);localStorage.removeItem(KEY);location.reload()}}
function pickedRadio(name,dflt){const e=document.querySelector('input[name="'+name+'"]:checked');return e&&e.value?e.value:dflt}
/* progress settings go to S (orale_v1, same fields as before); interface settings go to their own key (orale_ui) */
function saveSettings(){S.name=$("#st-name").value.trim()||"Escudero";S.voice=$("#st-voice").value;S.slow=!!$("#st-slow").checked;S.week=parseInt($("#st-week").value);saveNow();
 const lang=pickedRadio("st-lang",UI.lang),theme=pickedRadio("st-theme",UI.theme);
 UI.lang=lang==="es"?"es":"en";UI.theme=["auto","light","dark"].includes(theme)?theme:"auto";UI.game=!!$("#st-game").checked;UI.fx=!!$("#st-fx").checked;UI.sound=!!$("#st-sound").checked;saveUI();applyUI();
 renderNav();renderHeader();closeModal();go(VIEW);toast(t("set.saved"))}
/* Progress file = a small envelope around the orale_v1 save (the save itself is unchanged: same fields, same schema number).
   {format:"orale-progress", exportVersion:1, app, schema, exportedAt, data:<the orale_v1 object>}. Old bare backups (the save object alone) still import. */
const EXPORT_FORMAT="orale-progress",EXPORT_VERSION=1;
function buildExport(){return{format:EXPORT_FORMAT,exportVersion:EXPORT_VERSION,app:APP_VERSION,schema:SCHEMA,exportedAt:new Date().toISOString(),data:S}}
/* parse a progress file: {ok:true,data,exportedAt} or {ok:false,why:"bad"|"foreign"|"newer"} (the version check: a file from a newer app is refused, never half-loaded) */
function parseImport(text){let o;try{o=JSON.parse(text)}catch(e){return{ok:false,why:"bad"}}
 if(!o||typeof o!=="object"||Array.isArray(o))return{ok:false,why:"bad"};
 let data=o,at="";
 if("format" in o||"exportVersion" in o||"data" in o){if(o.format!==EXPORT_FORMAT||!o.data||typeof o.data!=="object"||Array.isArray(o.data))return{ok:false,why:"foreign"};
  if(!(o.exportVersion>=1)||o.exportVersion>EXPORT_VERSION)return{ok:false,why:"newer"};data=o.data;at=typeof o.exportedAt==="string"?o.exportedAt.slice(0,10):""}
 else if(!("xp" in o||"cards" in o||"days" in o||"schema" in o))return{ok:false,why:"foreign"};
 if((data.schema|0)>SCHEMA)return{ok:false,why:"newer"};
 if(["cards","miss","days","stats"].some(k=>k in data&&(!data[k]||typeof data[k]!=="object"||Array.isArray(data[k]))))return{ok:false,why:"bad"};
 return{ok:true,data:data,exportedAt:at}}
function exportData(){saveNow();const blob=new Blob([JSON.stringify(buildExport())],{type:"application/json"});const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download="orale-progress-"+today()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast(t("set.exported"))}
/* importing never happens in one tap: importText() checks the file and opens a confirm step; importApply() does the replace */
let PENDING_IMPORT=null;
const PREIMPORT_KEY="orale_v1_preimport";
function importSummary(s){const d=Array.isArray(s.lessonsDone)?s.lessonsDone.length:0,c=s.cards&&typeof s.cards==="object"?Object.keys(s.cards).length:0;return{l:d,c:c,xp:(s.xp|0)}}
function importText(t_){const r=parseImport(t_);if(!r.ok)return toast(t(r.why==="newer"?"imp.newer":r.why==="foreign"?"imp.foreign":"set.baddata"));
 PENDING_IMPORT=r;const f=importSummary(r.data),n=importSummary(S);
 modal('<h3>'+esc(t("imp.title"))+'</h3><p style="margin:8px 0"><b>'+esc(t("imp.file",{l:f.l,c:f.c,xp:f.xp,d:r.exportedAt?t("imp.saved",{d:r.exportedAt}):""}))+'</b></p><p class="muted" style="margin:0 0 8px">'+esc(t("imp.now",{l:n.l,c:n.c,xp:n.xp}))+'</p><p class="muted">'+esc(t("imp.warn"))+'</p>'
  +'<div class="grid2 keep" style="margin-top:14px"><button class="btn ghost" onclick="importCancel()">'+esc(t("imp.cancel"))+'</button><button class="btn" id="imp-go" onclick="importApply()">'+esc(t("imp.go"))+'</button></div>')}
function importCancel(){PENDING_IMPORT=null;closeModal()}
function importApply(){const r=PENDING_IMPORT;PENDING_IMPORT=null;if(!r)return;
 try{saveNow();const cur=localStorage.getItem(KEY);if(cur!==null)localStorage.setItem(PREIMPORT_KEY,cur)}catch(e){}
 try{S=migrate(r.data);saveNow();location.reload()}catch(e){toast(t("set.baddata"))}}
function importData(){const i=document.createElement("input");i.type="file";i.accept=".json,application/json";
 i.addEventListener("change",()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>importText(String(r.result));r.onerror=()=>toast(t("set.badfile"));r.readAsText(f)});i.click()}
function importPaste(){const v=prompt(t("set.pastehint"));if(v)importText(v)}
/* ================= FIRST RUN: a skippable 3-card intro, then straight to Lesson 1 (no account, no questionnaire) ================= */
let INTROI=0;
function introSeen(){UI.intro=true;saveUI()}
function showIntro(){INTROI=0;introCard()}
function introCard(){const last=INTROI===2,k="intro."+(INTROI+1);
 $("#modal-root").innerHTML='<div class="modal-bg intro-bg"><div class="modal intro" role="dialog" aria-modal="true" aria-labelledby="intro-t"><div class="intro-art">'+(INTROI===0?axolotl("idle",120):INTROI===1?'<svg class="tile-strip big" aria-hidden="true" focusable="false"><rect width="100%" height="14" fill="url(#pat-tile)"/></svg><div class="intro-ring">'+ringSVG(30*(2/3))+'</div>':'<svg class="tile-strip big" aria-hidden="true" focusable="false"><rect width="100%" height="14" fill="url(#pat-tile)"/></svg><div class="intro-ring">'+ic("lessons")+'</div>')+'</div>'
  +'<div class="q-meta"><span>'+(INTROI+1)+' / 3</span><button class="link" onclick="introSkip()">'+esc(t("intro.skip"))+'</button></div>'
  +'<h3 id="intro-t">'+esc(t(k+".t"))+'</h3><p class="muted" style="font-size:.95rem;line-height:1.6">'+esc(t(k+".b"))+'</p>'
  +'<button class="btn big wide" style="margin-top:16px" onclick="'+(last?"introGo()":"INTROI++;introCard()")+'">'+esc(t(last?"intro.go":"intro.next"))+ic("arrow")+'</button></div></div>'}
function introSkip(){introGo()}
function introGo(){introSeen();closeModal();const L=lessonById("L01");if(L)openLesson(L.id)}
function persistStorage(){try{if(typeof navigator!=="undefined"&&navigator.storage&&navigator.storage.persist){const p=navigator.storage.persist();if(p&&p.catch)p.catch(()=>{});return true}}catch(e){}return false}
const APP_VERSION="2.6.0";
/* ================= TOUR (in-app tutorial; text lives in TXT as tut.N.t / tut.N.b, en + es) ================= */
const TUT_N=9;
function tutPages(){return Array.from({length:TUT_N},(_,i)=>[t("tut."+(i+1)+".t"),t("tut."+(i+1)+".b")])}
let TUT=tutPages(),TUTI=0;
function openTutorial(){TUT=tutPages();TUTI=0;tutPage()}
function tutPage(){const last=TUTI===TUT.length-1;
 modal('<div class="q-meta"><span>'+esc(t("tut.label"))+'</span><span>'+(TUTI+1)+' / '+TUT.length+'</span></div><h3>'+esc(TUT[TUTI][0])+'</h3><p class="muted" style="font-size:.92rem;line-height:1.6">'+TUT[TUTI][1]+'</p><div class="grid2 keep" style="margin-top:16px"><button class="btn ghost" '+(TUTI===0?"disabled":"")+' onclick="TUTI--;tutPage()">'+esc(t("tut.back"))+'</button><button class="btn" onclick="'+(last?"tutDone()":"TUTI++;tutPage()")+'">'+esc(t(last?"tut.start":"tut.next"))+'</button></div>'+(last?"":'<button class="btn sm ghost wide" style="margin-top:8px" onclick="tutDone()">'+esc(t("set.close"))+'</button>'))}
function tutDone(){if(!S.tut){S.tut=true;addXP(25);toast(t("tut.done"))}S.tut=true;save();closeModal();go("panel")}

