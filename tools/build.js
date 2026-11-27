#!/usr/bin/env node
/* ÓRALE build: src/ -> ONE self-contained app/orale.html (inline CSS + JS, no external requests),
   so the shipped app still works when double-clicked from disk and fully offline.
     src/index.html      page shell with @STYLE and @SCRIPT comment placeholders
     src/style.css       all CSS
     src/js/NN-*.js      script sections, concatenated in filename order into ONE classic script
                         (shared global scope on purpose: inline onclick="..." handlers call these globals)
   esbuild (pinned in package.json / package-lock.json) transforms the CSS and JS; it does not minify,
   so the committed output stays readable and diffable. Output is always LF and deterministic.
   Lessons: curriculum/L<nn>.json is validated and inlined as LESSONS (see loadLessons); the build fails if a lesson lacks a required field.
   Recorded audio: app/audio/manifest.json maps normalized text -> file ("hola": "audio/hola.mp3").
   The build inlines it into the app as AUDIO_MAP (speak() plays the file, else speechSynthesis) and
   writes the same file paths into the service-worker precache list in app/sw.js.
   Usage: node tools/build.js           write app/orale.html and app/sw.js
          node tools/build.js --check   exit 1 if either is not what the sources produce */
const fs=require("fs"),path=require("path");
const esbuild=require("esbuild");
const ROOT=path.join(__dirname,"..");
const SRC=path.join(ROOT,"src");
const APP=path.join(ROOT,"app");
const rd=f=>fs.readFileSync(f,"utf8").split("\r\n").join("\n");
/* must match audioKey() in src/js/07-engine.js */
const audioKey=t=>String(t).trim().replace(/\s+/g," ").toLowerCase();

function audioMap(appDir,name){
  const f=path.join(appDir,"audio",name||"manifest.json");
  const map=fs.existsSync(f)?JSON.parse(rd(f)):{};
  Object.keys(map).forEach(k=>{
    if(!k||k!==audioKey(k))throw new Error('audio manifest key "'+k+'" must be trimmed, single-spaced, lower-case');
    if(!/^audio\/(slow\/)?[A-Za-z0-9._-]+\.(mp3|ogg|m4a|wav)$/.test(map[k]))throw new Error('audio manifest path for "'+k+'" must be audio/[slow/]<file>.mp3|ogg|m4a|wav, got '+map[k]);
    if(!fs.existsSync(path.join(appDir,map[k])))throw new Error("audio file missing: "+map[k]);
  });
  return map;
}

/* file -> "male"|"female", from audio/manifest-meta.json (sidecar written by tools/audio/assemble-audio.js).
   The manifests themselves are unchanged. speak() uses it so a dialogue speaker only gets a recording in their own voice. */
const VOICE_KIND={"es_MX-ald-medium":"male","es_MX-claude-high":"female"};
function audioVoice(appDir){
  const f=path.join(appDir,"audio","manifest-meta.json");if(!fs.existsSync(f))return {};
  const ent=JSON.parse(rd(f)).entries||{},m=audioMap(appDir),ms=audioMap(appDir,"manifest-slow.json"),out={};
  Object.keys(ent).forEach(k=>{const v=ent[k].voice,kind=VOICE_KIND[v];
    if(!kind)throw new Error('manifest-meta.json: unknown voice "'+v+'" for "'+k+'" (known: '+Object.keys(VOICE_KIND).join(", ")+")");
    [m[k],ms[k]].forEach(p=>{if(p)out[p]=kind})});
  Object.keys(m).concat(Object.keys(ms)).forEach(k=>{if(!(k in ent))throw new Error('manifest-meta.json has no voice for "'+k+'"')});
  return out}

/* ---- Lessons: curriculum/L01.json ... inlined at build time (no runtime fetch). NO lesson text lives in src/. ----
   Until a curriculum version carries an explicit per-line "voice" ("male_mx" | "female_mx"), speakers are mapped by this table.
   A line's own "voice" always wins over the table. A speaker in neither place fails the build (so a typo can't silently lose its voice). */
const LESSON_SPEAKER_VOICE={Tom:"male_mx",Luis:"male_mx",Carlos:"male_mx",Mesero:"male_mx",Ana:"female_mx","Señora":"female_mx"};
const LESSON_VOICES=["male_mx","female_mx"];
const LESSON_REQUIRED=["id","title","goal","new_language","dialogue","listening","recall","speaking"];
const nes=v=>typeof v==="string"&&v.trim()!=="";
/* each list item must be an object whose listed keys are non-empty strings */
const LESSON_ITEMS={new_language:["es","en"],dialogue:["speaker","es","en"],listening:["script","question","answer"],recall:["en","es"]};
function loadLessons(o){
  const dir=(o&&o.curriculumDir)||path.join(ROOT,"curriculum"),table=(o&&o.speakerVoice)||LESSON_SPEAKER_VOICE;
  const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/^L\d\d\.json$/.test(f)).sort():[];
  if(!files.length)throw new Error("no curriculum/L<nn>.json files found in "+dir);
  return files.map(f=>{
    let L;try{L=JSON.parse(rd(path.join(dir,f)))}catch(e){throw new Error(f+": invalid JSON ("+e.message+")")}
    if(!L||typeof L!=="object"||Array.isArray(L))throw new Error(f+": lesson must be a JSON object");
    const miss=LESSON_REQUIRED.filter(k=>!(k in L)||L[k]===null||L[k]===""||(Array.isArray(L[k])&&!L[k].length));
    if(miss.length)throw new Error(f+": missing required field(s): "+miss.join(", "));
    ["id","title","goal","speaking"].forEach(k=>{if(!nes(L[k]))throw new Error(f+': "'+k+'" must be a non-empty string')});
    if(L.id!==f.replace(/\.json$/,""))throw new Error(f+': id "'+L.id+'" must match the file name');
    Object.keys(LESSON_ITEMS).forEach(k=>{
      if(!Array.isArray(L[k]))throw new Error(f+': "'+k+'" must be an array');
      L[k].forEach((it,i)=>LESSON_ITEMS[k].forEach(q=>{if(!it||!nes(it[q]))throw new Error(f+": "+k+"["+i+']."'+q+'" must be a non-empty string')}))});
    if("think" in L&&!(Array.isArray(L.think)&&L.think.every(t=>t&&nes(t.prompt))))throw new Error(f+': "think" must be an array of {prompt, answer}');
    /* recall ids (review-scheduler card ids): an optional "id" per item (sa:Lnn:rnn, Lnn = this lesson); else the position id sa:Lnn:r<index+1> (marked pos:true).
       Ids must be unique, so an explicit id can never collide with a position id and one id never names two items. */
    const rid=new Set();
    L.recall.forEach((r,i)=>{
      if("id" in r){if(typeof r.id!=="string"||!new RegExp("^sa:"+L.id+":r[0-9][0-9]$").test(r.id))throw new Error(f+": recall["+i+'].id "'+r.id+'" must look like sa:'+L.id+":rnn");delete r.pos}
      else{r.id="sa:"+L.id+":r"+String(i+1).padStart(2,"0");r.pos=true}
      if(rid.has(r.id))throw new Error(f+": recall["+i+'] id "'+r.id+'" is already used by another recall item');rid.add(r.id)});
    L.dialogue.forEach((ln,i)=>{
      const v=ln.voice!==undefined?ln.voice:table[ln.speaker];
      if(v===undefined)throw new Error(f+": dialogue["+i+'] speaker "'+ln.speaker+'" has no "voice" and is not in the speaker table ('+Object.keys(table).join(", ")+")");
      if(!LESSON_VOICES.includes(v))throw new Error(f+": dialogue["+i+'] voice "'+v+'" must be one of '+LESSON_VOICES.join(", "));
      ln.voice=v});
    return L});
}
/* JSON for an inline <script>: keep "<" and line separators from ending the script or breaking parsing */
const BS=String.fromCharCode(92),inlineJSON=v=>JSON.stringify(v).split("<").join(BS+"u003c").split(String.fromCharCode(0x2028)).join(BS+"u2028").split(String.fromCharCode(0x2029)).join(BS+"u2029");

function render(o){
  const appDir=(o&&o.appDir)||APP;
  const shell=rd(path.join(SRC,"index.html"));
  const css=esbuild.transformSync(rd(path.join(SRC,"style.css")),{loader:"css"}).code;
  const files=fs.readdirSync(path.join(SRC,"js")).filter(f=>f.endsWith(".js")).sort();
  const AUD="/*@AUDIO_MAP*/{}";
  let src='"use strict";\n'+files.map(f=>rd(path.join(SRC,"js",f))).join("");
  if(src.split(AUD).length!==2)throw new Error("AUDIO_MAP placeholder must appear exactly once in src/js");
  src=src.replace(AUD,()=>JSON.stringify(audioMap(appDir)));
  const SLOW="/*@AUDIO_SLOW_MAP*/{}";
  if(src.split(SLOW).length!==2)throw new Error("AUDIO_SLOW_MAP placeholder must appear exactly once in src/js");
  src=src.replace(SLOW,()=>JSON.stringify(audioMap(appDir,"manifest-slow.json")));
  const VOI="/*@AUDIO_VOICE*/{}";
  if(src.split(VOI).length!==2)throw new Error("AUDIO_VOICE placeholder must appear exactly once in src/js");
  src=src.replace(VOI,()=>JSON.stringify(audioVoice(appDir)));
  const LES="/*@LESSONS*/[]";
  if(src.split(LES).length!==2)throw new Error("LESSONS placeholder must appear exactly once in src/js");
  src=src.replace(LES,()=>inlineJSON(loadLessons(o)));
  const js=esbuild.transformSync(src,{loader:"js",target:"es2020"}).code;
  for(const ph of ["/*@STYLE*/","/*@SCRIPT*/"])if(shell.split(ph).length!==2)throw new Error("placeholder "+ph+" must appear exactly once in src/index.html");
  return shell.replace("/*@STYLE*/",()=>css).replace("/*@SCRIPT*/",()=>js);
}

function renderSw(o){
  const appDir=(o&&o.appDir)||APP;
  const sw=rd(path.join(APP,"sw.js"));
  const a="/*audio:start*/",b="/*audio:end*/";
  const i=sw.indexOf(a),j=sw.indexOf(b);
  if(i<0||j<i)throw new Error("sw.js must contain the audio:start / audio:end markers");
  const list=[...new Set([...Object.values(audioMap(appDir)),...Object.values(audioMap(appDir,"manifest-slow.json"))])].sort().map(f=>'  "./'+f+'",\n').join("");
  return sw.slice(0,i+a.length)+"\n"+list+sw.slice(j);
}

module.exports={render,renderSw,audioKey,loadLessons,LESSON_SPEAKER_VOICE};

if(require.main===module){
  const targets=[[path.join(APP,"orale.html"),render()],[path.join(APP,"sw.js"),renderSw()]];
  if(process.argv.includes("--check")){
    const stale=targets.filter(([f,out])=>(fs.existsSync(f)?rd(f):"")!==out).map(([f])=>path.relative(ROOT,f));
    if(stale.length){console.error("FAIL: stale build output ("+stale.join(", ")+") — run `node tools/build.js` and commit the result");process.exit(1)}
    console.log("PASS: app/orale.html and app/sw.js are up to date with src/ and app/audio/manifest.json");
  }else{
    targets.forEach(([f,out])=>fs.writeFileSync(f,out));
    console.log("built app/orale.html ("+targets[0][1].length+" bytes, "+fs.readdirSync(path.join(SRC,"js")).length+" js modules) + app/sw.js");
  }
}
