const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,now=()=>performance.now();document.documentElement.classList.add('js');
const load=n=>{const i=new Image();i.src=`assets/${n}.webp`;return i};
/* the tart: world units, tart radius 3, seen from 50 degrees above */
const SN=.766,CS=.6428,K={r:{v:['r0','r1','r2'],w:1.6,h:1.6,c:.2,d:.5,g:.5},k:{v:['k0','k1'],w:1.4,h:1.5,c:.2,d:.36,g:.45},p:{v:['p0'],w:1.5,h:1.5,c:.2,d:.4,g:.3},c:{v:['c0','c1','c2'],w:1.5,h:1.3,c:.12,d:.31},m:{v:['m0','m1'],w:1.3,h:1.3,c:.16,d:.31}};
for(const k in K)K[k].im=K[k].v.map(load);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const plan=(()=>{const L=[],put=(t,n,tries)=>{for(let i=0,c=0;i<tries&&c<n;i++){const a=rnd()*6.283,R=2.62-K[t].d,q=Math.sqrt(rnd())*R,x=Math.cos(a)*q,y=Math.sin(a)*q;if(L.every(o=>Math.hypot(o.x-x,o.y-y)>(K[t].d+K[o.t].d)*(t==='c'||t==='m'?.66:.74)))L.push({t,x,y,v:(rnd()*9)|0}),c++}};put('r',19,700);put('p',8,900);put('k',13,2600);put('m',10,2500);put('c',18,4500);put('k',14,3500);put('c',5,2500);return L.sort((a,b)=>{const f=o=>-Math.hypot(o.x,o.y)*1.4+((Math.atan2(o.y,o.x)+7.5)%6.283)/6.283*1.4;return f(a)-f(b)})})();
function Tart(cv){const g=cv.getContext('2d');let U=1,on=false,items=[];const self={items,get U(){return U},
 pos:(x,y,z=.58)=>[(4.2+x)*U,(3.5-y*SN-(z-.1)*CS)*U],
 inv:(px,py)=>[px/U-4.2,(3.5-py/U-(.48)*CS)/SN],
 size(){const w=cv.clientWidth,d=Math.min(2,devicePixelRatio||1);if(!w)return;U=w/8.4;cv.width=w*d;cv.height=cv.clientHeight*d;g.setTransform(d,0,0,d,0,0);self.draw()},
 draw(){const t=now();let live=false;g.clearRect(0,0,cv.clientWidth,cv.clientHeight);self.items.sort((a,b)=>b.y-a.y);
  for(const o of self.items){const k=K[o.t],[x,y]=self.pos(o.x,o.y),e=o.gone?1-Math.min(1,(t-o.gone)/220):Math.min(1,(t-o.b)/260);if(e<=0)continue;g.globalAlpha=.5*e;const r=k.d*U*1.28;g.save();g.translate(x+.07*U,y+.06*U);g.scale(1,.72);const s=g.createRadialGradient(0,0,r*.45,0,0,r);s.addColorStop(0,'#140502');s.addColorStop(1,'#14050200');g.fillStyle=s;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()}
  g.globalAlpha=1;for(const o of self.items){const k=K[o.t],[x,y]=self.pos(o.x,o.y),a=t-o.b;let sx=1,sy=1,dy=0;if(a<0){live=true;continue}
   if(o.gone){const q=Math.min(1,(t-o.gone)/220);sx=sy=1-q*q;if(q<1)live=true}else if(k.g){const q=Math.min(1,a/520),c=1.9;if(q<1)live=true;const p=q-1;sy=1+(c+1)*p**3+c*p*p;const s=Math.min(1,q*1.7);sx=.3+.7*(1-(1-s)**3)+.09*Math.sin(q*3.14)*(1-q)}else{const T=a/560;if(T<1)live=true;const h=T<.5?1-(T/.5)**2:T<.8?.16*(1-((T-.65)/.15)**2):T<1?.03*(1-((T-.9)/.1)**2):0;dy=-h*1.5*U;const w=T>.5&&T<1?Math.sin((T-.5)*12.56)*.16*(1-T)*2:0;sx=1+w;sy=1-w}
   const im=k.im[o.v%k.im.length];if(!im.complete||!im.naturalWidth){live=true;continue}const w=k.w*U,h=k.h*U;g.save();g.translate(x,y+dy);g.scale(Math.max(.001,sx),Math.max(.001,sy));g.drawImage(im,-w/2,-h/2-k.c*CS*U,w,h);g.restore()}
  for(let i=self.items.length;i--;)if(self.items[i].gone&&t-self.items[i].gone>230)self.items.splice(i,1);return live},
 run(){if(on)return;on=true;const f=()=>{if(self.draw())requestAnimationFrame(f);else on=false};requestAnimationFrame(f);clearTimeout(self.tm);self.tm=setTimeout(()=>{on=false;self.draw()},1200)},
 add(t,x,y,v,delay=0){const d=K[t].d;for(const o of self.items)if(!o.gone&&Math.hypot(o.x-x,o.y-y)<(d+K[o.t].d)*.6)o.gone=now();self.items.push({t,x,y,v,b:calm?-9e3:now()+delay});self.run()}};return self}
const ta=$('#ta'),bag=$('#bag'),A=Tart($('#cv')),bp={x:0,y:0,tx:0,ty:0,on:false};let tool='r',job=0,touched=false;
/* piping bag follows the hand, or pipes on its own */
const piped=()=>!!K[tool].g;function bagAt(px,py,snap){bp.tx=px;bp.ty=py;if(snap||!bp.seen){bp.x=px;bp.y=py;bp.seen=true}if(!bp.on){bp.on=true;requestAnimationFrame(bagF)}}
function bagF(){bp.x+=(bp.tx-bp.x)*.34;bp.y+=(bp.ty-bp.y)*.34;const w=bag.offsetWidth,h=bag.offsetHeight,sq=Math.max(0,1-(now()-(bp.sq||-9e3))/420);bag.style.transform=`translate(${bp.x-w*.25}px,${bp.y-h*.695}px) scale(${1+.05*Math.sin(sq*3.14)},${1-.04*Math.sin(sq*3.14)})`;bag.style.transformOrigin='25% 69.5%';if(Math.abs(bp.tx-bp.x)+Math.abs(bp.ty-bp.y)>.4||sq>0)requestAnimationFrame(bagF);else bp.on=false}
const show=v=>bag.classList.toggle('on',v);
function pipe(o){A.add(o.t,o.x,o.y,o.v);if(K[o.t].g){const [x,y]=A.pos(o.x,o.y,.58+K[o.t].g*.9);show(true);bp.sq=now();bagAt(x,y)}}
function auto(L,ms,end){const id=++job;let i=0;const go=()=>{if(id!==job)return;if(i>=L.length){end&&end();return}pipe(L[i++]);setTimeout(go,ms)};go()}
const rest=()=>{const id=job;setTimeout(()=>{if(id===job&&!hover)show(false)},500)};
let hover=false;const local=e=>{const r=ta.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},inside=(x,y)=>Math.hypot(x,y)<2.5;
let down=false,last=null;function dab(e){const [px,py]=local(e),[x,y]=A.inv(px,py);if(!inside(x,y))return;if(last&&Math.hypot(last[0]-x,last[1]-y)<K[tool].d*1.75)return;last=[x,y];touched=true;job++;A.add(tool,x,y,(Math.random()*9)|0);if(piped()){show(true);bp.sq=now();bagAt(...A.pos(x,y,.58+K[tool].g*.8));if(!hover)rest()}}
ta.addEventListener('pointerdown',e=>{if(e.button)return;down=true;last=null;if(e.pointerType==='mouse')dab(e);else ta.d=[e.clientX,e.clientY]});
ta.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){hover=true;const [px,py]=local(e);ta.classList.toggle('bg',piped());if(!job||touched||!A.busy){show(piped());bagAt(px,py-(down?0:.14*A.U))}if(down)dab(e)}else if(down&&(last||Math.abs(e.clientX-ta.d[0])>8))dab(e)});
addEventListener('pointerup',e=>{if(down&&e.pointerType!=='mouse'&&!last&&e.target.closest('#ta'))dab(e);down=false;last=null});addEventListener('pointercancel',()=>{down=false;last=null});ta.addEventListener('pointerleave',()=>{hover=false;show(false)});
const tb=$$('#tl button');tb.forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.t;tb.forEach(x=>x.setAttribute('aria-pressed',x===b));if(!piped())show(false)}));
const free=()=>plan.filter(p=>A.items.every(o=>o.gone||Math.hypot(o.x-p.x,o.y-p.y)>(K[o.t].d+K[p.t].d)*.64));
$('#fin').addEventListener('click',()=>{auto(free(),60,()=>{show(false)})});
$('#clr').addEventListener('click',()=>{job++;const t=now();A.items.forEach((o,i)=>o.gone=o.gone||t+i*6);A.run();show(false)});
const size=()=>A.size();addEventListener('resize',size);new ResizeObserver(size).observe(ta);
Object.values(K).forEach(k=>k.im.forEach(i=>i.addEventListener('load',()=>{A.draw()})));size();
const first=plan.slice(0,Math.round(plan.length*.62)),open=()=>{if(calm){first.forEach(o=>A.add(o.t,o.x,o.y,o.v));return}auto(first,70,()=>show(false))};setTimeout(open,450);
setTimeout(()=>{if(!touched&&A.items.length<first.length&&document.hidden){job++;A.items.length=0;first.forEach(o=>A.items.push({...o,b:-9e3}));A.draw();show(false)}},9000);
const seen=(el,f,m='0px 0px -22% 0px')=>{const o=new IntersectionObserver(e=>e.some(x=>x.isIntersecting)&&(o.disconnect(),f()),{rootMargin:m});o.observe(el)};
/* how many people, how many tarts */
let ppl=10;const wp=$('#wp'),num=n=>{ppl=Math.max(2,Math.min(30,n));const t=Math.ceil(ppl/10);$('#pn').textContent=ppl;$('#tn').textContent=t===1?'1 tart':t+' tarts';$('#tt').textContent='$'+t*70;$('#td').textContent='$'+t*35;wp.dataset.n=t;$('#les').disabled=ppl<=2;$('#mor').disabled=ppl>=30};$('#les').addEventListener('click',()=>num(ppl-2));$('#mor').addEventListener('click',()=>num(ppl+2));num(10);seen(wp,()=>wp.classList.add('in'));
seen($('.pipe'),()=>$('.pipe').classList.add('on'),'0px 0px -6% 0px');
/* turntable */
const wh=$('#wh'),pl=$$('#pl li'),dk=$('#dk'),pt=$$('#pt p'),N=pl.length,ST=360/N;let an=-ST*1.6,to=0,vel=0,drag=null,run=false,cur=-1;
function place(){const D=wh.clientWidth,rx=D*.325,ry=rx*.6,cy=D*.40;pl.forEach((l,i)=>{const a=(an+i*ST)*Math.PI/180,x=Math.sin(a)*rx,y=Math.cos(a),s=.80+.16*y+.10*Math.max(0,y)**6,W=l.offsetWidth,H=l.offsetHeight;l.style.transform=`translate(${x-W/2}px,${cy+y*ry-H*.66}px) scale(${s})`;l.style.zIndex=100+Math.round(y*50)});const R=dk.offsetWidth/2;dk.style.transform=`matrix(1,0,0,.6,0,0) rotate(${-an}deg)`;dk.style.transformOrigin='50% 50%';dk.style.top=`${-(R*2-R*1.2)/2}px`;const c=((Math.round(-an/ST)%N)+N)%N;if(c!==cur){cur=c;pt.forEach((p,i)=>p.classList.toggle('on',i===c))}}
function spin(){if(!drag){if(Math.abs(vel)>.05){vel*=.94;an+=vel;to=Math.round((an+vel*9)/ST)*ST;if(Math.abs(vel)<1.1)vel=0}else an+=(to-an)*.09}place();if(drag||vel||Math.abs(to-an)>.02)requestAnimationFrame(spin);else{an=to;place();run=false}}
const kick=()=>{if(!run){run=true;requestAnimationFrame(spin)}clearTimeout(wh.tm);wh.tm=setTimeout(()=>{if(!drag&&!vel){an=to;place()}},1500)};
const step=d=>{vel=0;to=(Math.round(to/ST)+d)*ST;kick()};$('#pv').addEventListener('click',()=>step(1));$('#nx').addEventListener('click',()=>step(-1));
wh.addEventListener('pointerdown',e=>{if(e.target.closest('.ar')||e.button)return;drag={x:e.clientX,a:an,l:e.clientX,m:0};vel=0;wh.classList.add('gr');wh.setPointerCapture(e.pointerId);kick()});
wh.addEventListener('pointermove',e=>{if(!drag)return;const k=150/wh.clientWidth;an=drag.a+(e.clientX-drag.x)*k;vel=vel*.5+(e.clientX-drag.l)*k*.5;drag.l=e.clientX;drag.m=Math.max(drag.m,Math.abs(e.clientX-drag.x));to=an});
const up=e=>{if(!drag)return;const tap=drag.m<6;drag=null;wh.classList.remove('gr');if(tap){vel=0;const r=wh.getBoundingClientRect();to=Math.round(an/ST)*ST;const q=(e.clientX-r.left)/r.width-.5;if(Math.abs(q)>.13)to-=Math.sign(q)*ST}else to=Math.round((an+vel*9)/ST)*ST;kick()};wh.addEventListener('pointerup',up);wh.addEventListener('pointercancel',up);
pl.forEach(l=>l.firstChild.addEventListener('load',place));new ResizeObserver(place).observe(wh);place();seen(wh,()=>{to=0;kick();setTimeout(()=>{if(!drag&&!vel&&Math.abs(an-to)<ST*2&&document.hidden){an=to;place()}},3000)});
/* lunch: slow drift and steam */
const lp=$('.lp'),li=$('.lp img'),sc=$('#stm'),sg=sc.getContext('2d');let ls=false;const puffs=Array.from({length:15},(_,i)=>({p:i/15,x:rnd(),s:.6+rnd()*.8,w:rnd()*6}));
function steam(){if(!ls)return;const r=lp.getBoundingClientRect(),w=sc.width=lp.clientWidth>>1,h=sc.height=lp.clientHeight>>1;li.style.transform=`translateY(${-Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)))*10.7}%)`;const t=now()/1000;for(const q of puffs){const u=(q.p+t*.07)%1,x=w*(.24+.26*q.x)+Math.sin(t*.8+q.w+u*5)*w*.03,y=h*(.52-u*.5),R=w*(.035+.09*u)*q.s;sg.globalAlpha=.13*Math.sin(u*3.14);const g=sg.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');sg.fillStyle=g;sg.beginPath();sg.arc(x,y,R,0,7);sg.fill()}if(!calm)requestAnimationFrame(steam)}
new IntersectionObserver(e=>{ls=e[0].isIntersecting;ls&&steam()}).observe(lp);
/* lamp cord */
const ro=$('#ro'),cd=$('#cd');let cy0=null,pull=0;const flip=()=>{const n=ro.classList.toggle('ngt');cd.setAttribute('aria-pressed',n);cd.classList.remove('hint')};
cd.addEventListener('pointerdown',e=>{cy0=e.clientY;pull=0;cd.classList.remove('hint');cd.style.transition='none';cd.setPointerCapture(e.pointerId)});cd.addEventListener('pointermove',e=>{if(cy0===null)return;pull=Math.max(0,Math.min(46,e.clientY-cy0));cd.style.transform=`translateY(${pull}px)`});
const rel=()=>{if(cy0===null)return;cy0=null;if(pull<4){cd.style.transition='transform .12s';cd.style.transform='translateY(26px)';setTimeout(()=>{cd.style.transition='';cd.style.transform=''},130)}else{cd.style.transition='';cd.style.transform=''}if(pull>=14)flip()};cd.addEventListener('pointerup',rel);cd.addEventListener('pointercancel',rel);cd.addEventListener('click',()=>{if(pull<14)flip();pull=0});seen(cd,()=>cd.classList.add('hint'));
/* e-mail copies */
$$('.mail').forEach(b=>b.addEventListener('click',async()=>{const v=b.dataset.m;try{await navigator.clipboard.writeText(v)}catch{const a=document.createElement('textarea');a.value=v;document.body.append(a);a.select();document.execCommand('copy');a.remove()}b.classList.add('ok');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('ok'),1600)}));
/* open now, Toronto time */
{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(new Date).map(x=>[x.type,x.value])),k=`${p.month}-${p.day}`,m=+p.hour*60+ +p.minute,W={Sun:[8,17],Mon:[8,17],Tue:[8,20],Wed:[8,20],Thu:[8,20],Fri:[8,22],Sat:[8,22]},[a,b]=['12-24','12-25','12-31','01-01'].includes(k)?[10,16]:W[p.weekday],f=h=>h>12?`${h-12} pm`:`${h} am`;$('#now').textContent=m<a*60?`Opens at ${f(a)} today`:m<b*60?`Open now until ${f(b)}`:'Closed for today'}
