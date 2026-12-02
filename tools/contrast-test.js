#!/usr/bin/env node
/* Colour contrast gate for src/style.css (design refresh).
   Parses the three token blocks (light default, dark via the phone setting, dark via the Settings override) and checks:
   - every text/background pair meets WCAG 4.5:1 in BOTH themes (semantic pairs: tint+text, solid+on-colour),
   - the brand palette is exactly the one in the brief,
   - the two dark blocks are identical (so the Settings override looks the same as the phone setting),
   - the "wrong" red is clearly a different hue from the brand terracotta (and a colour is never the only signal: see feedback markup in the app). */
const fs=require("fs"),path=require("path");
const css=fs.readFileSync(path.join(__dirname,"..","src","style.css"),"utf8").split("\r\n").join("\n");
function props(block){const o={};block.replace(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g,(m,k,v)=>{o[k]=v.trim();return m});return o}
function grab(re,label){const m=re.exec(css);if(!m){console.error("FAIL: token block not found: "+label);process.exit(1)}return props(m[1])}
const light=grab(/:root\{\s*(--b-cream[^}]*)\}/,"light :root");
const darkAuto=grab(/@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/,"dark (phone setting)");
const darkForced=grab(/:root\[data-theme="dark"\]\{([^}]*)\}/,"dark (Settings override)");
let fail=0;const bad=m=>{console.error("FAIL: "+m);fail++};
const hex=h=>{h=h.replace("#","");return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const lum=h=>{const c=hex(h).map(v=>v/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const hue=h=>{const [r,g,b]=hex(h).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;let H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H*=60;return (H+360)%360};
const hueGap=(a,b)=>{const d=Math.abs(hue(a)-hue(b));return Math.min(d,360-d)};

/* brand palette from the brief */
const BRAND={"--b-cream":"#FDF6E3","--b-cobalt":"#1A4B8C","--b-marigold":"#F5A623","--b-terra":"#B8482C","--b-ink":"#14213D"};
Object.keys(BRAND).forEach(k=>{if((light[k]||"").toUpperCase()!==BRAND[k])bad("brand colour "+k+" must be "+BRAND[k]+", got "+light[k])});
/* the two dark blocks must match exactly */
const kd=Object.keys(darkForced);
kd.forEach(k=>{if(darkAuto[k]!==darkForced[k])bad("dark blocks differ at "+k+": "+darkAuto[k]+" vs "+darkForced[k])});
Object.keys(darkAuto).forEach(k=>{if(!(k in darkForced))bad("dark (phone) has "+k+" but dark (override) does not")});

/* [foreground token, background token, minimum ratio, why] */
const SEM=["ok","bad","streak","prog","rest"];
const PAIRS=[["--text","--bg",4.5],["--text","--surface",4.5],["--text","--surface2",4.5],["--muted","--bg",4.5],["--muted","--surface",4.5],["--muted","--surface2",4.5],["--faint","--bg",4.5],["--faint","--surface",4.5],
 ["--accent","--bg",4.5],["--accent","--surface",4.5],["--terra","--bg",4.5],["--terra","--surface",4.5],["--cta-on","--cta",4.5],
 ["--streak-fg","--bg",4.5],["--line-strong","--bg",3]];
SEM.forEach(n=>{PAIRS.push(["--"+n+"-fg","--"+n+"-bg",4.5],["--"+n+"-on","--"+n,4.5],["--"+n+"-fg","--surface",4.5])});
[["light",light],["dark",darkForced]].forEach(([name,t])=>{
  const g=k=>{if(!/^#[0-9A-Fa-f]{6}$/.test(t[k]||light[k]||""))throw new Error(name+": token "+k+" missing or not #rrggbb: "+(t[k]||light[k]));return t[k]||light[k]};
  PAIRS.forEach(([f,b,min])=>{const r=ratio(g(f),g(b));if(r<min)bad(name+": "+f+" "+g(f)+" on "+b+" "+g(b)+" is "+r.toFixed(2)+":1, needs "+min+":1")});
  /* wrong-red must not be mistaken for the brand terracotta */
  const gap=hueGap(g("--bad"),g("--terra"));if(gap<24)bad(name+": --bad and --terra are only "+gap.toFixed(0)+" degrees of hue apart (need 24+)");
  /* every state tint must differ from the page background so the state is visible without relying on its text colour alone */
  SEM.forEach(n=>{if(g("--"+n+"-bg").toUpperCase()===g("--bg").toUpperCase())bad(name+": --"+n+"-bg equals the page background")});
});
if(fail){console.error(fail+" contrast check(s) failed");process.exit(1)}
console.log("PASS: colour contrast ("+PAIRS.length+" text/background pairs x light+dark at 4.5:1, brand palette exact, dark blocks in sync, wrong-red vs terracotta hue gap "+hueGap(light["--bad"],light["--terra"]).toFixed(0)+"/"+hueGap(darkForced["--bad"],darkForced["--terra"]).toFixed(0)+" degrees)");
