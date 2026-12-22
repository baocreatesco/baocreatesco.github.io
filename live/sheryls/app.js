(()=>{
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Toronto time; hours in minutes after midnight, closing can run past midnight
 const h=v=>v*60,H={eg:[[11,20],[11,22],[11,22],[11,22],[11,22],[11,22],[11,22]],qu:[[12,23],[11,23],[11,23],[11,23],[11,25],[11,29],[11,29]]},X={eg:{'2026-12-24':[11,18],'2026-12-25':null,'2026-12-26':[11,18]}};
 const t12=v=>{v=v%24;return v===12?'noon':v===0?'midnight':(v>12?v-12:v)+(v>=12?' pm':' am')};
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,v.value]));
  const base=Date.UTC(+p.year,p.month-1,+p.day),m=+p.hour*60+ +p.minute,N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const at=(s,o)=>{const d=new Date(base+o*864e5),k=d.toISOString().slice(0,10);return X[s]&&k in X[s]?X[s][k]:H[s][d.getUTCDay()]};
  $$('[data-shop]').forEach(e=>{const s=e.dataset.shop,y=at(s,-1),t=at(s,0);let r;
   if(y&&m<h(y[1]-24))r=`Open now, until ${t12(y[1])}`;else if(t&&m>=h(t[0])&&m<h(t[1]))r=`Open now, until ${t12(t[1])}`;else if(t&&m<h(t[0]))r=`Opens today at ${t12(t[0])}`;
   else{let i=1;while(!at(s,i))i++;r=`${t?'Closed now':'Closed today'}, back ${i===1?'tomorrow':N[new Date(base+i*864e5).getUTCDay()]} at ${t12(at(s,i)[0])}`}e.textContent=r});
  const wd=new Date(base).getUTCDay(),li=$(`[data-day="${wd}"]`);if(li&&!li.classList.contains('now')){$$('.soup li').forEach(l=>{l.classList.remove('now');l.removeAttribute('aria-current')});li.classList.add('now');li.setAttribute('aria-current','date');$('#h-s').textContent=`${li.children[1].textContent} soup today`}};
 say();setInterval(say,30000);

 // the table: plates are pucks that slide, bump and slow down
 const T=$('.table'),B=$$('.pl');let W,Ht,D,R,q=0,last=0,hold=null;
 const O=B.map(()=>({x:0,y:0,vx:0,vy:0}));
 const pick=i=>{B.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});const d=B[i].dataset;$('#pn').textContent=d.n;$('#pp').textContent=d.p;$('#pd').textContent=d.d};
 const put=()=>O.forEach((o,i)=>B[i].style.transform=`translate(${(o.x-R).toFixed(1)}px,${(o.y-R).toFixed(1)}px)`);
 const solve=n=>{for(let k=0;k<n;k++){for(let i=0;i<O.length;i++){const a=O[i];for(let j=i+1;j<O.length;j++){const b=O[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const m=R*1.92;if(d<m){dx/=d;dy/=d;const wa=hold&&hold.i===i?0:1,wb=hold&&hold.i===j?0:1,s=(m-d)/(wa+wb||1);a.x-=dx*s*wa;a.y-=dy*s*wa;b.x+=dx*s*wb;b.y+=dy*s*wb;const v=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(v<0){const e=v*.92/(wa+wb||1)*(wa&&wb?1:1.4);a.vx+=dx*e*wa;a.vy+=dy*e*wa;b.vx-=dx*e*wb;b.vy-=dy*e*wb}}}
   const e=R*(W<700?.96:1);if(a.x<e){a.x=e;a.vx=Math.abs(a.vx)*.6}if(a.x>W-e){a.x=W-e;a.vx=-Math.abs(a.vx)*.6}if(a.y<e){a.y=e;a.vy=Math.abs(a.vy)*.6}if(a.y>Ht-e){a.y=Ht-e;a.vy=-Math.abs(a.vy)*.6}}}};
 const step=t=>{const dt=Math.min(.032,(t-last)/1000||.016);last=t;let go=!!hold;const f=Math.exp(-dt*2.300);O.forEach((o,i)=>{if(hold&&hold.i===i)return;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=f;o.vy*=f;if(Math.hypot(o.vx,o.vy)>5)go=true;else o.vx=o.vy=0});solve(3);put();q=go?requestAnimationFrame(step):0};
 const run=()=>{if(!q){last=performance.now();q=requestAnimationFrame(step)}};
 const lay=()=>{const w=T.clientWidth;if(w===W)return;const ow=W,oh=Ht;W=w;const small=w<700;D=small?Math.min(200,w*.46):Math.min(330,w*.232);R=D/2;const cols=small?2:4,rows=8/cols;Ht=small?D*4.1:D*2.2;T.style.setProperty('--d',D+'px');T.style.setProperty('--h',Ht+'px');
  O.forEach((o,i)=>{if(ow){o.x*=W/ow;o.y*=Ht/oh}else{const c=i%cols,r=Math.floor(i/cols),j=[.3,-.5,.55,-.2,-.45,.4,-.3,.5][i];o.x=W/2+(c-(cols-1)/2)*D*(small?1.06:1.02)+(r%2?1:-1)*R*(small?.05:.12);o.y=Ht*((r+.5)/rows)+j*R*.2}});solve(30);put()};
 T.classList.add('live');lay();pick(0);addEventListener('resize',lay);
 const pos=e=>{const b=T.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top,performance.now()]};
 B.forEach((b,i)=>{
  b.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y,t]=pos(e);hold={i,dx:O[i].x-x,dy:O[i].y-y,x,y,t,sx:x,sy:y,far:0};O[i].vx=O[i].vy=0;b.setPointerCapture(e.pointerId);b.style.zIndex=2;run()});
  b.addEventListener('pointermove',e=>{if(!hold||hold.i!==i)return;const[x,y,t]=pos(e),o=O[i],dt=Math.max(.008,(t-hold.t)/1000);o.vx=o.vx*.5+(x-hold.x)/dt*.5;o.vy=o.vy*.5+(y-hold.y)/dt*.5;o.x=x+hold.dx;o.y=y+hold.dy;hold.far=Math.max(hold.far,Math.hypot(x-hold.sx,y-hold.sy));hold.x=x;hold.y=y;hold.t=t});
  const up=()=>{if(!hold||hold.i!==i)return;const o=O[i],v=Math.hypot(o.vx,o.vy),c=Math.min(1,1800/(v||1));if(performance.now()-hold.t>90)o.vx=o.vy=0;else{o.vx*=c;o.vy*=c}b.dataset.moved=hold.far>8?1:'';hold=null;b.style.zIndex='';run()};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  b.addEventListener('click',e=>{if(b.dataset.moved&&e.detail){b.dataset.moved='';return}pick(i)});
  b.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();O[i].vx+=k[0]*420;O[i].vy+=k[1]*420;run()}});
 });
 // one push when the table comes into view, so people see that plates move
 if(!calm&&'IntersectionObserver'in window){const io=new IntersectionObserver(s=>{if(s[0].isIntersecting){io.disconnect();O[1].vx=-W*.55;O[1].vy=120;run()}},{threshold:.45});io.observe(T)}
})();
