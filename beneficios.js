// Comparadores, foto ampliable y las dos formas de hablar (v16).
(()=>{
 const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.comparador').forEach(comp=>{
  const control=comp.querySelector('input');let manual=false;
  const mueve=v=>{control.value=Math.round(v);comp.style.setProperty('--pos',control.value+'%');control.setAttribute('aria-valuetext',control.value+(comp.id==='comparador'||comp.closest('#pack-pro')?' % de la foto editada visible':' % de las fotos igualadas visible'))};
  mueve(50);
  ['pointerdown','keydown','input'].forEach(e=>control.addEventListener(e,()=>{manual=true;mueve(control.value)}));
  if(quieto)return;
  const obs=new IntersectionObserver(([en])=>{
   if(en.intersectionRatio<.52)return;
   obs.disconnect();const ini=performance.now();
   const paso=t=>{if(manual)return;const u=Math.min(1,(t-ini)/4100);mueve(50-49*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**.2);if(u<1)requestAnimationFrame(paso)};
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
 const modos=document.querySelectorAll('[data-modo]');
 modos.forEach(m=>m.addEventListener('click',()=>{
  modos.forEach(x=>x.setAttribute('aria-pressed',x===m));
  ['informe','llamada'].forEach(k=>{document.getElementById('m-'+k).hidden=document.getElementById('intro-'+k).hidden=k!==m.dataset.modo});
 }));

 // La portada es el primer fotograma: pulsar el botón dorado es hacer la foto y arrancar el vídeo.
 const peli=document.getElementById('pelicula');
 if(peli){
  const b=document.createElement('button');b.type='button';b.className='disparo';b.setAttribute('aria-label','Hacer la foto y ver el vídeo');
  peli.controls=false;peli.after(b);
  const pie=document.getElementById('pie-peli');
  const suelta=()=>{b.remove();peli.controls=true;if(pie)pie.hidden=true};
  b.addEventListener('click',()=>{const p=peli.play();if(p)p.catch(suelta)});
  peli.addEventListener('playing',()=>{const f=document.activeElement===b;suelta();if(f)peli.focus()});
  // Al acabar se queda el logo limpio, sin controles encima, y se puede volver a ver.
  peli.addEventListener('ended',()=>{if(document.fullscreenElement)return;const f=document.activeElement===peli;peli.controls=false;b.className='disparo otra';b.innerHTML='<span>Ver otra vez</span>';b.setAttribute('aria-label','Ver el vídeo otra vez');peli.after(b);if(f)b.focus()});
 }
})();
