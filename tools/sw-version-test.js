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
 const h={},opened=[],deleted=[],added=[];
 const self={location:{href:"http://localhost/sw.js?v="+version},addEventListener(ev,fn){h[ev]=fn},skipWaiting(){return Promise.resolve()},clients:{claim(){}}};
 const caches={open:n=>{opened.push(n);return Promise.resolve({addAll(l){added.push(...l);return Promise.resolve()},add(u){added.push(u);return Promise.resolve()}})},
  keys:()=>Promise.resolve(["orale-v2.0.0","orale-v2.1.0","orale-v2.2.0","orale-v2.3.0","orale-v2.4.0","orale-v2.5.0","orale-v"+version,"someone-else"]),delete:n=>{deleted.push(n);return Promise.resolve(true)}};
 new Function("self","caches",fs.readFileSync(path.join(ROOT,"app","sw.js"),"utf8"))(self,caches);
 const run=ev=>{let p;h[ev]({waitUntil:x=>{p=x}});return p};
 await run("install");await run("activate");
 assert.deepStrictEqual(opened,["orale-v"+version],"the cache name must carry the app version");
 assert.deepStrictEqual(deleted,["orale-v2.0.0","orale-v2.1.0","orale-v2.2.0","orale-v2.3.0","orale-v2.4.0","orale-v2.5.0"],"activate must delete the old versions' caches and nothing else");
 assert.strictEqual(version,"2.6.0","this release is 2.6.0 (cache orale-v2.6.0)");
 /* self-hosted fonts: on disk, in the precache, and no CDN request anywhere in the shipped page */
 const fonts=fs.readdirSync(path.join(ROOT,"app","fonts")).filter(f=>f.endsWith(".woff2"));
 assert.ok(fonts.length>=2,"app/fonts needs the body and display woff2 files");
 fonts.forEach(f=>assert.ok(added.includes("./fonts/"+f),"service worker must precache ./fonts/"+f));
 assert.ok(added.includes("./index.html")&&added.includes("./orale.html"),"both ./orale.html and ./index.html must be precached (bare URL works offline)");
 const page=fs.readFileSync(path.join(ROOT,"app","orale.html"),"utf8");
 assert.ok(!/fonts\.(googleapis|gstatic)\.com|cdn\.|unpkg|jsdelivr|cdnjs/i.test(page),"no CDN or web-font request allowed (offline PWA)");
 fonts.forEach(f=>assert.ok(page.includes("fonts/"+f),"@font-face must point at fonts/"+f));
 console.log("PASS: service worker cache orale-v"+version+" replaces orale-v2.0.0 and orale-v2.1.0; "+fonts.length+" self-hosted fonts precached, no CDN");
})().catch(e=>{console.error("FAIL:",e.message);process.exit(1)});
