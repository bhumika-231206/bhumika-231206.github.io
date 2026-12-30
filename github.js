(()=>{
const $=id=>document.getElementById(id), name='bhumika-231206', key='bg.external.v1', day=86400000;
const date=d=>new Date(d).toISOString().slice(0,10);
const fmt=(d,year=false)=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
const synced=d=>new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST';
const repo=x=>x.url.split('/').slice(3,5).join('/');
const valid=x=>/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/.test(x.url)&&repo(x).split('/')[0].toLowerCase()!==name&&x.title&&Date.parse(x.created)&&['Open','Draft','Merged','Closed'].includes(x.status)&&(x.status!=='Merged'||Date.parse(x.merged));
let source,filter='All',selected='',page=0,busy=false,lastTry=0;
function timeline(){
 let rows=source.items.filter(x=>(filter==='All'||x.status===filter)&&(!selected||[x.created,x.merged].some(d=>d&&date(d)===selected)));
 // The merged view orders by acceptance date. A day selection can also match an opening.
 const event=x=>x.merged && (selected?date(x.merged)===selected:filter==='Merged') ? x.merged : x.created;
 rows.sort((a,b)=>Date.parse(event(b))-Date.parse(event(a)));
 const pages=Math.max(1,Math.ceil(rows.length/4));page=Math.min(page,pages-1);
 $('dayfilter').hidden=!selected;
 $('dayfilter').textContent=selected?fmt(selected,true)+' ×':'';
 $('feed').replaceChildren(...rows.slice(page*4,page*4+4).map(x=>{
   const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';
   const title=document.createElement('strong'),meta=document.createElement('small'),status=document.createElement('span');
   title.textContent=x.title;meta.textContent=repo(x)+' #'+x.url.split('/').pop()+' · '+(event(x)===x.merged?'Merged ':'Opened ')+fmt(event(x));
   status.textContent=x.status;status.className=x.status;
   a.append(meta,title,status);return a;
 }));
 if(!rows.length)$('feed').textContent='No matching pull requests. Try another filter.';
 $('pagination').textContent=(rows.length?1+page*4:0)+'–'+Math.min(rows.length,page*4+4)+' of '+rows.length;
 $('prev').disabled=page===0;$('next').disabled=page+1>=pages;
 for(const b of document.querySelectorAll('#filters button')) b.setAttribute('aria-pressed',b.textContent===filter);
 for(const b of document.querySelectorAll('#heat button')) b.setAttribute('aria-pressed',b.dataset.date===selected);
}
function render(data,mode){
 source=data;
 const merged=data.items.filter(x=>x.status==='Merged');
 $('merges').textContent=merged.length;
 $('repos').textContent=new Set(merged.map(x=>repo(x).toLowerCase())).size;
 $('sync').textContent=mode+' · '+synced(data.date);
 const counts={};
 for(const x of data.items){
  for(const d of [x.created,x.merged])if(d)counts[date(d)]=(counts[date(d)]||0)+1;
  const badge=document.querySelector('[data-pr="'+x.url+'"]');
  if(badge){badge.classList.toggle('draft',x.status!=='Merged');badge.innerHTML='<svg><use href="#'+(x.status==='Merged'?'merge':'draft')+'"/></svg>'+x.status}
 }
 const end=Date.parse(date(data.date)),start=end-((new Date(end).getUTCDay()+6)%7+15*7)*day;
 $('period').textContent=fmt(start)+' – '+fmt(end)+' · UTC';
 $('heat').replaceChildren(...Array.from({length:112},(_,i)=>{
   const t=start+i*day,d=date(t),n=counts[d]||0,cell=document.createElement(n?'button':'i');
   if(t>end){cell.style.visibility='hidden';return cell}
   cell.title=fmt(t,true)+' · '+n+(n===1?' event':' events');
   if(n){
    cell.dataset.date=d;cell.setAttribute('aria-label',cell.title);cell.dataset.level=Math.min(4,Math.ceil(Math.log2(n+1)));
    cell.onclick=()=>{selected=selected===d?'':d;filter='All';page=0;timeline()};
   }
   return cell;
 }));
 if(!counts[selected]||Date.parse(selected)<start)selected='';
 timeline();
}
async function search(signal){
 const all=[];let expected;
 for(let page=1;page<=10;page++){
  const query=new URLSearchParams({q:'is:pr author:'+name+' is:public -user:'+name,sort:'created',order:'desc',per_page:'100',page});
  const r=await fetch('https://api.github.com/search/issues?'+query,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!r.ok)throw Error('GitHub unavailable');
  const batch=await r.json();
  expected??=batch.total_count;
  if(!Number.isInteger(expected)||expected<1||expected>1000||batch.total_count!==expected||batch.incomplete_results!==false||!batch.items.length)throw Error('Incomplete search');
  for(const x of batch.items){
   if(x.user.login.toLowerCase()!==name||!x.pull_request||(!('merged_at' in x.pull_request)&&x.state==='closed'))throw Error('Missing data');
   const merged=x.pull_request.merged_at||null;
   all.push({url:x.html_url,title:x.title,created:x.created_at,merged,status:merged?'Merged':x.state==='closed'?'Closed':x.draft?'Draft':'Open'});
  }
  if(all.length>=expected)break;
 }
 if(all.length!==expected||new Set(all.map(x=>x.url)).size!==expected||!all.every(valid))throw Error('Partial response');
 return {items:all,date:new Date().toISOString()};
}
async function refresh(force=false){
 if(busy||(!force&&Date.now()-lastTry<900000))return;
 busy=true;lastTry=Date.now();$('refresh').disabled=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 $('sync').textContent='Checking GitHub…';
 try{
  const data=await search(controller.signal);
  render(data,'GitHub updated');
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
 }catch{
  $('sync').textContent=source?'GitHub unavailable · Saved '+synced(source.date):'Data unavailable. Try refreshing.';
 }finally{clearTimeout(timer);busy=false;$('refresh').disabled=false}
}
$('dayfilter').onclick=()=>{selected='';page=0;timeline()};
$('filters').onclick=e=>{if(source&&e.target.matches('button')){filter=e.target.textContent;page=0;timeline()}};
$('prev').onclick=()=>{page--;timeline()};$('next').onclick=()=>{page++;timeline()};
$('refresh').onclick=()=>refresh(true);
async function init(){
 let data,cached;
 try{data=await (await fetch('activity.json',{cache:'no-cache'})).json()}catch{}
 try{cached=JSON.parse(localStorage.getItem(key));
 if(cached?.items?.length&&cached.items.every(valid)&&Date.parse(cached.date)>=Date.parse(data?.date||'2000-01-01'))data=cached}catch{}
 if(data)render(data,'Saved');
 if(data===cached&&cached&&Date.now()-Date.parse(cached.date)<900000)lastTry=Date.parse(cached.date);
 refresh();setInterval(()=>{if(!document.hidden)refresh()},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
init();
})();
