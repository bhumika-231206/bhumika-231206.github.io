// The still print stays at the top. As it recedes, a folded, articulated
// version takes over. Each wing pivots around its crease in three dimensions.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const find = s => document.querySelector(s);
  const home = find('.voyage'), print = find('.launch'), landing = find('#field');
  const layer = document.createElement('div');
  layer.className = 'crane-flight';
  layer.setAttribute('aria-hidden', 'true');
  layer.hidden = true;
  layer.innerHTML = '<svg><path/></svg><canvas width="480" height="480"></canvas>';
  const trail = layer.querySelector('path'), paper = layer.querySelector('canvas');
  const ctx = paper.getContext('2d');
  if (!ctx) return;
  document.body.append(layer);
  const {sin,cos,PI,min,max,abs} = Math;
  const limit = n => min(1,max(0,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = x => { const t=limit(x); return t*t*(3-2*t) };
  const grain = document.createElement('canvas');
  grain.width=grain.height=96;
  const ink=grain.getContext('2d');
  for(let i=0;i<3600;i++){
    ink.fillStyle=i%2?'#fff4cd20':'#58210a27';
    ink.fillRect(Math.random()*96,Math.random()*96,1.6,1.2);
  }
  const texture=ctx.createPattern(grain,'repeat');
  const size=paper.width, span=2200;
  function render(yaw, tilt, flap) {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,size,size);
    ctx.translate(size/2,size/2);
    ctx.scale(size/span,size/span);
    ctx.rotate(tilt);
    const cy=cos(yaw),sy=sin(yaw);
    function project(x,y,z=0){
      x-=701; y-=561;
      const k=1/(1-(-x*sy+z*cy)/12000);
      return [(x*cy+z*sy)*k,y*k];
    }
    function face(light,shadow,...points){
      const a=points[0],b=points[points.length-1];
      const wash=ctx.createLinearGradient(...a,...b);
      wash.addColorStop(0,light);
      wash.addColorStop(1,shadow);
      ctx.beginPath();ctx.moveTo(...a);
      for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
      ctx.closePath();
      ctx.fillStyle=wash;ctx.fill();
      ctx.lineWidth=2.3;ctx.strokeStyle=wash;ctx.stroke();
      ctx.fillStyle=texture;ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle='#ffd39861';ctx.stroke();
    }
    const chest=project(379,862),back=project(830,575),crest=project(628,435);
    const seam=project(492,661,68),fold=project(379,548,-26);
    const tail=project(1384,158),tailFold=project(987,491,41);
    // Rotate rigid facets around the line joining the wing roots.
    function wing(side){
      const far=side<0;
      const a=far?fold:seam, b=far?crest:back;
      const angle=side*flap, c=cos(angle),s=sin(angle);
      const axis=far?-.425:-.25,ux=cos(axis),uy=sin(axis);
      function hinged(x,y,z){
        const dx=x-(far?379:492),dy=y-(far?548:661);
        const v=dy*ux-dx*uy, d=z-(far?-26:68);
        const change=v*(c-1)-d*s;
        return project(x-uy*change,y+ux*change,z+v*s+d*(c-1));
      }
      const tip=far?hinged(322,8,-665):hinged(1331,1100,756);
      const ridge=far?hinged(730,421,-175):hinged(920,655,276);
      const lip=far?hinged(304,475,-225):hinged(605,842,288);
      face("#e07328","#9b350b",a,ridge,b);
      face("#fbe1b3","#dd985e",tip,a,lip);
      face('#f7ad68','#b34917',tip,ridge,a);
    }
    // Draw back-to-front. The head and pointed tail stay rigid on each beat.
    wing(cy>=0?-1:1);
    face('#ffc27b','#7a2507',tail,project(921,581),chest);
    face('#a44012','#da752e',back,tailFold,tail);
    face('#ffb767','#772605',crest,back,chest);
    face('#863009','#e98940',chest,project(691,865),back);
    const crown=project(144,259),beak=project(13,452),chin=project(149,323),neck=project(202,303);
    face('#ec8641','#602006',crown,neck,fold,chest);
    face('#aa481c','#e88b45',chin,fold,chest);
    face('#ffc47c','#ae4415',beak,crown,neck);
    face('#4c1808','#c9672e',chin,beak,neck);
    face('#e2823c','#6c2205',crest,fold,chest);
    face('#ffc684','#7e2805',seam,chest,crest);
    face('#f4aa6d','#b74713',back,crest,seam);
    wing(cy>=0?1:-1);
  }

  // A crossing tracks a real band of whitespace in document coordinates.
  // Between crossings, the crane banks in the outside margins.
  const zones = ['#about','#projects','.cards article:nth-child(2)',
    '.cards article:nth-child(3)','#opensource .roomy','#studies','#playground','#notes'].map(find);
  let route, dirty=true, enabled=false, frame=0, lastTime=0, previousY=0;
  let phase=0, energy=0, tail=[],lastPaint=0;
  const position=el=>{const box=el.getBoundingClientRect();return {x:box.left,y:box.top+scrollY,w:box.width,h:box.height}};
  function measure(){
    const w=root.clientWidth,h=innerHeight,end=max(1,root.scrollHeight-h);
    const box=position(home), target=position(landing);
    const margin=position(find('#about')).x;
    const edge=min(88,margin*.84), small=w<741;
    const sideSize=min(78,max(20,margin*.82));
    const stops=zones.map(el=>{
      const top=position(el).y;
      const pad=parseFloat(getComputedStyle(el).paddingTop);
      // Article boundaries have padding both above and below the dividing line.
      const mid=el.matches('article') ? top : top+pad*.48;
      return {mid,center:mid-h*.52,pad};
    });
    // Long pages and landscape screens can have substantially different heights.
    const startY=box.y+box.h*.395;
    const startX=box.x+box.w*.505;
    const first=max(1,min(stops[0].center*.56,h*.4));
    const dockY=min(end+h-72,max(end+94,target.y+target.h*.13));
    const dockX=target.x+target.w*.861;
    const dockSize=min(96,target.w*.18);
    const dockStart=max(0,end-min(440,h*.44));
    const visible=stops.filter(p=>p.center>first+46 && p.center<dockStart-52);
    // Finish on the right, even if a tall viewport hides a crossing.
    if(visible.length%2)visible.splice(min(2,visible.length-1),1);
    const crossings=visible.map(({center,mid,pad},i)=>{
      const before=i ? visible[i-1].center : first;
      const after=visible[i+1]?.center??dockStart;
      const half=min(h*.235,(center-before)*(i ? .36 : .65),(after-center)*.36);
      return {start:center-half,finish:center+half,mid,pad};
    });
    route={w,h,end,startX,startY,first,edge,margin,sideSize,small,
      startSize:box.w*.71,dockX,dockY,dockStart,dockSize,crossings};
    dirty=false;
  }
  function sample(y){
    const {w,h,startX,startY,first,edge,margin,sideSize,startSize,dockStart,
      dockX,dockY,dockSize,end,crossings,small}=route;
    const bank=min(margin*.055,7);
    const side=right=>right?w-edge*.59:edge*.59;
    const rightPos=side(true),exposed=min(startY,h*.65);
    const firstY=max(86,min(h*.65,exposed-first*.15));
    if(y<first){
      const t=limit(y/first), depart=smooth(t);
      const x=mix(startX,rightPos,smooth(t**1.3));
      const v=mix(startY,firstY,depart)-sin(PI*t)*min(80,h*.09);
      const width=mix(startSize,sideSize,1-(1-t)**2.15);
      return {x,v,width,yaw:PI*smooth((t-.54)/.43),tilt:.14*(1-smooth((t-.54)/.46)),lift:t};
    }
    let right=true,prev=first,v0=firstY;
    for(const {start,finish,mid,pad} of crossings){
      if(y<start)break;
      if(y<=finish){
        const t=limit((y-start)/(finish-start)),u=smooth(t);
        const arc=sin(PI*t)**2,dir=right?1:-1;
        const x=mix(side(right),side(!right),u);
        const v=mid-y-sin(2*PI*t)*min(pad*.12,12);
        const width=mix(sideSize,min(small?53:97,pad*1.04),arc);
        return {x,v,width,yaw:right?0:PI,tilt:dir*(.11+.18*cos(PI*t))*sin(PI*t),lift:1};
      }
      prev=finish;v0=mid-finish;right=!right;
    }
    const next=crossings.find(c=>c.start>y);
    const until=next?.start??dockStart;
    const v1=next?next.mid-next.start:h*.56;
    const t=limit((y-prev)/max(1,until-prev));
    const dir=right?1:-1;
    const arc=sin(PI*t)**2;
    const x=side(right)+dir*bank*arc;
    const v=mix(v0,v1,smooth(t))+arc*sin(2*PI*t)*min(54,h*.075);
    const turn=right?PI:0;
    const yaw=mix(turn,PI-turn,smooth((t-.23)/.54));
    if(y<dockStart)return {x,v,yaw,width:sideSize*(1-.21*abs(sin(yaw))),tilt:dir*.24*sin(2*PI*t),lift:1};
    const d=limit((y-dockStart)/max(1,end-dockStart)),lock=smooth(d);
    const approach=small?smooth((d-.65)/.35):lock;
    return {x:mix(x,dockX,approach),v:mix(v,dockY-end,lock)-sin(PI*d)*min(small?12:65,h*.07),
      yaw:mix(PI-turn,0,lock),tilt:.14*lock+.25*sin(PI*d),width:mix(sideSize,dockSize,approach),lift:1,lock};
  }

  // The dotted wake uses recent screen positions, discarded on jumps or resize.
  function wake(x,y,now,alpha){
    const last=tail[tail.length-1];
    const step=last?Math.hypot(last.x-x,last.y-y):0;
    if(step>route.w*.28)tail=[];
    if(!tail.length||step>3)tail.push({x,y,now});
    while(tail.length && now-tail[0].now>240)tail.shift();
    const length=tail.length;
    if(length<2){trail.removeAttribute('d');return}
    const recent=tail.slice(-10);
    trail.setAttribute('d',recent.map(({x,y},i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' '));
    trail.style.opacity=String(alpha*.61*limit((now-recent[0].now)/105)*limit((240-now+recent.at(-1).now)/125));
  }
  function paint(now){
    frame=0;
    if(!enabled||document.hidden)return;
    if(dirty)measure();
    const y=min(route.end,max(0,scrollY));
    const dy=abs(y-previousY);
    const dt=min(64,max(1,now-lastTime));
    previousY=y;lastTime=now;
    const state=sample(y);
    const {x,v,width,yaw,tilt,lift,lock=0}=state;
    const blend=smooth((lift-.40)/.12);
    if(lift<1){
      print.style.setProperty('--float',(-1.6*(1-smooth(lift/.38)))+'%');
      print.style.transform='translate3d('+(x-route.startX)+'px,'+(v+y-route.startY)+'px,0) scale('+(width/route.startSize)+')';
      home.style.setProperty('--scraps',String(.87*(1-smooth(lift))));
    }else{
      print.style.transform='';
      home.style.setProperty('--scraps','0');
    }
    print.style.opacity=String(min(1,2*(1-blend)));
    layer.hidden=blend===0;
    if(!blend){energy=phase=0;tail=[];return}
    energy=max(energy*Math.exp(-dt/320),limit(dy*1.6/dt));
    const awake=energy*(1-lock)*smooth((lift-.52)/.22);
    phase+=dt*.012;
    const flap=awake*.52*sin(phase);
    const cy=v+awake*min(width*.066,5)*cos(phase);
    const pixels=width*span/1402;
    paper.style.transform='translate3d('+(x-pixels/2)+'px,'+(cy-pixels/2)+'px,0) scale('+pixels/size+')';
    paper.style.opacity=String(min(1,2*blend));
    if(now-lastPaint>=24||dy||energy<.015){
      render(yaw,tilt,flap);lastPaint=now;
    }
    wake(x,cy,now,blend*(1-lock));
    if(energy>.012||tail.length>1)schedule();
  }
  function schedule(){if(enabled&&!frame)frame=requestAnimationFrame(paint)}
  function resize(){dirty=true;tail=[];schedule()}
  function setup(){
    enabled=!reduce.matches&&!root.classList.contains('motion-off');
    root.classList.toggle('flying',enabled);
    if(!enabled){
      cancelAnimationFrame(frame);frame=0;layer.hidden=true;
      print.style.transform=print.style.opacity='';
      home.style.removeProperty('--scraps');
      print.style.removeProperty('--float');
      energy=phase=0;tail=[];
    }else{
      previousY=scrollY;
      resize();
    }
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',resize);
  addEventListener('pageshow',resize);
  addEventListener('portfolio-motion',setup);
  document.addEventListener('visibilitychange',resize);
  reduce.addEventListener('change',setup);
  if(window.ResizeObserver){
    const observer=new ResizeObserver(resize);
    [home,document.body,landing,...zones].forEach(el=>observer.observe(el));
  }
  document.fonts.ready.then(resize);
  setup();
})();
