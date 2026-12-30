(()=>{
// Ordered by queue length. Published examples, no interpolation between distinct arrival states.
const states=[["Quiet afternoon",0,1,3,"15:00",0],["Normal weekday",2,2,3,"12:00",3.037489652633667],["Weekend",3,3,3,"13:00",5.273111343383789],["Understaffing",4,2,2,"12:00",7.3341240882873535],["Counter breakdown",5,2,2,"12:30",9.06969928741455],["Lunch rush",6,3,3,"12:15",8.858383178710938],["Arrival burst",8,3,3,"12:05",9.340065956115723]];
const $=id=>document.getElementById(id), tabs=[...document.querySelectorAll('#experiments button')];
function switchTo(i){
 tabs.forEach((b,j)=>{ b.setAttribute('aria-pressed',i===j); $(b.dataset.view).hidden=i!==j });
}
tabs.forEach((b,i)=>b.onclick=()=>switchTo(i));
function route(){
 const i=tabs.findIndex(b=>b.dataset.view===location.hash.slice(1));
 if(i>=0){switchTo(i);$('playground').scrollIntoView()}
}
window.addEventListener('hashchange',route);
document.querySelectorAll('a[href*="#lab-"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()});
route();
function queue(){
 const i=+$('length').value,[name,n,busy,total,time,wait]=states[i];
 $('scenario').textContent=name;
 $('people').textContent=n+' waiting';
 $('length').setAttribute('aria-valuetext',n+' waiting, '+name);
 $('situation').textContent=time+' UTC · '+busy+' of '+total+' counters busy';
 $('wait').textContent=wait.toFixed(2);
 $('qplot').replaceChildren(...states.map(([label,len,,, ,v],j)=>{
   const b=document.createElement('button');
   b.setAttribute('aria-pressed',i===j);
   b.title=label+' · '+v.toFixed(2)+' min';
   b.setAttribute('aria-label',len+' waiting, '+b.title);
   b.innerHTML='<i style="height:'+Math.max(2,v*8.05)+'%"></i>'+len;
   b.onclick=()=>{$('length').value=j;queue();$('qplot').children[j].focus({preventScroll:true})};
   return b;
 }));
}
$('length').oninput=queue;queue();
function compass(){
 // Discovery v2 beginner score. Short example has 12 characters. Detailed one has actionable steps.
 const comments=+$('comments').value;
 $('count').textContent=comments;
 const pts=[$('labelled').checked?35:8,$('free').checked?20:5,$('steps').checked?25:5,comments<=5?15:comments<=20?8:2,comments<=10?5:2];
 $('score').textContent=pts.reduce((x,y)=>x+y,0);
 $('points').innerHTML=['Labels','Assignment','Clarity','Discussion','Scope'].map((label,i)=>'<div>'+label+'<i><b style="width:'+100*pts[i]/[35,20,25,15,5][i]+'%"></b></i>'+pts[i]+'/'+[35,20,25,15,5][i]+'</div>').join('');
}
$('settings').oninput=compass;compass();
function split(){
 // Eight fictional people with two observations each. Memorize training labels, default to class 0.
 const byGroup=$('grouped').checked;
 const rows=Array.from({length:16},(_,i)=>({id:i%8,y:i%2,train:byGroup?i%8<4:i<8}));
 const lookup=new Map(rows.filter(x=>x.train).map(x=>[x.id,x.y]));
 const test=rows.filter(x=>!x.train);
 const right=test.filter(x=>(lookup.get(x.id)??0)===x.y).length;
 $('accuracy').textContent=right/test.length*100+'%';
 $('match').textContent=right+' of 8 correct · '+new Set(test.filter(x=>lookup.has(x.id)).map(x=>x.id)).size+' shared IDs';
 for(const train of [true,false]){
  $(train?'train':'test').innerHTML=rows.filter(x=>x.train===train).map(x=>'<b class="'+(test.some(t=>t.id===x.id)&&lookup.has(x.id)?'same':'')+'">'+String.fromCharCode(65+x.id)+'</b>').join('');
 }
 $('explain').textContent=byGroup?'All four test IDs are new. The default guess gets half the labels right.':'Every test ID also appears in training. A lookup table gets a perfect score.';
}
$('strategies').onchange=split;split();
})();
