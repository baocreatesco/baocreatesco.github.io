const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,plate=$('#plate'),it=[...document.querySelectorAll('.it')],nm=[...document.querySelectorAll('#names span')],ra=$('#ra'),rb=$('#rb'),rc=$('#rc'),sh=$('#sh'),st=$('#st'),N=it.length,ST=360/N;
// the wheel: item i sits at angle i*72+rot; the one that comes round to the pointer side goes to the middle
const small=()=>innerWidth<900,side=()=>small()?270:180;
let sel=0,rot=side(),goal=rot,spin=0,drag=null,moved=0,t=it.map((_,i)=>i?0:1),v=t.map(()=>0),clock=0,quick=0;
const mod=(a,n)=>((a%n)+n)%n,near=k=>{const a=mod(side()-k*ST-rot+180,360)-180;return rot+a};
function draw(){const d=plate.offsetWidth;ra.style.transform=`rotate(${rot}deg)`;rb.style.transform=`rotate(${-rot*1.7+clock*5}deg)`;rc.style.transform=`rotate(${rot*.7-clock*7}deg)`;
 it.forEach((e,i)=>{const a=(i*ST+rot)*Math.PI/180,q=Math.min(1,Math.max(0,t[i])),r=(1-t[i])*d*.364,lift=Math.sin(Math.PI*q)*d*.1,s=.262+(.98-.262)*t[i]+Math.sin(Math.PI*q)*.12,w=q>.9?Math.sin(clock*1.7)*1.6:0;
  e.style.transform=`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-lift}px) rotate(${(1-q)*-10+w+Math.sin(Math.PI*q)*-22}deg) scale(${s})`;e.style.zIndex=q>.03?5:2});
 const m=Math.max(...t.map(x=>Math.min(1,x)));sh.style.opacity=Math.max(0,m*1.6-.6);sh.style.transform=`scale(${.6+m*.4})`;st.style.opacity=m>.95?1:0}
function pick(k){if(k===sel)return;sel=k;nm.forEach((n,i)=>n.classList.toggle('on',i===k));}
function go(k,turns=0){pick(k);goal=near(k)+turns*360;if(calm){rot=goal;t=t.map((_,i)=>+(i===sel));draw()}}
function step(dt){const k=dt*60;if(drag===null){const q=1-Math.pow(quick?.955:.92,k);rot+=(goal-rot)*q;if(Math.abs(goal-rot)<.3)quick=0}
 for(let i=0;i<N;i++){const g=+(i===sel);v[i]+=(g-t[i])*.030*k;v[i]*=Math.pow(.80,k);t[i]+=v[i]*k}clock+=dt;draw()}
const seen=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
let last=performance.now();if(!calm){const f=n=>{const dt=Math.min(.034,(n-last)/1000);last=n;if(dt>0&&seen(plate))step(dt);requestAnimationFrame(f)};requestAnimationFrame(f)}
// a hidden window drops frames; settle anyway
setInterval(()=>{if(performance.now()-last>900){rot=goal;t=t.map((_,i)=>+(i===sel));draw()}},1000);
draw();
let auto=0;const mine=()=>{clearInterval(auto);$('#names').setAttribute('aria-live','polite')};
if(!calm){rot-=150;goal=near(0)+0;t=t.map(()=>0);auto=setInterval(()=>{if(!document.hidden&&seen(plate))go((sel+N-1)%N)},4200)}
const ang=e=>{const r=plate.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
plate.addEventListener('pointerdown',e=>{mine();drag=ang(e);moved=0;spin=0});
addEventListener('pointermove',e=>{if(drag===null)return;const a=ang(e),d=mod(a-drag+180,360)-180;drag=a;moved+=Math.abs(d);if(moved<2)return;rot+=d;spin=spin*.6+d*.4;goal=rot;let b=0,bd=999;for(let i=0;i<N;i++){const x=Math.abs(mod(i*ST+rot-side()+180,360)-180);if(x<bd){bd=x;b=i}}pick(b)});
const drop=()=>{if(drag===null)return;drag=null;if(moved>=2){const f=rot+Math.max(-540,Math.min(540,spin*22));let b=0,bd=999;for(let i=0;i<N;i++){const x=Math.abs(mod(i*ST+f-side()+180,360)-180);if(x<bd){bd=x;b=i}}const r=rot;rot=f;goal=near(b);rot=r;pick(b)}else goal=near(sel)};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
it.forEach((e,i)=>{e.addEventListener('click',()=>{mine();if(moved<4)go(i===sel?(i+1)%N:i)});e.addEventListener('focus',()=>{if(e.matches(':focus-visible')){mine();go(i)}})});
$('#spin').addEventListener('click',()=>{mine();quick=1;let k;do k=Math.floor(Math.random()*N);while(k===sel);go(k,2)});
addEventListener('resize',()=>{goal=near(sel);draw()});
// scroll: border strips run, empanadas roll in, the soup turns
const rows=[...document.querySelectorAll('.rows li')],strips=[...document.querySelectorAll('.strip')],soup=$('#soup'),figs=[...document.querySelectorAll('.ph img')],cups=$('.cups'),rail=$('#rail');
function look(){if(calm)return;const H=innerHeight,W=innerWidth;strips.forEach((s,i)=>s.style.setProperty('--x',((i%2?1:-1)*scrollY*.45).toFixed(1)));
 rows.forEach((l,i)=>{const r=l.getBoundingClientRect(),q=Math.min(1,Math.max(0,(r.top-H*.6)/(H*.3)));l.style.setProperty('--q',(q*(small()&&i%2?-1:1)).toFixed(3))});
 {const r=soup.getBoundingClientRect();soup.style.transform=`rotate(${((r.top-H/2)*-.09).toFixed(1)}deg)`}
 figs.forEach(f=>{const r=f.parentNode.getBoundingClientRect();f.style.setProperty('--v',Math.max(-1,Math.min(1,(r.left+r.width/2-W/2)/W)).toFixed(3))});
 {const r=cups.getBoundingClientRect();cups.style.setProperty('--z',Math.min(1,Math.max(0,(H-r.top)/(H+r.height))).toFixed(3))}}
let q=0;const ask=()=>q||(q=requestAnimationFrame(()=>{q=0;look()}));addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);rail.addEventListener('scroll',ask,{passive:true});look();
{let x=null,s=0,vx=0;rail.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){x=e.clientX;s=rail.scrollLeft;vx=0}});addEventListener('pointermove',e=>{if(x!==null){const n=s-(e.clientX-x);vx=n-rail.scrollLeft;rail.scrollLeft=n}});addEventListener('pointerup',()=>{if(x===null)return;x=null;(function g(){if(Math.abs(vx)<.5||x!==null)return;rail.scrollLeft+=vx;vx*=.94;requestAnimationFrame(g)})()})}
{const H={3:[11,18],4:[11,18],5:[11,18],6:[11,18],0:[11,17]},M=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=M.indexOf(p.weekday),n=+p.hour+p.minute/60,f=h=>h>12?h-12+' pm':h+' am',x=p.month==='12'?+p.day:0;let h=H[d];if(x===24)h=[11,15];if(x===25)h=null;let s;
if(h&&n>=h[0]&&n<h[1])s=`Open now, until ${f(h[1])}`;else if(h&&n<h[0])s=`Opens today at ${f(h[0])}`;else{let k=d,c=x;do{k=(k+1)%7;c&&c++}while(!H[k]||c===25);s=`Closed now, back ${k===(d+1)%7?'tomorrow':M[k]} at 11 am`}
$('#now').textContent=s;const T=document.querySelectorAll('tbody tr');T[x===24?3:x===25?4:d===0?1:d<3?2:0].classList.add('is')}
