const select = selector => document.querySelector(selector);
const projects = {
  queue: {
    title: 'QueueLess', repo: 'QueueLess',
    demo: 'https://bhumika-231206.github.io/QueueLess/', label: 'Try scenarios',
    story: [
      'A line of ten people can move very differently depending on how many counters are open. I built a simulator to test how well a model could predict the next arrival’s wait under unfamiliar conditions.',
      'I generated 97,238 observations in 700 runs across 35 configurations. I kept entire configurations out of training and capped the target wait at 15 minutes.',
      'On those held-out simulations, XGBoost averaged 0.56 minutes of absolute error, compared with 1.05 for the historical baseline. The showcase lets you explore seven precomputed scenarios. Real-world accuracy remains untested.'
    ]
  },
  compass: {
    title: 'OpenSource Compass', repo: 'opensource-compass-v2',
    demo: 'https://opensource-compass-v2.onrender.com/', label: 'Open app',
    story: [
      'A “good first issue” can already have an assignee or months of inactivity. I wanted to see those details before investing time in a new codebase.',
      'I built a FastAPI service that ranks issues using explicit rules for labels, recent activity and availability. The React interface shows the evidence behind each score.',
      'I integrated GitHub OAuth with PKCE so contributors can save private notes and bookmarks in PostgreSQL. The app runs on Render and may take a moment to wake up.'
    ]
  },
  shield: {
    title: 'PhishGuard', repo: 'PhishGuard',
    demo: 'https://phishguard-bhumika-demo.expertcanal16.chatgpt.site/', label: 'View demo',
    story: [
      'I wanted to understand what a phishing detector could learn from a link without visiting the site. PhishGuard extracts 13 features from the URL itself, decodes QR codes locally and uses a separate text classifier for email.',
      'When I tested the original URL model on 19,656 held-out links from a second dataset, accuracy fell to 50.12%. A replacement random forest reached 81.89% on the same set and reduced the false positive rate from 100% to 17.82%.',
      'This retrospective comparison does not establish real-world reliability. The demo replays fixed examples, and a low score cannot guarantee that a link is safe.'
    ]
  }
};
const modal = select('#study');
document.querySelectorAll('[data-case]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.case;
    const item = projects[id];
    select('#case-title').textContent = item.title;
    const cover=select('#study .cover');
    cover.replaceChildren();
    if (id !== 'shield') {
      const image = new Image();
      image.src = id === 'queue' ? 'queueless.png' : 'compass.webp';
      image.alt = item.title + ' interface with sample data';
      cover.append(image);
    }
    select('#story').replaceChildren(...item.story.map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }));
    select('#code').href = 'https://github.com/bhumika-231206/' + item.repo;
    select('#demo').href = item.demo;
    select('#demo').textContent = item.label;
    select('#code').hidden = id === 'shield';
    modal.showModal();
    modal.scrollTop = 0;
  });
});
select('#close').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
let timer;
select('#copy').onclick = async () => {
  const email = select('.email a');
  const status = select('#feedback');
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(email.textContent);
    status.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    status.textContent = 'Email selected. Use Copy to save it.';
  }
  timer = setTimeout(() => { status.textContent = ''; }, 3500);
};

document.querySelectorAll('.tabs').forEach(group => {
 const panel=group.closest('.panel');
 const options=[...group.querySelectorAll('button')];
 options.forEach((button,index)=>button.addEventListener('click',()=>{
   options.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   if (panel.matches('.queue')) {
     panel.querySelectorAll('[data-num]').forEach(el=>{
       el.textContent=(Number(el.dataset.num)*(index?60:1)).toFixed(2)+(index?' sec':' min');
     });
   } else if (panel.matches('.compass')) {
     panel.querySelector('[data-taken]').hidden=!!index;
     panel.querySelector('.fine').textContent=(index?2:3)+' example issues';
   } else {
     const accuracy=index?'81.89%':'50.12%';
     panel.querySelector('.ring').style.setProperty('--percent',accuracy);
     panel.querySelector('.ring strong').textContent=accuracy;
   }
 }));
});

// Decorative line studies echo the particle paths without adding render loops.
function drawLines(host, width, height, count, pathFor, footer = false) {
 const svgNS = 'http://www.w3.org/2000/svg';
 const svg = document.createElementNS(svgNS, 'svg');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','contours');
 svg.setAttribute('viewBox', '0 0 '+width+' '+height);
 svg.setAttribute('preserveAspectRatio','none');
 for(let i=0; i<count; i++){
   const t=i/(count-1);
   const path=document.createElementNS(svgNS,'path');
   path.setAttribute('d',pathFor(t));
   path.setAttribute('opacity',.21+.61*Math.sin(t*Math.PI));
   if (footer) {
     path.setAttribute('stroke','hsl('+(20+15*t)+' 67% '+(60+21*t)+'%)');
     if(i%5===0) path.setAttribute('stroke-dasharray','1 6');
   }
   svg.appendChild(path);
 }
 host.prepend(svg);
}
const contours=[
 t=>'M -20 '+(25+142*t)+' C 150 '+(200-335*t)+' 220 '+(490-70*t)+' 380 '+(337-27*t)+' S 585 '+(28+172*t)+' 670 '+(55+220*t),
 t=>'M -35 '+(295+98*t)+' C 95 '+(312-106*t)+' 120 '+(-120+368*t)+' 329 '+(46+58*t)+' S 545 '+(280+186*t)+' 650 '+(125+212*t),
 t=>'M -20 '+(55+240*t)+' C 196 '+(40-71*t)+' 73 '+(567-244*t)+' 370 '+(351-79*t)+' S 546 '+(-131+302*t)+' 675 '+(13+98*t)
];
document.querySelectorAll('.panel').forEach((el,i)=>drawLines(el,600,400,27,contours[i]));
drawLines(select('.flow'),800,400,65,t=>
  'M -30 '+(318-138*t)+' C 178 '+(91+159*t)+' 202 '+(43+339*t)+' 400 '+(180+102*t)+
  ' S 640 '+(458-460*t)+' 832 '+(202-208*t),true);
