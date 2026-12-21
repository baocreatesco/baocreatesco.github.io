(()=>{
 const corner=document.getElementById('corner'),chain=document.getElementById('chain');
 const set=on=>{corner.classList.toggle('on',on);corner.classList.toggle('off',!on);chain.setAttribute('aria-checked',on)};
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 chain.hidden=false;
 if(calm)set(true);
 else{set(false);const imgs=[...corner.querySelectorAll('img')];
  Promise.race([Promise.all(imgs.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]).then(()=>setTimeout(()=>{if(!chain.dataset.used)set(true)},1100))}
 chain.addEventListener('click',()=>{chain.dataset.used=1;set(chain.getAttribute('aria-checked')!=='true');chain.classList.add('pull');setTimeout(()=>chain.classList.remove('pull'),170)});
 // open 11 am to 2 am every day, Toronto time
 const say=()=>{const h=+new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',hourCycle:'h23'}).format(new Date());
  const t=h>=11||h<2?'Open now, until 2 am':'Opens today at 11 am';document.querySelectorAll('[data-open]').forEach(e=>e.textContent=t)};
 say();setInterval(say,60000);
})();
