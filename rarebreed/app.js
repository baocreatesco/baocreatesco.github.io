(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// The till: pick a service, a key goes down and the price flag pops up in the window
const inputs=$$('.list input'),no=$('.flag.no'),pr=$('.flag.pr'),num=$('.flag text'),say=$('#say'),book=$('#book');
let t1,t2;
const ring=i=>{
 const inp=inputs[i],name=inp.parentNode.querySelector('.n').textContent,price='$'+inp.value;
 const key=$(`.key[data-k="${i}"]`);
 $$('.key.down').forEach(k=>k.classList.remove('down'));
 key.classList.add('down');clearTimeout(t1);t1=setTimeout(()=>key.classList.remove('down'),190);
 no.classList.remove('up');pr.classList.remove('up');clearTimeout(t2);
 t2=setTimeout(()=>{num.textContent=price;pr.classList.add('up')},num.textContent===price&&!pr.dataset.on?0:150);
 pr.dataset.on=1;
 say.textContent=`${name}, ${price}`;
 book.href=`https://rarebreedbarbershop.setmore.com/book?step=staff&products=${inp.dataset.id}&type=service`;
 book.textContent='Book it';
};
inputs.forEach((el,i)=>el.addEventListener('change',()=>ring(i)));
$$('.key').forEach(k=>k.addEventListener('click',()=>{const i=+k.dataset.k;inputs[i].checked=true;ring(i)}));
const kept=inputs.findIndex(i=>i.checked);if(kept>=0)ring(kept);

// Toronto time. Hours from the booking page, holiday hours from Google Maps.
const W={0:null,1:[10,19],2:[10,17],3:[10,19],4:[10,19],5:[10,19],6:[10,17]},X={'2026-12-24':[10,16],'2026-12-25':null,'2026-12-26':null};
const N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],h=n=>n>12?n-12+' pm':n===12?'noon':n+' am';
const clock=()=>{
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,v.value]));
 const base=Date.UTC(+p.year,p.month-1,+p.day),at=n=>{const d=new Date(base+n*864e5),k=d.toISOString().slice(0,10);return{d:d.getUTCDay(),k,o:k in X?X[k]:W[d.getUTCDay()]}};
 const now=at(0),hr=+p.hour;let t;
 if(now.o&&hr>=now.o[0]&&hr<now.o[1])t=`Open now, until ${h(now.o[1])}`;
 else if(now.o&&hr<now.o[0])t=`Closed now, opens today at ${h(now.o[0])}`;
 else{let n=1;while(!at(n).o)n++;const x=at(n);t=`Closed now, opens ${n===1?'tomorrow':N[x.d]} at ${h(x.o[0])}`}
 $('[data-shop]').textContent=t;
 $$('dl [data-d]').forEach(e=>e.classList.toggle('now',+e.dataset.d===now.d));
 $('[data-xmas]').hidden=now.k>'2026-12-26';
};
clock();setInterval(clock,30000);
})();
