const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,money=v=>'$'+v.toFixed(2);
let cur=0,busy=null;const roll=$('#roll'),slot=$('h1 .o'),big=$('.big'),src=k=>`assets/d/${k}.webp`;
const place=()=>{const a=slot.getBoundingClientRect(),b=big.getBoundingClientRect(),f=parseFloat(getComputedStyle($('h1')).fontSize),w=f*.80;roll.style.left=a.left-b.left+a.width/2-w/2+'px';roll.style.top=$('.l2').getBoundingClientRect().bottom-b.top-f*.445-w/2+'px'};
place();document.fonts.ready.then(place);addEventListener('resize',place);
const strip=$('#strip'),chips=[...strip.children];
function go(i,dir=1){i=(i+ORD.length)%ORD.length;if(i===cur)return;if(busy)busy();cur=i;const k=ORD[i];
 document.querySelectorAll('#names span').forEach(s=>s.classList.toggle('on',s.dataset.k===k));
 chips.forEach((c,j)=>j===i?c.setAttribute('aria-current','true'):c.removeAttribute('aria-current'));
 const c=chips[i];strip.scrollTo({left:c.offsetLeft-strip.clientWidth/2+c.offsetWidth/2,behavior:calm?'auto':'smooth'});
 const old=roll.querySelector('.d'),n=document.createElement('span');n.className='d';const m=new Image();m.src=src(k);m.alt='';m.draggable=false;n.append(m);
 const done=()=>{old.remove();busy=null};
 if(calm){roll.append(n);done();return}
 n.style.visibility='hidden';roll.append(n);let dead=false;busy=()=>{dead=true;roll.querySelectorAll('.d').forEach(e=>e!==n&&e.remove());n.style.visibility='';n.getAnimations().forEach(a=>a.finish());busy=null};
 (m.decode?m.decode().catch(()=>{}):Promise.resolve()).then(()=>{if(dead)return;n.style.visibility='';const r=roll.getBoundingClientRect(),W=r.width,far=dir>0?innerWidth-r.left+W*.2:r.right+W*.2,near=dir>0?r.right+W*.2:innerWidth-r.left+W*.2,deg=d=>d/(W*.93*Math.PI)*360;
  old.animate([{transform:'none'},{transform:`translateX(${dir*far}px) rotate(${dir*deg(far)}deg)`}],{duration:760,easing:'cubic-bezier(.5,0,.85,.6)',fill:'forwards'});
  const a=n.animate([{transform:`translateX(${-dir*near}px) rotate(${-dir*deg(near)}deg)`},{transform:`translateX(${dir*W*.05}px) rotate(${dir*6}deg)`,offset:.82},{transform:'none'}],{duration:980,easing:'cubic-bezier(.2,.65,.3,1)'});a.onfinish=()=>{if(!dead)done()}})}
let sx=null,moved=false;roll.addEventListener('pointerdown',e=>{sx=e.clientX;moved=false});addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>36){moved=true;go(cur+(d>0?1:-1),d>0?1:-1);setTimeout(()=>moved=false,60)}});addEventListener('pointercancel',()=>sx=null);
roll.addEventListener('click',()=>{if(!moved)go(cur+1,1)});roll.addEventListener('dragstart',e=>e.preventDefault());
chips.forEach((c,i)=>c.addEventListener('click',()=>{if(!drag)go(i,i>=cur?1:-1)}));
let drag=false,dx=null,ds=0;strip.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dx=e.clientX;ds=strip.scrollLeft;drag=false}});addEventListener('pointermove',e=>{if(dx!==null&&Math.abs(e.clientX-dx)>5){drag=true;strip.scrollLeft=ds-(e.clientX-dx)}});addEventListener('pointerup',()=>{dx=null;setTimeout(()=>drag=false,0)});strip.addEventListener('dragstart',e=>e.preventDefault());

const box=Array(6).fill(null),spots=[...document.querySelectorAll('#slots button')],total=$('#total'),say=$('#say'),copy=$('#copy'),fill=$('#fill');let ct;
const words=['Six empty spots','Five spots left','Four spots left','Three spots left','Two spots left','One spot left','That is a full box'];
function paint(){const n=box.filter(Boolean).length;total.textContent=money(box.reduce((s,k)=>s+(k?D[k].p:0),0));say.textContent=words[n];copy.disabled=!n;fill.textContent=n===6?'Start again':'Fill it for me';
 spots.forEach((b,i)=>{const k=box[i];if((b.dataset.k||'')===(k||''))return;b.dataset.k=k||'';b.disabled=!k;b.setAttribute('aria-label',k?`Take out ${D[k].n}`:'Empty spot');b.innerHTML=k?`<img src="assets/d/${k}-s.webp" width="200" height="200" alt="">`:''})}
function add(k,from,wait=0){const i=box.indexOf(null);if(i<0){say.textContent='Full. Tap one to take it out';return false}box[i]=k;paint();const t=spots[i].firstChild;
 if(!calm&&from&&t){const a=from.getBoundingClientRect(),b=t.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight){const f=t.cloneNode();f.className='fly';f.style.width=f.style.height=b.width+'px';document.body.append(f);t.style.opacity=0;const s=a.width/b.width,x=a.left+a.width/2-b.width/2,y=a.top+a.height/2-b.height/2,up=Math.min(y,b.top)-70;
  f.animate([{transform:`translate(${x}px,${y}px) scale(${s})`},{transform:`translate(${(x+b.left)/2}px,${up}px) scale(${(s+1)/2*1.12}) rotate(200deg)`,offset:.5},{transform:`translate(${b.left}px,${b.top}px) scale(1) rotate(360deg)`}],{duration:620,delay:wait,easing:'cubic-bezier(.4,.1,.4,1)',fill:'backwards'}).onfinish=()=>{f.remove();t.style.opacity='';t.animate([{transform:'scale(1.1,.9)'},{transform:'scale(.97,1.03)'},{transform:'none'}],{duration:240})}}}return true}
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.add,b.querySelector('img'))));
$('#put').addEventListener('click',()=>{const p=$('#put');const okd=add(ORD[cur],null);const n=box.filter(Boolean).length;p.textContent=okd?`In the box, ${n} of 6`:'The box is full';clearTimeout(p.t);p.t=setTimeout(()=>p.textContent='Put it in my box',1600)});
spots.forEach((b,i)=>b.addEventListener('click',()=>{box[i]=null;paint()}));
fill.addEventListener('click',()=>{if(!box.includes(null)){box.fill(null);paint();return}const pool=ORD.filter(k=>!box.includes(k)).sort(()=>Math.random()-.5);let w=0;while(box.includes(null)){const k=pool.pop(),s=document.querySelector(`[data-add=${k}] img`).getBoundingClientRect();add(k,s.top>0&&s.bottom<innerHeight?document.querySelector(`[data-add=${k}] img`):fill,w);w+=90}});
copy.addEventListener('click',async()=>{const c={};box.forEach(k=>k&&(c[k]=(c[k]||0)+1));const t='Hi! Can I get a box with '+Object.entries(c).map(([k,n])=>`${n} ${D[k].n}`).join(', ')+'?';try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}copy.textContent='Copied';clearTimeout(ct);ct=setTimeout(()=>copy.textContent='Copy my box',1600)});

{const H={3:20,4:20,5:21,6:21,0:20},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=N.indexOf(p.weekday),t=+p.hour+p.minute/60,o=H[d]&&t>=11.5&&t<H[d];
$('#state').textContent=o?'OPEN':'CLOSED';let n=d,s;if(o)s=`Until ${H[d]-12} tonight`;else if(H[d]&&t<11.5)s='Opens today at 11:30';else{do n=(n+1)%7;while(!H[n]);s=`Back ${n===(d+1)%7?'tomorrow':N[n]} at 11:30`}$('#now').textContent=s;
const r=document.querySelectorAll('tbody tr')[{3:0,4:0,5:1,6:1,0:2,1:3,2:3}[d]];r&&r.classList.add('is')}
