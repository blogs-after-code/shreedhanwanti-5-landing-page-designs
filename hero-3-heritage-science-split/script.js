const header=document.querySelector('.site-header');
const menuBtn=document.querySelector('.menu-btn');
menuBtn.addEventListener('click',()=>{
  const open=header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
});

/* ---------- design 3: draggable / hover reveal ---------- */
const hero=document.getElementById('hero');
const divider=document.getElementById('divider');
let cur=50,target=50,raf=null,dragging=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function paint(){
  hero.style.setProperty('--x',cur+'%');
  divider.setAttribute('aria-valuenow',Math.round(cur));
}
function loop(){
  cur+=(target-cur)*(dragging?0.6:0.09);
  paint();
  if(Math.abs(target-cur)>0.05){raf=requestAnimationFrame(loop)}else{cur=target;paint();raf=null}
}
function moveTo(v){target=Math.min(96,Math.max(4,v));if(!raf)raf=requestAnimationFrame(loop)}
const pct=e=>(e.clientX/hero.clientWidth)*100;

// mouse: divider follows the pointer; touch/pen: drag
hero.addEventListener('pointermove',e=>{
  if(e.target.closest('.cta-wrap,.site-header'))return;
  if(e.pointerType==='mouse'||dragging)moveTo(pct(e));
});
divider.addEventListener('pointerdown',e=>{dragging=true;divider.setPointerCapture(e.pointerId)});
divider.addEventListener('pointerup',()=>{dragging=false});
divider.addEventListener('pointercancel',()=>{dragging=false});
hero.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'&&!e.target.closest('.cta-wrap,.site-header'))moveTo(pct(e));
});

// keyboard
divider.addEventListener('keydown',e=>{
  const step=e.shiftKey?15:5;
  if(e.key==='ArrowLeft'){moveTo(target-step);e.preventDefault()}
  if(e.key==='ArrowRight'){moveTo(target+step);e.preventDefault()}
  if(e.key==='Home'){moveTo(4);e.preventDefault()}
  if(e.key==='End'){moveTo(96);e.preventDefault()}
});

// one intro sweep so people notice it moves
if(!reduce){
  setTimeout(()=>moveTo(38),500);
  setTimeout(()=>moveTo(60),1500);
  setTimeout(()=>moveTo(50),2500);
}
paint();
