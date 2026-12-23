(()=>{
 const $$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // the menu is written onto the mirror line by line
 const lines=$$('.ink h1 span,.w,.list li,.side>*'),write=box=>[...box.querySelectorAll('h1 span,.w,li,h3,p:not(.w)')].forEach((e,i)=>{e.style.setProperty('--d',(i*.11)+'s');e.classList.add('on')});
 if(calm||!('IntersectionObserver'in window))lines.forEach(e=>e.classList.add('on'));
 else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){write(e.target);io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});$$('.first,.list>div').forEach(e=>io.observe(e));
  // the reflection shifts when you move, as it does in a real mirror
  const g=document.querySelector('.glass');let q=0,x=0,y=0;const put=()=>{q=0;g.style.setProperty('--x',x.toFixed(1)+'px');g.style.setProperty('--y',y.toFixed(1)+'px')},ask=()=>{q||(q=requestAnimationFrame(put))};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;x=(.5-e.clientX/innerWidth)*30;ask()},{passive:true});
  addEventListener('scroll',()=>{y=Math.min(60,scrollY*.09);ask()},{passive:true})}
 // Monday to Friday 7 to 5, weekends 8 to 5, Toronto time
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const t=+p.hour*60+ +p.minute,d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday.slice(0,3)),o=d%6?7:8,n=(d+1)%7%6?7:8;
  const s=t<o*60?`Opens at ${o} am today`:t<1020?'Open now, until 5 pm':`Closed now, opens at ${n} am tomorrow`;$$('[data-open]').forEach(e=>e.textContent=s)};say();setInterval(say,60000);
})();

// e-mail: copy the address, never open a mail program
document.querySelectorAll('.cpm').forEach(b=>{let t;const say=b.querySelector('b');b.addEventListener('click',async()=>{const a=b.dataset.mail;let ok=true;
  try{await navigator.clipboard.writeText(a)}catch{const x=document.createElement('textarea');x.value=a;x.readOnly=true;x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{ok=false}x.remove();b.focus({preventScroll:true})}
  if(!ok){getSelection().selectAllChildren(b.firstElementChild);return}
  say.textContent=document.documentElement.lang==='vi'?'Đã chép':'Copied';b.classList.add('ok');clearTimeout(t);t=setTimeout(()=>{b.classList.remove('ok');say.textContent=''},1900)})});
