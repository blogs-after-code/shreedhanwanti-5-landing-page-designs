const header=document.querySelector('.site-header');
const menuBtn=document.querySelector('.menu-btn');
menuBtn.addEventListener('click',()=>{
  const open=header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
});

/* ---------- design 1: scroll-driven stages ---------- */
const story=document.getElementById('story');
const arts=[...document.querySelectorAll('.art')];
const steps=[...document.querySelectorAll('.steps li')];
const railFill=document.getElementById('railFill');
const titleEl=document.getElementById('stageTitle');
const textEl=document.getElementById('stageText');
const hint=document.querySelector('.hint');
const copy=[
  ['Sourced root only','Authenticated raw roots. No leaf or stem filler.'],
  ['Cleaned and milled','Graded, sifted and tested before extraction.'],
  ['Full-spectrum extraction','Concentrated in-house, then validated in QC.'],
  ['Ready for your brand','Capsules, tablets and powders, made in a GMP and ISO 9001:2015 certified facility.']
];

// powder specks (generated so the HTML stays short)
const specks=document.getElementById('specks');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
for(let i=0;i<46;i++){
  const y=310+rnd()*118;
  const half=(y-296)*1.28;
  const x=240+(rnd()*2-1)*half*0.85;
  const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
  c.setAttribute('cx',x.toFixed(1));c.setAttribute('cy',y.toFixed(1));c.setAttribute('r',(1.6+rnd()*2.6).toFixed(1));
  specks.appendChild(c);
}

let current=-1,ticking=false;
function update(){
  ticking=false;
  const r=story.getBoundingClientRect();
  const total=story.offsetHeight-window.innerHeight;
  const p=Math.min(1,Math.max(0,-r.top/total));
  const t=p*(arts.length-1);
  arts.forEach((a,i)=>{
    const o=Math.min(1,Math.max(0,1-Math.max(0,Math.abs(t-i)-0.22)*2.6));
    a.style.opacity=o;
    a.style.transform=`translateY(${(i-t)*26}px) scale(${.9+.1*o})`;
  });
  railFill.style.width=(p*100)+'%';
  const idx=Math.min(arts.length-1,Math.round(t));
  if(idx!==current){
    current=idx;
    steps.forEach((s,i)=>s.classList.toggle('on',i===idx));
    titleEl.textContent=copy[idx][0];
    textEl.textContent=copy[idx][1];
  }
  hint.classList.toggle('gone',p>.03);
}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
update();
