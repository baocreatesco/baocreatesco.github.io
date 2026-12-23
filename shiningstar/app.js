const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NM=window.NM,ST=window.ST,cv=$('#cv'),hero=$('#hero'),btn={};
$$('#bk button').forEach(b=>btn[b.dataset.k]=b);
const B=new Bouquet(cv,{auto:calm?0:.16,phi:.4,pad:1.16,box:b=>innerWidth>820?[b.W*.42,0,b.W*.58,b.H-128]:[0,0,b.W,b.H]});window.B=B;
const from=k=>{const a=btn[k].getBoundingClientRect(),c=cv.getBoundingClientRect(),s=$('.fl',btn[k]).getBoundingClientRect();return[Math.max(-60,Math.min(innerWidth+60,a.left+a.width/2))-c.left,s.top-c.top+20]};
const say=t=>{$('#st').textContent=t};
const cnt=()=>{const m={};B.h.forEach(h=>m[h.k]=(m[h.k]||0)+1);return m};
const part=(k,n)=>n+' '+NM[k][n>1?1:0];
const list=()=>Object.entries(cnt()).map(([k,n])=>part(k,n)).join(', ');
const tally=()=>{const m=cnt();for(const k in btn){const n=$('.n',btn[k]);if(m[k])n.textContent=m[k];n.classList.toggle('on',!!m[k])}};
let told=0;
const status=()=>{const n=B.h.length;say(n?`${n} ${n>1?'stems':'stem'} in your hand. Drag to turn it, tap a flower to take it out.`:'Tap a bucket to add the first stem.')};
for(const k in btn)btn[k].onclick=()=>{if(!B.add(k,from(k))){btn[k].classList.remove('no');void btn[k].offsetWidth;btn[k].classList.add('no');say('That is 26 stems, a full bunch. Tap a flower to take it out.');return}if(calm)B.h.at(-1).f=1;tally();status();kick()};
// hand on the bouquet: drag turns, tap takes a stem out
let g=null;cv.onpointerdown=e=>{g={x:e.clientX,y:e.clientY,t:e.timeStamp,m:0,ph:B.phi,ta:B.tau,touch:e.pointerType==='touch'};B.grab=1;B.vp=0;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;g.m=Math.max(g.m,Math.hypot(dx,dy));const p=g.ph+dx*.0085,dt=Math.max(8,e.timeStamp-g.t)/1000;B.vp=B.vp*.6+(p-B.phi)/dt*.4;g.t=e.timeStamp;B.phi=p;if(!g.touch)B.tt=Math.max(16,Math.min(70,g.ta+dy*.16));B.dirty=1;kick()};
const up=e=>{if(!g)return;const q=g;g=null;B.grab=0;if(e.type==='pointerup'&&q.m<7){B.vp=0;const r=cv.getBoundingClientRect(),h=B.hit(e.clientX-r.left,e.clientY-r.top);if(h){B.drop(h);tally();status()}}B.vp=Math.max(-7,Math.min(7,B.vp));kick()};cv.onpointerup=up;cv.onpointercancel=up;
cv.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){B.vp+=e.key==='ArrowLeft'?-1.6:1.6;e.preventDefault();kick()}};
const wrapped=v=>{B.wt=v;$('#wr').classList.toggle('ok',!!v);kick();if(calm){B.w=v;B.dirty=1}};
$('#wr').onclick=()=>{wrapped(B.wt?0:1)};
$('#cl').onclick=()=>{B.h.slice().forEach(h=>h.f>=1?B.drop(h):0);B.h=[];B.slots();wrapped(0);tally();status();kick()};
const copy=async(t,b)=>{try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();document.execCommand('copy');a.remove()}b.classList.add('ok');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('ok'),2200)};
$('#cp').onclick=e=>{if(!B.h.length){status();return}copy(`Hi Irene! Could you make a bouquet like this: ${list()}? My budget is $`,e.currentTarget);say('Copied. Add your budget and send it to Irene, or read it to her by phone.')};
// one clock for every canvas on the page
const all=[],seen=new WeakMap;let raf=0,last=0;
const reg=(b,on)=>{all.push([b,on]);seen.set(b.cv,true)};
const io=new IntersectionObserver(es=>es.forEach(e=>{const a=all.find(a=>a[0].cv===e.target);if(a){a[2]=e.isIntersecting;if(a[2]){a[0].dirty=1;kick()}}}),{rootMargin:'80px'});
const tick=t=>{raf=0;const dt=Math.max(.001,Math.min(.05,(t-last)/1000||.016));last=t;let live=0;for(const a of all)if(a[2]&&a[0].step(dt)){a[0].draw();live=1}if(live)raf=requestAnimationFrame(tick)};
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
reg(B);all[0][2]=true;io.observe(cv);
$$('.s').forEach((s,i)=>{const p=ST[i],b=new Bouquet($('canvas',s),{auto:calm?0:.1,phi:i*.9,tau:42,wrap:1,paper:p.paper,rib:p.rib,pad:1.12});b.lite=innerWidth<820;const go=()=>{b.set(p.keys,null,0,1);reg(b);io.observe(b.cv)};s._go=go;s._b=b;
 $('button',s).onclick=()=>{B.paper=p.paper;B.rib=p.rib;wrapped(0);B.set(p.keys,from,.07);tally();status();hero.scrollIntoView({behavior:calm?'auto':'smooth'});clearTimeout(B._w);B._w=setTimeout(()=>wrapped(1),900+p.keys.length*70+700);if(calm)B.h.forEach(h=>h.f=1);kick()}});
const near=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();$$('.s').forEach(s=>s._go())}}),{rootMargin:'900px'});near.observe($('.sw'));
const start=()=>{const k=ST.first;Promise.all([...new Set(k)].map(loadFl)).then(()=>{B.size();B.set(k,from,.075);if(calm)B.h.forEach(h=>h.f=1);tally();status();kick();setTimeout(()=>{for(const q in btn)loadFl(q)},2500)})};
// hidden tabs get no frames, so finish the opening by timer as well
setTimeout(()=>{if(document.hidden){B.h.forEach(h=>h.f=1);B.R=B.Rt;B.dirty=1;B.step(.01);B.draw()}},4200);
let rw=innerWidth;addEventListener('resize',()=>{all.forEach(a=>a[0].size());kick()});start();
// swipe with a mouse
$$('.sw,.bk').forEach(w=>{let d=null;w.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')d={x:e.clientX,l:w.scrollLeft,m:0}});addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;if(Math.abs(x)>5){d.m=1;w.classList.add('dr')}if(d.m)w.scrollLeft=d.l-x});addEventListener('pointerup',()=>{if(!d)return;const m=d.m;d=null;w.classList.remove('dr');if(m){const s=e=>{e.stopPropagation();e.preventDefault()};w.addEventListener('click',s,{capture:true,once:true});setTimeout(()=>w.removeEventListener('click',s,{capture:true}),60)}});w.addEventListener('wheel',e=>{if(w.classList.contains('bk')&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){}},{passive:true})});
// photos drift behind their frames
const gs=$$('.gal .im');const dr=()=>{if(calm)return;for(const g of gs){const r=g.getBoundingClientRect();if(r.bottom>-50&&r.top<innerHeight+50)g.firstElementChild.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height))).toFixed(3))}};addEventListener('scroll',dr,{passive:true});dr();
// hours in Toronto
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),+p.hour+p.minute/60]};
const hr=()=>{const[d,h]=now(),o=[[11,17],null,[10,18],[10,18],[10,18],[10,18],[11,17]],t=o[d],f=x=>x>12?x-12+' pm':x+' am';let a='Closed',b;if(t&&h>=t[0]&&h<t[1]){a='Open now';b='until '+f(t[1])}else if(t&&h<t[0])b='opens '+f(t[0]);else{let k=(d+1)%7;if(!o[k])k=(k+1)%7;b='opens '+(k===(d+1)%7?'tomorrow':'Tuesday')+' '+f(o[k][0])}$('#c1').textContent=a;$('#c2').textContent=b;$$('.pt').forEach(p=>p.classList.toggle('td',+p.dataset.d===d))};hr();setInterval(hr,6e4);
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.disconnect()}}),{threshold:.25}).observe($('.fw'));
