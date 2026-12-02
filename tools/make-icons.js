#!/usr/bin/env node
/* Builds the app icons from the project's own axolotl mascot (src/js/00b-mascot.js), on cobalt.
   Writes app/icon.svg and app/icons/*.png. NOT part of `npm test` or the build: the PNGs are committed.
   Needs a Chromium-family browser for rasterizing: set CHROME=<path to chrome.exe / msedge.exe> if it is not found.
   Run: node tools/make-icons.js */
const fs=require("fs"),path=require("path"),cp=require("child_process"),os=require("os");
const ROOT=path.join(__dirname,"..");
const COBALT="#1A4B8C";
const src=fs.readFileSync(path.join(ROOT,"src","js","00b-mascot.js"),"utf8");
const axolotl=new Function(src+";return axolotl")();
/* the mascot's inner markup (viewBox 0 0 120 103) without its own <svg> wrapper */
const inner=axolotl("idle",120).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"");
/* fill = fraction of the canvas width the mascot spans. Maskable icons keep everything inside the central safe circle (r = 40%),
   the mascot's half-diagonal is about 79 of its 120 units, so 0.60 width puts its corners at ~0.39 of the canvas. */
function svg(size,fill,round){const s=size*fill/120,x=(size-120*s)/2,y=(size-103*s)/2+size*0.01;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'">'
   +'<rect width="'+size+'" height="'+size+'"'+(round?' rx="'+Math.round(size*0.19)+'"':"")+' fill="'+COBALT+'"/>'
   +'<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+s.toFixed(4)+')">'+inner+'</g></svg>'}
const out=path.join(ROOT,"app","icons");fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(ROOT,"app","icon.svg"),svg(512,0.74,true)+"\n");
const jobs=[["icon-192.png",192,0.74],["icon-512.png",512,0.74],["icon-maskable-192.png",192,0.60],["icon-maskable-512.png",512,0.60],["apple-touch-icon.png",180,0.74]];
const guesses=[process.env.CHROME,"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe","C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe","/usr/bin/google-chrome","/usr/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean);
const chrome=guesses.find(p=>fs.existsSync(p));
if(!chrome){console.error("No Chromium-family browser found; set CHROME=<path>");process.exit(1)}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"orale-icons-"));
jobs.forEach(([name,size,fill])=>{
  const page=path.join(tmp,name+".html");
  fs.writeFileSync(page,'<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:'+COBALT+'}svg{display:block}</style>'+svg(size,fill,false));
  cp.execFileSync(chrome,["--headless=new","--disable-gpu","--hide-scrollbars","--force-device-scale-factor=1","--window-size="+size+","+size,"--screenshot="+path.join(out,name),"file:///"+page.replace(/\\/g,"/")],{stdio:"ignore"});
  console.log("wrote app/icons/"+name+" ("+size+"x"+size+")")});
fs.rmSync(tmp,{recursive:true,force:true});
