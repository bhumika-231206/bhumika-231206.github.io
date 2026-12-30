// Project a twisted tube along a lemniscate. Depth keeps the crossing distinct.
(() => {
 const canvas = document.querySelector('#field');
 const ctx = canvas.getContext('2d', {alpha:true});
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const button = document.querySelector('#motion');
 const reset = document.querySelector('#reset');
 const {sin,cos,PI,hypot,min,max} = Math;
 const turn=2*PI;
 const unit=([x,y,z])=>{const r=hypot(x,y,z);return [x/r,y/r,z/r]};
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 function curve(t){
   const q=1+.57*sin(t)**2;
   return [3.25*cos(t)/q,4.04*sin(t)*cos(t)/q,1.07*sin(t)];
 }
 const slices=548,sides=72;
 const points=[],stars=[],tracks=[[],[],[]];
 let seed=87;
 const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 for(let i=0;i<slices;i++){
   const t=i/slices*turn;
   const center=curve(t),end=curve(t+.001);
   const tangent=unit(end.map((x,i)=>x-center[i]));
   const u=unit(cross(tangent,[0,0,1])),v=cross(tangent,u);
   const twist=t*3+.32*sin(4*t);
   const radius=.545+.071*cos(4*t+.2);
   const onTube=(a,r)=>center.map((x,l)=>x+r*(u[l]*cos(a)+v[l]*sin(a)));
   tracks.forEach((path,j)=>path.push(onTube(twist+j*turn/3,radius+.085)));
   for(let j=0;j<sides;j++){
     const a=j/sides*turn+twist;
     const normal=u.map((k,l)=>k*cos(a)+v[l]*sin(a));
     const xyz=onTube(a,radius+.045*sin(3*(a-twist))+.03*cos(5*a-4*t));
     points.push(...xyz,...normal,(.8+.2*cos(4*a-t*5))*(.68+.32*rnd())*(j%6===0?1.65:1));
     if(rnd()<.066) stars.push(...onTube(a,radius+.09+1.35*rnd()**2),rnd());
   }
 }
 const data=new Float32Array(points);
 let width,height,scale,phi=0,theta=0,dragging=false,px,py;
 let target=0,hover=0,running=!motion.matches,visible=true,frame,prev=0,clock=0;
 const tones=[
   ['#621f08','#963210','#cc4e1a','#df652a','#ff9340','#ffb17b','#ffc697','#ffdec1','#fff'],
   ['#6f260c','#a24414','#e36127','#ee9046','#ffad60','#ffcb92','#ffe0bb','#fff0dd','#fff'],
   ['#6f2620','#93331f','#bb4e26','#db6c41','#f68a5b','#ffad80','#ffcba2','#ffe4d1','#fff']
 ];
 let travel=0;
 window.addEventListener('portfolio-travel',event=>{ travel=event.detail });
 function draw(){
   const X=theta+.074*sin(clock*.72)+.35*travel;
   const Y=phi+.09*sin(clock*.5)+hover-.42*travel;
   const Z=-.115+.027*sin(clock*.42)+.36*travel;
   const sx=sin(X),cx=cos(X),sy=sin(Y),cy=cos(Y),sz=sin(Z),cz=cos(Z);
   const a=cz*cy-sz*sx*sy,b=-sz*cx,c=cz*sy+sz*sx*cy;
   const d=sz*cy+cz*sx*sy,e=cz*cx,f=sz*sy-cz*sx*cy;
   const g=-cx*sy,h=sx,k=cx*cy;
   ctx.clearRect(0,0,width,height);
   ctx.globalCompositeOperation='lighter';
   const mx=width*.5,my=height*(.487+.075*travel);
   const zoom=scale*(1-.17*travel);
   const project=([x,y,z])=>{
      const depth=x*g+y*h+z*k;
      const s=zoom*(1+.026*depth);
      return [mx+(a*x+b*y+c*z)*s,my+(d*x+e*y+f*z)*s,depth];
   };
   ctx.fillStyle='#ffd6ac';
   for(let i=0;i<stars.length;i+=4){
      const x=stars[i],y=stars[i+1],z=stars[i+2],q=stars[i+3];
      const s=scale*(1+.026*(g*x+h*y+k*z))*(1+.36*travel*q),r=(q+.32)*scale*.018;
      ctx.globalAlpha=(.11+.52*q*q)*(.8+.2*sin(i+clock*1.5));
      ctx.fillRect(mx+(a*x+b*y+c*z)*s,my+(d*x+e*y+f*z)*s,r,r);
   }
   for(let j=0;j<slices;j++){
     const t=j*turn/slices;
     const glow=.84+.16*cos(3*t-clock*1.7);
     const tint=tones[cos(t)<-.32?0:cos(t)>.32?2:1];
     for(let i=j*sides*7;i<(j+1)*sides*7;i+=7){
       const x=data[i],y=data[i+1],z=data[i+2];
       const depth=x*g+y*h+z*k;
       const s=zoom*(1+.026*depth);
       const lx=x*a+y*b+z*c,ly=x*d+y*e+z*f;
       const nx=data[i+3],ny=data[i+4],nz=data[i+5];
       const normal=nx*g+ny*h+nz*k;
       const edge=1-Math.abs(normal);
       const lit=.42*(nx*a+ny*b+nz*c)-.87*(nx*d+ny*e+nz*f);
       const light=min(1,max(0,.41+.112*depth+.27*lit+.20*edge));
       const fade=1-.8*max(0,-sin(t))*max(0,1-Math.abs(lx)/1.42);
       ctx.fillStyle=tint[Math.floor(light*8.95)];
       ctx.globalAlpha=min(.98,(.32+.43*light+.2*edge)*data[i+6]*(normal<0?.44:1)*glow*fade);
       const r=(.016+.009*light)*s;
       ctx.fillRect(mx+lx*s,my+ly*s,r,r);
     }
   }
   // Three thin strands and moving lights trace the same closed path.
   tracks.forEach((line,j)=>{
     const pts=line.map(project);
     ctx.beginPath();
     for(const [x,y] of pts)ctx.lineTo(x,y);
     ctx.closePath();ctx.strokeStyle=['#ff986b','#ffbf82','#ff8e55'][j];
     ctx.globalAlpha=.48;ctx.lineWidth=.009*scale;ctx.stroke();
     const head=((clock*.094+j/3+.46*travel)%1)*slices;
     for(let t=0;t<33;t++){
       const n=(head-t+slices)%slices;
       const v=pts[Math.floor(n)],w=pts[(Math.floor(n)+1)%slices];
       const [x,y,z]=v.map((p,i)=>p+(w[i]-p)*(n%1));
       ctx.globalAlpha=min(1,(.8+.18*z)*(1-t/33)**2);
       ctx.fillStyle=t===0?'#fff':'#ffdeaa';
       ctx.beginPath();ctx.arc(x,y,scale*(t===0?.038:.013),0,turn);ctx.fill();
       if(t===0){
         const glow=ctx.createRadialGradient(x,y,0,x,y,scale*.2);
         glow.addColorStop(0,'#fff4df');glow.addColorStop(.2,'#f7783490');glow.addColorStop(1,'#ff653500');
         ctx.fillStyle=glow;ctx.fillRect(x-scale*.21,y-scale*.21,.42*scale,.42*scale);
       }
     }
   });
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 }
 function resize(){
   const factor=min(2,devicePixelRatio||1);
   width=canvas.width=Math.round(canvas.clientWidth*factor);
   height=canvas.height=Math.round(canvas.clientHeight*factor);
   scale=min(width/8.6,height/6);
   draw();
 }
 function tick(now){
   frame=0;
   if(!visible||!running||document.hidden)return;
   if(now-prev>38){
     clock+=min(.095,(now-prev)*.001);prev=now;
     hover+=(target-hover)*.09;
     draw();
   }
   play();
 }
 function play(){if(!frame&&running&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 function setRun(value){
   running=value;
   button.classList.toggle('paused',!running);
   button.title=running?'Pause page animations':'Play page animations';
   button.setAttribute('aria-label',running?'Pause animation':'Play animation');
   document.documentElement.classList.toggle('motion-off',!running);
   window.dispatchEvent(new Event('portfolio-motion'));
   play();
 }
 button.onclick=()=>setRun(!running);
 function orient(horizontal,vertical){
   phi=max(-.79,min(.79,phi+horizontal));
   theta=max(-.84,min(.84,theta+vertical));
   if(!running)draw();
 }
 function restore(){
   hover=target=theta=phi=clock=0;
   draw();
 }
 reset.onclick=restore;
 canvas.ondblclick=restore;
 canvas.onpointerdown=e=>{
   px=e.clientX;py=e.clientY;dragging=true;
   canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
   if(!dragging){target=(e.offsetX/canvas.clientWidth-.5)*.22;return}
   orient((e.clientX-px)*.007,(e.clientY-py)*.007);px=e.clientX;py=e.clientY;
 };
 canvas.onlostpointercapture=()=>{dragging=false};
 canvas.onpointerleave=()=>{target=0};
 canvas.onkeydown=e=>{
   if(e.key==='Home'){e.preventDefault();restore();return}
   if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();
   orient(e.key==='ArrowLeft'?-.14:e.key==='ArrowRight'?.14:0,e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0);
 };
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(canvas);
 document.addEventListener('visibilitychange',play);
 motion.addEventListener('change',e=>setRun(!e.matches));
 resize();setRun(running);
})();
