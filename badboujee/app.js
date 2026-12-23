const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,money=v=>'$'+v.toFixed(2),mid=r=>[r.left+r.width/2,r.top+r.height/2],mix=(a,b,t)=>a+(b-a)*t;
const SPRING='cubic-bezier(.3,1.7,.5,1)',src=k=>`assets/d/${k}.webp`;

/* sprinkles: one canvas over the page, awake only while something is falling */
const TINT={homer:['#fff','#ffd23c','#2b7de0','#27a34a','#ff7a1a','#e5203a'],brulee:['#e0942f','#8a3a0c','#c2123a'],mint:['#a9d8a6','#3a1c0f','#fff'],biscoff:['#a95f22','#8a4715','#e2b67a'],cookies:['#1d1614','#fff','#4a3a33'],glaze:['#f7d79b','#e0a352','#fff'],kinder:['#fff6e6','#6b3a1f'],cherry:['#fff','#1e8a3a','#d3142b'],jam:['#fff','#b50d26'],boston:['#4a2413','#f3d27a'],eggnog:['#f7ecd8','#6b4a2a'],ferrero:['#c98f4e','#4d2816'],berry:['#8f1747','#fff'],tiramisu:['#6d4128','#ecd9bd'],vanilla:['#fff','#f7ecd8']};
let fx,ctx,bits=[],fxOn=false;
function burst(x,y,k,n=16,v=7,up=5){if(calm)return;if(!fx){fx=document.createElement('canvas');fx.id='fx';fx.setAttribute('aria-hidden','true');document.body.append(fx);ctx=fx.getContext('2d')}
 const c=TINT[k]||TINT.homer;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=v*(.35+Math.random()*.65);bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-up*Math.random(),r:Math.random()*6.283,w:(Math.random()-.5)*.35,l:7+Math.random()*7,c:c[i%c.length],t:0})}
 if(!fxOn){fxOn=true;const q=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*q;fx.height=innerHeight*q;ctx.setTransform(q,0,0,q,0,0);ctx.lineCap='round';let last=performance.now();requestAnimationFrame(function f(now){const d=Math.min(2.5,(now-last)/16.7);last=now;ctx.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>b.y<innerHeight+20&&b.t<150);for(const b of bits){b.t+=d;b.vy+=.42*d;b.vx*=.985**d;b.x+=b.vx*d;b.y+=b.vy*d;b.r+=b.w*d;const h=b.l/2;ctx.globalAlpha=Math.min(1,(150-b.t)/30);ctx.strokeStyle=b.c;ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(b.x-Math.cos(b.r)*h,b.y-Math.sin(b.r)*h);ctx.lineTo(b.x+Math.cos(b.r)*h,b.y+Math.sin(b.r)*h);ctx.stroke()}
  if(bits.length)requestAnimationFrame(f);else{ctx.clearRect(0,0,innerWidth,innerHeight);fxOn=false}})}}

/* the big donut */
let cur=0,busy=null;const roll=$('#roll'),slot=$('h1 .o'),big=$('.big'),letters=$$('h1 u'),low=$$('.l2 u'),high=$$('.l1 u');
const place=()=>{const a=slot.getBoundingClientRect(),b=big.getBoundingClientRect(),f=parseFloat(getComputedStyle($('h1')).fontSize),w=f*.80;roll.style.left=a.left-b.left+a.width/2-w/2+'px';roll.style.top=$('.l2').getBoundingClientRect().bottom-b.top-f*.445-w/2+'px'};
place();document.fonts.ready.then(place);addEventListener('resize',place);
function hop(u,h=17,dir=1){if(calm)return;const now=performance.now();if(now-(u.at||0)<420)return;u.at=now;u.animate([{transform:'none',easing:'cubic-bezier(.2,.7,.4,1)'},{transform:`translateY(-${h}%) rotate(${dir*4}deg) scale(.98,1.03)`,offset:.36,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:'scale(1.05,.93)',offset:.66,easing:'ease-out'},{transform:'translateY(-3%) scale(.99,1.02)',offset:.83},{transform:'none'}],{duration:620})}
letters.forEach(u=>u.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hop(u,9,Math.random()<.5?-1:1)}));
/* letters jump out of the way while a donut rolls past */
function chase(el,dir,ms){const t0=performance.now();let drop=0;requestAnimationFrame(function f(now){if(!el.isConnected||now-t0>ms)return;const r=el.firstChild.getBoundingClientRect(),x=r.left+r.width/2,w=r.width;
 for(const u of low){const b=u.getBoundingClientRect(),c=b.left+b.width/2;if(Math.abs(c+dir*w*.1-x)<w*.36)hop(u,20,dir)}
 if(x>0&&x<innerWidth&&now-drop>110){drop=now;burst(x-dir*w*.3,r.bottom-w*.12,el.dataset.k,2,2.4,3)}requestAnimationFrame(f)})}
function enter(n,dir,ms,then){const r=roll.getBoundingClientRect(),W=r.width,near=dir>0?r.right+W*.2:innerWidth-r.left+W*.2,deg=d=>d/(W*.93*Math.PI)*360;chase(n,dir,ms*.8);
 const a=n.animate([{transform:`translateX(${-dir*near}px) rotate(${-dir*deg(near)}deg)`,easing:'cubic-bezier(.25,.6,.45,1)'},{transform:`translateX(${dir*W*.055}px) rotate(${dir*7}deg)`,offset:.76,easing:'cubic-bezier(.45,0,.55,1)'},{transform:`translateX(${-dir*W*.02}px) rotate(${-dir*2.6}deg)`,offset:.89,easing:'cubic-bezier(.45,0,.55,1)'},{transform:'none'}],{duration:ms});
 setTimeout(()=>{if(n.isConnected){high.forEach((u,i)=>setTimeout(()=>hop(u,6),i*45));const q=roll.getBoundingClientRect();burst(...mid(q),n.dataset.k,18,8,7)}},ms*.74);a.onfinish=then}
const strip=$('#strip'),chips=[...strip.children];
function go(i,dir=1){i=(i+ORD.length)%ORD.length;if(i===cur)return;if(busy)busy();cur=i;const k=ORD[i];
 $$('#names span').forEach(s=>s.classList.toggle('on',s.dataset.k===k));
 chips.forEach((c,j)=>j===i?c.setAttribute('aria-current','true'):c.removeAttribute('aria-current'));
 const c=chips[i];strip.scrollTo({left:c.offsetLeft-strip.clientWidth/2+c.offsetWidth/2,behavior:calm?'auto':'smooth'});
 const old=roll.querySelector('.d'),n=document.createElement('span');n.className='d';n.dataset.k=k;const m=new Image();m.src=src(k);m.alt='';m.draggable=false;n.append(m);
 const done=()=>{old.remove();busy=null};
 if(calm){roll.append(n);done();return}
 n.style.visibility='hidden';roll.append(n);let dead=false;busy=()=>{dead=true;roll.querySelectorAll('.d').forEach(e=>e!==n&&e.remove());n.style.visibility='';n.getAnimations().forEach(a=>a.finish());busy=null};
 (m.decode?m.decode().catch(()=>{}):Promise.resolve()).then(()=>{if(dead)return;n.style.visibility='';const r=roll.getBoundingClientRect(),W=r.width,far=dir>0?innerWidth-r.left+W*.2:r.right+W*.2;chase(old,dir,700);
  old.animate([{transform:'none',easing:'cubic-bezier(.4,0,.6,1)'},{transform:`translateX(${-dir*W*.05}px) rotate(${-dir*8}deg)`,offset:.2,easing:'cubic-bezier(.55,0,.85,.7)'},{transform:`translateX(${dir*far}px) rotate(${dir*far/(W*.93*Math.PI)*360}deg)`}],{duration:860,fill:'forwards'});
  setTimeout(()=>{if(!dead)enter(n,dir,1050,()=>{if(!dead)done()})},120);n.animate([{opacity:0},{opacity:0}],{duration:120})})}
roll.querySelector('.d').dataset.k='homer';
if(!calm&&scrollY<200){const d=roll.querySelector('.d');d.style.visibility='hidden';Promise.all([document.fonts.ready,d.firstChild.decode?d.firstChild.decode().catch(()=>{}):0]).then(()=>{place();letters.forEach((u,i)=>u.animate([{transform:'translateY(-130%) rotate(-7deg)',opacity:0,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'scale(1.09,.86)',opacity:1,offset:.52,easing:'ease-out'},{transform:'translateY(-5%) scale(.98,1.03)',offset:.74,easing:'ease-in'},{transform:'none',opacity:1}],{duration:640,delay:i*55,fill:'backwards'}));
 setTimeout(()=>{if(d.isConnected){d.style.visibility='';enter(d,1,1250,()=>{})}},620)})}
/* it rocks a little when nobody touches it */
if(!calm)setInterval(()=>{const d=roll.querySelector('.d');if(document.hidden||busy||scrollY>innerHeight*.6||d.getAnimations().length)return;const q=.45*Math.PI/18*roll.offsetWidth*.5;d.animate([{transform:'none'},{transform:`translateX(${-q}px) rotate(-9deg)`},{transform:`translateX(${q*.7}px) rotate(6deg)`},{transform:`translateX(${-q*.3}px) rotate(-2.6deg)`},{transform:'none'}],{duration:1500,easing:'ease-in-out'})},4200);
let sx=null,moved=false;roll.addEventListener('pointerdown',e=>{sx=e.clientX;moved=false});addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>36){moved=true;go(cur+(d>0?1:-1),d>0?1:-1);setTimeout(()=>moved=false,60)}});addEventListener('pointercancel',()=>sx=null);
roll.addEventListener('click',()=>{if(!moved)go(cur+1,1)});roll.addEventListener('dragstart',e=>e.preventDefault());
let drag=false,dx=null,ds=0;chips.forEach((c,i)=>c.addEventListener('click',()=>{if(!drag)go(i,i>=cur?1:-1)}));
strip.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dx=e.clientX;ds=strip.scrollLeft;drag=false}});addEventListener('pointermove',e=>{if(dx!==null&&Math.abs(e.clientX-dx)>5){drag=true;strip.scrollLeft=ds-(e.clientX-dx)}});addEventListener('pointerup',()=>{dx=null;setTimeout(()=>drag=false,0)});strip.addEventListener('dragstart',e=>e.preventDefault());

/* the box */
const box=Array(6).fill(null),pack=$('#pack'),tray=$('.tray'),lid=$('#lid'),spots=$$('#slots button'),total=$('#total'),say=$('#say'),copy=$('#copy'),fill=$('#fill'),pill=$('#pill'),label=(b,t)=>b.querySelector('span').textContent=t;let ct,shown=0,tick,shutT,flying=0,seen=false;
const words=['Six empty spots','Five spots left','Four spots left','Three spots left','Two spots left','One spot left','That is a full box'];
function count(to){cancelAnimationFrame(tick);const from=shown,t0=performance.now();if(calm){shown=to;total.textContent=money(to);return}tick=requestAnimationFrame(function f(n){const t=Math.min(1,(n-t0)/420);shown=mix(from,to,1-(1-t)**3);total.textContent=money(shown);if(t<1)tick=requestAnimationFrame(f);else shown=to})}
function paint(){const n=box.filter(Boolean).length;count(box.reduce((s,k)=>s+(k?D[k].p:0),0));say.textContent=words[n];copy.disabled=!n;label(fill,n===6?'Start again':'Fill it for me');$('#pn').textContent=`${n} of 6`;pillShow();
 $$('[data-add]').forEach(b=>{const c=box.filter(k=>k===b.dataset.add).length,p=b.querySelector('.plus');if(c)p.dataset.n=p.textContent=c;else{delete p.dataset.n;p.textContent=''}});
 spots.forEach((b,i)=>{const k=box[i];if((b.dataset.k||'')===(k||''))return;b.dataset.k=k||'';b.disabled=!k;b.setAttribute('aria-label',k?`Take out ${D[k].n}`:'Empty spot');b.innerHTML=k?`<img src="${src(k)}" width="700" height="700" alt="">`:''})}
function pillShow(){pill.classList.toggle('on',!seen&&box.some(Boolean))}
new IntersectionObserver(e=>{seen=e[0].isIntersecting;pillShow()},{threshold:.35}).observe(tray);
const LID={open:()=>getComputedStyle(pack).getPropertyValue('--a').trim()};
function shut(on){clearTimeout(shutT);if(pack.classList.contains('shut')===on)return;const o=LID.open(),c='25.3deg';pack.classList.toggle('shut',on);$('#openit').hidden=!on;if(calm){lid.classList.toggle('over',on);return}
 const end=performance.now()+900;requestAnimationFrame(function f(n){lid.classList.toggle('over',new DOMMatrix(getComputedStyle(lid).transform).m22>0);if(n<end)requestAnimationFrame(f)});setTimeout(()=>lid.classList.toggle('over',pack.classList.contains('shut')),900);
 if(on){lid.animate([{transform:`rotateX(${o})`,easing:'cubic-bezier(.55,.05,.85,.55)'},{transform:`rotateX(${c})`,offset:.62,easing:'ease-out'},{transform:'rotateX(33deg)',offset:.78,easing:'ease-in'},{transform:`rotateX(${c})`}],{duration:760});
  setTimeout(()=>{pack.animate([{transform:'none'},{transform:'translateY(7px) scale(1.012,.985)'},{transform:'translateY(-5px)'},{transform:'none'}],{duration:380,easing:'ease-out'});const r=tray.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)for(const s of[.08,.3,.5,.7,.92])burst(r.left+r.width*s,r.top+r.height*.5,'homer',13,10,10)},470)}
 else lid.animate([{transform:`rotateX(${c})`,easing:'cubic-bezier(.3,0,.3,1)'},{transform:`rotateX(calc(${o} + 7deg))`,offset:.75,easing:'ease-in-out'},{transform:`rotateX(${o})`}],{duration:560})}
/* a donut leaves the list, arcs over and drops into its paper cup */
function fly(k,from,i){const t=spots[i].firstChild,a=from.getBoundingClientRect(),W=t.getBoundingClientRect().width,S=a.width/W*.98,f=t.cloneNode(),sh=document.createElement('i');f.className='fly';f.style.width=f.style.height=W+'px';sh.className='shade';sh.style.width=W+'px';sh.style.height=W*.8+'px';document.body.append(sh,f);t.style.opacity=0;flying++;
 const [ax,ay]=mid(a),T=640,t0=performance.now(),lean=(Math.random()*16+8)*(Math.random()<.5?-1:1);
 if(from.animate)from.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(.2)',opacity:0,offset:.35},{transform:'none',opacity:1}],{duration:620,easing:SPRING});
 requestAnimationFrame(function step(now){const p=Math.min(1,(now-t0)/T),b=t.isConnected&&t.getBoundingClientRect();if(!b){f.remove();sh.remove();flying--;return}
  const [bx,by]=mid(b),e=p<.5?2*p*p:1-(1-p)**2*2,x=mix(ax,bx,mix(p,e,.45)),g=mix(ay,by,mix(p,e,.45)),lift=Math.max(110,Math.min(220,Math.hypot(bx-ax,by-ay)*.3))*4*p*(1-p),s=mix(S,1,p)+.34*4*p*(1-p)*.8;
  f.style.transform=`translate(${x-W/2}px,${g-lift-W/2}px) rotate(${lean*Math.sin(p*Math.PI)}deg) scale(${s})`;
  sh.style.transform=`translate(${x-W/2}px,${g-W*.4+W*.12}px) scale(${mix(S,1,p)*(1-lift/900)})`;sh.style.opacity=Math.min(1,p*3)*(1-lift/320);
  if(p<1)return requestAnimationFrame(step);
  f.remove();sh.remove();t.style.opacity='';flying--;
  t.animate([{transform:'translateY(5%) scale(1.13,.84)',easing:'ease-out'},{transform:'translateY(-7%) scale(.95,1.06)',offset:.4,easing:'ease-in-out'},{transform:'translateY(1%) scale(1.03,.97)',offset:.7},{transform:'none'}],{duration:430});
  tray.animate([{transform:'none'},{transform:`translateY(5px) rotate(${(i%3-1)*.35}deg)`},{transform:'translateY(-2px)'},{transform:'none'}],{duration:300,easing:'ease-out'});
  spots.forEach((q,j)=>{if(j!==i&&q.firstChild&&!q.firstChild.style.opacity)q.firstChild.animate([{transform:'none'},{transform:`translateY(-${j%3===i%3||Math.abs(j-i)===1?6:3}%)`},{transform:'none'}],{duration:280,easing:'ease-out'})});
  burst(bx,by+W*.1,k,14,6,5)})}
function add(k,from){const i=box.indexOf(null);if(i<0){say.textContent='It is full already';tray.animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:240});return false}box[i]=k;paint();
 const r=spots[i].getBoundingClientRect(),vis=r.bottom>0&&r.top<innerHeight;if(!calm&&from&&vis)fly(k,from,i);
 if(!box.includes(null)){clearTimeout(shutT);shutT=setTimeout(function w(){if(flying)return shutT=setTimeout(w,80);if(!box.includes(null))shut(true)},calm?0:vis?980:0)}return true}
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>{if(auto)return;add(b.dataset.add,b.querySelector('img'))}));
let auto=0;const put=$('#put');
put.addEventListener('click',()=>{if(auto)return;const k=ORD[cur],ok=add(k,null),n=box.filter(Boolean).length;label(put,ok?`In the box, ${n} of 6`:'The box is full');clearTimeout(put.t);put.t=setTimeout(()=>label(put,'Put it in my box'),1600);
 if(ok&&!calm&&!seen){const a=roll.getBoundingClientRect(),f=new Image(),p=pill.getBoundingClientRect(),W=a.width,x1=innerWidth-(p.width/2+20)-W/2,y1=innerHeight-44-W/2;f.src=src(k);f.className='fly';f.style.width=f.style.height=W+'px';document.body.append(f);const N=18,K=[];for(let i=0;i<=N;i++){const q=i/N,e=q*q*(3-2*q);K.push({transform:`translate(${mix(a.left,x1,e)}px,${mix(a.top,y1,e)-120*4*q*(1-q)}px) rotate(${200*e}deg) scale(${mix(.96,.12,e)})`})}
  f.animate(K,{duration:720}).onfinish=()=>{f.remove();pill.animate([{transform:'scale(1.16)'},{transform:'scale(.95)'},{transform:'none'}],{duration:320});burst(x1+W/2,y1+W/2,k,12,5,6)}}});
spots.forEach((b,i)=>b.addEventListener('click',()=>{if(auto)return;const k=box[i],m=b.firstChild;if(!k)return;clearTimeout(shutT);if(!calm){const r=m.getBoundingClientRect(),f=m.cloneNode();f.className='fly';f.style.width=f.style.height=r.width+'px';document.body.append(f);f.animate([{transform:`translate(${r.left}px,${r.top}px)`,opacity:1,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:`translate(${r.left}px,${r.top-70}px) scale(1.12) rotate(8deg)`,opacity:1,offset:.55},{transform:`translate(${r.left}px,${r.top-86}px) scale(.3) rotate(30deg)`,opacity:0}],{duration:460}).onfinish=()=>f.remove()}box[i]=null;paint()}));
$('#openit').addEventListener('click',()=>shut(false));pill.addEventListener('click',e=>{e.preventDefault();$('#m').closest('.menu').scrollIntoView({behavior:calm?'auto':'smooth'})});
fill.addEventListener('click',()=>{if(auto)return;if(!box.includes(null)){shut(false);setTimeout(()=>{if(!calm)spots.forEach((b,i)=>b.firstChild&&b.firstChild.animate([{transform:'none',opacity:1},{transform:`translateY(-60%) rotate(${i%2?30:-30}deg) scale(.2)`,opacity:0}],{duration:260,delay:i*40,fill:'forwards',easing:'ease-in'}));setTimeout(()=>{box.fill(null);paint()},calm?0:470)},calm?0:420);return}
 const pool=ORD.filter(k=>!box.includes(k)).sort(()=>Math.random()-.5),need=box.filter(k=>!k).length;for(let j=0;j<need;j++){auto++;setTimeout(()=>{auto--;const k=pool[j],m=document.querySelector(`[data-add=${k}] img`),s=m.getBoundingClientRect();add(k,s.top>-40&&s.bottom<innerHeight+40?m:fill.querySelector('.ic'))},calm?0:j*190)}});
copy.addEventListener('click',async()=>{const c={};box.forEach(k=>k&&(c[k]=(c[k]||0)+1));const t='Hi! Can I get a box with '+Object.entries(c).map(([k,n])=>`${n} ${D[k].n}`).join(', ')+'?';try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}label(copy,'Copied');clearTimeout(ct);ct=setTimeout(()=>label(copy,'Copy my box'),1600)});

/* donuts roll into the list as it comes up */
if(!calm){const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{io.unobserve(e.target);e.target.style.opacity='';e.target.animate([{transform:'translateX(-90px) rotate(-150deg)',opacity:0},{transform:'translateX(7px) rotate(9deg)',opacity:1,offset:.72},{transform:'none',opacity:1}],{duration:700,delay:i*60,fill:'backwards',easing:'cubic-bezier(.25,.6,.4,1)'})}),{rootMargin:'0px 0px -6% 0px'});$$('.list li img').forEach(m=>{m.style.opacity=0;io.observe(m)})}

/* icing that runs further down as you scroll, and the donut on the checkered floor */
const drip=$('.drip'),floor=$('.floor'),fd=floor.firstElementChild;let D0=[],dripW=0,p0=-1,pv=0,run=false;
function plan(){dripW=innerWidth;const small=dripW<900,g0=small?13:22;D0=[];let x=-10,s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;rnd();while(x<dripW+20){const g=g0+rnd()*(small?9:22),w=(small?16:26)+rnd()*(small?17:40);D0.push([x,w,(small?14:22)+rnd()*(small?18:30),(small?18:40)+rnd()*(small?40:104),g]);x+=w+g}}
function draw(p){let d=`M-20 0V${8}`,h='';D0.forEach(([x,w,a,b,g],i)=>{const y=a+b*p**(1+i%3*.5),q=10+g/2;d+=`L${x} ${i?q:8}V${y}A${w/2} ${w/2} 0 0 0 ${x+w} ${y}V${q}A${g/2} ${g/2} 0 0 1 ${x+w+g} ${q}`;h+=`M${x+w*.27} ${y-4}V${Math.max(q+4,y-22-w*.4)}`});drip.children[0].setAttribute('d',d+`V0H-20Z`);drip.children[1].setAttribute('d',h)}
function want(){const t=drip.getBoundingClientRect().top;return Math.max(0,Math.min(1,(innerHeight-t)/(innerHeight*.95)))}
function loop(){const w=want();pv+=(w-pv)*.11;if(Math.abs(w-pv)<.002)pv=w;if(pv!==p0){p0=pv;draw(pv)}
 const r=floor.getBoundingClientRect();if(r.bottom>-250&&r.top<innerHeight+250){const q=(innerHeight+100-r.top)/(innerHeight+r.height+300),W=fd.offsetWidth,x=mix(-W,innerWidth,q);fd.style.transform=`translateX(${x}px) rotate(${x/(W*.93*Math.PI)*360}deg)`}
 if(pv!==w)requestAnimationFrame(loop);else run=false}
const wake=()=>{if(!run){run=true;requestAnimationFrame(loop)}};plan();if(calm){draw(1);fd.style.transform=`translateX(${innerWidth*.6}px)`}else{wake();addEventListener('scroll',wake,{passive:true})}addEventListener('resize',()=>{if(innerWidth!==dripW){plan();p0=-1;calm?draw(1):wake()}});

{const H={3:20,4:20,5:21,6:21,0:20},N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=N.indexOf(p.weekday),t=+p.hour+p.minute/60,o=H[d]&&t>=11.5&&t<H[d];
$('#state').textContent=o?'OPEN':'CLOSED';let n=d,s;if(o)s=`Until ${H[d]-12} tonight`;else if(H[d]&&t<11.5)s='Opens today at 11:30';else{do n=(n+1)%7;while(!H[n]);s=`Back ${n===(d+1)%7?'tomorrow':N[n]} at 11:30`}$('#now').textContent=s;
const r=document.querySelectorAll('tbody tr')[{3:0,4:0,5:1,6:1,0:2,1:3,2:3}[d]];r&&r.classList.add('is')}
/* the chalkboard swings when it comes into view and the word is chalked on */
if(!calm)new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const b=$('.board');b.style.transformOrigin='50% -60px';b.animate([{transform:'rotate(-4.5deg)'},{transform:'rotate(3deg)'},{transform:'rotate(-1.8deg)'},{transform:'rotate(.8deg)'},{transform:'none'}],{duration:1900,easing:'ease-in-out'});$('#state').animate([{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% -5% -10% 0)'}],{duration:900,delay:250,fill:'backwards',easing:'steps(14)'})},{threshold:.4}).observe($('.board'));
