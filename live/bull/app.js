(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage=$('.stage'),food=$('#food'),roll=$('#roll'),smoke=$('#smoke'),pull=$('#pull'),needle=$('#needle'),nm=$('#nm'),pr=$('#pr'),tx=$('#tx'),inputs=$$('.gauge input'),lid=$('#lid');
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// Lid: 13 rendered frames in one sheet, 4 across
const N=13,sheet=new Image();let ready=false,frame=0;
sheet.decoding='async';sheet.src='assets/lid.webp';sheet.decode().then(()=>{roll.width=sheet.width/4;roll.height=sheet.height/4;ready=true;draw(frame)}).catch(()=>{});
const c=roll.getContext('2d'),draw=f=>{if(!ready)return;f=Math.round(f);c.clearRect(0,0,roll.width,roll.height);c.drawImage(sheet,f%4*roll.width,(f>>2)*roll.height,roll.width,roll.height,0,0,roll.width,roll.height)};
let run=0;
const move=(to,ms)=>new Promise(done=>{
 const id=++run,from=frame,t0=performance.now(),up=to>from;stage.classList.add('move');stage.classList.toggle('open',up);
 if(calm||!ready||from===to){frame=to;draw(to);stage.classList.remove('move');return done()}
 const step=t=>{if(id!==run)return done();const p=Math.min(1,(t-t0)/ms),e=up?1-(1-p)**3:p*p;frame=from+(to-from)*e;draw(frame);if(p<1)requestAnimationFrame(step);else{stage.classList.remove('move');done()}};
 requestAnimationFrame(step);
});

// Smoke: soft puffs, from the chimney and out of the drum when the lid goes up
const g=smoke.getContext('2d'),puff=document.createElement('canvas');puff.width=puff.height=128;
{const q=puff.getContext('2d'),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(226,214,204,.55)');r.addColorStop(.5,'rgba(214,202,194,.2)');r.addColorStop(1,'rgba(210,200,192,0)');q.fillStyle=r;q.fillRect(0,0,128,128)}
let P=[],on=false,seen=false,last=0,next=0;
const add=(x,y,s,vx,vy,a,l)=>P.length<90&&P.push({x,y,s,vx,vy,a,l,t:0,w:Math.random()*6});
const size=()=>{const r=smoke.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1);smoke.width=r.width*d;smoke.height=r.height*d};
const tick=t=>{
 if(!seen||document.hidden){on=false;return}
 const dt=Math.min(.05,(t-last)/1000);last=t;const W=smoke.width,H=smoke.height;
 if(t>next){next=t+240;add(.757,.185,.05,(Math.random()-.5)*.02,-.10,.42,2.6)}
 g.clearRect(0,0,W,H);P=P.filter(p=>(p.t+=dt)<p.l);
 for(const p of P){const k=p.t/p.l;p.x+=(p.vx+Math.sin(p.w+p.t*1.6)*.012)*dt;p.y+=p.vy*dt*(1-k*.4);const s=(p.s+k*p.s*2.6)*W;g.globalAlpha=p.a*Math.sin(Math.PI*Math.min(1,k*1.15+.06))**1.2||0;g.drawImage(puff,p.x*W-s/2,p.y*H-s/2,s,s)}
 requestAnimationFrame(tick);
};
const start=()=>{if(calm||on||!seen||document.hidden)return;on=true;last=performance.now();requestAnimationFrame(tick)};
if(!calm){size();addEventListener('resize',size);new IntersectionObserver(e=>{seen=e[0].isIntersecting;start()}).observe(stage);document.addEventListener('visibilitychange',start)}
const burst=()=>{if(!calm)for(let i=0;i<30;i++)add(.16+Math.random()*.68,.46+Math.random()*.26,.11+Math.random()*.09,(Math.random()-.5)*.07,-.17-Math.random()*.16,.34+Math.random()*.2,1.5+Math.random()*1.3)};

// The gauge picks a dish, the smoker serves it
let job=0,pick=-1;
const open=async()=>{pull.setAttribute('aria-label','Close the lid');setTimeout(burst,120);await move(N-1,620)};
const shut=async()=>{pull.setAttribute('aria-label','Lift the lid');await move(0,260)};
const serve=async i=>{
 const id=++job,o=inputs[i];pick=i;o.checked=true;needle.style.transform=`rotate(${(i-2)*44}deg)`;
 $('#go').textContent='Order it';nm.textContent=o.dataset.name;pr.textContent='$'+o.dataset.price;tx.textContent=o.dataset.text;
 const im=new Image();im.src=`assets/${o.dataset.img}.webp`;const got=im.decode().catch(()=>0);
 if(frame>0){await shut();await wait(calm?0:90)}
 await got;if(id!==job)return;
 food.src=im.src;food.alt=o.dataset.alt;await open();
};
inputs.forEach((o,i)=>o.addEventListener('change',()=>serve(i)));
pull.addEventListener('click',()=>{if(pick<0)return serve(1);job++;frame>6?shut():open()});
// Drag or tap on the dial itself
const dial=$('.gauge svg');let held=false;
const aim=e=>{const r=dial.getBoundingClientRect(),a=Math.atan2(r.top+r.height*.9-e.clientY,e.clientX-r.left-r.width/2)*180/Math.PI,i=Math.max(0,Math.min(4,Math.round((180-(a<-90?180:Math.max(0,a)))/45)));if(i!==pick)serve(i)};
dial.addEventListener('pointerdown',e=>{held=true;dial.setPointerCapture(e.pointerId);aim(e)});
dial.addEventListener('pointermove',e=>held&&aim(e));['pointerup','pointercancel'].forEach(n=>dial.addEventListener(n,()=>held=false));

// Start with the lid down, or where the visitor left it
const was=inputs.findIndex(o=>o.checked);
if(was>=0)serve(was);else{$('#go').textContent='Order online';nm.textContent='What’s under the lid?';pr.textContent='';tx.textContent='Pick one and the lid goes up.'}

// Today's deal, Toronto time
const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short'}).format(new Date()).slice(0,3));
$$('.deals li').forEach(e=>e.classList.toggle('now',+e.dataset.d===day));
if(matchMedia('(max-width:899px)').matches)$$('.menu details').forEach((d,i)=>d.open=i===6);
matchMedia('(min-width:900px)').addEventListener('change',e=>e.matches&&$$('.menu details').forEach(d=>d.open=true));
})();
