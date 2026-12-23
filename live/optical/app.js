(()=>{
 const $=s=>document.querySelector(s),street=$('#street'),sharp=$('.sharp'),specs=$('.specs'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // the street is out of focus except through the two lenses
 const L=[[28,30],[60,18,130,18,160,30],[166,60,158,118,120,126],[80,134,44,124,34,96],[28,78,24,50,28,30]];
 let W,H,k,x,y,tx,ty,q=0,own=false;
 const lens=m=>L.map((p,i)=>(i?'C':'M')+p.map((v,j)=>((j%2?y+v*k:x+(m?400-v:v)*k)).toFixed(1)).join(' ')).join('')+'Z';
 const put=()=>{sharp.style.clipPath=`path("${lens(0)}${lens(1)}")`;specs.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`};
 const keep=()=>{tx=Math.max(-60*k,Math.min(W-340*k,tx));ty=Math.max(4,Math.min(H-150*k,ty))};
 const go=()=>{q=0;const e=calm?1:.14;x+=(tx-x)*e;y+=(ty-y)*e;put();if(Math.abs(tx-x)+Math.abs(ty-y)>.4)q=requestAnimationFrame(go)};
 const to=(a,b)=>{tx=a;ty=b;keep();q||(q=requestAnimationFrame(go))};
 const size=()=>{W=street.clientWidth;H=street.clientHeight;const w=Math.min(W*.74,560);k=w/400;specs.style.width=w+'px';specs.style.height=w*.375+'px';
  tx=(W-w)/2;ty=H*.3-w*.13;keep();if(x===undefined){x=calm?tx:-w*.7;y=ty}else{x=tx;y=ty}put()};
 size();addEventListener('resize',()=>{if(street.clientWidth!==W||street.clientHeight!==H)size()});if(!calm)setTimeout(()=>to(tx,ty),500);
 const at=e=>{const r=street.getBoundingClientRect();if(!own){own=true;street.classList.add('used')}to(e.clientX-r.left-200*k,e.clientY-r.top-75*k)};
 street.addEventListener('pointermove',at);street.addEventListener('pointerdown',at);
 // Monday to Friday 10 to 7, Saturday 9 to 6, Toronto time
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,v.value]));
  const t=+p.hour*60+ +p.minute,d=p.weekday.slice(0,3),sat=d==='Sat',o=sat?9:10,c=sat?18:19;
  const s=d==='Sun'?'Closed today, back Monday at 10 am':t<o*60?`Opens today at ${o} am`:t<c*60?`Open now, until ${c-12} pm`:sat?'Closed now, back Monday at 10 am':`Closed now, back tomorrow at ${d==='Fri'?9:10} am`;
  document.querySelectorAll('[data-open]').forEach(e=>e.textContent=s)};say();setInterval(say,60000);
})();

// e-mail: copy the address, never open a mail program
document.querySelectorAll('.cpm').forEach(b=>{let t;const say=b.querySelector('b');b.addEventListener('click',async()=>{const a=b.dataset.mail;let ok=true;
  try{await navigator.clipboard.writeText(a)}catch{const x=document.createElement('textarea');x.value=a;x.readOnly=true;x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{ok=false}x.remove();b.focus({preventScroll:true})}
  if(!ok){getSelection().selectAllChildren(b.firstElementChild);return}
  say.textContent=document.documentElement.lang==='vi'?'Đã chép':'Copied';b.classList.add('ok');clearTimeout(t);t=setTimeout(()=>{b.classList.remove('ok');say.textContent=''},1900)})});
