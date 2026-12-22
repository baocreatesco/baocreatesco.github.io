(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],doc=document.documentElement;
const P={verde:129,martajada:129,roja:129,lime:100},TACO=125,PER=12,MAX=24,BIRRIA=15;
const N={carnitas:['carnitas','carnitas'],ranchera:['ranchera','ranchera'],pollo:['pollo','pollo'],chorizo:['chorizo','chorizo'],salchicha:['salchicha','salchicha'],nopales:['nopales con puerco','nopales con puerco'],birria:['birria','birria'],veggie:['veggie','vegetariano'],cochinita:['cochinita pibil','cochinita pibil'],mix:['mix (chef’s choice)','mixto (a elección del chef)'],verde:['salsa verde','salsa verde'],martajada:['salsa martajada','salsa martajada'],roja:['salsa roja','salsa roja'],lime:['half a lime','medio limón']};
const MIX=['pollo','nopales','chorizo','carnitas','birria','veggie','ranchera','cochinita','salchicha'],TOP=['nopales','cochinita','salchicha'],EACH=['nopales','cochinita','pollo','salchicha','birria','veggie','chorizo','carnitas','ranchera'];
const es=()=>doc.lang==='es',L=(a,b)=>es()?b:a,money=c=>'$'+(c/100).toFixed(2);
let plate=[...EACH],ext={verde:0,martajada:0,roja:0,lime:0};
try{const s=JSON.parse(sessionStorage.getItem('tia-plate'));if(s&&Array.isArray(s.p)&&s.p.every(k=>k in N&&!(k in P))&&s.p.length<=MAX){plate=s.p;for(const k in ext)ext[k]=Math.min(9,+s.e[k]||0)}}catch(e){}

// Where today sits in the week, Toronto time. No promises for the holidays: those hours aren't posted.
const D=[['Sunday','domingo'],['Monday','lunes'],['Tuesday','martes'],['Wednesday','miércoles'],['Thursday','jueves'],['Friday','viernes'],['Saturday','sábado']],DEAL=[2,3,5],HOL=['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01'];
const now=()=>{const f=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return{iso:`${f.year}-${f.month}-${f.day}`,m:+f.hour*60+ +f.minute}};
const plus=(iso,n)=>{const d=new Date(iso+'T12:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)},dow=iso=>new Date(iso+'T12:00Z').getUTCDay();
const next=()=>{const t=now();for(let i=0;i<14;i++){const d=plus(t.iso,i);if(DEAL.includes(dow(d))&&!HOL.includes(d)&&!(i===0&&t.m>=1140))return{i,d:dow(d),far:i>6}}};
const clock=()=>{
 const t=now(),d=dow(t.iso),n=next(),hol=t.iso>='2026-12-22'&&t.iso<='2027-01-01',off=HOL.includes(t.iso);
 $('#day').textContent=n.i===0?(t.m<720?L('Today is a $1.25 day. The door opens at noon.','Hoy es día de tacos a $1.25. Abrimos a las 12.'):L('Today is a $1.25 day, until 7 pm.','Hoy es día de tacos a $1.25, hasta las 7 pm.')):L(`Tacos are $1.25 on Tuesday, Wednesday and Friday. Next one: ${n.i===1?'tomorrow':D[n.d][0]+(n.far?', next week':'')}.`,`Tacos a $1.25 los martes, miércoles y viernes. El próximo: ${n.i===1?'mañana':'el '+D[n.d][1]+(n.far?' de la próxima semana':'')}.`);
 $('#open').textContent=off?L('Holiday week: call first','Semana de fiestas: llama antes'):d===4?L('Closed today','Hoy está cerrado'):t.m<720?L('Opens today at noon','Hoy abre a las 12'):t.m<1140?L('Open now, until 7 pm','Abierto, hasta las 7 pm'):L('Closed for today','Cerrado por hoy');
 $('#hol').hidden=!hol;$$('tr[data-d]').forEach(r=>r.classList.toggle('now-d',+r.dataset.d===d));
};

// The plate. Twelve spots, the taco's length along the radius; past twelve a second plate comes out.
const pos=s=>{const a=(-90-30*s)*Math.PI/180;return[50+26.6*Math.cos(a),50-26.6*Math.sin(a)]};
const pic=(k,i)=>`assets/p/${k==='mix'?MIX[(i*2+(i/9|0))%9]:k}-${i%PER}.webp`;
const lay=(fresh=0)=>{
 const two=plate.length>PER;$('#stage').classList.toggle('duo',two);$('#p2').hidden=!two;
 ['#p1','#p2'].forEach((id,q)=>{const on=$(id+' .on'),part=plate.slice(q*PER,(q+1)*PER);
  while(on.children.length>part.length)on.lastChild.remove();
  part.forEach((k,s)=>{const i=q*PER+s,src=pic(k,i);let im=on.children[s];
   if(!im){im=new Image();im.className='t';im.alt='';const[x,y]=pos(s);im.style.left=x+'%';im.style.top=y+'%';on.append(im)}
   if(im.getAttribute('src')!==src)im.src=src;
   im.classList.remove('in');if(fresh&&i>=plate.length-fresh){void im.offsetWidth;im.style.animationDelay=Math.min(12,i-(plate.length-fresh))*55+'ms';im.classList.add('in')}})});
};
const count=()=>plate.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{});
const render=()=>{
 const c={...count(),...ext},n=plate.length,sum=n*TACO+Object.keys(P).reduce((s,k)=>s+ext[k]*P[k],0);
 $$('[data-n]').forEach(o=>o.textContent=c[o.dataset.n]||0);$$('[data-row]').forEach(r=>r.classList.toggle('has',!!c[r.dataset.row]));
 $$('[data-b]').forEach(b=>{b.hidden=!ext[b.dataset.b];b.textContent=ext[b.dataset.b]});
 $('#cnt').textContent=n===1?'1 taco':n+' tacos';$('#tot').textContent=money(sum);
 const say=Object.keys(N).filter(k=>c[k]).map(k=>c[k]+' '+N[k][es()?1:0]),w=D[next().d][es()?1:0];
 $('#wa').href='https://wa.me/14166892450?text='+encodeURIComponent(say.length?L(`Hi Tía Flor! I’d like to order for ${w}:\n${say.join('\n')}\nTotal on your website: ${money(sum)}`,`¡Hola Tía Flor! Quiero hacer un pedido para el ${w}:\n${say.join('\n')}\nTotal en la página: ${money(sum)}`):L('Hi Tía Flor! I’d like to order.','¡Hola Tía Flor! Quiero hacer un pedido.'));
 $('#p1').setAttribute('aria-label',n?L('Plate with ','Plato con ')+Object.keys(count()).map(k=>c[k]+' '+N[k][es()?1:0]).join(', '):L('An empty plate','Un plato vacío'));
 try{sessionStorage.setItem('tia-plate',JSON.stringify({p:plate,e:ext}))}catch(e){}
};
let tm;const talk=t=>{const b=$('#talk');b.textContent=t;b.hidden=!t;clearTimeout(tm);if(t)tm=setTimeout(()=>b.hidden=true,5200)};
const add=k=>{
 if(k in P){if(ext[k]<9)ext[k]++;return render()}
 if(k==='birria'&&(count().birria||0)>=BIRRIA)return talk(L('Birria only: maximum 15 per person or family. That’s the rule on the wall.','Solo la birria: máximo 15 por persona o familia. Es la regla de la pared.'));
 if(plate.length>=MAX)return talk(L('That’s two full plates. For a bigger party, call (416) 689-2450.','Son dos platos llenos. Para más gente, llama al (416) 689-2450.'));
 plate.push(k);talk('');lay(1);render();
};
const less=k=>{if(k in P){if(ext[k])ext[k]--}else{const i=plate.lastIndexOf(k);if(i<0)return;plate.splice(i,1);lay()}talk('');render()};
$$('.more,.bowl').forEach(b=>b.addEventListener('click',()=>add(b.dataset.k)));$$('.less').forEach(b=>b.addEventListener('click',()=>less(b.dataset.k)));
$$('[data-set]').forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.set;plate=s==='top'?[...TOP]:s==='each'?[...EACH]:s==='mix'?Array(PER).fill('mix'):[];if(s==='none')for(const k in ext)ext[k]=0;talk('');$$('.on').forEach(o=>o.textContent='');lay(plate.length);render()}));

// English / Español
const lang=l=>{doc.lang=l;$$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));$$('[data-en]').forEach(b=>b.setAttribute('aria-label',b.dataset[l]));clock();render()};
$$('.lang button').forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem('tia-lang',b.dataset.l)}catch(e){}lang(b.dataset.l)}));
lay();lang(doc.lang==='es'?'es':'en');setInterval(clock,30000);
})();
