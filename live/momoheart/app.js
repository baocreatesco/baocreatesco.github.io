(()=>{
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 // each photo opens out of the last one in a circle, like dough under the pin
 const rig=$('.rig'),stick=$('.stick'),figs=$$('.film figure').slice(1),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!calm){let q=0;const draw=()=>{q=0;const len=rig.offsetHeight-stick.offsetHeight,p=Math.min(1,Math.max(0,-rig.getBoundingClientRect().top/len))*figs.length*1.04;
   figs.forEach((f,i)=>{const t=Math.min(1,Math.max(0,(p-i-.12)/.76)),e=t*t*(3-2*t);f.style.clipPath=`circle(${(e*125).toFixed(2)}% at var(--x) var(--y))`})};
  const ask=()=>{q||(q=requestAnimationFrame(draw))};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);draw()}
 // plate builder
 const DOUGH={Beef:'#f3e6cb',Chicken:'#f3e6cb','Healthy Green':'#b4bd5c','Super Vegan':'#f3e6cb',Potato:'#f6ecd6'};
 const SAUCE={'Kiddos sauce':['#d8321f',7.5,14],'People’s Choice sauce':['#c9c21c',29.5,18],'Tibetan authentic sauce':['#dfae12',50.5,22],'Chef’s Special sauce':['#e3bd16',58.6,24.5],'Teens’ Special sauce':['#7c2f55',73,29],'Momoheart’s sauce':['#8fae3a',78.4,30.5]};
 const SALAD={'Tibetan coleslaw':['#f4b38a','#f6e3cf'],'Tibetan authentic salad':['#ee4b93','#f79cc1'],'mixed greens':['#4f8a2e','#e0502f']};
 const body='M-27 6C-29-6-15-13-9-20-5-24-3-19 0-23 3-19 5-24 9-20 15-13 29-6 27 6 25 17 12 20 0 20S-25 17-27 6Z';
 const spots=[[84,74],[146,64],[208,66],[62,116],[124,112],[186,112],[98,154],[162,154]];
 const tray=(m,s,sa,sl)=>{
  const crisp=/ried|Kurkure/.test(s)&&!/jhol/.test(s),pan=s==='Pan-fried',jhol=/jhol/.test(s),d=DOUGH[m],c=pan?d:crisp?'#e0a04a':d,k=s==='Kurkure';
  let o='<path d="M22 34H338L318 190Q316 200 304 200H56Q44 200 42 190Z" fill="#c99a63"/><path d="M34 44H326L308 182Q307 190 298 190H62Q53 190 52 182Z" fill="#e8c79a"/>';
  if(jhol)o+=`<ellipse cx="136" cy="118" rx="104" ry="64" fill="${s[0]==='B'?'#e2741f':'#d9a441'}"/>`;
  for(const[x,y]of spots){o+=`<g transform="translate(${x} ${y})"><path d="${body}" fill="${c}" stroke="#141011" stroke-width="2.500"/><path d="M-10-7l-5 6M0-9v8M10-7l5 6" stroke="#141011" stroke-width="2.500" stroke-linecap="round" fill="none"/>`;
   if(pan)o+='<path d="M-25 11C-20 19-10 20 0 20S20 19 25 11C14 15-14 15-25 11Z" fill="#a85a1c"/>';
   if(k)o+='<g fill="#a8661f"><circle cx="-14" cy="8" r="2"/><circle cx="-4" cy="13" r="2"/><circle cx="7" cy="7" r="2"/><circle cx="15" cy="12" r="2"/></g>';o+='</g>'}
  const[a,b]=SALAD[sl];for(let i=0;i<13;i++){const x=246+((i*37)%58),y=126+((i*23)%48),r=(i*47)%180;o+=`<rect x="${x-17}" y="${y-4}" width="34" height="8" rx="4" transform="rotate(${r} ${x} ${y})" fill="${i%3?a:b}"/>`}
  o+=`<circle cx="276" cy="78" r="29" fill="#fff" stroke="#141011" stroke-width="2.500"/><circle cx="276" cy="78" r="22" fill="${SAUCE[sa][0]}"/>`;
  $('#tray').innerHTML=o};
 const form=$('#plate'),val=n=>form.querySelector(`[name=${n}]:checked`);
 const up=()=>{const m=val('momo'),s=val('style'),sa=val('sauce').value,sl=val('salad').value;
  const how=/jhol/.test(s.value)?'in '+s.value.toLowerCase():s.value==='Kurkure'?'kurkure style':s.value.toLowerCase();
  $('#say').textContent=`${m.value} momos, ${how}, with ${sa} and ${sl}`;$('#sum').textContent='$'+(+m.dataset.p+ +s.dataset.p).toFixed(2);
  tray(m.value,s.value,sa,sl);const k=$('#mark').style;k.left=SAUCE[sa][1]+'%';k.top=SAUCE[sa][2]+'%'};
 form.addEventListener('change',up);form.addEventListener('submit',e=>e.preventDefault());up();
 // Monday to Saturday, 11:30 am to 9 pm, Toronto time
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const t=+p.hour*60+ +p.minute,sun=p.weekday.startsWith('Sun'),sat=p.weekday.startsWith('Sat');
  const s=sun?'Closed today, back Monday at 11:30 am':t<690?'Opens today at 11:30 am':t<1260?'Open now, until 9 pm':sat?'Closed now, back Monday at 11:30 am':'Closed now, back tomorrow at 11:30 am';
  $$('[data-open]').forEach(e=>e.textContent=s)};say();setInterval(say,60000);
})();
