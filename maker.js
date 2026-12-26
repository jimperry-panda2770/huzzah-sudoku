'use strict';
/* ---- puzzle maker: digs numbers out only while pure logic still solves it, so every puzzle has one answer and never needs a guess ---- */
// GEO[81] is the 9 by 9 grid; GEO[36] is Mini, 6 by 6 with boxes three wide and two tall
const geo=(N,W,H)=>{const UNITS=[],PEERS=[],all=[...Array(N).keys()];
  for(const i of all){const top=Math.floor(i/H)*H,left=i%H*W;
    UNITS.push(all.map(j=>i*N+j),all.map(j=>j*N+i),all.map(j=>(top+Math.floor(j/W))*N+left+j%W))}
  for(let i=0;i<N*N;i++)PEERS.push([...new Set(UNITS.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
  return{N,W,H,ALL:(1<<N)-1,DIG:all.map(i=>i+1),UNITS,PEERS,BOXES:UNITS.filter((_,k)=>k%3===2),LINES:UNITS.filter((_,k)=>k%3!==2)}};
const GEO={81:geo(9,3,3),36:geo(6,3,2)};
const bits=m=>{let n=0;while(m){m&=m-1;n++}return n};
let rand=Math.random; // a room swaps in its own dice, so everyone at a level gets the same puzzle
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// tier 1: last spot in a box. tier 2: any single. tier 3: locked numbers and pairs too.
function logic(p,tier){
  const {N,ALL,UNITS,PEERS,BOXES,LINES}=GEO[p.length],Z=N*N,g=p.slice(),m=Array(Z).fill(ALL);let left=Z;
  const put=(i,b)=>{g[i]=32-Math.clz32(b);m[i]=0;left--;for(const q of PEERS[i])m[q]&=~b};
  for(let i=0;i<Z;i++)if(p[i])put(i,1<<p[i]-1);
  const only=us=>{let hit=false;for(const u of us)for(let b=1;b<=ALL;b<<=1){let at=-1,n=0;for(const i of u)if(m[i]&b){at=i;n++}if(n===1){put(at,b);hit=true}}return hit};
  const drop=(i,b)=>{if(m[i]&b){m[i]&=~b;return true}return false};
  while(left){
    if(only(BOXES))continue;
    if(tier<2)return null;
    if(only(LINES))continue;
    let hit=false;
    for(let i=0;i<Z;i++)if(m[i]&&bits(m[i])===1){put(i,m[i]);hit=true}
    if(hit)continue;
    if(tier<3)return null;
    for(const [A,B] of [[BOXES,LINES],[LINES,BOXES]])for(const u of A)for(let b=1;b<=ALL;b<<=1){
      const s=u.filter(i=>m[i]&b);if(s.length<2||s.length>3)continue;
      for(const v of B)if(s.every(i=>v.includes(i)))for(const i of v)if(!s.includes(i)&&drop(i,b))hit=true}
    for(const u of UNITS){
      const two=u.filter(i=>bits(m[i])===2);
      for(const a of two)for(const c of two)if(a<c&&m[a]===m[c]){const k=m[a];for(const i of u)if(i!==a&&i!==c&&drop(i,k))hit=true}
      for(let x=1;x<=ALL;x<<=1)for(let y=x<<1;y<=ALL;y<<=1){
        const X=u.filter(i=>m[i]&x),Y=u.filter(i=>m[i]&y);
        if(X.length===2&&Y.length===2&&X[0]===Y[0]&&X[1]===Y[1])for(const i of X)if(drop(i,ALL&~(x|y)))hit=true}}
    if(!hit)return null;
  }
  return g;
}
function fullGrid(Z){
  const {ALL,DIG,PEERS}=GEO[Z],g=Array(Z).fill(0);
  const go=()=>{let best=-1,bm=0,bn=10;
    for(let i=0;i<Z;i++)if(!g[i]){let k=ALL;for(const q of PEERS[i])if(g[q])k&=~(1<<g[q]-1);const n=bits(k);if(n<bn){best=i;bm=k;bn=n;if(n<2)break}}
    if(best<0)return true;
    for(const d of shuffle(DIG.slice()))if(bm&1<<d-1){g[best]=d;if(go())return true}
    g[best]=0;return false};
  go();return g}
const SPEC={mini:{tier:2,keep:12,size:36},easy:{tier:1,keep:38},medium:{tier:2,keep:30},hard:{tier:3,keep:25}};
function make(level){
  const {tier,keep,size=81}=SPEC[level];let last;
  for(let t=0;t<40;t++){
    const sol=fullGrid(size),p=sol.slice();let n=size;
    for(const i of shuffle([...Array(size).keys()])){if(n<=keep)break;const v=p[i];p[i]=0;if(logic(p,tier))n--;else p[i]=v}
    last={p,sol};
    if(level!=='hard'?n<=keep+2:!logic(p,2))break;
  }
  return last}

function makeFrom(level,seed){let s=seed|0;rand=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  try{return make(level)}finally{rand=Math.random}}
