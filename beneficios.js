(()=>{
 const el=id=>document.getElementById(id);
 const comp=el('comparador'), control=el('deslizador');
 let manual=false;
 function mueve(v){
   control.value=Math.round(v);comp.style.setProperty('--pos',control.value+'%');
   control.setAttribute('aria-valuetext',control.value+' % de la foto retocada visible');
 }
 mueve(50);
 ['pointerdown','keydown','input'].forEach(event=>control.addEventListener(event,()=>{manual=true;mueve(control.value)}));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const obs=new IntersectionObserver(([entry])=>{
     if(entry.intersectionRatio<.52)return;
     obs.disconnect();const inicio=performance.now();
     function enseña(t){
       if(manual)return;
       const u=Math.min(1,(t-inicio)/4100);
       mueve(50-49*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**.2);
       if(u<1)requestAnimationFrame(enseña)
     }
     requestAnimationFrame(enseña);
   },{threshold:.52});obs.observe(comp);
 }
})();
