/* ================= MASCOT: an original axolotl, hand-built SVG =================
   Not a bird and not any existing character: a pale-peach axolotl with terracotta feathery gills, a cobalt-and-marigold
   serape band, and tile-diamond sparkles when it celebrates. Brand colours only. Decorative (the text beside it says everything),
   so it is aria-hidden. Shown on Today and on lesson completion.
   axolotl("idle"|"cheer", px): the gills sway gently (CSS .ax-gill) unless animation is off or the phone asks for reduced motion. */
let _axN=0;
function axolotl(mood,px){mood=mood==="cheer"?"cheer":mood==="scribe"?"scribe":"idle";px=px||96;const id="axb"+(++_axN),cheer=mood==="cheer",scribe=mood==="scribe";
 const INK="#14213D",PEACH="#F7C7B4",BELLY="#FDE3D6",TERRA="#B8482C",TERRA2="#D9694A",COB="#1A4B8C",MARI="#F5A623";
 const gill=(side)=>{const m=side==="l"?-1:1,x=60+m*27;
  return '<g class="ax-gill ax-'+side+'" style="transform-origin:'+(60+m*24)+'px 46px">'
   +[[-9,-17],[2,-22],[13,-17]].map(p=>'<path d="M'+(60+m*24)+' '+(46+p[0]*.5)+'Q'+(x+m*10)+' '+(46+p[0])+' '+(x+m*(17+Math.abs(p[1])*.25))+' '+(46+p[1]*.62+p[0]*.4)+'" stroke="'+TERRA+'" stroke-width="4.6" stroke-linecap="round" fill="none"/>'
    +'<circle cx="'+(x+m*(17+Math.abs(p[1])*.25))+'" cy="'+(46+p[1]*.62+p[0]*.4)+'" r="3.7" fill="'+TERRA2+'" stroke="'+TERRA+'" stroke-width="1.6"/>').join("")+'</g>'};
 return '<svg class="axolotl'+(cheer?" cheer":"")+'" width="'+px+'" height="'+Math.round(px*.86)+'" viewBox="0 0 120 103" aria-hidden="true" focusable="false">'
  +'<defs><clipPath id="'+id+'"><ellipse cx="60" cy="72" rx="35" ry="21"/></clipPath></defs>'
  /* tail */
  +'<path d="M92 76c12-2 20-9 22-17-1 11-7 22-24 26z" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/>'
  /* body + serape band */
  +'<ellipse cx="60" cy="72" rx="35" ry="21" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/>'
  +'<g clip-path="url(#'+id+')"><rect x="22" y="66" width="76" height="9" fill="'+COB+'"/><rect x="22" y="69.2" width="76" height="2.6" fill="'+MARI+'"/>'
  +[34,48,62,76,90].map(x=>'<path d="M'+x+' 68.2l2.4 2.4-2.4 2.4-2.4-2.4z" fill="#FDF6E3"/>').join("")+'</g>'
  +'<ellipse cx="60" cy="72" rx="35" ry="21" fill="none" stroke="'+INK+'" stroke-width="2.4"/>'
  /* legs / arms */
  +(cheer?'<path d="M36 64c-9-3-13-11-12-20 1 -2 5-2 5 1 0 6 4 10 11 12z" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M84 64c9-3 13-11 12-20-1-2-5-2-5 1 0 6-4 10-11 12z" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/>'
   :'<ellipse cx="40" cy="91" rx="8.5" ry="5.2" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/><ellipse cx="80" cy="91" rx="8.5" ry="5.2" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/>')
  +'<ellipse cx="50" cy="91.5" rx="8" ry="5" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/><ellipse cx="70" cy="91.5" rx="8" ry="5" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/>'
  /* gills behind the head */
  +gill("l")+gill("r")
  /* head */
  +'<ellipse cx="60" cy="47" rx="30" ry="24" fill="'+PEACH+'" stroke="'+INK+'" stroke-width="2.4"/>'
  +'<ellipse cx="60" cy="56" rx="19" ry="11" fill="'+BELLY+'"/>'
  +'<circle cx="47" cy="45" r="3.6" fill="'+INK+'"/><circle cx="73" cy="45" r="3.6" fill="'+INK+'"/><circle cx="48.2" cy="43.8" r="1.1" fill="#fff"/><circle cx="74.2" cy="43.8" r="1.1" fill="#fff"/>'
  +'<circle cx="40" cy="53" r="3.4" fill="'+TERRA2+'" opacity=".55"/><circle cx="80" cy="53" r="3.4" fill="'+TERRA2+'" opacity=".55"/>'
  +(cheer?'<path d="M51 54q9 11 18 0z" fill="'+INK+'"/><path d="M55 58.6q5 3 10 0" stroke="'+TERRA2+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
   :'<path d="M52 55q8 6.5 16 0" stroke="'+INK+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>')
  /* Anselmo, the scribe: the same axolotl with round spectacles and a quill */
  +(scribe?'<circle cx="47" cy="45" r="7.6" fill="#FDF6E3" fill-opacity=".35" stroke="'+INK+'" stroke-width="2.2"/><circle cx="73" cy="45" r="7.6" fill="#FDF6E3" fill-opacity=".35" stroke="'+INK+'" stroke-width="2.2"/><path d="M54.6 44.5h10.8" stroke="'+INK+'" stroke-width="2.2"/><path d="M84 30 106 4c4 9 2 19-9 24z" fill="#FDF6E3" stroke="'+INK+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M84 30 101 10" stroke="'+COB+'" stroke-width="2" stroke-linecap="round"/>':"")
  /* tile-diamond sparkles when celebrating */
  +(cheer?'<path d="M14 18l4 5-4 5-4-5z" fill="'+MARI+'" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M106 12l3.4 4.2-3.4 4.2-3.4-4.2z" fill="'+COB+'"/><path d="M98 34l2.6 3.2-2.6 3.2-2.6-3.2z" fill="'+TERRA+'"/><path d="M24 4l2.6 3.2L24 10.4l-2.6-3.2z" fill="'+TERRA+'"/>':"")
  +'</svg>'}
