(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:1160px)');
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
const pour=async k=>{
 const id=++job;$('.glass').classList.toggle('hot',!ice(k));ge.src=src(ice(k)?'empty-ice':'empty-hot');gf.style.visibility=gr.style.visibility='hidden';
 const im=new Image();im.src=src(k);try{await im.decode()}catch(e){}
 if(id!==job)return;gf.src=gr.src=im.src;gf.classList.remove('pour');ge.classList.remove('out');void gf.offsetWidth;ge.classList.add('out');gf.style.visibility=gr.style.visibility='';gf.classList.add('pour');
};
const pick=(k,first)=>{
 const o=info(cur).r.getBoundingClientRect(),w=info(k),n=w.r.getBoundingClientRect();cur=k;
 $('#dn').textContent=w.n;$('#dp').textContent=w.p==='ask'?'':'$'+w.p;$('#dx').textContent=SAY[k]||'';$('#dx').hidden=!SAY[k];
 const t=ice(k)?k.slice(5):'iced-'+k,a=info(t);alt.hidden=!a;if(a){alt.textContent=`${ice(k)?'Have it hot':'Have it iced'}, $${a.p}`;alt.dataset.k=t}
 light();if(!first)swing(n.left<o.left||(n.left===o.left&&n.top<o.top)?-1:1);pour(k);
};
const tab=t=>{$('#board').dataset.t=t;$$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))};
$$('.row input').forEach(i=>{i.addEventListener('change',()=>pick(i.value));i.closest('.row').addEventListener('pointerenter',()=>{new Image().src=src(i.value)},{once:true})});
alt.addEventListener('click',()=>{const k=alt.dataset.k;$(`input[value="${k}"]`).checked=true;tab(ice(k)?'ice':'hot');pick(k)});
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.t)));
addEventListener('resize',light);document.fonts?.ready.then(light);
tab(ice(cur)?'ice':'hot');pick(cur,true);swing(1);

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
