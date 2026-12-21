(()=>{
 const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // hours, Toronto time: [open, close] for Sunday to Saturday
 const H={bloor:Array(7).fill([8,19]),danforth:[[9,21],[9,20],[9,20],[9,20],[9,21],[9,21],[9,21]]};
 const say=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(v=>[v.type,v.value]));
  const d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday.slice(0,3)),t=+p.hour+p.minute/60;
  document.querySelectorAll('[data-shop]').forEach(e=>{const[o,c]=H[e.dataset.shop][d],n=H[e.dataset.shop][(d+1)%7][0];e.textContent=t<o?`Opens today at ${o} am`:t<c?`Open now, until ${c-12} pm`:`Closed now, back tomorrow at ${n} am`})};say();setInterval(say,60000);
 // bean picker
 const dots=document.querySelectorAll('.dot'),fit=()=>dots.forEach(d=>{const t=d.querySelector('text').getBBox(),r=d.querySelector('rect');if(t.width){r.setAttribute('x',t.x-18);r.setAttribute('width',t.width+36)}});fit();document.fonts?.ready.then(fit);addEventListener('resize',fit);document.querySelectorAll('[name=bean]').forEach((r,i)=>{const f=()=>{if(!r.checked)return;dots.forEach((d,j)=>d.classList.toggle('on',i===j));$('#far').textContent=`${r.nextSibling.textContent.replace('Washed ','')} is about ${r.dataset.far} of Addis Ababa.`};r.addEventListener('change',f);dots[i].addEventListener('click',()=>{r.checked=true;f()});f()});

 // the pile: one 3D scene rendered green, half roasted and dark, blended by a heat map
 const hero=$('.hero'),cv=$('.hero canvas'),btn=$('.roast'),gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return;
 const small=innerWidth<=700,s=small?'-s':'',load=u=>new Promise((y,n)=>{const m=new Image();m.onload=()=>y(m);m.onerror=n;m.src='assets/'+u});
 Promise.all([load(`green${s}.webp`),load(`tan${s}.webp`),load(`dark${s}.webp`),load(`id${s}.png`)]).then(im=>{
  const sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,'#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D a,b,c,d,h;uniform vec2 k;void main(){vec2 u=(v-.5)*k+.5;float n=texture2D(d,u).r,t=clamp(texture2D(h,v).r*2.1-n*1.1,0.,1.);vec3 g=texture2D(a,u).rgb,m=texture2D(b,u).rgb,r=texture2D(c,u).rgb;gl_FragColor=vec4(t<.5?mix(g,m,smoothstep(0.,1.,t*2.)):mix(m,r,smoothstep(0.,1.,t*2.-1.)),1.);}'));
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const tex=(i,f)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f)};
  im.forEach((m,i)=>{tex(i,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m)});tex(4,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  'abcdh'.split('').forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(P,n),i));
  const GW=48,GH=32,heat=new Float32Array(GW*GH),goal=new Float32Array(GW*GH),px=new Uint8Array(GW*GH),ar=im[0].width/im[0].height;let W,Hh,q=0,done=false;
  // like the logo: raw on the left, roasted on the right
  const edge=x=>{const t=Math.max(0,Math.min(1,(x-.28)/.44));return t*t*(3-2*t)};
  const each=f=>{for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)f(y*GW+x,(x+.5)/GW,(y+.5)/GH)};
  const draw=()=>{for(let i=0;i<px.length;i++)px[i]=heat[i]*255;gl.activeTexture(gl.TEXTURE4);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,GW,GH,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,px);gl.drawArrays(gl.TRIANGLES,0,3)};
  const step=()=>{q=0;let more=false;for(let i=0;i<heat.length;i++){const d=goal[i]-heat[i];if(Math.abs(d)>.003){heat[i]+=calm?d:Math.sign(d)*Math.min(Math.abs(d),.006+Math.abs(d)*.045);more=true}}draw();if(more)q=requestAnimationFrame(step)};
  const go=()=>{q||(q=requestAnimationFrame(step))};
  const label=()=>{let a=0;for(const g of goal)a+=g;done=a/goal.length>.93;btn.textContent=done?'Start again with green beans':'Roast the rest'};
  const size=()=>{const r=Math.min(devicePixelRatio||1,2);W=hero.clientWidth;Hh=hero.clientHeight;cv.width=W*r;cv.height=Hh*r;gl.viewport(0,0,cv.width,cv.height);const a=W/Hh;gl.uniform2f(gl.getUniformLocation(P,'k'),Math.min(1,a/ar),Math.min(1,ar/a));draw()};
  const warm=e=>{const b=hero.getBoundingClientRect(),cx=(e.clientX-b.left)/W,cy=(e.clientY-b.top)/Hh,R=Math.max(90,W*.09);each((i,x,y)=>{const d=Math.hypot((x-cx)*W,(y-cy)*Hh)/R;if(d<1.6)goal[i]=Math.min(1,goal[i]+Math.exp(-d*d*1.6)*.3)});label();go()};
  each((i,x)=>{goal[i]=edge(x);if(calm)heat[i]=goal[i]});size();hero.classList.add('live');btn.hidden=false;cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(q);q=1;hero.classList.remove('live');btn.hidden=true});if(!calm)setTimeout(go,350);
  addEventListener('resize',()=>{if(hero.clientWidth!==W||hero.clientHeight!==Hh)size()});
  hero.addEventListener('pointermove',warm);hero.addEventListener('pointerdown',warm);btn.addEventListener('pointermove',e=>e.stopPropagation());btn.addEventListener('pointerdown',e=>e.stopPropagation());
  btn.addEventListener('click',()=>{const v=done?0:1;goal.fill(v);done=!!v;btn.textContent=v?'Start again with green beans':'Roast the rest';go()});
 }).catch(()=>{});
})();
