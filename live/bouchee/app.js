(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const f=$('#f'),cake=$('#cake'),cut=$('.cut'),wedge=$$('i',cut),plaque=$('#plaque'),words=$('span',plaque),m=$('#m'),hint=$('#hint'),copy=$('#copy');
let now='choc',touched=false;const order=[6,5,7,4,0,3,1,2];                    // slices leave from the front of the cake
const money=n=>'$'+n.toFixed(2),val=n=>f.elements[n].value;
const whole=()=>{wedge.forEach(w=>w.classList.remove('out','next'));wedge[order[0]].classList.add('next')};
const slice=()=>{const k=order.findIndex(i=>!wedge[i].classList.contains('out'));if(k<0){whole();hint.textContent='Tap the cake to cut it';return}
 wedge[order[k]].classList.add('out');wedge[order[k]].classList.remove('next');if(order[k+1]!==undefined)wedge[order[k+1]].classList.add('next');hint.textContent=k===7?'Tap to put it back together':k?k+1+' slices cut':'One slice cut'};
const show=()=>{const id=val('cake'),c=CAKES[id];if(!c.s[+val('size')])f.elements.size.value='0';const s=c.s[+val('size')];
 $('#about').textContent=c.d;[0,1].forEach(i=>{const l=$('#s'+i).parentNode;$('#s'+i).textContent=c.s[i]?c.s[i][0]:'';l.classList.toggle('no',!c.s[i]);$('input',l).disabled=!c.s[i]});
 const w=m.value.trim();$('#total').textContent=money(s[1]+(w?2:0));cake.style.setProperty('--z',s[2]);
 plaque.classList.toggle('off',!w);if(w){words.textContent=w;fit()}
 if(id!==now){now=id;cut.style.setProperty('--img',`url(assets/${id}.webp)`);whole();hint.textContent='Tap the cake to cut it';cake.classList.remove('drop');if(!calm){void cake.offsetWidth;cake.classList.add('drop')}}};
// the words always fit the plaque, whatever is typed
const fit=()=>{words.style.setProperty('--fs',5.6);const r=document.createRange();r.selectNodeContents(words);const k=words.clientWidth/Math.max(1,r.getBoundingClientRect().width/Math.cos(.087));if(k<1)words.style.setProperty('--fs',(5.6*k*.97).toFixed(2))};
f.addEventListener('input',show);f.addEventListener('submit',e=>e.preventDefault());cake.addEventListener('animationend',()=>cake.classList.remove('drop'));
const tap=()=>{touched=true;slice()};cake.addEventListener('click',tap);cake.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}});
$$('.pick input').forEach(i=>i.addEventListener('pointerenter',()=>{new Image().src=`assets/${i.value}.webp`},{once:true}));
copy.addEventListener('click',async()=>{const c=CAKES[val('cake')],s=c.s[+val('size')],w=m.value.trim();const t=`Hi! I would like to order a cake: ${c.n}, ${s[0]}.${w?` Plaque: "${w}".`:''} About ${$('#total').textContent}. When could I pick it up?`;
 try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy my order',1800)});
// opening hours, Toronto time
const hours=()=>{const o={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(p=>o[p.type]=p.value);const h=+o.hour,mon=/Mon/.test(o.weekday),hol=['12-24','12-25','12-26','12-31','01-01'].includes(o.month+'-'+o.day),from=mon?12:10;
 $('#now').textContent=hol?'Holiday hours may change, so call before you come':mon?'It is Monday, so call before you come':h<from?'Opens at 10 today':h<19?'Open now, until 7':/Sun/.test(o.weekday)?'Closed now. Call before coming on Monday':'Closed now, back at 10 tomorrow'};hours();setInterval(hours,3e4);
const small=matchMedia('(max-width:860px)'),fold=()=>$$('details').forEach((d,i)=>d.open=!small.matches||!i);fold();small.addEventListener('change',fold);
$$('summary').forEach(s=>s.addEventListener('click',e=>{if(!small.matches)e.preventDefault()}));
whole();m.value='';f.reset();plaque.classList.add('off');show();document.fonts.ready.then(show);
if(!calm)addEventListener('load',()=>setTimeout(()=>touched||now!=='choc'||slice(),900));
})();
