#!/usr/bin/env node
/* Lesson-loader build test: loadLessons() (tools/build.js) must reject a lesson with any missing/empty required field,
   resolve dialogue voices (own "voice" beats the speaker table; unknown speaker fails), and the inlined JSON must be script-safe.
   Also checks that no lesson text is hard-coded in src/. Run: node tools/curriculum-test.js */
const fs=require("fs"),os=require("os"),path=require("path"),assert=require("assert");
const {loadLessons,render,LESSON_SPEAKER_VOICE}=require("./build.js");
const ROOT=path.join(__dirname,"..");
const real=loadLessons();
assert.strictEqual(real.length,10,"curriculum/ must hold L01..L10");
assert.deepStrictEqual(LESSON_SPEAKER_VOICE,{Tom:"male_mx",Luis:"male_mx",Carlos:"male_mx",Mesero:"male_mx",Ana:"female_mx","Señora":"female_mx"});
assert.ok(real.every(L=>L.dialogue.every(x=>x.voice==="male_mx"||x.voice==="female_mx")),"every real dialogue line must resolve to a voice");
const base=JSON.parse(fs.readFileSync(path.join(ROOT,"curriculum","L01.json"),"utf8"));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"orale-cur-"));
function tryLoad(mut,name,opts){fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);
 const L=JSON.parse(JSON.stringify(base));mut(L);fs.writeFileSync(path.join(tmp,name||"L01.json"),JSON.stringify(L));return loadLessons(Object.assign({curriculumDir:tmp},opts))}
/* a valid copy loads */
assert.strictEqual(tryLoad(()=>{})[0].id,"L01");
/* every required field: deleted, or empty -> build fails and names the field */
["id","title","goal","new_language","dialogue","listening","recall","speaking"].forEach(k=>{
 assert.throws(()=>tryLoad(L=>{delete L[k]}),new RegExp("missing required field.*"+k),"deleting "+k+" must fail the build");
 assert.throws(()=>tryLoad(L=>{L[k]=Array.isArray(base[k])?[]:""}),new RegExp(k),"emptying "+k+" must fail the build")});
assert.throws(()=>tryLoad(L=>{delete L.recall[2].es}),/recall\[2\]/,"a malformed recall item must fail");
assert.throws(()=>tryLoad(L=>{L.listening[0].answer=""}),/listening\[0\]/,"a malformed listening item must fail");
assert.throws(()=>tryLoad(L=>{L.id="L09"}),/must match the file name/);
assert.throws(()=>loadLessons({curriculumDir:path.join(tmp,"nope")}),/no curriculum/);
/* voices: table by speaker; a line's own voice wins; unknown speaker / bad voice fail */
const v=tryLoad(L=>{L.dialogue[0].speaker="Ana";L.dialogue[1].speaker="Tom";L.dialogue[2].speaker="Tom";L.dialogue[2].voice="female_mx"})[0].dialogue;
assert.deepStrictEqual([v[0].voice,v[1].voice,v[2].voice],["female_mx","male_mx","female_mx"]);
assert.throws(()=>tryLoad(L=>{L.dialogue[0].speaker="Nadie"}),/no "voice" and is not in the speaker table/);
assert.strictEqual(tryLoad(L=>{L.dialogue[0].speaker="Nadie";L.dialogue[0].voice="male_mx"})[0].dialogue[0].voice,"male_mx","an explicit voice needs no table entry");
assert.throws(()=>tryLoad(L=>{L.dialogue[0].voice="robot"}),/must be one of/);
/* recall ids: explicit "id" (sa:Lnn:rnn) is honored; otherwise the position id (pos:true); bad / foreign / duplicate ids fail */
assert.ok(real.every(L=>L.recall.every((r,i)=>r.id==="sa:"+L.id+":r"+String(i+1).padStart(2,"0")&&r.pos===true)),"v0.1 data has no ids: every recall item gets its position id");
const rid=tryLoad(L=>{L.recall[0].id="sa:L01:r07";L.recall[1].id="sa:L01:r09"})[0].recall;
assert.deepStrictEqual(rid.slice(0,3).map(r=>r.id),["sa:L01:r07","sa:L01:r09","sa:L01:r03"]);assert.deepStrictEqual(rid.slice(0,3).map(r=>!!r.pos),[false,false,true]);
assert.throws(()=>tryLoad(L=>{L.recall[0].id="sa:L02:r01"}),/must look like sa:L01:rnn/);
assert.throws(()=>tryLoad(L=>{L.recall[0].id="r01"}),/must look like/);
assert.throws(()=>tryLoad(L=>{L.recall[3].id="sa:L01:r01"}),/already used/,"an explicit id may not collide with a position id");
assert.throws(()=>tryLoad(L=>{L.recall[0].id="sa:L01:r05";L.recall[1].id="sa:L01:r05"}),/already used/);
/* the lesson text is inlined and safe inside <script> */
tryLoad(()=>{});const out=render({curriculumDir:tmp});
fs.rmSync(tmp,{recursive:true,force:true});
assert.ok(out.includes(JSON.stringify(real[0].title).slice(1,-1)),"lesson title must be inlined in orale.html");
const tmp2=fs.mkdtempSync(path.join(os.tmpdir(),"orale-cur-"));
const L2=JSON.parse(JSON.stringify(base));L2.title="</script><b>x y";fs.writeFileSync(path.join(tmp2,"L01.json"),JSON.stringify(L2));
const o2=render({curriculumDir:tmp2});fs.rmSync(tmp2,{recursive:true,force:true});
assert.strictEqual((o2.match(/<\/script>/g)||[]).length,1,"lesson text must not be able to close the inline script");
assert.ok(!o2.includes(" "),"raw U+2028 must be escaped in inlined JSON");
/* nothing hard-coded: no lesson goal/speaking text appears in the lessons module or the engine */
const srcAll=fs.readdirSync(path.join(ROOT,"src","js")).filter(f=>/^(06a|07|11a)-/.test(f)).map(f=>fs.readFileSync(path.join(ROOT,"src","js",f),"utf8")).join("\n");
real.forEach(L=>[L.goal,L.speaking].forEach(t=>assert.ok(!srcAll.includes(t),L.id+" text must not be hard-coded in src/js: "+t.slice(0,40))));
console.log("PASS: curriculum loader (10 lessons, required fields, voice table, script-safe inlining, no hard-coded text)");
