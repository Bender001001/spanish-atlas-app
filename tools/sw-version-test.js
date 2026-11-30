#!/usr/bin/env node
/* Cache retirement test. 2.0.0 shipped recordings that were later regenerated under the SAME file names, and
   static files are cache-first, so APP_VERSION must differ from it: the real app/sw.js, registered with the
   current APP_VERSION, must use its own cache and delete the old one on activate.
   Run: node tools/sw-version-test.js */
const fs=require("fs"),path=require("path"),assert=require("assert");
const ROOT=path.join(__dirname,"..");
const version=/const APP_VERSION ?= ?"([^"]+)"/.exec(fs.readFileSync(path.join(ROOT,"app","orale.html"),"utf8"))[1];
assert.notStrictEqual(version,"2.0.0","APP_VERSION must move past 2.0.0 or installed copies keep the old audio");
assert.strictEqual(require("../package.json").version,version,"package.json version must match APP_VERSION");
(async()=>{
 const h={},opened=[],deleted=[];
 const self={location:{href:"http://localhost/sw.js?v="+version},addEventListener(ev,fn){h[ev]=fn},skipWaiting(){return Promise.resolve()},clients:{claim(){}}};
 const caches={open:n=>{opened.push(n);return Promise.resolve({addAll(){return Promise.resolve()}})},
  keys:()=>Promise.resolve(["orale-v2.0.0","orale-v"+version,"someone-else"]),delete:n=>{deleted.push(n);return Promise.resolve(true)}};
 new Function("self","caches",fs.readFileSync(path.join(ROOT,"app","sw.js"),"utf8"))(self,caches);
 const run=ev=>{let p;h[ev]({waitUntil:x=>{p=x}});return p};
 await run("install");await run("activate");
 assert.deepStrictEqual(opened,["orale-v"+version],"the cache name must carry the app version");
 assert.deepStrictEqual(deleted,["orale-v2.0.0"],"activate must delete the old version's cache and nothing else");
 console.log("PASS: service worker cache orale-v"+version+" replaces orale-v2.0.0");
})().catch(e=>{console.error("FAIL:",e.message);process.exit(1)});
