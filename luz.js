(()=>{
 const scene=document.querySelector('.portada .escenario'), canvas=scene.querySelector('canvas.luz'), ctx=canvas.getContext('2d');
 if(!ctx)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), gold=scene.querySelector('em');
 let w,h,unit,frame,last=0,t=0,x=0,y=0,tx=0,ty=0,visible=true;
 const {sin,cos,exp,PI}=Math;
 // Haz suave con el mismo origen para los reflejos de distinta anchura.
 function beam(rgb){
   const b=document.createElement('canvas');b.width=512;b.height=1024;
   const g=b.getContext('2d'),grad=g.createLinearGradient(0,0,512,0);
   for(let i=0;i<=48;i++){
     let u=i/24-1;
     grad.addColorStop(i/48,'rgba('+rgb+','+Math.max(0,exp(-u*u*6)-.0025)+')');
   }
   g.fillStyle=grad;g.fillRect(0,0,512,1024);
   const v=g.createLinearGradient(0,0,0,1024);
   v.addColorStop(0,'#fff');v.addColorStop(.38,'#ffffff95');v.addColorStop(1,'#ffffff00');
   g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(0,0,512,1024);
   return b
 }
 const blue=beam('85,140,207'),warm=beam('255,195,114'),white=beam('255,239,197');
 let seed=92;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=Array.from({length:155},()=>[rand(),rand(),rand(),rand()*PI*2]);
 function size(){
   w=scene.clientWidth;h=scene.clientHeight;unit=Math.min(w,h);
   const dpi=Math.min(devicePixelRatio,1.6,1800/Math.max(w,h));
   canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);draw();
 }
 function draw(){
   scene.style.setProperty('--brillo',(0.128+.056*sin(t*.71)+x*.065).toFixed(3));
   const intro=reduce.matches?0:exp(-t*1.25);
   const angle=Math.atan(w/h*.67)+.13*sin(t*.43)-.4*intro-.19*x;
   const sx=w*(.94+.08*sin(.32*t)+x*.11), sy=-h*(.27-y*.09);
   const length=Math.hypot(w,h)*1.48;
   ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   function ray(texture,offset,spread,power,reach=1){
     ctx.save();ctx.translate(sx,sy);ctx.rotate(angle+offset);ctx.globalAlpha=power;
     const radius=spread*unit;
     ctx.drawImage(texture,-radius,0,radius*2,length*reach);ctx.restore()
   }
   ray(blue,0,1.45,.3);
   ray(blue,-.25,.48,.27,.87);
   ray(blue,.19,.3,.2);
   ray(warm,.29,.26,.33+.08*sin(t*.7),.76);
   ray(white,.31+.02*cos(t*.46),.065,.13,.69);
   ray(warm,.22,.11,.14,.77);
   ray(blue,-.145,.12,.19,.86);
   const shade=ctx.createRadialGradient(w/2,h*.51,0,w/2,h*.51,Math.max(w*.49,h*.46));
   shade.addColorStop(0,'#07142ac9');shade.addColorStop(.42,'#08172c8c');shade.addColorStop(1,'#08172c00');
   ctx.globalCompositeOperation='source-over';ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
   for(const [a,b,z,phase] of dust){
     const u=(a+.024*sin(t*.32+phase)+.015*x)*w,v=((b+1-t*(.006+.012*z)%1)%1)*h;
     const d=((sx-u)*cos(angle+.15)-(v-sy)*sin(angle+.15))/unit;
     const light=exp(-d*d*11)*(.55+.4*sin(phase+t*.84));
     if(light<.03)continue;
     ctx.globalAlpha=light*(.26+.54*z);ctx.fillStyle='#ffe5ad';
     ctx.beginPath();ctx.arc(u,v,.35+z*z*1.18,0,2*PI);ctx.fill()
   }
   ctx.globalAlpha=1;
   const phase=Math.min(1,Math.max(0,(t%12-.45)/4));
   gold.style.setProperty('--reflejo',(100-phase*100)+'%')
 }
 function loop(now){
   if(now-last>=32){t+=Math.min(.065,(now-last)/1000);last=now;x+=(tx-x)*.065;y+=(ty-y)*.065;draw()}
   frame=requestAnimationFrame(loop)
 }
 function update(){
   cancelAnimationFrame(frame);
   if(reduce.matches){t=0;x=y=0;draw();return}
   if(visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(loop)}
 }
 scene.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=scene.getBoundingClientRect();tx=(e.clientX-r.left)/w-.5;ty=(e.clientY-r.top)/h-.5}});
 scene.addEventListener('pointerleave',()=>tx=ty=0);
 reduce.addEventListener('change',update);document.addEventListener('visibilitychange',update);
 new ResizeObserver(size).observe(scene);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(scene);
 size();update()
})();
