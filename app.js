(function(){
const NS='http://www.w3.org/2000/svg';
const stage=document.getElementById('stage');
const slides=[...document.querySelectorAll('.slide')];
const bar=document.getElementById('progress'), num=document.getElementById('num');
let cur=-1;

/* ---------- escala 16:9 ---------- */
function fit(){
  const s=Math.min(innerWidth/1280,innerHeight/720)*(document.body.classList.contains('export')||document.fullscreenElement?1:.97);
  stage.style.transform='scale('+s+')';
}
addEventListener('resize',fit);fit();

/* ---------- SVG helper ---------- */
function el(tag,attrs,parent,text){
  const e=document.createElementNS(NS,tag);
  for(const k in attrs)e.setAttribute(k,attrs[k]);
  if(text!==undefined)e.textContent=text;
  if(parent)parent.appendChild(e);return e;
}

/* ---------- Rueda de Krebs ---------- */
(function wheel(){
  const svg=document.getElementById('wheel');
  const cx=430,cy=360,r=190;
  const defs=el('defs',{},svg);
  const g1=el('radialGradient',{id:'ng',cx:'30%',cy:'30%'},defs);
  el('stop',{offset:'0%','stop-color':'#8ff0ff'},g1);el('stop',{offset:'100%','stop-color':'#7a2bd6'},g1);
  const glow=el('filter',{id:'gl',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs);
  el('feGaussianBlur',{stdDeviation:'6',result:'b'},glow);
  const m=el('feMerge',{},glow);el('feMergeNode',{in:'b'},m);el('feMergeNode',{in:'SourceGraphic'},m);
  const mk=el('marker',{id:'ah',markerWidth:'10',markerHeight:'10',refX:'8',refY:'5',orient:'auto'},defs);
  el('path',{d:'M0,0 L10,5 L0,10 z',fill:'#ff5a6e'},mk);
  const mk2=el('marker',{id:'ah2',markerWidth:'10',markerHeight:'10',refX:'8',refY:'5',orient:'auto'},defs);
  el('path',{d:'M0,0 L10,5 L0,10 z',fill:'#ffc857'},mk2);

  // aro base + aro de flujo
  el('circle',{cx,cy,r,fill:'none',stroke:'rgba(255,255,255,.14)','stroke-width':6},svg);
  const flow=el('circle',{cx,cy,r,fill:'none',stroke:'#35e0ff','stroke-width':4,'stroke-dasharray':'14 12',filter:'url(#gl)'},svg);
  flow.style.animation='dash 6s linear infinite';
  const st=document.createElement('style');st.textContent='@keyframes dash{to{stroke-dashoffset:-208}}@keyframes spin{to{transform:rotate(360deg)}}';document.head.appendChild(st);

  // texto central
  el('text',{x:cx,y:cy-6,'text-anchor':'middle',fill:'#fff','font-size':26,'font-weight':700,'font-family':'Space Grotesk'},svg,'Matriz');
  el('text',{x:cx,y:cy+24,'text-anchor':'middle',fill:'#b9b9e6','font-size':18},svg,'mitocondrial');

  const names=['Citrato','Isocitrato','Alfa-cetoglutarato','Succinil-CoA','Succinato','Fumarato','Malato','Oxalacetato'];
  const chips={3:['NADH','#35e0ff'],4:['NADH','#35e0ff'],5:['GTP','#ffc857'],6:['FADH₂','#ff4fd8'],8:['NADH','#35e0ff']};
  // punto viajero
  const path='M'+cx+','+(cy-r)+' A'+r+','+r+' 0 1 1 '+cx+','+(cy+r)+' A'+r+','+r+' 0 1 1 '+cx+','+(cy-r);
  const trav=el('g',{},svg);
  const dot=el('circle',{r:11,fill:'#fff',filter:'url(#gl)'},trav);
  const am=el('animateMotion',{dur:'8s',repeatCount:'indefinite',path},dot);

  for(let i=0;i<8;i++){
    const a=(-90+i*45)*Math.PI/180;
    const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
    const g=el('g',{class:'pop',style:'--d:'+(0.35+i*0.22)+';transform-origin:'+x+'px '+y+'px'},svg);
    el('circle',{cx:x,cy:y,r:23,fill:'url(#ng)',stroke:'#fff','stroke-width':2.5,filter:'url(#gl)'},g);
    el('text',{x,y:y+7,'text-anchor':'middle',fill:'#fff','font-size':21,'font-weight':700,'font-family':'Space Grotesk'},g,String(i+1));
    // etiqueta
    let lx,ly,anchor;
    if(i===0){lx=x+34;ly=y-14;anchor='start'}
    else if(i===4){lx=x;ly=y+50;anchor='middle'}
    else if(i<4){lx=x+34;ly=y+6;anchor='start'}
    else{lx=x-34;ly=y+6;anchor='end'}
    el('text',{x:lx,y:ly,'text-anchor':anchor,fill:'#f4f4ff','font-size':19,'font-weight':500},g,names[i]);
    // chips internos (portadores)
    const n=i+1;
    if(chips[n]){
      const rr=r-74,cxp=cx+rr*Math.cos(a),cyp=cy+rr*Math.sin(a);
      el('rect',{x:cxp-33,y:cyp-14,width:66,height:28,rx:14,fill:chips[n][1],opacity:.95},g);
      el('text',{x:cxp,y:cyp+6,'text-anchor':'middle',fill:'#08082a','font-size':15,'font-weight':700},g,chips[n][0]);
    }
  }
  // entrada Acetil-CoA
  const ga=el('g',{class:'reveal',style:'--d:.2'},svg);
  el('text',{x:cx-262,y:cy-r-42,fill:'#ffc857','font-size':21,'font-weight':700},ga,'Acetil-CoA');
  el('path',{d:'M'+(cx-150)+','+(cy-r-48)+' Q'+(cx-70)+','+(cy-r-62)+' '+(cx-30)+','+(cy-r-10),fill:'none',stroke:'#ffc857','stroke-width':3.5,'marker-end':'url(#ah2)'},ga);
  // salidas CO2
  [-22.5,22.5].forEach((deg,k)=>{
    const a=deg*Math.PI/180,x1=cx+(r+8)*Math.cos(a),y1=cy+(r+8)*Math.sin(a),x2=cx+(r+78)*Math.cos(a),y2=cy+(r+78)*Math.sin(a);
    const g=el('g',{class:'reveal',style:'--d:'+(1.6+k*.3)},svg);
    el('line',{x1,y1,x2,y2,stroke:'#ff5a6e','stroke-width':3.5,'marker-end':'url(#ah)'},g);
    el('text',{x:x2+10,y:y2+6,fill:'#ff5a6e','font-size':22,'font-weight':700},g,'CO₂');
  });
})();

/* ---------- Cadena de transporte de electrones ---------- */
(function etc(){
  const svg=document.getElementById('etc');
  const defs=el('defs',{},svg);
  const g=el('linearGradient',{id:'cg',x1:0,y1:0,x2:0,y2:1},defs);
  el('stop',{offset:'0%','stop-color':'#b48cff'},g);el('stop',{offset:'100%','stop-color':'#6a3cd8'},g);
  const mk=el('marker',{id:'ea',markerWidth:'10',markerHeight:'10',refX:'8',refY:'5',orient:'auto'},defs);
  el('path',{d:'M0,0 L10,5 L0,10 z',fill:'#ffc857'},mk);
  // membrana
  el('rect',{x:20,y:120,width:1096,height:90,rx:14,fill:'rgba(255,255,255,.1)',stroke:'rgba(255,255,255,.25)'},svg);
  el('text',{x:34,y:176,fill:'#b9b9e6','font-size':13},svg,'membrana interna');el('text',{x:34,y:194,fill:'#b9b9e6','font-size':13},svg,'mitocondrial');
  el('text',{x:24,y:28,fill:'#35e0ff','font-size':17,'font-weight':600},svg,'Espacio intermembrana');
  el('text',{x:24,y:318,fill:'#35e0ff','font-size':17,'font-weight':600},svg,'Matriz');
  // complejos
  const xs=[230,430,630,830];
  const cplx=el('g',{},null);
  xs.forEach((x,i)=>{
    el('rect',{x,y:98,width:100,height:134,rx:24,fill:'url(#cg)',stroke:'#fff','stroke-width':2.5},cplx);
    el('text',{x:x+50,y:176,'text-anchor':'middle',fill:'#fff','font-size':30,'font-weight':700,'font-family':'Space Grotesk'},cplx,['I','II','III','IV'][i]);
  });
  el('text',{x:580,y:272,'text-anchor':'middle',fill:'#f4f4ff','font-size':16},svg,'Complejos proteicos');
  // camino de electrones
  const p='M190,165 L230,165 M330,165 L430,165 M530,165 L630,165 M730,165 L830,165 M930,165 L1090,165';
  el('path',{d:p,stroke:'#ffc857','stroke-width':3,'stroke-dasharray':'10 8',fill:'none','marker-end':'url(#ea)'},svg);
  const tr='M190,165 L1090,165';
  for(let k=0;k<5;k++){
    const e=el('g',{},svg);
    el('circle',{r:11,fill:'#ffc857',stroke:'#fff'},e);
    el('text',{y:4,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#4a3000'},e,'e⁻');
    const am=el('animateMotion',{dur:'6s',begin:'-'+(k*1.2)+'s',repeatCount:'indefinite',path:tr},e);
  }
  svg.appendChild(cplx);
  // NADH y FADH2
  el('rect',{x:112,y:258,width:84,height:30,rx:15,fill:'#35e0ff'},svg);
  el('text',{x:154,y:279,'text-anchor':'middle','font-size':16,'font-weight':700,fill:'#08082a'},svg,'NADH');
  el('path',{d:'M160,256 Q190,230 228,215',stroke:'#35e0ff','stroke-width':3,fill:'none','marker-end':'url(#ea)'},svg);
  el('rect',{x:300,y:258,width:84,height:30,rx:15,fill:'#ff4fd8'},svg);
  el('text',{x:342,y:279,'text-anchor':'middle','font-size':16,'font-weight':700,fill:'#08082a'},svg,'FADH₂');
  el('path',{d:'M348,256 Q420,240 440,225',stroke:'#ff4fd8','stroke-width':3,fill:'none','marker-end':'url(#ea)'},svg);
  // protones que suben
  [[280,0],[480,.5],[680,1.0],[880,1.5],[300,1.2],[700,.2],[500,1.7],[900,.7]].forEach(([x,d])=>{
    const g=el('g',{class:'hup',style:'animation-delay:'+d+'s'},svg);
    el('circle',{cx:x+(d>1?18:0),cy:92,r:13,fill:'#ff5a6e'},g);
    el('text',{x:x+(d>1?18:0),y:97,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#fff'},g,'H⁺');
  });
  // protones acumulados arriba
  [[130,62],[380,48],[580,58],[780,46],[980,60],[1070,44]].forEach(([x,y],i)=>{
    const g=el('g',{class:'hdrift',style:'animation-delay:'+(i*.6)+'s'},svg);
    el('circle',{cx:x,cy:y,r:12,fill:'#ff5a6e',opacity:.9},g);
    el('text',{x,y:y+4,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#fff'},g,'H⁺');
  });
})();

/* ---------- contadores ---------- */
function countUp(slide){
  slide.querySelectorAll('.n[data-to]').forEach(n=>{
    const to=+n.dataset.to,t0=performance.now()+700,dur=900;
    n.textContent='0';
    (function step(t){
      if(t<t0){requestAnimationFrame(step);return}
      const p=Math.min(1,(t-t0)/dur);n.textContent=Math.round(to*p);
      if(p<1)requestAnimationFrame(step);
    })(performance.now());
  });
}

/* ---------- navegación ---------- */
function go(n,instant){
  n=Math.max(0,Math.min(slides.length-1,n));
  if(n===cur)return;
  slides.forEach((s,i)=>{
    s.classList.remove('active','before');
    if(instant)s.style.transition='none';
    if(i<n)s.classList.add('before');
  });
  const s=slides[n];
  // reiniciar animaciones de la diapositiva
  s.style.animation='none';void s.offsetWidth;s.style.animation='';
  s.classList.add('active');
  if(instant)requestAnimationFrame(()=>slides.forEach(x=>x.style.transition=''));
  cur=n;
  bar.style.width=((n+1)/slides.length*100)+'%';
  num.textContent=String(n+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  countUp(s);
  if(!document.body.classList.contains('export')&&document.getElementById('home').classList.contains('hide'))history.replaceState(null,'','#'+(n+1));
}
const next=()=>go(cur+1),prev=()=>go(cur-1);
document.getElementById('next').onclick=next;
document.getElementById('prev').onclick=prev;
addEventListener('keydown',e=>{
  if(!home.classList.contains('hide')){if(e.key==='Enter'){e.preventDefault();start()}return}
  if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();next()}
  else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev()}
  else if(e.key==='Home')go(0);else if(e.key==='End')go(slides.length-1);
  else if(e.key==='f'||e.key==='F')toggleFS();
});
stage.addEventListener('click',e=>{
  if(e.target.closest('.nav'))return;
  const r=stage.getBoundingClientRect();(e.clientX-r.left)<r.width*.3?prev():next();
});
let tx=null;
addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(tx===null||!home.classList.contains('hide'))return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)d<0?next():prev();tx=null});
addEventListener('wheel',(()=>{let lock=0;return e=>{if(!home.classList.contains('hide'))return;if(Date.now()<lock)return;if(Math.abs(e.deltaY)>30){lock=Date.now()+900;e.deltaY>0?next():prev()}}})(),{passive:true});
function toggleFS(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}
document.getElementById('fs').onclick=toggleFS;

const home=document.getElementById('home');
function start(){home.classList.add('hide');go(0,true);if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}
function showHome(){if(document.fullscreenElement)document.exitFullscreen();home.classList.remove('hide');history.replaceState(null,'',location.pathname)}
document.getElementById('start').onclick=start;
document.querySelector('.h-play').onclick=start;
document.getElementById('home-btn').onclick=showHome;
document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('fs',!!document.fullscreenElement);fit()});
const q=new URLSearchParams(location.search);
if(q.get('export')){document.body.classList.add('export');document.getElementById('toolbar').style.display='none';fit()}
const first=(+q.get('s')||+location.hash.slice(1)||0);
if(q.get('export')||first){home.classList.add('hide');go(first-1<0?0:first-1,true)}else go(0,true);
})();
