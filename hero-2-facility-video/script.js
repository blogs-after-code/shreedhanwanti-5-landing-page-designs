const header=document.querySelector('.site-header');
const menuBtn=document.querySelector('.menu-btn');
menuBtn.addEventListener('click',()=>{
  const open=header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
});

/* ---------- design 2: two-clip video playlist, fallback and captions ---------- */
const hero=document.querySelector('.hero');
const video=document.getElementById('bgVideo');
const ppBtn=document.getElementById('pp');
const label=document.getElementById('nowLabel');
const ticks=[...document.querySelectorAll('.ticks i')];

// Demo clips (Pexels, free licence). Swap src/poster for the client's own footage.
const clips=[
  {label:'Production line',
   src:'https://videos.pexels.com/video-files/30715848/13141191_2560_1440_24fps.mp4',
   poster:'https://images.pexels.com/videos/30715848/4k-aerial-aerial-by-drone-30715848.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200'},
  {label:'Herb preparation',
   src:'https://videos.pexels.com/video-files/5480231/5480231-uhd_2560_1440_25fps.mp4',
   poster:'https://images.pexels.com/videos/5480231/pexels-photo-5480231.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200'}
];
let idx=0,errors=0,paused=false;

function show(i){
  idx=i%clips.length;
  const c=clips[idx];
  video.poster=c.poster;
  video.src=c.src;
  label.textContent=c.label;
  ticks.forEach((t,n)=>{t.classList.remove('on');if(n===idx){void t.offsetWidth;t.classList.add('on')}});
  ticks.forEach(t=>t.style.setProperty('--dur','10s'));
  if(!paused)video.play().catch(()=>{});
}
video.addEventListener('ended',()=>show(idx+1));
video.addEventListener('playing',()=>hero.classList.remove('no-video'));
video.addEventListener('error',()=>{
  errors++;
  if(errors>=clips.length){hero.classList.add('no-video');return}   // all clips failed: animated stand-in
  show(idx+1);
});
if(matchMedia('(prefers-reduced-motion: reduce)').matches){video.removeAttribute('autoplay');paused=true;ppBtn.textContent='Play'}
video.src=clips[0].src;

ppBtn.addEventListener('click',()=>{
  paused=!paused;
  if(paused){video.pause();document.querySelectorAll('.fallback i,.ticks i.on').forEach(e=>e.style.animationPlayState='paused')}
  else{video.play().catch(()=>{});document.querySelectorAll('.fallback i,.ticks i.on').forEach(e=>e.style.animationPlayState='running')}
  ppBtn.textContent=paused?'Play':'Pause';
  ppBtn.setAttribute('aria-label',paused?'Play background video':'Pause background video');
});
