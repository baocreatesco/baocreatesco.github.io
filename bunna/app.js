(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:860px)');
const shop=$('.shop'),lamp=$('.lamp'),gf=$('#gf'),ge=$('#ge'),gr=$('#gr'),alt=$('#alt'),rows=$$('.row');
const SAY={'iced-strawberry-matcha':'“That one’s a favorite here,” says the café.',macchiato:'The signature. It comes in layers.',latte:'“The best latte in Brockton Village,” says a Google review.','flat-white':'The price on the wall lost a digit. Ask at the till.','hot-chocolate':'The price on the wall lost a digit. Ask at the till.'};
const info=k=>{const r=$(`input[value="${k}"]`)?.closest('.row');return r&&{r,n:r.querySelector('.n').textContent,p:r.querySelector('.p').textContent}};
const src=k=>`assets/d/${k}.webp`,ice=k=>k.startsWith('iced');
let cur=$('input:checked').value,job=0;

// The bulb hangs beside the chosen line. Letters far from it dim, and their shadows fall away from it.
const light=()=>{
 if(small.matches)return;
 const b=shop.getBoundingClientRect(),r=info(cur).r.getBoundingClientRect(),x=r.right-b.left+30,y=r.top-b.top+r.height*.42;
 shop.style.setProperty('--lx',x+'px');shop.style.setProperty('--ly',y+'px');shop.style.setProperty('--bx',x+'px');shop.style.setProperty('--by',y-58+'px');
 rows.forEach(e=>{const q=e.getBoundingClientRect(),dx=q.left+q.width/2-b.left-x,dy=q.top+q.height/2-b.top-y,d=Math.hypot(dx,dy)||1;
  e.style.setProperty('--sx',(dx/d*Math.min(6,1.5+d/90)).toFixed(1)+'px');e.style.setProperty('--sy',(dy/d*Math.min(6,1.5+d/90)+1.5).toFixed(1)+'px');e.style.setProperty('--b',Math.max(0,1-d/520).toFixed(2))});
};
const swing=dir=>{if(!calm.matches&&lamp.animate)lamp.animate([0,1,-.7,.45,-.25,.1,0].map(a=>({rotate:a*dir*(small.matches?7:Math.min(7,1100/(parseFloat(shop.style.getPropertyValue('--by'))+60)))+'deg'})),{duration:2400,easing:'ease-in-out'})};
// The stream takes its colour from the drink itself, a third of the way down the glass.
const st=$('#st'),px=document.createElement('canvas').getContext('2d',{willReadFrequently:true});px.canvas.width=px.canvas.height=1;
const tint=k=>{px.clearRect(0,0,1,1);px.drawImage(gf,400,ice(k)?430:560,8,8,0,0,1,1);const[r,g,b]=px.getImageData(0,0,1,1).data;st.style.setProperty('--c',`rgb(${r} ${g} ${b})`);st.classList.remove('on');void st.offsetWidth;st.classList.add('on');hot=!ice(k);puffAt=performance.now()+900;run()};
const pour=async k=>{
 const id=++job;$('.glass').classList.toggle('hot',!ice(k));ge.src=src(ice(k)?'empty-ice':'empty-hot');gf.style.visibility=gr.style.visibility='hidden';
 const im=new Image();im.src=src(k);try{await im.decode()}catch(e){}
 if(id!==job)return;gf.src=gr.src=im.src;gf.classList.remove('pour');ge.classList.remove('out');void gf.offsetWidth;ge.classList.add('out');gf.style.visibility=gr.style.visibility='';gf.classList.add('pour');tint(k);
};
const pick=(k,first)=>{
 const o=info(cur).r.getBoundingClientRect(),w=info(k),n=w.r.getBoundingClientRect();cur=k;
 $('#dn').textContent=w.n;$('#dp').textContent=w.p==='ask'?'':'$'+w.p;$('#dx').textContent=SAY[k]||'';$('#dx').hidden=!SAY[k];
 const t=ice(k)?k.slice(5):'iced-'+k,a=info(t);alt.hidden=!a;if(a){alt.textContent=`${ice(k)?'Have it hot':'Have it iced'}, $${a.p}`;alt.dataset.k=t}
 light();if(!first)swing(n.left<o.left||(n.left===o.left&&n.top<o.top)?-1:1);pour(k);
};
// Steam over the hot ones: soft puffs that rise, drift and thin out. It sleeps when nobody can see it.
let hot=false,puffAt=0,alive=0,seen=true,last=0;const sc=$('#sm').getContext('2d'),puff=document.createElement('canvas');puff.width=puff.height=64;{const q=puff.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,244,228,.5)');g.addColorStop(1,'rgba(255,244,228,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}
const steam=(c,w,h,t,ox,oy,s)=>{for(let i=0;i<16;i++){const a=((t/3600+i/16)%1),x=ox+Math.sin(i*2.4)*s*.16+Math.sin(t/900+i*1.7+a*3)*s*.13*a,y=oy-a*s*.95,r=s*(.07+.20*a);c.globalAlpha=.42*Math.sin(Math.min(1,a*1.25)*Math.PI);c.drawImage(puff,x-r,y-r*1.5,r*2,r*3)}c.globalAlpha=1};
const tick=t=>{alive=0;sc.clearRect(0,0,300,300);if(!hot||!seen||calm.matches)return;if(t>puffAt){sc.canvas.style.opacity=Math.min(1,(t-puffAt)/900);steam(sc,300,300,t,150,296,290)}run()};
const run=()=>{if(!alive)alive=requestAnimationFrame(tick)};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)run()}).observe($('.glass'));
const tab=t=>{$('#board').dataset.t=t;$$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))};
$$('.row input').forEach(i=>{i.addEventListener('change',()=>pick(i.value));i.closest('.row').addEventListener('pointerenter',()=>{new Image().src=src(i.value)},{once:true})});
alt.addEventListener('click',()=>{const k=alt.dataset.k;$(`input[value="${k}"]`).checked=true;tab(ice(k)?'ice':'hot');pick(k)});
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.t)));
addEventListener('resize',light);document.fonts?.ready.then(light);
tab(ice(cur)?'ice':'hot');pick(cur,true);swing(1);

// The room has depth: near things move more than far ones when the mouse does.
if(matchMedia('(hover:hover)').matches&&!calm.matches){let tx=0,x=0,on=0;const go=()=>{x+=(tx-x)*.08;shop.style.setProperty('--mx',x.toFixed(3));on=Math.abs(tx-x)>.002?requestAnimationFrame(go):0};shop.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;if(!on)on=requestAnimationFrame(go)})}

// The film: 72 frames wide or 54 tall, coarse ones first, drawn by scroll position.
const film=$('.film'),reel=$('#reel'),caps=$$('.cap'),box=$('.box'),seat=$('.seat');
if(calm.matches)document.documentElement.classList.add('calm');else{
 const c=reel.getContext('2d'),SPAN=[[0,.17],[.21,.39],[.50,.80],[.88,1.01]];let set=null,frames=[],cur=0,want=0,raf=0,on=false,ready=false;
 const choose=()=>{const tall=innerWidth/innerHeight<.8,n=tall?54:72,d=tall?'t':'w';if(set===d)return;set=d;frames=Array(n).fill(null);if(ready)load()};
 const load=async()=>{const me=set,n=frames.length,order=[];for(const s of[12,6,3,1])for(let i=0;i<n;i+=s)if(!order.includes(i))order.push(i);if(!order.includes(n-1))order.splice(1,0,n-1);
  const one=async i=>{const m=new Image();m.src=`assets/f/${me}/${String(i).padStart(3,'0')}.webp`;try{await m.decode()}catch(e){return}if(me===set){frames[i]=m;kick()}};
  for(let i=0;i<order.length;i+=6){if(me!==set)return;await Promise.all(order.slice(i,i+6).map(one))}};
 const size=()=>{choose();const r=Math.min(devicePixelRatio||1,1.5);reel.width=reel.clientWidth*r;reel.height=reel.clientHeight*r;kick()};
 const near=i=>{for(let d=0;d<frames.length;d++){if(frames[i-d])return frames[i-d];if(frames[i+d])return frames[i+d]}};
 const draw=t=>{raf=0;const r=film.getBoundingClientRect(),H=r.height-innerHeight;want=Math.round(Math.max(0,Math.min(1,-r.top/H))*(frames.length-1))/(frames.length-1);cur+=(want-cur)*.16;if(Math.abs(want-cur)<.0006)cur=want;
  const n=frames.length,f=cur*(n-1),i=Math.floor(f),W=reel.width,h=reel.height;let geo;const put=(m,a)=>{if(!m)return;const s=Math.max(W/m.width,h/m.height),w=m.width*s,q=m.height*s;geo=[(W-w)*(set==='w'?.62:.5),(h-q)/2,w,q];c.globalAlpha=a;c.drawImage(m,...geo)};
  put(near(i),1);if(f-i>.02&&frames[i]&&frames[i+1])put(frames[i+1],f-i);c.globalAlpha=1;
  const end=Math.max(0,(cur-.93)/.07);if(end&&geo){const[x,y,w,q]=geo,m=set==='w'?[.672,.30,.42]:[.45,.50,.72];c.save();c.beginPath();c.rect(0,0,W,h);c.clip();const a=end;puffs(c,t,x+w*m[0],y+q*m[1],w*m[2]*(set==='w'?.62:.8),a);c.restore()}
  caps.forEach((e,k)=>{const[a,b]=SPAN[k],o=k===0?1:Math.max(0,Math.min(1,(cur-a)/.04)),z=k===3?1:Math.max(0,Math.min(1,(b-cur)/.04)),v=Math.min(o,z);e.style.opacity=v;e.style.visibility=v>.01?'visible':'hidden';e.style.setProperty('--y',((1-o)*36-(1-z)*36)+'px')});
  if(on&&(cur!==want||end))kick()};
 const puffs=(c,t,x,y,s,a)=>{for(let i=0;i<16;i++){const k=((t/4200+i/16)%1),X=x+Math.sin(i*2.4)*s*.22+Math.sin(t/1000+i*1.7+k*3)*s*.12*k,Y=y-k*s*.8,r=s*(.08+.2*k);c.globalAlpha=a*.36*Math.sin(Math.min(1,k*1.25)*Math.PI);c.drawImage(puff,X-r,Y-r*1.5,r*2,r*3)}c.globalAlpha=1};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!ready){ready=true;load();o.disconnect()}},{rootMargin:'120% 0px'}).observe(film);
 new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)kick()}).observe(film);
 addEventListener('resize',size);size();
 addEventListener('scroll',()=>{if(on)kick();const h=innerHeight,a=box.getBoundingClientRect(),b=seat.getBoundingClientRect();if(a.top<h&&a.bottom>0)box.style.setProperty('--cx',((a.top+a.height/2)/h-.5).toFixed(3));if(b.top<h&&b.bottom>0&&!small.matches)seat.style.setProperty('--py',(((b.top+b.height/2)/h-.5)*-.11*b.height).toFixed(1)+'px')},{passive:true});
}

// Open or closed, by the clock in Toronto. Minutes after midnight.
const H=[[480,1200],[450,1200],[450,1200],[450,1200],[450,1200],[480,1200],[510,1200]],say=m=>`${m/60|0}${m%60?':'+m%60:''} am`;
const clock=()=>{
 const f=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 const iso=`${f.year}-${f.month}-${f.day}`,d=new Date(iso+'T12:00Z').getUTCDay(),m=+f.hour*60+ +f.minute,off=['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01'].includes(iso);
 $('#open').textContent=off?'Holiday week: call first':m<H[d][0]?`Opens today at ${say(H[d][0])}`:m<H[d][1]?'Open now, until 8 pm':`Closed, opens tomorrow at ${say(H[(d+1)%7][0])}`;
 $('#hol').hidden=!(iso>='2026-12-22'&&iso<='2027-01-01');$$('tr[data-d]').forEach(r=>r.classList.toggle('now',+r.dataset.d===d));
};
clock();setInterval(clock,30000);
})();

// Safari can draw the shadow of a picture that is off the screen as a dark box in the corner: only pictures on the screen keep their shadows
{const shade=(e,on)=>{e.style.filter=on?'':'none'},io=new IntersectionObserver(l=>l.forEach(x=>shade(x.target,x.isIntersecting)),{rootMargin:'40px'});
document.querySelectorAll('.far svg,.lamp svg,.box li img').forEach(e=>{const r=e.getBoundingClientRect();shade(e,r.bottom>-40&&r.top<innerHeight+40);io.observe(e)})}
