(()=>{
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // The lid covers the platter on load, then lifts once. Tap, drag or use the button to move it again.
 const hero=$('.hero'),lid=$('.lid'),lift=$('.lift'),food=$('.food');
 const set=shut=>{hero.classList.toggle('shut',shut);lift.textContent=shut?'Lift the lid':'Put the lid back'};
 let touched=false;lift.removeAttribute('aria-pressed');lift.hidden=false;
 if(!calm){hero.classList.add('now');set(true);lid.offsetWidth;hero.classList.remove('now');
  const ready=i=>i.decode?i.decode().catch(()=>{}):Promise.resolve();
  Promise.all([ready(lid),ready(food)]).then(()=>setTimeout(()=>{if(!touched)set(false)},1300))}
 const flip=()=>{touched=true;set(!hero.classList.contains('shut'))};
 lift.addEventListener('click',flip);
 let d=null;
 lid.addEventListener('pointerdown',e=>{if(e.button)return;touched=true;d={x:e.clientX,y:e.clientY,m:0,shut:hero.classList.contains('shut'),t:getComputedStyle(lid).transform};try{lid.setPointerCapture(e.pointerId)}catch{}});
 lid.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;d.m=Math.max(d.m,Math.hypot(x,y));if(d.m>5){lid.classList.add('drag');lid.style.transform=`translate(${x}px,${y}px) ${d.t==='none'?'':d.t}`}});
 const end=e=>{if(!d)return;const g=d;d=null;lid.classList.remove('drag');lid.offsetWidth;lid.style.transform='';
  if(e.type==='pointercancel')return;
  if(g.m<=5)flip();else{const x=e.clientX-g.x,y=e.clientY-g.y,far=Math.hypot(x,y)>lid.offsetWidth*.22;if(far)set(!g.shut)}};
 lid.addEventListener('pointerup',end);lid.addEventListener('pointercancel',end);

 // The long table: arrows and mouse drag on top of normal sideways scrolling
 const sl=$('.slide'),ar=$('.arrows'),step=()=>$('.wood li').offsetWidth;ar.hidden=false;
 const edge=()=>{const[a,b]=ar.children;a.disabled=sl.scrollLeft<4;b.disabled=sl.scrollLeft>sl.scrollWidth-sl.clientWidth-4};
 ar.addEventListener('click',e=>{const b=e.target.closest('button');if(b)sl.scrollBy({left:b.dataset.go*step()*Math.max(1,Math.floor(sl.clientWidth/step())-1),behavior:calm?'auto':'smooth'})});
 sl.addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);edge();
 let m=null;sl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button)m={x:e.clientX,s:sl.scrollLeft,v:0,l:e.clientX}});
 addEventListener('pointermove',e=>{if(!m)return;m.v=e.clientX-m.l;m.l=e.clientX;if(Math.abs(e.clientX-m.x)>4){sl.classList.add('drag');getSelection().removeAllRanges()}sl.scrollLeft=m.s-(e.clientX-m.x)});
 addEventListener('pointerup',()=>{if(!m)return;let v=-m.v;m=null;sl.classList.remove('drag');if(calm)return;const go=()=>{if(m||Math.abs(v)<.5)return;sl.scrollLeft+=v;v*=.94;requestAnimationFrame(go)};go()});

 // Toronto time. Noon to 2 am every day, so the first two hours belong to the night before.
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,+v.value]));
  const open=p.hour<2||p.hour>=12,xmas=p.month===12&&p.day>=24&&p.day<=26;
  const t=(open?'Open now, until 2 am':'Closed now, opens today at noon')+(xmas?'. Holiday hours may differ, so call first':'');
  $$('[data-shop]').forEach(e=>e.textContent=t)};
 say();setInterval(say,30000);
})();
