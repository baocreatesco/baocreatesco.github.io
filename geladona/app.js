const INK={mango:'#e09a12',guava:'#b8362f',oreo:'#e9e4da',strawberry:'#e2707c',brigadeiro:'#5a2f1a',pinemint:'#c5b32a',nutella:'#8a5230',mulberry:'#5d0f22',acai:'#3c1c33',soursop:'#efe9d6',sunrise:'#e8762a',lime:'#a9b64a',prestigio:'#5a3322',groselha:'#a5202c',avocado:'#b4bb5a',passion:'#dd9a1c',chicabon:'#9a6a4a',coconut:'#f1ecdf',dulce:'#c08a55',pistachio:'#a9a85e'};
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=$('#hero'),tray=$('#tray'),h1=$('#h'),slot=[$('#i1'),$('#i2')],holes={};
document.querySelectorAll('.hole').forEach(b=>holes[b.dataset.k]=b);
const big=k=>{const m=new Image();m.src=`assets/g/${k}.webp`;m.alt='';return m};
let I=['guava','mango'];I.forEach((k,i)=>{slot[i].append(big(k));holes[k].classList.add('out')});
const show=k=>{document.querySelectorAll('#tag span').forEach(s=>s.classList.toggle('on',s.dataset.k===k));hero.style.setProperty('--f',D[k].c)};
const ang=i=>i?-4:4;
// the box an upright freezie would fill inside slot i
const seat=i=>{const r=slot[i].getBoundingClientRect(),f=parseFloat(getComputedStyle(h1).fontSize),h=f*.99;return{x:r.left+r.width/2,y:r.top-f*.05+h/2,h}};
function fly(k,from,to,ms,end){const m=big(k);m.className='fly';const H=to.h;m.style.height=H+'px';document.body.append(m);const T=(p,s,a)=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${s}) rotate(${a}deg)`;
 const up={x:from.x+(to.x-from.x)*.25,y:Math.min(from.y,to.y)-20-(from.up||0)};
 m.animate([{transform:T(from,from.h/H,from.a||0)},{transform:T({x:from.x,y:from.y-from.h*.8},from.h/H,from.a||0),offset:.28},{transform:T(up,1.12,to.a*2.4),offset:.66},{transform:T(to,1,to.a)}],{duration:ms,easing:'cubic-bezier(.45,.05,.3,1)',fill:'forwards'}).onfinish=()=>{end();m.remove()}}
let run=0;
function pick(k){if(I.includes(k)){if(I[1]!==k){I.reverse();slot.forEach((s,i)=>s.replaceChildren(big(I[i])));}show(k);return}
 const id=++run,[a,b]=I,hole=holes[k],hm=hole.querySelector('img').getBoundingClientRect(),H={x:hm.left+hm.width/2,y:hm.top+hm.height/2,h:hm.height};
 I=[b,k];show(k);Object.keys(holes).forEach(x=>holes[x].classList.toggle('out',I.includes(x)));
 if(calm){slot.forEach((s,i)=>s.replaceChildren(big(I[i])));return}
 slot.forEach(s=>s.replaceChildren());const s0=seat(0),s1=seat(1);
 const land=(i,x)=>()=>{if(id===run)slot[i].replaceChildren(big(x))};
 fly(k,H,{...s1,a:ang(1)},880,land(1,k));
 {const m=big(b);m.className='fly';m.style.height=s0.h+'px';document.body.append(m);const t=(p,r)=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${r}deg)`;m.animate([{transform:t(s1,ang(1))},{transform:t({x:(s0.x+s1.x)/2,y:Math.min(s0.y,s1.y)-s0.h*.12},-180)},{transform:t(s0,ang(0)-360)}],{duration:760,easing:'cubic-bezier(.4,0,.25,1)',fill:'forwards'}).onfinish=()=>{land(0,b)();m.remove()}}
 {const m=big(a);m.className='fly';m.style.height=s0.h+'px';document.body.append(m);const t=(p,s,r)=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`,g=holes[a].getBoundingClientRect();m.animate([{transform:t(s0,1,4),opacity:1},{transform:t({x:g.left+g.width/2,y:Math.min(g.top,innerHeight-60)},.35,0),opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).onfinish=()=>m.remove()}
 setTimeout(()=>{if(id===run)slot.forEach((s,i)=>s.firstChild||s.replaceChildren(big(I[i])))},1300)}
let dx=null,ds=0,drag=false;
Object.values(holes).forEach(b=>b.addEventListener('click',()=>{if(!drag){mine();pick(b.dataset.k)}}));
tray.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dx=e.clientX;ds=tray.scrollLeft;drag=false}});addEventListener('pointermove',e=>{if(dx!==null&&Math.abs(e.clientX-dx)>6){drag=true;tray.scrollLeft=ds-(e.clientX-dx)}});addEventListener('pointerup',()=>{dx=null;setTimeout(()=>drag=false,0)});tray.addEventListener('dragstart',e=>e.preventDefault());
show('mango');
document.querySelectorAll('.hole').forEach((b,i)=>b.style.setProperty('--i',i));
// the freezer plays by itself until someone touches it
let auto=0;const mine=()=>{clearInterval(auto);auto=0;$('#tag').setAttribute('aria-live','polite')};
const seen=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
hero.addEventListener('pointerdown',mine);hero.addEventListener('keydown',mine);
if(!calm){const ks=Object.keys(D);let at=2;
 h1.animate([{fontVariationSettings:"'YEAR' 2050"},{fontVariationSettings:"'YEAR' 1979"}],{duration:1300,easing:'cubic-bezier(.2,.7,.2,1)'});
 slot.forEach((s,i)=>s.firstChild.animate([{translate:'0 -170%'},{translate:'0 6%',offset:.7},{translate:'0 0'}],{duration:900,delay:250+i*170,fill:'backwards',easing:'cubic-bezier(.3,.1,.3,1)'}));
 const next=()=>{if(document.hidden||!seen(h1))return;for(let i=0;i<ks.length;i++){const k=ks[at++%ks.length],r=holes[k].getBoundingClientRect();if(!I.includes(k)&&r.left>0&&r.right<innerWidth&&r.top<innerHeight){pick(k);return}}};
 auto=setInterval(next,3800);
 // a drop falls from the tip now and then
 setInterval(()=>{if(document.hidden||!seen(h1))return;const i=Math.random()<.5?0:1,k=I[i],r=slot[i].getBoundingClientRect(),q=$('.big').getBoundingClientRect(),f=parseFloat(getComputedStyle(h1).fontSize);if(!slot[i].firstChild)return;const d=document.createElement('i');d.className='drop';d.style.setProperty('--dc',INK[k]||'#c8881c');d.style.left=r.left-q.left+r.width/2-f*.02+(i?f*.05:-f*.05)+'px';d.style.top=r.top-q.top+f*.9+'px';$('.big').append(d);
  d.animate([{transform:'translateY(0) scale(.2)'},{transform:'translateY(3px) scale(1)',offset:.35},{transform:`translateY(${f*.62}px) scale(.8,1.15)`,opacity:1,offset:.95},{transform:`translateY(${f*.64}px) scale(1.5,.2)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.6,0,.9,.6)'});setTimeout(()=>d.remove(),1480)},2300);
 // things that arrive when you reach them; a timer, so nothing can stay hidden
 const wait=[...document.querySelectorAll('.pk,.pic')];wait.forEach(e=>e.classList.add('pre'));let five=$('#five');
 const zoom=[...document.querySelectorAll('.ten>img,.duo>img,.sign img')].map(m=>{const w=document.createElement('span');w.className='zoom';m.replaceWith(w);w.append(m);return w}),march=$('#march');
 const look=()=>{for(let i=wait.length;i--;){const r=wait[i].getBoundingClientRect();if(r.top<innerHeight*.8){wait[i].classList.remove('pre');wait.splice(i,1)}}
  if(five&&five.getBoundingClientRect().top<innerHeight*.85){const e=five,t=performance.now();five=null;const n=setInterval(()=>{const p=Math.min(1,(performance.now()-t)/1100);e.textContent=(5*(1-(1-p)**3)).toFixed(1);if(p===1)clearInterval(n)},40)}
  zoom.forEach(w=>{const r=w.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)w.style.setProperty('--z',Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height))).toFixed(3))});
  hero.classList.toggle('off',!seen(hero));march.classList.toggle('off',!seen(march))};
 addEventListener('scroll',look,{passive:true});setInterval(look,400);look();
 // the parade: runs by itself, drag it either way
 {const t=march.firstElementChild;let x=0,v=-.6,px=null,last=0;march.addEventListener('pointerdown',e=>{px=e.clientX;march.setPointerCapture(e.pointerId)});march.addEventListener('pointermove',e=>{if(px!==null){const d=e.clientX-px;px=e.clientX;x+=d;v=d}});const up=()=>px=null;march.addEventListener('pointerup',up);march.addEventListener('pointercancel',up);
  requestAnimationFrame(function f(n){const k=Math.min(3,(n-last)/16.7);last=n;if(!march.classList.contains('off')){if(px===null){v+=((v>0&&v>.7?.6:v<0?-.6:v)-v)*.04*k;x+=v*k}const w=t.scrollWidth/2;x=((x%w)-w)%w;t.style.transform=`translateX(${x}px)`}requestAnimationFrame(f)})}
}
// the letters melt as the page scrolls away from the freezer
if(!calm){let q=0;const set=()=>{q=0;const t=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight*.75)));h1.style.fontVariationSettings=`'YEAR' ${Math.round(1979+t*71)}`};addEventListener('scroll',()=>q||(q=requestAnimationFrame(set)),{passive:true});
 document.querySelectorAll('h2').forEach(h=>new IntersectionObserver((l,o)=>l.forEach(e=>{if(e.isIntersecting){o.disconnect();h.animate([{fontVariationSettings:"'YEAR' 2050"},{fontVariationSettings:"'YEAR' 1979"}],{duration:1100,easing:'cubic-bezier(.2,.7,.2,1)'})}}),{threshold:.6}).observe(h))}
$('#mail').addEventListener('click',async()=>{const b=$('#mail'),v=b.dataset.m,o=b.querySelector('.ok');try{await navigator.clipboard.writeText(v)}catch{const a=document.createElement('textarea');a.value=v;document.body.append(a);a.select();document.execCommand('copy');a.remove()}o.textContent='Copied';o.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>o.classList.remove('on'),1600)});
{const H={3:[12,19],4:[12,19],5:[10,19],6:[10,19],0:[10,17]},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],f=h=>h===12?'noon':h>12?h-12+' pm':h+' am',p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=N.indexOf(p.weekday),t=+p.hour+p.minute/60,h=H[d];let s;
if(h&&t>=h[0]&&t<h[1])s=`Open now, until ${f(h[1])}`;else if(h&&t<h[0])s=`Opens today at ${f(h[0])}`;else{let n=d;do n=(n+1)%7;while(!H[n]);s=`Closed now, back ${n===(d+1)%7?'tomorrow':N[n]} at ${f(H[n][0])}`}$('#now').textContent=s;document.querySelectorAll('tbody tr')[{3:0,4:0,5:1,6:1,0:2,1:3,2:3}[d]].classList.add('is')}
