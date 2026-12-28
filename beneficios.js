// Comparadores, foto ampliable y las dos formas de hablar (v16).
(()=>{
 const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.comparador').forEach(comp=>{
  const control=comp.querySelector('input');let manual=false,cogido=null;
  const mueve=v=>{v=Math.max(0,Math.min(100,+v));control.value=Math.round(v);comp.style.setProperty('--pos',v+'%');control.setAttribute('aria-valuetext',control.value+(comp.id==='comparador'||comp.closest('#pack-pro')?' % de la foto editada visible':' % de las fotos igualadas visible'))};
  mueve(50);
  ['keydown','input'].forEach(e=>control.addEventListener(e,()=>{manual=true;mueve(control.value)}));
  // Arrastrar con el dedo o el ratón desde cualquier punto. En el iPhone un control de rango solo
  // se mueve si se coge justo su botón, y aquí ese botón es invisible. Bajar la página sigue libre.
  control.style.pointerEvents='none';comp.style.cursor='ew-resize';
  let x0=0,movido=false;
  comp.addEventListener('dragstart',e=>e.preventDefault());
  const aqui=e=>{const q=comp.getBoundingClientRect();manual=true;mueve((e.clientX-q.left)/q.width*100)};
  comp.addEventListener('pointerdown',e=>{if(e.button||cogido!==null)return;cogido=e.pointerId;x0=e.clientX;movido=false;try{comp.setPointerCapture(e.pointerId)}catch(_){}if(e.pointerType==='mouse'){e.preventDefault();control.focus({preventScroll:true});aqui(e)}});
  comp.addEventListener('pointermove',e=>{if(e.pointerId!==cogido)return;if(movido||Math.abs(e.clientX-x0)>3){movido=true;aqui(e)}});
  comp.addEventListener('pointerup',e=>{if(e.pointerId!==cogido)return;if(!movido)aqui(e);cogido=null});
  comp.addEventListener('pointercancel',e=>{if(e.pointerId===cogido)cogido=null});
  if(quieto)return;
  const obs=new IntersectionObserver(([en])=>{
   if(en.intersectionRatio<.52)return;
   obs.disconnect();const ini=performance.now();
   const paso=t=>{if(manual)return;if(cogido!==null){requestAnimationFrame(paso);return}const u=Math.min(1,(t-ini)/4100);mueve(50-49*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**.2);if(u<1)requestAnimationFrame(paso)};
   requestAnimationFrame(paso);
  },{threshold:.52});obs.observe(comp);
 });
 const lente=document.getElementById('lente');
 if(lente){
  const b=lente.querySelector('button');
  // La foto grande se baja al acercarse la sección, para no cargar la página.
  const fina=lente.querySelector('.fina');
  new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();fina.onload=()=>lente.classList.add('lista');fina.src=fina.dataset.src}},{rootMargin:'500px'}).observe(lente);
  const apunta=e=>{const r=lente.getBoundingClientRect(),c=v=>Math.max(0,Math.min(100,v));lente.style.setProperty('--x',c((e.clientX-r.left)/r.width*100)+'%');lente.style.setProperty('--y',c((e.clientY-r.top)/r.height*100)+'%')};
  const pon=si=>{lente.classList.toggle('cerca',si);b.setAttribute('aria-pressed',si)};
  lente.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){apunta(e);pon(true)}});
  lente.addEventListener('pointermove',e=>{if(lente.classList.contains('cerca'))apunta(e)});
  lente.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')pon(false)});
  b.addEventListener('click',e=>{
   if(e.pointerType==='mouse')return;
   if(e.detail===0){lente.style.setProperty('--x','50%');lente.style.setProperty('--y','40%')}else apunta(e);
   pon(!lente.classList.contains('cerca'))});
 }
 // Copias extra: se puede jugar con las cantidades.
 const est=document.getElementById('estante');
 if(est){
  const ya=()=>{let t=0;est.querySelectorAll('li').forEach(l=>{const n=+l.dataset.n;t+=n;l.querySelector('output').textContent=n;l.classList.toggle('cero',!n);l.querySelector('[data-mas="-1"]').setAttribute('aria-disabled',!n);l.querySelector('[data-mas="1"]').setAttribute('aria-disabled',n>8);const p=l.querySelector('.pieza');
   while(p.children.length>Math.max(1,Math.min(n,4)))p.lastElementChild.remove();while(p.children.length<Math.min(n,4))p.append(p.firstElementChild.cloneNode(true))});
   document.getElementById('f-total').textContent=t+(t===1?' copia':' copias')};
  est.addEventListener('click',e=>{const b=e.target.closest('[data-mas]');if(!b)return;const l=b.closest('li');l.dataset.n=Math.max(0,Math.min(9,+l.dataset.n+ +b.dataset.mas));ya()});ya();
 }

 // La portada es la casa abierta, con el botón dorado (CSS, v20.css) en el centro.
 // El vídeo (17 MB) no se baja hasta ese momento: por eso lleva preload="none".
 const peli=document.getElementById('pelicula');
 if(peli){
  const b=document.createElement('button');b.type='button';b.className='disparo';b.setAttribute('aria-label','Ver el vídeo');
  peli.controls=false;peli.after(b);
  const suelta=()=>{b.remove();peli.controls=true};
  b.addEventListener('click',()=>{b.style.cursor='progress';const p=peli.play();if(p)p.catch(suelta)});
  peli.addEventListener('playing',()=>{const f=document.activeElement===b;suelta();if(f)peli.focus()});
  // Al acabar se queda el logo limpio, sin controles encima, y se puede volver a ver.
  peli.addEventListener('ended',()=>{if(document.fullscreenElement)return;const f=document.activeElement===peli;peli.controls=false;b.className='disparo otra';b.innerHTML='<span>Ver otra vez</span>';b.setAttribute('aria-label','Ver el vídeo otra vez');peli.after(b);if(f)b.focus()});
 }
})();
