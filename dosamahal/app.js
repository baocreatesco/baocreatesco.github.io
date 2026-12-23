(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:860px)'),root=document.documentElement;
const load=async s=>{const i=new Image();i.src=s;try{await i.decode()}catch(e){}return i};
const dosa=k=>`assets/d/${k}${small.matches?'-s':''}.webp`;
const SPRING='cubic-bezier(.25,1.35,.45,1)';

// ---- the poster ----
const today=$('.today'),food=$('#food'),bits=$('#bits'),word=$('#word');
// x, y in %, size, turn, blur, depth: near things are big, soft and move a lot
const AT=[[42.5,92,6,-30,0,-26],[46,84,8,40,0,-20],[27,17.5,7,75,.4,-10],[50,65,7,-12,0,-30],[52,19,6,140,.6,-9],[75,17.5,8,20,0,-14],[96.5,40,12,-50,0,-38],[60,87,9,95,0,-28],[98,72,22,15,3.5,-70],[-3.5,22,17,110,3.5,-64],[79,88,7,-80,0,-34]];
const AM=[[15,47,10,-30,0,-14],[89,47,9,40,0,-12],[42,56,8,75,0,-8],[80,33.5,8,-12,0,-10],[95,15.5,9,140,0,-12],[4,17,7,20,.4,-8],[72,58,7,-50,0,-14],[101,30,15,95,2.5,-26],[-1,34,14,15,2.5,-26]];
const MIX={mon:['spinach','spinach','potato'],tue:['mint','garlic','mint','potato'],wed:['chilli','chilli','potato','curry'],thu:['cheese','potato','cheese'],fri:['coriander','chilli','curry'],sat:['garlic','garlic','curry','potato']};
let day='',job=0;
const strew=(d,burst)=>{const A=(small.matches?AM:AT).filter(([x,y])=>d!=='fri'||(small.matches?y<30||x<0:x<50||x>94||y<20));bits.replaceChildren(...A.map(([x,y,s,r,b,z],k)=>{const i=document.createElement('i'),m=new Image();m.src=`assets/s/${MIX[d][k%MIX[d].length]}.webp`;m.alt='';for(const[n,v]of Object.entries({x,y,s,r,b,d:z,k:k%6}))i.style.setProperty('--'+n,v);i.append(m);
 if(burst&&!calm)i.animate([{left:'50%',top:small.matches?'38%':'52%',scale:.1,rotate:-200+k*40+'deg',opacity:0},{opacity:1,offset:.2},{}],{duration:900+k*45,easing:'cubic-bezier(.15,.9,.25,1)',delay:120,fill:'backwards'});return i}))};
const setDay=async(k,from)=>{
 if(k===day)return;const was=day,id=++job,o=$(`[name=day][value=${k}]`),D=o.dataset,thali=D.img==='thali',src=thali?'assets/t/traditional.webp':dosa(D.img);day=k;const im=await load(src);if(id!==job)return;
 // the new day's colour spreads from the tab that was pressed
 if(was&&!calm){const s=document.createElement('div'),r=o.closest('label').getBoundingClientRect(),t=today.getBoundingClientRect(),x=r.left+r.width/2-t.left,y=r.top-t.top;s.className='sky '+k;s.style.zIndex=-1;[...today.querySelectorAll('.sky')].pop().after(s);const R=Math.hypot(t.width,t.height);
  s.animate([{clipPath:`circle(0 at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:750,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>s.remove();setTimeout(()=>{if(day===k)root.dataset.day=k},was==='x'?0:380)}else root.dataset.day=k;
 // the word drops in letter by letter
 word.replaceChildren(...[D.word,'DAY'].map((w,j)=>{const b=document.createElement('b');[...w].forEach((c,n)=>{const i=document.createElement('i');i.textContent=c;b.append(i);if(!calm)i.animate([{transform:'translateY(-70%) rotate(-14deg)',opacity:0},{transform:'none',opacity:1}],{duration:560,delay:(was?260:80)+(j*D.word.length+n)*42,easing:SPRING,fill:'backwards'})});return b}));
 // one dosa rolls off the right, the next one rolls in from the left
 food.querySelectorAll('img').forEach(e=>{if(!was||calm)return e.remove();e.getAnimations().forEach(a=>a.cancel());e.animate([{transform:'none'},{transform:'translateX(115%) rotate(9deg)'}],{duration:420,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'}).onfinish=()=>e.remove()});
 im.alt='';const put=()=>{if(id!==job)return;food.classList.toggle('th',thali);food.append(im);if(!calm)im.animate([{transform:'translateX(-112%) rotate(-10deg)'},{transform:'none'}],{duration:760,easing:'cubic-bezier(.2,1.12,.4,1)'});strew(k,true)};was&&!calm?setTimeout(put,300):put();
 $('#dish').textContent=D.name;$('#more').textContent=D.more;const now=k===real;$('#when').textContent=now?(sunday?'Closed today. Monday’s special':'Today’s special'):`${D.full}’s special`;$('#reg').textContent=`instead of $14.99, all day ${D.full}.`;
};

// Toronto's clock decides what's on the poster and whether they're open
const parts=()=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
const KEYS=['sun','mon','tue','wed','thu','fri','sat'];let real='mon',sunday=false;
const clock=()=>{const f=parts(),iso=`${f.year}-${f.month}-${f.day}`,d=new Date(iso+'T12:00Z').getUTCDay(),m=+f.hour*60+ +f.minute,off=['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01'].includes(iso);sunday=d===0;real=sunday?'mon':KEYS[d];
 $('#open').textContent=off?'Holiday week: call before you come':sunday?'Closed Sundays, back Monday at 11 am':m<660?'Opens today at 11 am':m<1260?'Open now, until 9 pm':d===6?'Closed now, back Monday at 11 am':'Closed now, back tomorrow at 11 am';
 $('#hol').hidden=!(iso>='2026-12-22'&&iso<='2027-01-01')};
clock();setInterval(clock,30000);
$$('[name=day]').forEach(i=>i.addEventListener('change',()=>setDay(i.value)));
$(`[name=day][value=${real}]`).checked=true;setDay(real);
if(matchMedia('(hover:hover)').matches&&!calm){let tx=0,ty=0,x=0,y=0,on=0;const go=()=>{x+=(tx-x)*.07;y+=(ty-y)*.07;today.style.setProperty('--mx',x.toFixed(3));today.style.setProperty('--my',y.toFixed(3));on=Math.abs(tx-x)+Math.abs(ty-y)>.003?requestAnimationFrame(go):0};today.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(!on)on=requestAnimationFrame(go)})}
let wide=small.matches;addEventListener('resize',()=>{if(wide!==small.matches){wide=small.matches;strew(day)}});
new IntersectionObserver(e=>bits.style.setProperty('visibility',e[0].isIntersecting?'visible':'hidden')).observe(today);

// ---- fourteen dosas: the strip rolls to the one you pick ----
const strip=$('#strip');let dj=0,di=0;
$$('[name=dosa]').forEach((i,n)=>{i.closest('label').addEventListener('pointerenter',()=>load(dosa(i.value)),{once:true});i.addEventListener('change',async()=>{const id=++dj,im=await load(dosa(i.value));if(id!==dj)return;const dir=n>di?1:-1;di=n;im.alt='';
 const old=[...strip.children];strip.append(im);if(calm)return old.forEach(e=>e.remove());old.forEach(e=>{e.animate([{},{transform:`translateX(${110*dir}%) rotate(${5*dir}deg)`}],{duration:520,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>e.remove()});im.animate([{transform:`translateX(${-110*dir}%) rotate(${-5*dir}deg)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.2,1.1,.4,1)'})})});

// ---- the heap: real falling, one circle per snack ----
{const cv=$('#pile'),c=cv.getContext('2d'),box=$('.pile'),K=['samosa','samosa2','vada','samosa3','samosa','pakora','samosa2'],img={};let W=0,H=0,R=0,B=[],raf=0,seen=false,q=1,rest=0,started=false;
 for(const k of new Set(K))img[k]=null;
 const dims=()=>{q=Math.min(devicePixelRatio||1,1.5);W=box.clientWidth;H=box.clientHeight;cv.width=W*q;cv.height=H*q;const w=Math.min(W*(small.matches?.94:.74),1000);R=Math.sqrt(w*H*.70/140)};
 const wall=()=>{const w=Math.min(W*(small.matches?.94:.74),1000);return[(W-w)/2,(W+w)/2,H-R*1.05]};
 const step=()=>{let e=0;const[a,b,f]=wall();for(const o of B){if(o.wait>0){o.wait--;e=9;continue}o.vy+=.55;o.x+=o.vx;o.y+=o.vy;o.a+=o.va}
  for(let n=0;n<7;n++){for(let i=0;i<B.length;i++){const p=B[i];if(p.wait>0)continue;for(let j=i+1;j<B.length;j++){const s=B[j];if(s.wait>0)continue;const dx=s.x-p.x,dy=s.y-p.y,m=(p.r+s.r)*.80,d=Math.hypot(dx,dy)||.01;if(d<m){const u=(m-d)/d*.5;p.x-=dx*u;p.y-=dy*u;s.x+=dx*u;s.y+=dy*u;const vn=((s.vx-p.vx)*dx+(s.vy-p.vy)*dy)/d;if(vn<0){const g=vn*.55/d;p.vx+=dx*g;p.vy+=dy*g;s.vx-=dx*g;s.vy-=dy*g;p.va*=.8;s.va*=.8}}}
   const t=p.r*.8;if(p.y>f-t){p.y=f-t;if(p.vy>0)p.vy*=-.22;p.vx*=.8;p.va=p.va*.7+p.vx*.004}if(p.y>H-R*4.2||1){if(p.x<a+t){p.x=a+t;p.vx=Math.abs(p.vx)*.3}if(p.x>b-t){p.x=b-t;p.vx=-Math.abs(p.vx)*.3}}}}
  for(const o of B){o.vx*=.985;o.va*=.97;if(o.wait<=0)e=Math.max(e,Math.abs(o.vx)+Math.abs(o.vy)*.6)}return e};
 const paint=()=>{const[a,b,f]=wall();c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,W,H);const rim=R*1.25,x0=a-R*.35,x1=b+R*.35;
  const g=c.createLinearGradient(x0,0,x1,0);[[0,'#8f9296'],[.12,'#f4f5f6'],[.3,'#b9bcc0'],[.52,'#eceeef'],[.74,'#a6a9ad'],[.9,'#f7f8f8'],[1,'#85888c']].forEach(s=>g.addColorStop(...s));
  c.fillStyle='#5c0a30';c.globalAlpha=.45;c.beginPath();c.ellipse(W/2,H-4,(x1-x0)*.53,R*.3,0,0,7);c.fill();c.globalAlpha=1;c.fillStyle='#74777c';c.fillRect(x0,f-rim*.85,x1-x0,rim);
  for(const o of B){const m=img[o.k];if(!m||o.wait>0)continue;const s=o.r*2.12/Math.max(m.width,m.height);c.save();c.translate(o.x,o.y);c.rotate(o.a);c.shadowColor='#4a062680';c.shadowBlur=R*.3*q;c.shadowOffsetY=R*.14*q;c.drawImage(m,-m.width*s/2,-m.height*s/2,m.width*s,m.height*s);c.restore()}
  c.fillStyle=g;c.beginPath();c.moveTo(x0-R*.3,f-rim*.5);c.lineTo(x1+R*.3,f-rim*.5);c.lineTo(x1-R*.1,H-5);c.quadraticCurveTo(x1-R*.2,H-2,x1-R*.5,H-2);c.lineTo(x0+R*.5,H-2);c.quadraticCurveTo(x0+R*.2,H-2,x0+R*.1,H-5);c.closePath();c.fill();c.fillStyle='#ffffffcc';c.fillRect(x0-R*.3,f-rim*.5,x1-x0+R*.6,3);c.fillStyle='#0003';c.fillRect(x0-R*.24,f-rim*.5+7,x1-x0+R*.48,3)};
 const tick=()=>{raf=0;if(!seen)return;const e=step();rest=e<.9?rest+1:0;paint();if(rest<40)raf=requestAnimationFrame(tick)};
 const go=()=>{rest=0;if(!raf&&seen)raf=requestAnimationFrame(tick)};
 const fill=n=>{const[a,b]=wall();if(n<B.length)B.length=n;else for(let i=B.length,k=0;i<n;i++,k++){const t=((i*.618+.13)%1);B.push({x:a+R+(b-a-2*R)*(.12+.76*t),y:-R*1.3-(k%3)*R*.7,vx:0,vy:0,a:i*2.4,va:((i%5)-2)*.02,r:R*(.92+.16*((i*7%10)/10)),k:K[i%K.length],wait:calm?0:k*(n>30?3:5)})}
  if(calm){for(let i=0;i<500;i++)step();paint()}else go()};
 const val=()=>+$('[name=count]:checked').value;
 const start=async()=>{if(started)return;started=true;await Promise.all(Object.keys(img).map(async k=>img[k]=await load(`assets/s/${k}.webp`)));dims();fill(val())};
 $$('[name=count]').forEach(i=>i.addEventListener('change',()=>{if(started)fill(val())}));
 new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)started?go():start()},{rootMargin:'0px 0px -12% 0px'}).observe(box);
 let lw=innerWidth;addEventListener('resize',()=>{if(!started||innerWidth===lw)return;lw=innerWidth;dims();B=[];fill(val())});
 box.addEventListener('pointerdown',e=>{if(calm||!started)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(const o of B){const d=Math.hypot(o.x-x,o.y-y);if(d<R*4){const p=1-d/(R*4);o.vy-=13*p;o.vx+=(o.x-x)/(d||1)*7*p;o.va+=(o.x>x?1:-1)*.12*p}}go()});
}
})();

// Safari can draw the shadow of a picture that is off the screen as a dark box in the corner: only pictures on the screen keep their shadows
{const shade=(e,on)=>{e.style.filter=on?'':'none'},io=new IntersectionObserver(l=>l.forEach(x=>shade(x.target,x.isIntersecting)),{rootMargin:'40px'});
const watch=()=>document.querySelectorAll('.food img,.round,.bits img,.strip img,.spin img,.glasses img').forEach(e=>{const r=e.getBoundingClientRect();shade(e,r.bottom>-40&&r.top<innerHeight+40);io.observe(e)});
watch();new MutationObserver(watch).observe(document.querySelector('.hero')||document.body,{childList:true,subtree:true})}
