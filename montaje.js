// «Montamos la orla»: los 65 retratos, sueltos por la mesa, van a su sitio y el marco se cierra.
// Son las fotos de la propia lámina movidas con transform (lo hace la gráfica): fluido y sin descargar nada más.
(()=>{
 const mesa=document.querySelector('.mesa'),marco=mesa&&mesa.querySelector('.marco-orla'),lam=marco&&marco.querySelector('.lam');
 if(!lam||matchMedia('(prefers-reduced-motion: reduce)').matches||!lam.animate||!('IntersectionObserver'in window))return;
 const DUR=4300,VUELO=1150;                                    // milisegundos
 let sem=20261228;const az=(a=0,b=1)=>{sem=sem*16807%2147483647;return a+(b-a)*sem/2147483647};
 const suave=u=>u<=0?0:u>=1?1:u*u*u*(u*(6*u-15)+10);
 const figs=[...lam.querySelectorAll('figure')];let an=[],hecho=false,listo=false;
 figs.forEach(f=>{const im=f.querySelector('img'),v=document.createElement('span'),c=document.createElement('i');v.className='vuela';c.className='fotillo';im.before(v);v.append(c,im)});
 const listones=[...marco.querySelectorAll('.liston')],brillo=marco.querySelector('.brillo');
 function prepara(){
   if(listo||hecho)return;listo=true;mesa.classList.add('montando');
   const k=marco.clientWidth/2400,M=mesa.getBoundingClientRect(),R=marco.getBoundingClientRect(),estrecha=M.width<700;
   // reparto: rejilla con desorden, para que no quede ningún hueco ni un montón
   const col=estrecha?9:13,fil=Math.ceil(figs.length/col),sitios=[];
   for(let i=0;i<fil;i++)for(let j=0;j<col;j++)sitios.push([(j+.5+az(-.36,.36))/col,(i+.5+az(-.34,.34))/fil]);
   for(let i=sitios.length-1;i>0;i--){const j=Math.floor(az(0,i+1));[sitios[i],sitios[j]]=[sitios[j],sitios[i]]}
   // los de fuera del papel, para las primeras filas: se ven volar hacia dentro
   const pos=figs.map(f=>{const r=f.querySelector('.vuela').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
   const orden=figs.map((_,i)=>i).sort((a,b)=>(Math.round((pos[a][1]-pos[b][1])/8)||0)*1e4+(pos[a][0]-pos[b][0])+az(-90,90)*k);
   orden.forEach((i,n)=>{
     const [sx,sy]=sitios[n],x=(M.left+sx*M.width-pos[i][0])/k,px=estrecha?az(26,46):az(54,102),y=(M.top+px*.62+sy*(M.height-px*1.24)-pos[i][1])/k;
     const alto=px/(139*k),giro=az(-24,24),t0=420+(DUR-VUELO-420)*Math.pow(n/64,.92)*.985,fase=az(0,6.28);
     const largo=Math.hypot(x,y),cx=-y/largo*az(-.16,.16)*largo,cy=x/largo*az(-.16,.16)*largo;
     const N=72,kf=[];
     for(let q=0;q<=N;q++){
       const t=q/N*DUR,u=suave((t-t0)/VUELO),z=1-u,arco=Math.sin(Math.PI*u);
       const fx=Math.sin(fase+t/1300)*5/k*z,fy=Math.cos(fase*1.7+t/1100)*6/k*z;
       kf.push({transform:`translate3d(${(x*z+cx*arco+fx).toFixed(1)}px,${(y*z+cy*arco+fy).toFixed(1)}px,0) rotate(${(giro*z).toFixed(2)}deg) scale(${(1+(alto-1)*z+arco*.35).toFixed(3)})`});
     }
     const v=figs[i].querySelector('.vuela'),op={duration:DUR,fill:'both',easing:'linear'};
     an.push(v.animate(kf,op),
       v.querySelector('.fotillo').animate([{opacity:1},{opacity:1,offset:Math.min(.98,(t0+VUELO*.72)/DUR)},{opacity:0,offset:Math.min(.99,(t0+VUELO)/DUR)},{opacity:0}],op),
       figs[i].querySelector('figcaption').animate([{opacity:0},{opacity:1}],{duration:420,delay:t0+VUELO*.86,fill:'both'}));
   });
   const S=[[0,-1],[1,0],[0,1],[-1,0]];
   listones.forEach((l,i)=>an.push(l.animate([{opacity:0,transform:`translate3d(${S[i][0]*70}px,${S[i][1]*70}px,0)`},{opacity:1,offset:.35},{opacity:1,transform:'none'}],{duration:950,delay:DUR-60+(i%2)*110,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'})));
   an.push(brillo.animate([{opacity:0,transform:'translate3d(-70%,0,0)'},{opacity:1,offset:.3},{opacity:0,transform:'translate3d(70%,0,0)'}],{duration:1500,delay:DUR+820,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'}));
   an.push(marco.querySelector('.marco-entero').animate([{opacity:0},{opacity:1}],{duration:450,delay:DUR+900,fill:'both'}));
   an.forEach(a=>a.pause());
 }
 function termina(){if(hecho)return;hecho=true;an.forEach(a=>a.cancel());an=[];mesa.classList.remove('montando');mesa.classList.add('hecha')}
 async function empieza(){
   prepara();
   const fotos=Promise.all(figs.map(f=>{const i=f.querySelector('img');i.loading='eager';return i.decode().catch(()=>{})}));
   await Promise.race([fotos,new Promise(r=>setTimeout(r,2500))]);if(hecho)return;
   const ini=document.timeline.currentTime;an.forEach(a=>{a.play();a.startTime=ini+30});
   Promise.all(an.map(a=>a.finished)).then(termina).catch(()=>{});
 }
 window.terminaMontaje=termina;                                 // al ampliar la orla se enseña ya acabada
 const cerca=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){cerca.disconnect();figs.forEach(f=>f.querySelector('img').loading='eager');requestAnimationFrame(prepara)}},{rootMargin:'700px 0px'});cerca.observe(mesa);
 const ve=new IntersectionObserver(e=>{if(e.some(x=>x.intersectionRatio>=.55)){ve.disconnect();empieza()}},{threshold:[.55]});ve.observe(marco);
 let ancho=innerWidth;addEventListener('resize',()=>{if(innerWidth!==ancho){ancho=innerWidth;if(listo)termina()}});
 addEventListener('beforeprint',termina);
})();
