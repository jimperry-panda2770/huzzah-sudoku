'use strict';
{
const $=i=>document.getElementById(i),popup=()=>!!document.querySelector('dialog[open]'),KEY='huzzah-sudoku-1',LV=['mini','easy','medium','hard'],cap=s=>s[0].toUpperCase()+s.slice(1);
const deal=({p,sol})=>{return{p,sol,v:p.slice(),n:p.map(()=>0),u:[],t:0,h:0,done:false}},fresh=l=>deal(make(l));
const COLORS=['tournament','ocean','garden','berry','sunset','stone','fantastic'];
// ---- the phone's Back button. The pause screen is the first screen, and leaving from it takes two presses
function depth(){return open==='tour'?(S.tour?2:1)+at:open==='menu'||open==='win'?1:2}
function goBack(){
  if(open==='tour'){if(at)tour(at-1);else if(S.tour){endTour();if(!open)menu()}else return false;return true}
  if(open==='ask'||open==='setup'){show('');return true}
  if(open==='menu'||open==='win')return false;
  menu();return true}
const LOOK={color:'tournament',mode:'auto',size:1,font:'clean',hc:false};
let flagsFor='',S,sel=-1,noteMode=false,open='',yes=null,popAt=-1,toastT;
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const save=()=>Saves.write(KEY,JSON.stringify(S));
const playing=()=>!open&&!popup(); // popup: a menu, Feedback or a message from the shared kit
// a room's puzzle has its own place, so it never replaces your own
const LVL=()=>S.level==='room'?G().l:S.level;
const G=()=>S.games[S.level],Q=()=>GEO[G().p.length];
const clock=t=>{const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=String(t%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s};
const count=()=>S.today.d===day()?S.today.n:0;

let cells=[];
function grid(){const {N}=Q();if(cells.length===N*N)return;
  $('board').innerHTML=G().p.map((_,i)=>`<button class="c" data-i="${i}" tabindex="-1"></button>`).join('');cells=[...$('board').children];
  $('app').classList.toggle('mini',N===6);for(const b of $('pad').querySelectorAll('[data-n]'))b.hidden=+b.dataset.n>N}
$('pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}<small></small></button>`).join('')+'<button id="erase" aria-label="Erase"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5h12v14H9l-6-7zM12 9l6 6M18 9l-6 6"/></svg></button>';

function draw(){
  grid();const g=G(),{N,W,H,DIG,PEERS}=Q(),sv=sel>=0?g.v[sel]:0,peers=sel>=0?PEERS[sel]:[];
  cells.forEach((el,i)=>{
    const v=g.v[i],c=i%N,r=Math.floor(i/N),k=['c'];
    if(c===N-1)k.push('x');else if(c%W===W-1)k.push('r');if(r===N-1)k.push('y');else if(r%H===H-1)k.push('d');
    if(!g.p[i])k.push('mine');
    if(peers.includes(i))k.push('peer');if(v&&v===sv)k.push('same');
    const clash=v&&PEERS[i].some(q=>g.v[q]===v);
    if(v&&!g.p[i]&&(clash||S.opt.bad&&v!==g.sol[i]))k.push('bad');
    if(i===sel)k.push('sel');if(i===popAt)k.push('pop');
    el.className=k.join(' ');
    el.innerHTML=v?v:g.n[i]?'<span class="n">'+DIG.map(d=>g.n[i]&1<<d-1?`<span class="${d===sv?'hit':''}">${d}</span>`:'<span></span>').join('')+'</span>':'';
    el.setAttribute('aria-label',`Row ${r+1}, column ${c+1}, ${v||'empty'}`);
  });popAt=-1;
  for(const b of $('pad').querySelectorAll('[data-n]')){const left=N-g.v.filter(x=>x===+b.dataset.n).length;b.lastChild.textContent=left>0?'×'+left:'✓';b.setAttribute('aria-label',b.dataset.n+', '+(left>0?left+' left':'all placed'));b.classList.toggle('done',left<=0)}
  $('pad').classList.toggle('note',noteMode);
  $('notes').setAttribute('aria-pressed',noteMode);$('notes').lastChild.textContent=noteMode?'Notes on':'Notes off';
  $('undo').style.opacity=g.u.length?1:.45;
  for(const b of $('levels').children)b.setAttribute('aria-pressed',b.dataset.l===S.level);
  $('today').textContent='Solved today: '+count();$('time').textContent=clock(g.t);
  $('snd').classList.toggle('off',!S.opt.snd);$('snd').setAttribute('aria-label',S.opt.snd?'Sound is on':'Sound is off');
  $('time').hidden=!S.opt.time||S.level==='room'&&self.ROOM?.style==='together'; // no clock when playing together
  dress();
}
function dress(){const R=document.documentElement,o=S.opt;R.dataset.c=o.color;R.dataset.z=o.size;R.dataset.f=o.font;R.style.colorScheme=o.mode==='auto'?'':o.mode;R.classList.toggle('hc',o.hc);document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor;
  for(const g of document.querySelectorAll('[data-o]'))for(const b of g.children)b.setAttribute('aria-pressed',b.dataset.v===String(o[g.dataset.o]));
  if(o.color!==flagsFor)flags();$('hcb').lastChild.textContent=o.hc?'On':'Off';$('hcb').setAttribute('aria-pressed',o.hc)}
// short sounds, made on the spot; all silent while sound is off
let ac;
function beep(f,d=.12,at=0,type='triangle',vol=.14){if(!S.opt.snd)return;try{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}}
const SFX={place(){beep(523);beep(784,.14,.06)},note(){beep(1100,.05,0,'sine',.1)},erase(){beep(300,.09);beep(220,.1,.06)},wrong(){beep(165,.2,0,'square',.05);beep(139,.25,.12,'square',.05)},line(){[523,659,784,1047].forEach((f,i)=>beep(f,.18,.05+i*.07))},num(at=0){[784,988,1175,1568,1175,1568].forEach((f,i)=>beep(f,.24,at+.05+i*.085,'sine',.17))},on(){[466,587,698].forEach((f,i)=>beep(f,.2,i*.09,'sawtooth',.06))}};
function setSound(on){S.opt.snd=on;if(on)SFX.on();else{$('fan').pause();const b=$('snd');b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash')}draw();save()}
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,1900)}
function show(id){hush();for(const s of['menu','ask','win','tour','look','prefs','setup'])$(s).hidden=s!==id;open=id;$('app').inert=!!id;if(id){$(id).scrollTop=0;$(id).querySelector('.big:not([hidden]),.alt').focus({preventScroll:true})}Back.need(depth())}
const mark=()=>{const g=G();g.u.push([g.v.slice(),g.n.slice()]);if(g.u.length>200)g.u.shift()};
function place(i,d){const g=G();g.v[i]=d;g.n[i]=0;popAt=i;if(S.opt.clean)for(const q of Q().PEERS[i])g.n[q]&=~(1<<d-1)}
function chime(i){const g=G(),right=k=>g.v[k]===g.sol[k];if(g.v.every((v,k)=>right(k)))return;
  if(!right(i))return S.opt.bad?SFX.wrong():SFX.place();
  const line=Q().UNITS.some(u=>u.includes(i)&&u.every(right)),all=g.sol.every((d,k)=>d!==g.v[i]||g.v[k]===d); // every one of this number is in
  if(line)SFX.line();if(all)SFX.num(line?.4:0);if(!line&&!all)SFX.place()}
function enter(d){
  const g=G();if(open||g.done||d>Q().N)return;
  if(sel<0)return toast('Tap a square first, then a number');
  if(g.p[sel])return toast('That number came with the puzzle');
  if(noteMode){if(g.v[sel])return toast('Erase the number to add notes');mark();g.n[sel]^=1<<d-1;SFX.note()}
  else{mark();if(g.v[sel]===d){g.v[sel]=0;SFX.erase()}else{place(sel,d);chime(sel);if(S.opt.say)speak(S.opt.bad&&d!==g.sol[sel]?d+', not right':String(d))}}
  after()}
function after(){
  const g=G();draw();save();
  if(g.v.every((v,i)=>v===g.sol[i]))win();
  else if(g.v.every(Boolean))toast('Board is full, but something isn’t right yet')}
function erase(){const g=G();if(open||g.done||sel<0||g.p[sel]||!(g.v[sel]||g.n[sel]))return;mark();g.v[sel]=0;g.n[sel]=0;SFX.erase();after()}
function undo(){const g=G(),u=g.u.pop();if(open||!u)return;[g.v,g.n]=u;SFX.note();after()}
function hint(){
  const g=G();if(open||g.done)return;
  let i=sel;if(i<0||g.v[i]===g.sol[i]){ // nothing useful selected: pick the open square with the fewest choices
    let bn=99;g.v.forEach((v,k)=>{if(v===g.sol[k])return;const n=Q().N-new Set(Q().PEERS[k].map(q=>g.v[q]).filter(Boolean)).size;if(n<bn){bn=n;i=k}})}
  mark();sel=i;g.h++;place(i,g.sol[i]);chime(i);after()}
function start(l){S.level=l;S.games[l]=fresh(l);sel=-1;noteMode=false;show('');draw();save()}
function sound(){const a=$('fan');a.currentTime=0;a.play().catch(()=>{})}
function win(){
  const g=G();if(g.done)return;g.done=true;sel=-1;
  if(S.today.d!==day())S.today={d:day(),n:0};S.today.n++;S.total++;const l=LVL();S.by[l]=(S.by[l]||0)+1;
  const best=S.best[l],rec=!g.h&&(!best||g.t<best);if(rec)S.best[l]=g.t;self.ROOM?.poke();
  if(S.opt.snd)sound();draw();save();winShow(rec&&best);confetti()}
function winShow(rec){const g=G(),r=S.level==='room'&&self.ROOM?.on;$('again').textContent=r?'See the room':'Next puzzle';
  $('winp').textContent=`${cap(LVL())} puzzle solved${r&&ROOM.style==='together'?'':' in '+clock(g.t)}${g.h?` with ${g.h} hint${g.h>1?'s':''}`:''}. ${rec?'That’s your best time yet! ':''}${count()?`${count()} solved today.`:''}`;show('win')}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const C=['var(--btn)','#fff','var(--flag)','#ff7a1a','#ffe08a'];
  for(let i=0;i<46;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}%;background:${C[i%5]};animation-duration:${2.4+Math.random()*2.6}s;animation-delay:${Math.random()*1.6}s`;$('win').append(e);setTimeout(()=>e.remove(),7000)}}
function menu(title){$('menuh').textContent=typeof title==='string'?title:'Paused';$('solvedline').textContent=`${count()} solved today, ${S.total} in all.`;
  $('best').innerHTML=LV.map(l=>`<span><b>${S.best[l]?clock(S.best[l]):'–'}</b>${cap(l)}<br>best<br>${S.by[l]||0} solved</span>`).join('');
  $('instm').hidden=installed()||!!S.installed;opts();if(open!=='menu')show('menu')}
function opts(){for(const b of document.querySelectorAll('[data-opt]')){const on=S.opt[b.dataset.opt];b.lastChild.textContent=on?'On':'Off';b.setAttribute('aria-pressed',!!on)}}
// ---- walkthrough: title, words, and picture frames [cells, picked square, pressed key]; a string of notes shows small
const TOUR=[
['Fill the grid','Every row, every column and every 3 by 3 box needs the numbers 1 to 9, once each.',[[[5,3,8,'',7,2,1,9,'']],[[5,3,8,6,7,2,1,9,''],3],[[5,3,8,6,7,2,1,9,4],8]],[]],
['Tap, then tap','Tap an empty square, then tap the number that goes there. A wrong number gets a red wavy line.',[[[5,3,8,'',7,2,1,9,4]],[[5,3,8,'',7,2,1,9,4],3],[[5,3,8,6,7,2,1,9,4],3,6]],[4,6]],
['Pencil in notes','Not sure yet? Turn Notes on and tap the numbers that might fit. Turn it off to place your answer.',[[[5,'',8,'',7,2,1,9,''],3,'Notes on'],[[5,'',8,'n4',7,2,1,9,''],3,4],[[5,'',8,'n46',7,2,1,9,''],3,6]],['Notes on',4,6]],
['Help is close by','Undo takes back a move and Hint fills a square. The question mark opens Help, and Pause has colors, fonts, number sizes and a vote on new ideas.',[[[5,3,8,'',7,2,1,9,4]],[[5,3,8,6,7,2,1,9,4],3,'Hint'],[[5,3,8,'',7,2,1,9,4],3,'Undo']],['Undo','Hint']],
['Play all you like','Mini is a quick puzzle with just 1 to 6. Each level keeps its own puzzle, and New deals another. To play with friends, tap Pause. It’s up to you.',[[[1,'',3,4,'',6,'',3,''],-1,'Mini'],[['',3,8,'',7,'',1,9,''],-1,'Easy'],[['',3,'','',7,'',1,'',''],-1,'Medium'],[['','','','',7,'','','',4],-1,'Hard']],['Mini','Easy','Medium','Hard']],
['Sound on?','Finish a puzzle to hear trumpets and a cheering crowd. The music note up top turns sound on or off any time.',null,[]]];
let at=0,fr=0,tourT;
const small=n=>'<span class="n">'+[1,2,3,4,5,6,7,8,9].map(d=>`<span>${n.includes(d)?d:''}</span>`).join('')+'</span>';
function frame(){const [,,F,K]=TOUR[at];if(!F){$('pic').innerHTML='<svg viewBox="0 0 440 180" width="350" height="143"><use href="#trum" transform="translate(222 0)"/><use href="#trum" transform="translate(218 0) scale(-1 1)"/></svg>';return}
  const [c,p=-1,k]=F[fr%F.length];
  $('pic').innerHTML='<div class="mb">'+c.map((v,i)=>`<span class="c ${i%3===2?'x':''} ${i>5?'y':''} ${i===p?'sel':''}">${String(v)[0]==='n'?small(v):v}</span>`).join('')+'</div>'+(K.length?'<div class="mk">'+K.map(x=>`<span class="${String(x).length>1?K.length>3?'t':'w':''} ${x===k?'on':''}">${x}</span>`).join('')+'</div>':'')}
function tour(n){const last=n===TOUR.length-1;at=n;if(open!=='tour')show('tour');else Back.need(depth());hush();clearInterval(tourT);
  $('tourh').textContent=TOUR[n][0];$('tourp').textContent=TOUR[n][1];
  $('dots').innerHTML=TOUR.map((_,i)=>`<i class="${i===n?'on':''}"></i>`).join('');
  $('tb').textContent=last?'Keep it quiet':'Back';$('tn').textContent=last?'Sound on':'Next';$('tb').disabled=!n;$('tb').style.opacity=n?1:.4;$('ts').textContent=last?'Go back':'Skip';
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;fr=calm&&TOUR[n][2]?TOUR[n][2].length-1:0;frame();
  if(!calm&&TOUR[n][2])tourT=setInterval(()=>{fr++;frame()},1300)}
function endTour(){clearInterval(tourT);S.tour=1;S.ver=APP.version;save();show('');if(!S.setup&&!installed()&&!S.installed)setup()}
// read aloud in the device's own voice. Where it has none, the kit hides the button
function aloud(){speak(TOUR[at][0]+'. '+TOUR[at][1])}
function ask(h,p,y,fn){$('askh').textContent=h;$('askp').textContent=p;$('yes').textContent=y;yes=fn;show('ask')}

$('board').onpointerdown=e=>{const c=e.target.closest('.c');if(!c||open)return;sel=+c.dataset.i;draw();sayAt()};
$('board').onclick=e=>{const c=e.target.closest('.c');if(c&&!open&&sel!==+c.dataset.i){sel=+c.dataset.i;draw();sayAt()}};
$('pad').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.id==='erase'?erase():enter(+b.dataset.n)};
// ---- install setup: one tap where the browser offers it, otherwise steps for the device in hand
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1,DROID=/Android/.test(UA);
// links opened inside Facebook, Instagram and the like can't install anything
const INAPP=/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|LinkedInApp|; wv\)/.test(UA);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let offer=null,dev=IOS?'ios':DROID?'android':'pc';
const ICO={dots:'<svg viewBox="0 0 24 24"><path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="4"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',plus:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',down:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7v7M9 11l3 3 3-3M8 21h8"/></svg>',app:'<img src="icon-192.png" alt="">',bars:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',web:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>'};
const OPEN=['app','Open Huzzah Sudoku from its new icon. It’s with your other apps.'];
function steps(){
  if(dev==='ios')return[...(INAPP?[['web','Copy the link below, then open it in Safari.']]:[]),['share','Tap Share. If you don’t see it, tap the three dots first.'],['plus','Scroll down and tap Add to Home Screen, then Add.'],['app','Open Huzzah Sudoku from its new icon on your Home Screen.']];
  if(dev==='pc')return[['down','In Chrome or Edge, click the install icon at the right end of the address bar.'],['app','Click Install. The game opens in its own window.']];
  if(INAPP)return[['web','Copy the link below, then open it in Chrome.'],['dots','Tap the three dots at the top.'],['plus','Tap Add to Home screen, then Install.'],OPEN];
  if(/SamsungBrowser/.test(UA))return[['bars','Tap the three lines at the bottom.'],['plus','Tap Add page to, then Home screen.'],OPEN];
  return[['dots','Tap the three dots at the top of Chrome.'],['plus','Tap Add to Home screen, then Install.'],OPEN]}
function setup(){
  S.setup=1;save();const one=offer&&(dev==='ios'?IOS:dev==='android'?DROID:!IOS&&!DROID),on=installed();
  $('setp').textContent=on?'You’re all set. This is the installed game, and it works without a signal.':S.installed?'Huzzah Sudoku is installed on this device. Look for its icon with your other apps. To bring it to the front, hold the icon and drag it to your home screen.':one?'Get an icon like any other app, a full screen and puzzles without a signal. It takes one tap.':'Get an icon like any other app, a full screen and puzzles without a signal. Here’s how:';
  const quiet=on||S.installed;$('setdev').hidden=quiet;$('setsteps').hidden=quiet||one;$('setgo').hidden=quiet||!one;$('setcopy').hidden=on;
  for(const b of $('setdev').children)b.setAttribute('aria-pressed',b.dataset.v===dev);
  $('setsteps').innerHTML=steps().map(([i,t])=>`<li><span>${t}</span>${ICO[i]}</li>`).join('');
  $('setnote').textContent=quiet?'':dev==='ios'?'Install before you get far: the iPhone and iPad app starts fresh and can’t see puzzles you began in the browser.':'It’s free, with no account and no app store.'+(INAPP?'':' Puzzles you’ve started here come along.');
  $('setcopy').textContent='Copy the game’s link';$('setdone').textContent=quiet?'Back to the puzzle':'Not now, just play';$('instm').hidden=quiet;
  if(open!=='setup')show('setup')}
$('setdev').onclick=e=>{const v=e.target.dataset.v;if(v){dev=v;setup()}};
$('setgo').onclick=async()=>{if(!offer)return;const o=offer;offer=null;o.prompt();await o.userChoice.catch(()=>{});if(open==='setup')setup()};
$('setcopy').onclick=async()=>{const u=location.href.split('#')[0].replace(/index\.html$/,'');try{await navigator.clipboard.writeText(u);$('setcopy').textContent='Copied'}catch{$('setcopy').textContent=u}};
$('setdone').onclick=()=>{show('');if(!installed()&&!S.installed)toast('Set it up any time from Help')};
$('instm').onclick=setup;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;if(S.installed){S.installed=0;save()}if(open==='setup')setup()});
addEventListener('appinstalled',()=>{S.installed=1;offer=null;save();setup()});
$('notes').onclick=()=>{noteMode=!noteMode;draw()};
$('undo').onclick=undo;$('hint').onclick=hint;
const nextOne=()=>{if(S.level==='room'&&self.ROOM?.on)return ACTIONS.room();start(LVL())};
$('new').onclick=()=>{const g=G();if(S.level==='room'&&self.ROOM?.on)return ACTIONS.room();g.u.length&&!g.done?ask('New puzzle?',`This ${LVL()} puzzle will be gone for good.`,'Deal a new one',nextOne):nextOne()};
$('levels').onclick=e=>{const l=e.target.dataset.l;if(!l||l===S.level)return;sel=-1;if(!S.games[l]||S.games[l].done)start(l);else{S.level=l;draw();save()}};
$('snd').onclick=()=>{setSound(!S.opt.snd);toast(S.opt.snd?'Sound on':'Sound off')};
$('helpb').onclick=$('menuhelp').onclick=ACTIONS.help=()=>{help(TOPICS,'<button class="btn main" type="button" data-do="tour">Show me the walkthrough</button>');Kit.allSafe()}; // nothing a person typed is in Help, so a picture for Feedback can show it
ACTIONS.tour=()=>{close();tour(0)};ACTIONS.install=()=>{close();setup()};
$('tn').onclick=()=>{if(at<TOUR.length-1)return tour(at+1);endTour();setSound(true)};$('tb').onclick=()=>{if(at<TOUR.length-1)return at&&tour(at-1);endTour();if(S.opt.snd)setSound(false)};
$('ts').onclick=()=>at===TOUR.length-1?tour(at-1):endTour();$('aloud').onclick=aloud;
$('pause').onclick=menu;$('resume').onclick=()=>show('');
$('setb').onclick=()=>{opts();show('prefs')};$('prefsdone').onclick=()=>menu();
$('prefs').addEventListener('click',e=>{const k=e.target.closest('[data-opt]')?.dataset.opt;if(!k)return;if(k==='snd')setSound(!S.opt.snd);else S.opt[k]=!S.opt[k];draw();save();opts()});
$('lookb').onclick=()=>show('look');$('lookdone').onclick=()=>menu();
$('sample').innerHTML=[['5'],['3','mine same'],['8','mine bad'],['',''],['7','mine sel'],['n24','mine peer'],['3','same'],['','x'],['6','mine']].map(([v,k=''],i)=>`<span class="c ${k} ${i%3===2?'x':''} ${i>5?'y':''}">${v[0]==='n'?small(v):v}</span>`).join('');
$('look').addEventListener('click',e=>{const b=e.target.closest('[data-o] button');if(!b)return;const k=b.parentNode.dataset.o;S.opt[k]=k==='size'?+b.dataset.v:b.dataset.v;dress();save()});
$('hcb').onclick=()=>{S.opt.hc=!S.opt.hc;dress();save()};
$('lookreset').onclick=()=>{Object.assign(S.opt,LOOK);dress();save()};
$('allnotes').onclick=()=>{const g=G();mark();g.v.forEach((v,i)=>{if(v)return;let m=Q().ALL;for(const q of Q().PEERS[i])if(g.v[q])m&=~(1<<g.v[q]-1);g.n[i]=m});show('');draw();save();toast('Notes filled in. Undo takes them back')};
$('restart').onclick=()=>ask('Start over?','All your numbers and notes on this puzzle will be cleared.','Start over',()=>{const g=G();Object.assign(g,{v:g.p.slice(),n:g.p.map(()=>0),u:[],t:0,h:0});sel=-1;show('');draw();save()});
$('yes').onclick=()=>yes();$('no').onclick=()=>show('');
$('again').onclick=()=>{$('fan').pause();if(S.level==='room'&&self.ROOM?.on)show('');nextOne()};$('replay').onclick=sound;
$('brag').onclick=()=>{const g=G();Kit.shareText(`Huzzah! I solved ${LVL()==='easy'?'an':'a'} ${LVL()} Sudoku in ${clock(g.t)}${g.h?` with ${g.h} hint${g.h>1?'s':''}`:''}.`)};
addEventListener('keydown',e=>{if(popup())return;if(e.key==='Escape'&&open&&open!=='win'){open==='tour'?endTour():show('');return}if(open||e.ctrlKey&&e.key!=='z'||e.metaKey&&e.key!=='z')return;
  if(/^[1-9]$/.test(e.key))enter(+e.key);else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')erase();
  else if(e.key==='n')$('notes').click();else if(e.key==='z')undo();else if(e.key==='p'){e.preventDefault();menu()}
  else if(e.key.startsWith('Arrow')){e.preventDefault();const {N}=Q();if(sel<0)sel=0;else{const r=Math.floor(sel/N),c=sel%N,k=e.key;sel=k==='ArrowUp'?(r+N-1)%N*N+c:k==='ArrowDown'?(r+1)%N*N+c:k==='ArrowLeft'?r*N+(c+N-1)%N:r*N+(c+1)%N}draw();sayAt()}});
setInterval(()=>{const g=G();if(!playing()||document.hidden||g.done)return;g.t++;$('time').textContent=clock(g.t);if(g.t%5===0)save()},1000);
addEventListener('visibilitychange',()=>{if(document.hidden)save()});
function flags(){const w=$('frame').clientWidth,n=Math.ceil(w/34),s=w/n,C=S?.opt.color==='fantastic'?['#fff','#ffafc8','#74d7ee','#613915','#000','#e40303','#ff8c00','#ffed00','#008026','#004dff','#750787']:['var(--btn)','#fff','var(--flag)'];flagsFor=S?.opt.color;
  $('bunting').innerHTML=[...Array(n).keys()].map(i=>`<path d="M${i*s+2} 0h${s-4}l${-(s-4)/2} 15z" fill="${C[i%C.length]}"/>`).join('')+`<path d="M0 1.5H${w}" stroke="#2b0d17" stroke-width="3"/>`}
const ro=new ResizeObserver(flags);ro.observe($('frame'));

// ---- unpacking: the old home's link carries saved puzzles after the #. Everything in it is checked before use
function unpack(){
  const m=/^#save=([\w-]+)$/.exec(location.hash);if(!m)return null;history.replaceState(history.state,'',location.pathname+location.search);
  try{return check(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))))}catch{return null}}
function check(d){
  try{const num=x=>Number.isInteger(x)&&x>=0&&x<1e7?x:0;
    const o={level:LV.includes(d.l)?d.l:'easy',games:{},moved:{},today:{d:day(),n:d.d?.d===day()?num(d.d.n):0},total:num(d.T),best:{},by:{},opt:{},tour:d.w?1:0};
    for(const l of LV){if(num(d.b?.[l]))o.best[l]=num(d.b[l]);if(num(d.y?.[l]))o.by[l]=num(d.y[l]);
      const q=d.g?.[l],Z=l==='mini'?36:81;if(!q)continue;const N=Math.sqrt(Z),row=t=>typeof t==='string'&&t.length===Z&&/^\d+$/.test(t)&&[...t].every(c=>+c<=N)?[...t].map(Number):null;
      const p=row(q[0]),v=row(q[1]),n=(String(q[2]).match(/../g)||[]).map(x=>parseInt(x,36)&GEO[Z].ALL),sol=p&&logic(p,3);
      if(!sol||!v||n.length!==Z||p.some((x,i)=>x&&x!==v[i]))continue;
      o.games[l]={p,sol,v,n,u:[],t:num(q[3]),h:num(q[4]),done:v.every((x,i)=>x===sol[i])};o.moved[l]=!!q[6]}
    for(const k of['snd','bad','clean','time','hc','say'])if(typeof d.o?.[k]==='boolean')o.opt[k]=d.o[k];
    for(const[k,a]of Object.entries({color:COLORS,mode:['auto','light','dark'],size:[0,1,2,3],font:['clean','round','book','clear','wide']}))if(a.includes(d.o?.[k]))o.opt[k]=d.o[k];
    if(!Object.keys(o.games).length&&!o.total)return null;
    return o}catch{return null}}
// someone who has played here already keeps their puzzles; counts are added and the faster time wins
function merge(o){for(const l of LV){if(o.games[l]&&o.moved[l]&&!o.games[l].done&&!S.games[l]?.u.length)S.games[l]=o.games[l];
    if(o.best[l])S.best[l]=Math.min(S.best[l]||1e9,o.best[l]);if(o.by[l])S.by[l]=(S.by[l]||0)+o.by[l]}
  S.total+=o.total;if(S.today.d!==day())S.today={d:day(),n:0};S.today.n+=o.today.n;S.unpacked=1;sel=-1;show('');draw();save();menu('Welcome home')}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#save='))location.reload()});
const boot=()=>{let o=null;const box=unpack();o=Saves.read(KEY,x=>x?.games);
  const played=o&&o.games&&(o.total||Object.values(o.games).some(g=>g.u.length)),fresh1=box&&!played;
  if(fresh1){o={...box,unpacked:1,ver:APP.version};if(!o.games[o.level])delete o.games[o.level]}
  S=o&&o.games?o:{level:'easy',games:{},today:{d:day(),n:0},total:0,best:{},opt:{}};
  S.opt={snd:false,say:false,bad:true,clean:true,time:true,...LOOK,...S.opt};if(S.opt.big)S.opt.size=2;delete S.opt.big;S.by??={};
  if(S.level==='room'&&!(S.games.room&&LV.includes(S.games.room.l)))S.level='easy';if(!G())S.games[S.level]=fresh(S.level);
  draw();save();if(!S.tour)tour(0);else if(fresh1)menu('Welcome home');else if(box&&!S.unpacked)ask('Bring your old puzzles?','Solved counts are added together and the faster best times are kept. Puzzles you’ve started here stay.','Bring them over',()=>merge(box));else if(G().done)winShow();else if(G().u.length)menu('Welcome back');
  lastVer=S.ver;if(S.tour){S.ver=APP.version;save()}};
let lastVer;boot();

// ---- backups: the same compact form the old link used, so everything is checked the same way when it comes back
function pack(){const o={l:S.level,d:S.today,T:S.total,b:S.best,y:S.by,g:{},o:S.opt,w:1};
  for(const l of LV){const g=S.games[l];if(g)o.g[l]=[g.p.join(''),g.v.join(''),g.n.map(x=>x.toString(36).padStart(2,'0')).join(''),g.t,g.h,0,1]}return o}
$('bksave').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:APP.id,version:APP.version,save:pack()})],{type:'application/json'}));a.download='huzzah-sudoku-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);show('');toast('Backup saved to your downloads')};
$('bkload').onchange=async e=>{const f=e.target.files[0];e.target.value='';let o=null;try{const j=JSON.parse(await f.text());if(j.app===APP.id)o=check(j.save)}catch{}
  if(!o){show('');return toast('That isn’t a Huzzah Sudoku backup')}
  ask('Bring back this backup?','It replaces the puzzles, times and settings on this device.','Bring it back',()=>{S={...S,...o,opt:{...S.opt,...o.opt},tour:1,ver:APP.version};if(!G())S.games[S.level]=fresh(S.level);sel=-1;show('');draw();save();toast('Your backup is back')})};

// ---- reading aloud, in the phone's own voice
function sayAt(){if(!S.opt.say||sel<0)return;const g=G(),{N,DIG}=Q(),v=g.v[sel],n=DIG.filter(d=>g.n[sel]&1<<d-1);speak(`Row ${Math.floor(sel/N)+1}, column ${sel%N+1}, ${v||(n.length?'notes '+n.join(', '):'empty')}`)}
for(const s of['menu','look','prefs','win','ask','setup'])$(s).insertAdjacentHTML('beforeend',`<button class="ic rd" type="button" data-do="read" aria-label="Read this screen aloud">${icon('aloud')}</button>`);
for(const s of['tour','look','prefs','win','ask','setup'])$(s).insertAdjacentHTML('beforeend',Kit.talkBtn('ic talk')); // the pause screen has its own Feedback button

const TOPICS=[
['The rules',['Fill every empty square so that each row, each column and each 3 by 3 box holds the numbers 1 to 9 once.','Mini is smaller: the numbers 1 to 6, in boxes three wide and two tall.','Every puzzle has just one answer, and you never have to guess.']],
['Filling squares and using notes',['Tap a square, then a number. Tap the same number again, or the eraser, to take it out. Undo steps back as far as you like.','The small ×3 beside a number means three are left to place. A check mark means they’re all in.','Turn Notes on to pencil small numbers into a square, and off to place your answer. The pause screen can pencil in every possible note for you.']],
['When you’re stuck',['Look for a row, column or box that is nearly full. Or tap a number already on the board to light up every match, then find a box where only one spot is left for it.','In Hard, look for two squares in a box with the same two notes. Those numbers belong there and nowhere else in that box.','Hint fills one square. Puzzles with hints don’t count for best times.']],
['Levels',['Mini is a quick 6 by 6 puzzle. Easy starts with 38 numbers and Medium with about 30. Hard starts with about 25 and needs notes.','Each level keeps its own puzzle, so you can switch and come back.']],
['Playing with friends',['It’s optional, and it’s under Pause. One person starts a room and shares its code, like DUCK42. Everyone gets the same puzzle on their own device.','Pick any level you like. People on the same level have the same puzzle, and you can change your level any time by tapping the code at the top.','<b>Together</b> has no clock, places or progress. The room only shows who has finished.','<b>Friendly race</b> shows how far along everyone is and who finishes first. Check “Keep my progress private” and nobody sees yours.','When the host deals another puzzle, start it when you’re ready. Leave any time: nobody gets a message, and you can finish your puzzle.']],
['Colors, text and keyboard',['Under Pause, Colors and text has seven themes, four number sizes, five fonts and high contrast. Wrong numbers get a wavy underline as well as a color.','Choose System, Light or Dark there too. System matches your phone.','With a keyboard: arrow keys move, 1 to 9 fill, Backspace erases, N is notes, Z is undo and P pauses.']],
['Sound and reading aloud',['The music note turns all sound on or off.','The letter A with sound waves on a screen reads it aloud in your phone’s own voice. Tap it again to stop.','In Settings, Say squares and numbers speaks each square you tap and each number you place. To change the voice or speed, use your phone’s text-to-speech settings.']],
['The Back button',['Your phone’s Back button pauses the game, or closes what’s open. In the walkthrough, it goes back a step.','From the pause screen, or after you finish a puzzle, press it twice to leave. Your puzzle is saved.']],
['Feedback',['Feedback is on every screen. Tap the speech bubble, or <b>Feedback</b> on the pause screen.','It can say which screen, level and settings you were using. You see it first, and can untick it.','You can add a picture of the screen. It goes only if you tick its box, and tapping it shows all of it first. From the pause screen, it shows your puzzle. Names and room codes are covered.']],
['Voting on ideas',['Open Pause, then Vote on ideas. Tap a thumbs up for the ideas you want most and a thumbs down for ones you don’t. Then tap Send my votes.','You have only a few thumbs up, and the screen shows how many are left. Tap a thumb again to take it back. You can change your votes any time.','Planned shows ideas that have been chosen, and Now live shows ones already in the game. The list can change every Sunday. Votes help decide what comes next, but the most votes don’t always win.']],
['Saving, backups and privacy',['Your puzzles, times and settings save by themselves on this device. There are no accounts, ads or tracking.','Playing with friends is optional. If you use a room, your name, level and progress go to the app’s private storage so the room can work, and your friends see them. If you keep your progress private, it isn’t sent at all. Rooms clear after about a day, and nothing about who won is kept.','Clearing your browser’s data erases them. Save a backup in Settings under Pause, and bring it back there on any phone.','If you send feedback, it includes your stars, your comment, the game’s version and a random number that stays the same for this game on this phone. It also says which screen, level and settings you were using, unless you untick that. You can add a picture of the screen. It goes only if you tick its box, and names and room codes are covered. Your name and email aren’t included.','If you vote on ideas, your thumbs are sent with that same random number, so each phone counts once.']],
['Installing and updates',['Open Pause, then Set up on your phone, to put the game on your Home Screen. It then works without a signal.','When there’s an update, a message says which version you have, which one is ready and the main change. In the middle of a puzzle, a dot on the Pause button waits instead.','It installs only when you tap Update now, and your puzzles stay put.']]];
APP.invite='Try Huzzah Sudoku. Unlimited puzzles, and trumpets when you finish.';
APP.thanks='With thanks to the makers of the Figtree, Bitter, Lexend, Nunito, Grenze Gotisch and Atkinson Hyperlegible fonts, eSpeak NG for the voices in the cheering crowd, and Kazuhiko Arase for the code that draws room QR codes. Read aloud icon by Microsoft, from Fluent System Icons.';
let touched=false;$('board').addEventListener('pointerdown',()=>touched=true);
APP.busy=()=>touched||!!open; // never interrupts a puzzle or a walkthrough: the dot on Pause waits
APP.waiting=()=>{$('newb').hidden=false;$('pause').classList.add('dot');$('pause').setAttribute('aria-label','Pause. An update is ready')};
// what goes with feedback, if the person leaves it ticked. Never a room's code, its names or anyone's progress in it
const MENUS=['Help','What’s new','Share this app','About this app','Vote on ideas'],pop=()=>{const t=document.querySelector('#ksheet[open] #sheet-title')?.textContent;return t&&(MENUS.includes(t)?t:'Play with friends')}; // a room's title is its code, so only these are named
const screenName=()=>pop()||({tour:`Walkthrough, step ${at+1} of ${TOUR.length}`,menu:$('menuh').textContent==='Paused'?'Pause':$('menuh').textContent,look:'Colors and text',prefs:'Settings',setup:'Set up on your phone',ask:$('askh').textContent,win:'Puzzle solved'})[open]||'Playing';
APP.context=()=>{const o=S.opt,g=G(),room=S.level==='room',left=g.v.filter((v,i)=>v!==g.sol[i]).length,on=(k,w)=>`${w} ${o[k]?'on':'off'}`;
  return `Screen: ${screenName()}. Level: ${cap(LVL())}${room?', in a room':`. Time ${clock(g.t)}, ${left} to go, ${g.h} ${g.h===1?'hint':'hints'}`}. Notes ${noteMode?'on':'off'}. Theme: ${cap(o.color)}, ${Kit.MODES[o.mode]}, number size ${['Small','Medium','Large','Extra large'][o.size]}, font ${{clean:'Clean',round:'Round',book:'Book',clear:'Easy to read',wide:'Wide'}[o.font]}${o.hc?', high contrast':''}. ${on('snd','Sound')}, ${on('bad','mark wrong numbers')}, ${on('clean','tidy notes')}, ${on('time','timer')}, ${on('say','say squares')}.`};
// what the optional rooms need to know about this game
self.RG={game:'sudoku',noun:'puzzle',word:'level',easy:'easy',ask:'Pick your level',safe:'Your own puzzles stay just as you left them.',levels:{mini:['Mini','6 by 6'],easy:['Easy','A gentle 9 by 9'],medium:['Medium','A bit more thinking'],hard:['Hard','Needs notes']},
  free:()=>!!S.tour&&playing(),active:()=>S.level==='room',changed:draw,
  start(seed,l){S.games.room={...deal(makeFrom(l,seed)),l};S.level='room';sel=-1;noteMode=false;show('');draw();save()},
  back(){if(S.games.room){S.level='room';sel=-1;show('');draw();save()}},
  progress(){const g=S.games.room;if(!g)return{pct:0,done:false};const all=g.p.filter(v=>!v).length,ok=g.v.filter((v,i)=>!g.p[i]&&v===g.sol[i]).length;return{pct:g.done?100:Math.floor(ok/all*100),done:g.done}}};
// Back starts once rooms.js has taken a room's code out of the address. Otherwise going back would open that link again
addEventListener('DOMContentLoaded',()=>{Back.start({back:goBack,depth});Back.need(depth())});
Kit.startUpdates(lastVer);
navigator.storage?.persist?.().catch(()=>{});
}
