#!/usr/bin/env node
/* Lesson-loader build test: loadLessons() (tools/build.js) must reject a lesson with any missing/empty required field,
   require every dialogue line's "voice" and every recall item's "id" (no speaker table, no position ids), and the inlined JSON must be script-safe.
   Also checks that no lesson text is hard-coded in src/. Run: node tools/curriculum-test.js */
const fs=require("fs"),os=require("os"),path=require("path"),assert=require("assert");
const build=require("./build.js");
const {loadLessons,render}=build;
const ROOT=path.join(__dirname,"..");
const real=loadLessons();
assert.strictEqual(real.length,10,"curriculum/ must hold L01..L10");
const base=JSON.parse(fs.readFileSync(path.join(ROOT,"curriculum","L01.json"),"utf8"));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"orale-cur-"));
function tryLoad(mut,name,opts){fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);
 const L=JSON.parse(JSON.stringify(base));mut(L);fs.writeFileSync(path.join(tmp,name||"L01.json"),JSON.stringify(L));return loadLessons(Object.assign({curriculumDir:tmp},opts))}
/* voice and recall id come from the data, unchanged */
real.forEach(L=>{const raw=JSON.parse(fs.readFileSync(path.join(ROOT,"curriculum",L.id+".json"),"utf8"));
 assert.deepStrictEqual(L.dialogue.map(x=>x.voice),raw.dialogue.map(x=>x.voice),L.id+": dialogue voices must be the data's");
 assert.deepStrictEqual(L.recall.map(x=>x.id),raw.recall.map(x=>x.id),L.id+": recall ids must be the data's");
 });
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
/* voices come only from the line: no speaker table, so a line without one fails whoever the speaker is */
assert.ok(!("LESSON_SPEAKER_VOICE" in build),"the speaker-name table must be gone");
assert.throws(()=>tryLoad(L=>{delete L.dialogue[0].voice}),/dialogue\[0\] voice .*must be one of/);
assert.throws(()=>tryLoad(L=>{L.dialogue[1].voice=""}),/dialogue\[1\] voice/);
assert.throws(()=>tryLoad(L=>{L.dialogue[0].voice="robot"}),/must be one of/);
assert.strictEqual(tryLoad(L=>{delete L.roleplay;L.dialogue[0].speaker="Nadie";L.dialogue[0].voice="female_mx"})[0].dialogue[0].voice,"female_mx","the speaker name plays no part");
/* recall ids come only from the item: missing / bad / foreign / duplicate ids fail; reordering keeps each id with its content */
assert.throws(()=>tryLoad(L=>{delete L.recall[2].id}),/recall\[2\]\.id .*must look like sa:L01:rnn/);
assert.throws(()=>tryLoad(L=>{L.recall[0].id="sa:L02:r01"}),/must look like sa:L01:rnn/);
assert.throws(()=>tryLoad(L=>{L.recall[0].id="r01"}),/must look like/);
assert.throws(()=>tryLoad(L=>{L.recall[3].id=L.recall[0].id}),/already used/);
const moved=tryLoad(L=>{L.recall.reverse()})[0].recall;
assert.deepStrictEqual(moved.map(r=>[r.id,r.es]),base.recall.map(r=>[r.id,r.es]).reverse());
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
console.log("PASS: curriculum loader (10 lessons, required fields, voices and recall ids from the data, script-safe inlining, no hard-coded text)");
