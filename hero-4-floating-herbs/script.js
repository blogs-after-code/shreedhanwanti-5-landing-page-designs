const header=document.querySelector('.site-header');
const menuBtn=document.querySelector('.menu-btn');
menuBtn.addEventListener('click',()=>{
  const open=header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
});

/* ---------- design 4: build cluster + mouse parallax ---------- */
const cluster=document.getElementById('cluster');
const hero=document.getElementById('hero');
const items=[
  {s:'leaf',x:8,y:12,w:15,r:-32,c:'#2e8b4e',d:.9},
  {s:'leaf',x:74,y:6,w:13,r:38,c:'#5aa55a',d:.6,far:1},
  {s:'leaf',x:84,y:52,w:15,r:118,c:'#1f6b3a',d:1.1},
  {s:'leaf',x:6,y:66,w:12,r:196,c:'#3f9a54',d:.7,far:1},
  {s:'leaf',x:60,y:84,w:10,r:-62,c:'#2e8b4e',d:1.2},
  {s:'root',x:20,y:38,w:13,r:-24,c:'#c9a06a',d:.8},
  {s:'root',x:71,y:30,w:12,r:28,c:'#b98a52',d:.5,far:1},
  {s:'root',x:40,y:4,w:10,r:8,c:'#d3ad78',d:1},
  {s:'turmeric',x:66,y:74,w:20,r:-18,c:'#f0a12a',d:1.1},
  {s:'turmeric',x:2,y:36,w:18,r:74,c:'#e9911f',d:.6,far:1},
  {s:'berry',x:28,y:80,w:7,r:0,c:'#e8552b',d:1.3},
  {s:'berry',x:52,y:92,w:5,r:0,c:'#f2732b',d:.9},
  {s:'berry',x:90,y:30,w:5.5,r:0,c:'#e8552b',d:1.2}
];
items.forEach((it,i)=>{
  const el=document.createElement('div');
  el.className='item'+(it.far?' far':'');
  el.style.cssText=`left:${it.x}%;top:${it.y}%;width:${it.w}%;color:${it.c}`;
  el.dataset.depth=it.d;
  const vb={leaf:'0 0 100 100',root:'0 0 100 120',turmeric:'0 0 120 50',berry:'0 0 60 60'}[it.s];
  el.innerHTML=`<svg viewBox="${vb}" style="--rot:${it.r}deg;--dur:${(6+(i%5))}s;--delay:${-(i*0.7)}s"><use href="#${it.s}"/></svg>`;
  cluster.appendChild(el);
});

const parts=[...cluster.querySelectorAll('.item')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let tx=0,ty=0,cx=0,cy=0,running=false;
function frame(){
  cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
  parts.forEach(p=>{
    const d=parseFloat(p.dataset.depth);
    p.style.transform=`translate3d(${(-cx*d*26).toFixed(2)}px,${(-cy*d*26).toFixed(2)}px,0)`;
  });
  if(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001){requestAnimationFrame(frame)}else{running=false}
}
hero.addEventListener('pointermove',e=>{
  if(reduce||e.pointerType!=='mouse')return;
  const r=hero.getBoundingClientRect();
  tx=(e.clientX-r.left)/r.width*2-1;
  ty=(e.clientY-r.top)/r.height*2-1;
  if(!running){running=true;requestAnimationFrame(frame)}
});
hero.addEventListener('pointerleave',()=>{tx=0;ty=0;if(!running&&!reduce){running=true;requestAnimationFrame(frame)}});
