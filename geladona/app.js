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
 const zoom=[...document.querySelectorAll('.ten>img,.frame>img')].map(m=>{const w=document.createElement('span');w.className='zoom';m.replaceWith(w);w.append(m);return w}),march=$('#march');
 const look=()=>{for(let i=wait.length;i--;){const r=wait[i].getBoundingClientRect();if(r.top<innerHeight*.8){wait[i].classList.remove('pre');wait.splice(i,1)}}
  if(five&&five.getBoundingClientRect().top<innerHeight*.85){const e=five,t=performance.now();five=null;const n=setInterval(()=>{const p=Math.min(1,(performance.now()-t)/1100);e.textContent=(5*(1-(1-p)**3)).toFixed(1);if(p===1)clearInterval(n)},40)}
  zoom.forEach(w=>{const r=w.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)w.style.setProperty('--z',Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height))).toFixed(3))});
  doorAt();hero.classList.toggle('off',!seen(hero));march.classList.toggle('off',!seen(march))};
 addEventListener('scroll',look,{passive:true});setInterval(look,400);look();
 // the parade: runs by itself, drag it either way
 {const t=march.firstElementChild;let x=0,v=-.6,px=null,last=0;march.addEventListener('pointerdown',e=>{px=e.clientX;march.setPointerCapture(e.pointerId)});march.addEventListener('pointermove',e=>{if(px!==null){const d=e.clientX-px;px=e.clientX;x+=d;v=d}});const up=()=>px=null;march.addEventListener('pointerup',up);march.addEventListener('pointercancel',up);
  requestAnimationFrame(function f(n){const k=Math.min(3,(n-last)/16.7);last=n;if(!march.classList.contains('off')){if(px===null){v+=((v>0&&v>.7?.6:v<0?-.6:v)-v)*.04*k;x+=v*k}const w=t.scrollWidth/2;x=((x%w)-w)%w;t.style.transform=`translateX(${x}px)`}requestAnimationFrame(f)})}
}
// the front door swings open as you get to it
function doorAt(){const door=$('#door'),f=door.parentElement.getBoundingClientRect();if(f.top>innerHeight*1.3||f.bottom<-200)return;const t=Math.min(1,Math.max(0,(innerHeight*.72-f.top)/(innerHeight*.6)));door.style.setProperty('--o',(t*t*(3-2*t)).toFixed(4))}
// a little wind in the flag on the toothpick
if(!calm){const c=$('#flag'),g=c.getContext('2d'),m=new Image();m.src='assets/flag.webp';let on=false;
 const draw=n=>{g.clearRect(0,0,424,440);const W=304,N=76;for(let i=0;i<N;i++){const u=1-i/N,x=i*4,k=u**.8,ph=n/210+u*5.2,dy=Math.sin(ph)*19*k,sq=Math.cos(n/420+u*3)*7*k;g.drawImage(m,i*2,0,2.6,136,84+x+sq+k*10,82+dy,5.4,272);const l=Math.cos(ph)*.24*k;g.globalCompositeOperation='source-atop';g.fillStyle=l>0?`rgba(255,255,255,${l})`:`rgba(0,20,10,${-l*1.3})`;g.fillRect(84+x+sq+k*10,82+dy,4.3,272);g.globalCompositeOperation='source-over'}};
 m.onload=()=>{draw(0);const f=n=>{if(seen(c)&&!document.hidden)draw(n);requestAnimationFrame(f)};requestAnimationFrame(f)}}else{const m=new Image();m.src='assets/flag.webp';m.onload=()=>$('#flag').getContext('2d').drawImage(m,84,82,304,272)}
// pão de queijo: they jump out of the photo and pile up; tap to make one hop, or throw it
{const box=$('#puffs'),pic=$('.pic'),G=2600,P=[];let W=0,H=0,D=0,R=0,run=0,last=0,go=false,grab=null,acc=0,still=0;
 const size=()=>{const r=box.getBoundingClientRect();W=r.width;H=r.height;D=parseFloat(getComputedStyle(box).getPropertyValue('--d'))||0;const t=document.createElement('b');box.append(t);D=t.offsetWidth;t.remove();R=D*.44};
 const paint=()=>{for(const p of P){p.e.style.transform=`translate(${p.x-D/2}px,${p.y-D/2}px) rotate(${p.a}rad)`;const h=Math.max(0,H-R-p.y);p.s.style.transform=`translate(${p.x-D/2}px,${H-D*.12}px) scale(${1-Math.min(.5,h/500)})`;p.s.style.opacity=p.in?Math.max(0,1-h/(D*1.6)):0}};
 const step=dt=>{let e=0;for(const p of P){if(p===grab)continue;p.vy+=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;
   p.t+=dt;if(!p.in&&(p.t>1.6||p.x>R&&p.x<W-R))p.in=1;if(p.in){if(p.x<R){p.x=R;p.vx=Math.abs(p.vx)*.5}if(p.x>W-R){p.x=W-R;p.vx=-Math.abs(p.vx)*.5}}
   if(p.y>H-R){p.y=H-R;if(p.vy>0)p.vy*=p.vy>130?-.42:0;p.vx*=1-2.2*dt;p.w+=(p.vx/R-p.w)*Math.min(1,14*dt)}if(Math.abs(p.vx)<90){p.w-=Math.sin(p.a)*34*dt;p.w*=1-5*dt}}
  for(let q=0;q<3;q++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1;if(d<R*2){const nx=x/d,ny=y/d,o=(R*2-d)*.42,ma=a===grab?0:1,mb=b===grab?0:1;a.x-=nx*o*ma;a.y-=ny*o*ma;b.x+=nx*o*mb;b.y+=ny*o*mb;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const k=v*(v<-90?.66:.5);a.vx+=k*nx*ma;a.vy+=k*ny*ma;b.vx-=k*nx*mb;b.vy-=k*ny*mb}const t=((b.vx-a.vx)*-ny+(b.vy-a.vy)*nx)*.03;a.w+=t/R*ma;b.w+=t/R*mb;a.w*=.985;b.w*=.985}}
  for(const p of P){p.vx*=.9992;e=Math.max(e,Math.abs(p.vx)+Math.abs(p.vy-G*dt)+Math.abs(p.w)*R)}return e};
 const tick=n=>{const el=Math.min(.05,(n-last)/1000);last=n;acc+=el;let e=0;while(acc>1/120){e=step(1/120);acc-=1/120}if(e)still=e<26&&!grab?still+1:0;paint();run=still>40?0:requestAnimationFrame(tick)};
 const wake=()=>{still=0;if(!run){last=performance.now();run=requestAnimationFrame(tick)}};
 const settle=()=>{for(let i=0;i<1500;i++)step(1/120);paint()};
 const pour=()=>{go=true;size();const n=Math.min(27,Math.round(W/D*1.65)),f=box.getBoundingClientRect(),c=pic.getBoundingClientRect(),side=innerWidth<900;
  for(let i=0;i<n;i++){const e=document.createElement('b'),s=document.createElement('i'),m=new Image(),p={e,s,a:Math.random()*6,w:Math.random()*8-4,in:0,t:0};m.src=`assets/puff${i%2+1}.webp`;m.alt='';if(i%3===1)m.style.transform='scaleX(-1)';e.append(m);
   if(calm){p.x=R+(W-2*R)*((i*7)%n)/n;p.y=H-R-D*(i%2);p.vx=p.vy=0;p.in=1}
   else if(side){const l=i%2;p.x=l?-D:W+D;p.y=H-D*(1.2+Math.random()*.7);p.vx=(l?1:-1)*(160+Math.random()*W*.9);p.vy=-120-Math.random()*160}
   else{p.x=c.left-f.left+c.width*(.35+Math.random()*.4);p.y=c.top-f.top+c.height*.8;p.vy=-520-Math.random()*420;const air=(-p.vy+Math.sqrt(p.vy*p.vy+2*G*(H-p.y)))/G;p.vx=(W*(.5+(Math.random()+Math.random()-1)*.62)-p.x)/air}
   e.style.opacity=0;const add=()=>{box.append(s,e);P.push(p);p.s.style.opacity=0;paint();e.style.opacity=1;if(!calm)wake()};calm?add():setTimeout(add,i*75);
   let mv=0,lx=0,ly=0,lt=0;e.addEventListener('pointerdown',v=>{mv=0;lx=v.clientX;ly=v.clientY;lt=v.timeStamp;if(v.pointerType==='mouse'&&!calm){v.preventDefault();e.setPointerCapture(v.pointerId);grab=p;p.vx=p.vy=0;wake()}});
   e.addEventListener('pointermove',v=>{if(grab!==p)return;const dx=v.clientX-lx,dy=v.clientY-ly,dt=Math.max(8,v.timeStamp-lt)/1000;mv+=Math.abs(dx)+Math.abs(dy);p.x=Math.min(W-R,Math.max(R,p.x+dx));p.y=Math.min(H-R,Math.max(R,p.y+dy));p.vx=p.vx*.5+dx/dt*.5;p.vy=p.vy*.5+dy/dt*.5;p.w=p.vx/R*.4;lx=v.clientX;ly=v.clientY;lt=v.timeStamp;still=0});
   const up=()=>{if(grab===p){grab=null;p.vx=Math.max(-2400,Math.min(2400,p.vx));p.vy=Math.max(-2400,Math.min(2400,p.vy));wake()}};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
   e.addEventListener('click',()=>{if(mv>6||calm)return;p.vy=-900-Math.random()*420;p.vx+=Math.random()*420-210;p.w=Math.random()*24-12;for(const o of P)if(o!==p&&Math.hypot(o.x-p.x,o.y-p.y)<D*1.5)o.vy-=260;wake()})}
  if(calm)settle();else setTimeout(()=>{if(performance.now()-last>500&&run){for(let i=0;i<1500;i++)step(1/120);paint()}},4200)};
 const near=()=>{if(go)return;const r=box.getBoundingClientRect(),line=innerWidth<900?r.bottom-60:pic.getBoundingClientRect().top+pic.offsetHeight*.7;if(line<innerHeight&&r.bottom>0)pour()};
 addEventListener('scroll',near,{passive:true});setInterval(near,400);near();
 let ow=innerWidth;addEventListener('resize',()=>{if(!go||innerWidth===ow){if(go){const h=H;size();if(h!==H){for(const p of P)p.y+=H-h;paint()}}return}ow=innerWidth;const h=H,w=W;size();for(const p of P){p.x=Math.min(W-R,Math.max(R,p.x*W/w));p.y+=H-h}calm?settle():wake()})}
// the OPEN sign hangs on its string: scrolling rocks it, a tap or a drag swings it
if(!calm){const box=$('#sign'),sw=$('#sw');let a=0,w=0,y=scrollY,hold=null,last=0,x0=0,a0=0;
 addEventListener('scroll',()=>{const d=scrollY-y;y=scrollY;if(seen(box)&&hold===null)w+=Math.max(-9,Math.min(9,d*.16))},{passive:true});
 const ang=e=>{const r=box.querySelector('.scene').getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width*.606),e.clientY-(r.top+r.height*.012))*-57.3};
 sw.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){e.preventDefault();sw.setPointerCapture(e.pointerId);hold=ang(e);a0=a}x0=e.clientX});
 sw.addEventListener('pointermove',e=>{if(hold!==null){const t=Math.max(-13,Math.min(13,a0+ang(e)-hold));w=(t-a)*14;a=t}});
 const up=()=>hold=null;sw.addEventListener('pointerup',up);sw.addEventListener('pointercancel',up);
 sw.addEventListener('click',e=>{if(Math.abs(e.clientX-x0)<6){const r=sw.getBoundingClientRect();w+=e.clientX<r.left+r.width*.64?-34:34}});
 requestAnimationFrame(function f(n){const dt=Math.min(.04,(n-last)/1000);last=n;if(seen(box)){if(hold===null){w+=(-a*24-w*.75+Math.sin(n/1900)*9+Math.sin(n/730)*5)*dt;a+=w*dt;if(Math.abs(a)>13){a=Math.sign(a)*13;w*=-.3}}sw.style.setProperty('--a',a.toFixed(3)+'deg')}requestAnimationFrame(f)})}
// the letters melt as the page scrolls away from the freezer
if(!calm){let q=0;const set=()=>{q=0;const t=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight*.75)));h1.style.fontVariationSettings=`'YEAR' ${Math.round(1979+t*71)}`};addEventListener('scroll',()=>q||(q=requestAnimationFrame(set)),{passive:true});
 document.querySelectorAll('h2').forEach(h=>new IntersectionObserver((l,o)=>l.forEach(e=>{if(e.isIntersecting){o.disconnect();h.animate([{fontVariationSettings:"'YEAR' 2050"},{fontVariationSettings:"'YEAR' 1979"}],{duration:1100,easing:'cubic-bezier(.2,.7,.2,1)'})}}),{threshold:.6}).observe(h))}
$('#mail').addEventListener('click',async()=>{const b=$('#mail'),v=b.dataset.m,o=b.querySelector('.ok');try{await navigator.clipboard.writeText(v)}catch{const a=document.createElement('textarea');a.value=v;document.body.append(a);a.select();document.execCommand('copy');a.remove()}o.textContent='Copied';o.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>o.classList.remove('on'),1600)});
{const H={3:[12,19],4:[12,19],5:[10,19],6:[10,19],0:[10,17]},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],f=h=>h===12?'noon':h>12?h-12+' pm':h+' am',p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=N.indexOf(p.weekday),t=+p.hour+p.minute/60,h=H[d];let s;
if(h&&t>=h[0]&&t<h[1])s=`Open now, until ${f(h[1])}`;else if(h&&t<h[0])s=`Opens today at ${f(h[0])}`;else{let n=d;do n=(n+1)%7;while(!H[n]);s=`Closed now, back ${n===(d+1)%7?'tomorrow':N[n]} at ${f(H[n][0])}`}$('#now').textContent=s;document.querySelectorAll('tbody tr')[{3:0,4:0,5:1,6:1,0:2,1:3,2:3}[d]].classList.add('is')}
