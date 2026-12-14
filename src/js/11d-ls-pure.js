/* ================= LISTEN QUIZ + DIALOGUE PRACTICE: pure functions (no DOM, no storage) =================
   Tested on their own by tools/listen-speak-test.js, which loads THIS file alone: keep it free of anything outside it.
   - lsNorm / lsMatch: compare what the speech check heard with the expected line.
   - lq*: the Listen quiz queue. A missed question goes to the end and is asked again, at most LQ_MAX_ASKS times in all. */
const LQ_MAX_ASKS=3,LS_PASS=0.8;
/* lower-case, accents and punctuation removed, one space between words: "¿Y tú?" -> "y tu" */
function lsNorm(s){return String(s==null?"":s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ\s]/g," ").replace(/\s+/g," ").trim()}
/* edit distance; swapping two neighbouring letters ("bein" for "bien") counts as one edit */
function lsDist(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;const d=[];
 for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=i?0:j}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
 return d[m][n]}
/* a heard word counts as the expected word: equal, or a small typo (1 edit from 4 letters, 2 edits from 8 letters); short words must be exact */
function lsWordOk(h,e){if(h===e)return true;const L=Math.min(h.length,e.length);if(L<4)return false;return lsDist(h,e)<=(e.length>=8?2:1)}
/* how much of the expected line was heard: {pass, ratio, hit, total}. Each heard word can match only one expected word. Extra heard words are ignored. */
function lsMatch(heard,expected){const hw=lsNorm(heard).split(" ").filter(Boolean),ew=lsNorm(expected).split(" ").filter(Boolean),used=[];let hit=0;
 ew.forEach(e=>{for(let i=0;i<hw.length;i++)if(!used[i]&&lsWordOk(hw[i],e)){used[i]=true;hit++;break}});
 const ratio=ew.length?hit/ew.length:0;return{pass:ew.length>0&&ratio>=LS_PASS-1e-9,ratio:ratio,hit:hit,total:ew.length}}
/* the best of several recognition guesses (SpeechRecognition can return alternatives) */
function lsBest(alts,expected){let best=null;(alts||[]).forEach(a=>{const r=lsMatch(a,expected);if(!best||r.ratio>best.ratio)best={heard:a,ratio:r.ratio,pass:r.pass,hit:r.hit,total:r.total}});
 return best||{heard:"",ratio:0,pass:false,hit:0,total:0}}
/* ---- Listen quiz queue: state = {total, queue:[item indexes], asks:{i:n}, missed:{i:true}, right:{i:true}} ---- */
function lqNew(n){const q=[];for(let i=0;i<n;i++)q.push(i);return{total:n,queue:q,asks:{},missed:{},right:{}}}
function lqCurrent(s){return s.queue.length?s.queue[0]:-1}
function lqDone(s){return s.queue.length===0}
/* answer the current question; returns a NEW state. A miss goes to the end, unless it has already been asked LQ_MAX_ASKS times. */
function lqAnswer(s,ok){if(!s.queue.length)return s;const i=s.queue[0],n=(s.asks[i]||0)+1,asks=Object.assign({},s.asks),missed=Object.assign({},s.missed),right=Object.assign({},s.right),queue=s.queue.slice(1);
 asks[i]=n;if(ok)right[i]=true;else{missed[i]=true;if(n<LQ_MAX_ASKS)queue.push(i)}
 return{total:s.total,queue:queue,asks:asks,missed:missed,right:right}}
/* the closing summary: right = answered correctly in the end, retried = questions that were missed at least once */
function lqSummary(s){return{right:Object.keys(s.right).length,total:s.total,retried:Object.keys(s.missed).length}}
/* the options in a random order (rng injectable for tests); the original array is left alone */
function lsShuffle(a,rng){const r=rng||Math.random,o=a.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),x=o[i];o[i]=o[j];o[j]=x}return o}
/* role-play steps from a lesson dialogue: each step {i: line index in the dialogue, mine: true when the learner says it} */
function rpSteps(dialogue,user){return dialogue.map((x,i)=>({i:i,mine:x.speaker===user}))}
