(()=>{const select=s=>document.querySelector(s);
const menu = select('#menu');
const nav = select('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) setMenu(false); });
matchMedia('(max-width:800px)').addEventListener('change', () => setMenu(false));
const articles=
[["One Windows path, two filenames", "windows-filestore.html", "Case study", "PyTorch #210349 \u00b7 Draft"], ["What should survive a failed batch write?", "batch-writes.html", "Case study", "AWS Boto3 #4893 \u00b7 Draft"], ["Did the forecast earn its confidence?", "calibration.html", "Case study", "Macro Brief Agent #5 \u00b7 Merged"], ["Reporting leakage without showing records", "overlap.html", "Case study", "ML Failure Lab #152 \u00b7 Merged"], ["Why my phishing detector fell from 99% to 50%", "phishing.html", "Note", "Model evaluation"], ["What 700 simulated queues taught me about testing", "queue-simulation.html", "Note", "Simulation"], ["The filename test that passed with the wrong file", "windows-paths.html", "Note", "Systems"], ["What did the model know about this person?", "group-leakage.html", "Note", "ML research"], ["Three lessons from open-source reviews", "review-lessons.html", "Note", "Open source"]];
const root=document.documentElement,theme=select('#theme'),finder=select('#finder'),query=select('#query'),results=select('#results'),fast=select('#fast'),header=select('header');
function apply(){
 const light=root.classList.contains('light');
 theme.title='Switch to '+(light?'dark':'light')+' mode';
 theme.setAttribute('aria-label',theme.title);
 theme.innerHTML='<svg viewBox="0 0 24 24">'+(light?'<path d="M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')+'</svg>';
 select('[name="theme-color"]').content=light?'#faf6ef':'#10100f';
}
theme.onclick=()=>{root.classList.toggle('light');apply();try{localStorage.theme=root.classList.contains('light')?'light':'dark'}catch{}};
apply();
if(!/Mac|iPhone|iPad/.test(navigator.platform))fast.querySelector('span').textContent='Ctrl K';
const home=!!select('#projects'),prefix=home?'':'/';
const sections=[...nav.querySelectorAll('a')].map(a=>[a,select(a.hash)]);
function follow(){
 header.classList.toggle('stuck',scrollY>20);
 if(!home)return;
 const active=sections.filter(([,s])=>s.getBoundingClientRect().top<=innerHeight*.35).pop();
 for(const [a] of sections)a.classList.toggle('current',scrollY+innerHeight>=root.scrollHeight-2?a.hash==='#contact':active?.[0]===a);
}
follow();addEventListener('scroll',follow,{passive:true});
const actions=[
 ['Interactive playground',prefix+'#playground','Explore','experiments'],
 ['GitHub activity',prefix+'#opensource','Explore','dashboard pull requests open source'],
 ['Selected work',prefix+'#projects','Explore','projects'],
 ['PhishGuard',prefix+'#phishguard','Project','phishing security'],
 ['One adapter, two names','lora-aliases.html','Case study','Superlinked sie 1519 LoRA inference'],
 ['Microsoft FLAML #1781','https://github.com/microsoft/FLAML/pull/1781','Merged PR','BERT AutoML'],
 ['Ads Ranking Pipeline #13','https://github.com/HridaySainathuni/ads-ranking-pipeline/pull/13','Merged PR','off-policy'],
 ['CSPGen #61','https://github.com/cspgen/cspgen/pull/61','Merged PR','graphs'],
 ['DriftGuard','https://github.com/bhumika-231206/DriftGuard','Project','monitoring'],
 ['ML Research Lab','https://github.com/bhumika-231206/ml-research-lab','Project','benchmarks'],
 ['Engineering case studies',prefix+'#studies','Explore','contributions'],
 ['Engineering notes',prefix+'#notes','Explore'],
 ['QueueLess',prefix+'#lab-queue','Experiment','queue simulation'],
 ['OpenSource Compass',prefix+'#lab-compass','Experiment','score'],
 ['Data leakage',prefix+'#lab-leakage','Experiment','ml research lab'],
 ['Download résumé',()=>select('.resume').click(),'PDF','resume cv'],
 ['Contact Bhumika',prefix+'#contact','Explore','email'],
 ['GitHub profile','https://github.com/bhumika-231206','External'],
 ['LinkedIn','https://www.linkedin.com/in/bhumika-gupta-6668a4380/','External'],
 ['About me',prefix+'#about','Explore','experience education'],
 ['Toggle theme',()=>theme.click(),'Action','light dark mode'],
 ...articles];
let hits=[],at=0;
function run(i){
 if(!hits[i])return;
 const action=hits[i][1];finder.close();
 if(typeof action==='function')return action();
 if(action.startsWith('#')){
  location.hash=action;
  const target=select(action);(target.closest('#playground')||target).scrollIntoView();
 }else if(action.startsWith('https'))window.open(action,'_blank','noopener,noreferrer');
 else location.href=action;
}
function highlight(i){
 if(!hits.length)return;
 at=(i+hits.length)%hits.length;
 [...results.children].forEach((b,k)=>b.classList.toggle('active',k===at));
 results.children[at].scrollIntoView({block:'nearest',behavior:'instant'});
 select('#hint').textContent=(at+1)+' of '+hits.length+' · '+hits[at][0]+' · Enter to open';
}
function search(){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 hits=actions.filter(([label,,kind,tags])=>norm(query.value).trim().split(/\s+/).every(token=>norm([label,kind,tags].join(' ')).includes(token)));
 results.replaceChildren(...hits.map(([label,,kind],i)=>{
  const b=document.createElement('button'),k=document.createElement('small');
  b.textContent=label;k.textContent=kind;b.append(k);b.onclick=()=>run(i);b.onfocus=()=>highlight(i);return b
 }));
 if(!hits.length)select('#hint').textContent='No matches. Try “GitHub” or “resume”.';
 highlight(0);
}
query.oninput=search;
fast.onclick=()=>{setMenu(false);query.value='';finder.showModal();query.focus();search()};
select('#esc').onclick=()=>finder.close();
finder.onclick=e=>{if(e.target===finder)finder.close()};
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();
  if(finder.open)return finder.close();
  select('#study[open]')?.close();fast.click();
 }else if(finder.open){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();query.focus();highlight(at+(e.key==='ArrowDown'?1:-1))}
  if(e.key==='Enter'&&document.activeElement===query){e.preventDefault();run(at)}
 }
});
const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)'),halo=select('#halo');
const moving=()=>fine.matches&&!root.classList.contains('motion-off');
if(home){
 const targets=[...document.querySelectorAll('.panel,.primary,.resume')];
 function reset(el){el.style.rotate='';el.style.translate=''}
 for(const el of targets){
  el.onpointermove=e=>{
   if(!moving())return;
   const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   if(el.matches('.panel'))el.style.rotate=[-y,x,0,Math.hypot(x,y)*7+'deg'].join(' ');
   else el.style.translate=x*9+'px '+y*8+'px';
  };
  el.onpointerleave=()=>reset(el);
 }
 addEventListener('pointermove',e=>{if(moving()){halo.style.setProperty('--x',e.clientX+'px');halo.style.setProperty('--y',e.clientY+'px')}},{passive:true});
 addEventListener('portfolio-motion',()=>{targets.forEach(reset);halo.hidden=!moving()});
}
})();
