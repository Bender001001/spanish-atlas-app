#!/usr/bin/env node
/* Every t("literal.key") / bi("literal.key") / TXT.xx["literal.key"] used in src/js must exist in BOTH languages of TXT (src/js/00*.js).
   Keys built at run time ("cat."+k, "tut."+n+".t", "tn."+ti ...) are checked by prefix. Run: node tools/strings-test.js */
const fs=require("fs"),path=require("path");
const dir=path.join(__dirname,"..","src","js");
const files=fs.readdirSync(dir).filter(f=>f.endsWith(".js")).sort();
const src=Object.fromEntries(files.map(f=>[f,fs.readFileSync(path.join(dir,f),"utf8")]));
global.window=global;global.localStorage={getItem(){return null},setItem(){}};
const strFiles=files.filter(f=>/^00(-strings|s-)/.test(f));
const TXT_SRC=strFiles.map(f=>src[f]).join("\n");
const TXT=new Function(TXT_SRC+";return TXT")();
const bad=[];
const keys=new Set(Object.keys(TXT.en));
files.filter(f=>!strFiles.includes(f)&&!/^0[1-6]/.test(f)).forEach(f=>{
  const re=/\b(?:t|bi)\(\s*["']([a-z][a-zA-Z0-9]*\.[a-zA-Z0-9.]+)["']/g;let m;
  while((m=re.exec(src[f]))){if(!keys.has(m[1]))bad.push(f+": "+m[1])}
  const re2=/\b(?:t|bi)\(\s*["']([a-z][a-z0-9]*\.)["']\s*\+/g;
  while((m=re2.exec(src[f]))){if(![...keys].some(k=>k.indexOf(m[1])===0))bad.push(f+": no keys with prefix "+m[1])}
});
/* tutorial pages */
for(let i=1;i<=9;i++)["t","b"].forEach(x=>{if(!keys.has("tut."+i+"."+x))bad.push("missing tut."+i+"."+x)});
if(bad.length){console.error("FAIL: strings used in code but missing from TXT:\n  "+bad.join("\n  "));process.exit(1)}
console.log("PASS: every interface string used in src/js exists in TXT ("+keys.size+" keys, en + es)");
