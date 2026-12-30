// Native scrolling stays in charge. The animation frame only samples the
// viewport when the page moves or a layout change moves a section.
(() => {
 const root = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const compact = matchMedia('(max-width: 800px)');
 const get = selector => document.querySelector(selector);
 const all = selector => Array.from(document.querySelectorAll(selector));
 const clamp = n => Math.max(0,Math.min(1,n));
 const progress = get('.reading-progress');
 const orbit = get('.orbits');
 const artwork = get('.art');
 const panels = all('.panel');
 const contributions = all('.changes a');
 const wave = get('.flow');
 const paths = all('.flow path');
 const reveal = all('.paper, .bench, .dashboard, .note-list a, .panel, .project, .split > div:first-child, .changes a, .bio > div, #contact h2, #contact p, .email, .branch');
 let frame = 0, enabled = false, lastWave = -1, lastTravel = -1;
 let observer, graphics, rearm;
 const ease = t => 1 - (1 - t) ** 3;
 
 // Rewind a reveal only after the visitor has scrolled back well above it.
 // Visible text never waits on JavaScript and direct keyboard jumps stay usable.
 function observe() {
   observer?.disconnect();
   rearm?.disconnect();
   graphics?.disconnect();
   if (!enabled || !('IntersectionObserver' in window)) return;
   const enter = entries=>{
     for (const {target,isIntersecting} of entries) {
       if (!isIntersecting || target.classList.contains('entered')) continue;
       target.classList.add('entered');
       if (!target.matches(':focus-within')) target.classList.add('reveal');
     }
   };
   observer = new IntersectionObserver(enter);
   // The charts sit inside a padded frame. Wait for that frame to clear the fold.
   graphics = new IntersectionObserver(enter, {threshold:0,rootMargin:'0px 0px -110px 0px'});
   rearm = new IntersectionObserver(entries=>{
     for(const {target,isIntersecting,boundingClientRect:box} of entries) {
       if(!isIntersecting && box.top>innerHeight+90) target.classList.remove('reveal','entered');
     }
   }, {rootMargin:'0px 0px 110px 0px'});
   for (const el of reveal) {
     const chart = el.matches('.panel');
     if(el.getBoundingClientRect().top < innerHeight - (chart?145:5)) el.classList.add('entered');
     (chart ? graphics : observer).observe(el);
     rearm.observe(el);
   }
 }
 // Animate the Bézier control points with the viewport, not a repeating timer.
 function shapeWave(phase) {
   if (phase === lastWave) return;
   lastWave = phase;
   const angle = (1-phase)*Math.PI;
   paths.forEach((path,i) => {
     const t = i/(paths.length-1);
     const twist = Math.sin(angle)*Math.cos(3*t + angle)*85;
     const lift = (1-phase)*105;
     path.setAttribute('d', 'M -30 '+(318-138*t+lift)+
       ' C 178 '+(91+159*t+twist)+' 202 '+(43+339*t+lift)+' 400 '+(180+102*t-twist)+
       ' S 640 '+(458-460*t+twist)+' 832 '+(202-208*t+lift));
   });
 }
 function update() {
   frame = 0;
   if (!enabled) return;
   const h=innerHeight;
   const range=Math.max(1,root.scrollHeight-h);
   const scroll=clamp(scrollY/range);
   const hero=artwork.getBoundingClientRect();
   const previews=panels.map(el=>el.getBoundingClientRect());
   const rows=contributions.map(el=>el.getBoundingClientRect());
   const footer=wave.getBoundingClientRect();
   const narrow=compact.matches;
   progress.style.transform='scaleX('+scroll+')';
   const travel=clamp(-hero.top/Math.max(1,hero.height));
   if (travel !== lastTravel) {
     lastTravel=travel;
     orbit.style.transform='translateY('+(travel*8)+'%) rotate('+(-travel*42)+'deg) scale('+(1-.1*travel)+')';
     window.dispatchEvent(new CustomEvent('portfolio-travel',{detail:travel}));
   }
   previews.forEach(({top,bottom,height},i)=>{
     if(bottom<0||top>h) return;
     const position = clamp((h-top)/(h+height));
     const direction=i%2===0?1:-1;
     const drift=(position-.5)*direction;
     panels[i].style.setProperty('--drift',(drift*(narrow?20:34)).toFixed(2)+'px');
     panels[i].style.setProperty('--twist',(drift*17).toFixed(2)+'deg');
   });
   rows.forEach(({top,height},i)=>{
     const amount = clamp((h*.73-top)/height);
     contributions[i].style.setProperty('--trail',Math.round(amount*100)+'%');
     contributions[i].classList.toggle('passed', amount>.07);
   });
   if(footer.top<h && footer.bottom>0) {
     const phase=clamp((h-footer.top)/Math.max(1,Math.min(h*.65,range-scrollY+h-footer.top)));
     shapeWave(Math.round(phase*250)/250);
     wave.style.setProperty('--unfold',ease(phase).toFixed(3));
   }
 }
 function schedule(){
   if(enabled && !frame) frame=requestAnimationFrame(update);
 }
 function setup() {
   enabled = !reduced.matches && !root.classList.contains('motion-off');
   root.classList.toggle('scroll-effects',enabled);
   reveal.forEach(el=>el.classList.remove('reveal','entered'));
   lastTravel=-1;
   if(!enabled){
     orbit.style.transform='';
     shapeWave(1);
   }
   observe();
   schedule();
 }
 all('.branch path').forEach(el=>el.setAttribute('pathLength','1'));
 all('.branch circle').forEach(el=>el.style.setProperty('--delay',Math.round(900*Number(el.getAttribute('cx'))/400)+'ms'));
 document.addEventListener('focusin',event=>{
   // A tab stop should be instantly visible and should not replay on blur.
   if(event.target.matches(':focus-visible')){
     for(const el of reveal) if(el.contains(event.target)) el.classList.remove('reveal');
   }
 });
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 window.addEventListener('pageshow',schedule);
 window.addEventListener('portfolio-motion',setup);
 reduced.addEventListener('change',setup);
 if('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
 setup();
})();
