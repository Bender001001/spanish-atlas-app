#!/usr/bin/env node
/* Unit tests for the pure parts of the Listen quiz and the dialogue practice (src/js/11d-ls-pure.js, loaded alone),
   plus data checks: Lesson 1 has valid choices, the L02-L10 draft file is valid but NOT enabled, loadLessons() rejects bad choices/roleplay.
   Run: node tools/listen-speak-test.js */
const fs=require("fs"),os=require("os"),path=require("path"),assert=require("assert");
const ROOT=path.join(__dirname,"..");
const rd=f=>fs.readFileSync(f,"utf8").split("\r\n").join("\n");
const P=new Function(rd(path.join(ROOT,"src","js","11d-ls-pure.js"))+";return{lsNorm,lsDist,lsWordOk,lsMatch,lsBest,lqNew,lqCurrent,lqDone,lqAnswer,lqSummary,lsShuffle,rpSteps,LQ_MAX_ASKS}")();
const {lsNorm,lsDist,lsMatch,lsBest,lqNew,lqCurrent,lqDone,lqAnswer,lqSummary,lsShuffle,rpSteps}=P;
/* ---- normalising ---- */
assert.strictEqual(lsNorm("¿Y tú?"),"y tu");
assert.strictEqual(lsNorm("  Bien,   gracias. ¿Y tú? "),"bien gracias y tu");
assert.strictEqual(lsNorm("Buenos DÍAS, Ana!"),"buenos dias ana");
assert.strictEqual(lsNorm("¡Adiós!..."),"adios");
assert.strictEqual(lsNorm(null),"");
/* ---- matching ---- */
const E1="Bien, gracias. ¿Y tú?";
assert.ok(lsMatch("bien gracias y tu",E1).pass,"accents and punctuation do not matter");
assert.ok(lsMatch("BIEN GRACIAS Y TÚ",E1).pass,"case does not matter");
assert.strictEqual(lsMatch("bien gracias",E1).ratio,0.5);assert.ok(!lsMatch("bien gracias",E1).pass,"half the line is not a pass");
assert.ok(lsMatch("bein grasias y tu",E1).pass,"a swapped pair and a one-letter slip are small typos");
assert.ok(!lsMatch("",E1).pass&&!lsMatch("   ",E1).pass,"hearing nothing never passes");
assert.ok(!lsMatch("anything","¿?").pass,"an expected line with no words never passes");
/* "¿Y tú?" has two words; a short word must be exact, so 'y' for 'e' or 'tu' for 'su' fails */
assert.ok(lsMatch("y tu","¿Y tú?").pass);assert.ok(lsMatch("¿y tú?","¿Y tú?").pass);
assert.ok(!lsMatch("e tu","¿Y tú?").pass&&!lsMatch("y su","¿Y tú?").pass,"short words must be exact");
/* close but wrong: a different word is not a typo */
assert.ok(!lsMatch("buenas noches","Buenas tardes").pass,"buenas noches is not buenas tardes");
assert.ok(!lsMatch("hasta luego ana","Hasta mañana, Ana.").pass,"2 of 3 words is below 80 percent");
assert.ok(!lsMatch("buenos dias","Buenas noches").pass);
assert.ok(lsMatch("hasta mañana ana","Hasta mañana, Ana.").pass);assert.ok(lsMatch("hasta manana ana","Hasta mañana, Ana.").pass,"no tilde on the n is fine");
/* about 80 percent: 4 of 5 passes, 3 of 5 does not; extra heard words are ignored; a heard word is used once */
const E5="Más o menos. Hasta luego.";
assert.strictEqual(lsMatch("mas menos hasta luego",E5).ratio,0.8);assert.ok(lsMatch("mas menos hasta luego",E5).pass);
assert.ok(!lsMatch("mas menos hasta",E5).pass);assert.ok(lsMatch("pues mas o menos hasta luego eh",E5).pass);
assert.ok(!lsMatch("hola hola hola","Hola, hola, hola, hola, buenos dias").pass);assert.strictEqual(lsMatch("hola","Hola, hola").hit,1,"one heard word cannot match two expected words");
assert.strictEqual(lsDist("bien","bein"),1);assert.strictEqual(lsDist("gracias","grasias"),1);assert.strictEqual(lsDist("","abc"),3);
assert.ok(lsMatch("grasias","gracias").pass&&!lsMatch("gracia","gracias.  hola").pass);
/* alternatives: the best guess wins */
const b=lsBest(["vien grasia y tu","bien gracias y tu"],E1);assert.ok(b.pass&&b.heard==="bien gracias y tu");
assert.deepStrictEqual(lsBest([],E1).pass,false);
/* ---- the retry queue ---- */
let s=lqNew(3);assert.deepStrictEqual(s.queue,[0,1,2]);assert.strictEqual(lqCurrent(s),0);
s=lqAnswer(s,true);s=lqAnswer(s,false);s=lqAnswer(s,true);
assert.deepStrictEqual(s.queue,[1],"a miss goes to the end of the queue (here: the only one left)");
s=lqAnswer(s,true);assert.ok(lqDone(s));assert.strictEqual(lqCurrent(s),-1);
assert.deepStrictEqual(lqSummary(s),{right:3,total:3,retried:1},"3 of 3, 1 retried");
/* the end of the queue, not the front */
let q=lqNew(3);q=lqAnswer(q,false);assert.deepStrictEqual(q.queue,[1,2,0]);
/* a question that is always missed is asked 3 times in all (1 + 2 more) and then the section ends */
let w=lqNew(1),asks=0;while(!lqDone(w)){asks++;assert.ok(asks<=10,"must terminate");w=lqAnswer(w,false)}
assert.strictEqual(asks,3);assert.deepStrictEqual(lqSummary(w),{right:0,total:1,retried:1});
/* miss, miss, then right on the third ask */
let r=lqNew(2);[false,true,false].forEach(x=>{r=lqAnswer(r,x)});assert.deepStrictEqual(r.queue,[0],"asked a third time");r=lqAnswer(r,true);assert.ok(lqDone(r));assert.deepStrictEqual(lqSummary(r),{right:2,total:2,retried:1});
/* answering on an empty queue changes nothing; the old state is never mutated */
assert.strictEqual(lqAnswer(w,true),w);const before=JSON.stringify(q);lqAnswer(q,true);assert.strictEqual(JSON.stringify(q),before);
/* many items, all wrong: ends after exactly 3 asks each */
let m=lqNew(4),n=0;while(!lqDone(m)){n++;m=lqAnswer(m,false)}assert.strictEqual(n,12);
/* ---- shuffle and role-play steps ---- */
const arr=["a","b","c"];const sh=lsShuffle(arr,()=>0);assert.deepStrictEqual(arr,["a","b","c"],"the input is left alone");assert.deepStrictEqual(sh.slice().sort(),arr);
for(let i=0;i<50;i++)assert.deepStrictEqual(lsShuffle(arr).slice().sort(),arr);
assert.deepStrictEqual(rpSteps([{speaker:"Carlos"},{speaker:"Ana"},{speaker:"Carlos"},{speaker:"Ana"}],"Ana"),[{i:0,mine:false},{i:1,mine:true},{i:2,mine:false},{i:3,mine:true}]);
/* ---- data: Lesson 1 is on, the rest keep today's behaviour, the L02-L10 draft is valid but not enabled ---- */
const {loadLessons}=require("./build.js");
const real=loadLessons();const l1=real.find(l=>l.id==="L01");
assert.ok(l1.listening.every(x=>Array.isArray(x.choices)&&x.choices.length===3&&x.choices.filter(c=>c===x.answer).length===1),"every L01 listening item has 3 choices containing the answer");
assert.deepStrictEqual(l1.roleplay,{user:"Ana"});
real.filter(l=>l.id!=="L01").forEach(l=>{assert.ok(!("roleplay" in l),l.id+": role-play must stay off");l.listening.forEach(x=>assert.ok(!("choices" in x),l.id+": choices must stay off"))});
const draft=JSON.parse(fs.readFileSync(path.join(ROOT,"docs","draft-choices-L02-L10.json"),"utf8")).lessons;
assert.deepStrictEqual(Object.keys(draft),["L02","L03","L04","L05","L06","L07","L08","L09","L10"]);
Object.keys(draft).forEach(id=>{const L=real.find(l=>l.id===id);assert.strictEqual(draft[id].length,L.listening.length,id+": one draft per listening item");
 draft[id].forEach((d,i)=>{assert.strictEqual(d.answer,L.listening[i].answer,id+"["+i+"]: draft answer must equal the lesson answer");
  assert.strictEqual(d.choices.length,3);assert.strictEqual(d.choices.filter(c=>c===d.answer).length,1,id+"["+i+"]: exactly one choice is the answer");assert.strictEqual(new Set(d.choices).size,3)})});
/* ---- loader rejects bad choices and role-play ---- */
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"orale-ls-")),base=JSON.parse(rd(path.join(ROOT,"curriculum","L01.json")));
function tryLoad(mut){fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);const L=JSON.parse(JSON.stringify(base));mut(L);fs.writeFileSync(path.join(tmp,"L01.json"),JSON.stringify(L));return loadLessons({curriculumDir:tmp})}
tryLoad(()=>{});
assert.throws(()=>tryLoad(L=>{L.listening[0].choices=["Morning.","Night."]}),/listening\[0\]\.choices must be an array of exactly 3/);
assert.throws(()=>tryLoad(L=>{L.listening[0].choices=["Morning.","Evening.","Night."]}),/must contain the answer/);
assert.throws(()=>tryLoad(L=>{L.listening[0].choices=["Afternoon.","Afternoon.","Night."]}),/3 different options|exactly once/);
assert.throws(()=>tryLoad(L=>{L.listening[0].choices=["Morning.","Afternoon.",""]}),/exactly 3 non-empty/);
assert.throws(()=>tryLoad(L=>{L.listening[0].choices="Afternoon."}),/exactly 3/);
assert.strictEqual(tryLoad(L=>{delete L.listening[1].choices})[0].listening[1].choices,undefined,"an item without choices still loads (Show-answer mode)");
assert.throws(()=>tryLoad(L=>{L.roleplay={user:"Nadie"}}),/roleplay\.user/);
assert.throws(()=>tryLoad(L=>{L.roleplay={}}),/roleplay\.user/);
assert.throws(()=>tryLoad(L=>{L.dialogue.forEach(x=>{x.speaker="Ana"})}),/roleplay\.user/,"role-play needs two speakers");
assert.deepStrictEqual(tryLoad(L=>{L.recall.reverse()})[0].recall.map(x=>x.id).sort(),base.recall.map(x=>x.id).sort(),"recall ids untouched");
fs.rmSync(tmp,{recursive:true,force:true});
/* recall ids and answers of Lesson 1 are unchanged from main's data */
const old=JSON.parse(require("child_process").execSync("git show a9b3f0f:curriculum/L01.json",{cwd:ROOT,encoding:"utf8",maxBuffer:1e7}));
assert.deepStrictEqual(l1.recall,old.recall,"L01 recall (ids included) must not change");
assert.deepStrictEqual(l1.listening.map(x=>[x.script,x.question,x.answer]),old.listening.map(x=>[x.script,x.question,x.answer]),"L01 listening scripts, questions and answers must not change");
console.log("PASS: listen/speak pure functions (normalise, match, retry queue ends after 3 asks), L01 choices + role-play on, L02-L10 draft valid and off");
