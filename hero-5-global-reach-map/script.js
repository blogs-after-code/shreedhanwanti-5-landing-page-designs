const header=document.querySelector('.site-header');
const menuBtn=document.querySelector('.menu-btn');
menuBtn.addEventListener('click',()=>{
  const open=header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open);
});

/* ---------- design 5: dot-matrix world map with export arcs ---------- */
const canvas=document.getElementById('map');
const ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Stylised continent outlines as [lon,lat] pairs (not survey-accurate; used only to place dots).
const LAND=[
 [[-168,66],[-160,71],[-140,70],[-120,72],[-95,72],[-80,73],[-62,66],[-55,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-83,29],[-90,30],[-97,26],[-98,20],[-92,18],[-88,16],[-83,10],[-78,8],[-80,8],[-86,12],[-92,15],[-105,20],[-110,24],[-113,31],[-117,32],[-121,35],[-124,42],[-124,48],[-130,54],[-140,60],[-152,59],[-165,55],[-158,58],[-165,62]],
 [[-55,60],[-45,60],[-20,70],[-20,82],[-60,82],[-70,76]],
 [[-80,10],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-54,-34],[-58,-39],[-65,-42],[-66,-47],[-69,-52],[-72,-54],[-75,-48],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-77,5]],
 [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[8,54],[9,57],[5,62],[12,66],[20,70],[30,70],[40,66],[60,70],[80,73],[105,77],[130,72],[150,70],[170,66],[160,60],[142,54],[140,48],[130,42],[126,37],[122,40],[121,31],[122,25],[110,20],[108,16],[106,10],[104,1],[100,3],[98,8],[100,13],[98,16],[94,17],[91,22],[87,21],[80,15],[78,8],[73,17],[72,21],[67,24],[57,25],[50,30],[56,26],[59,22],[52,16],[43,13],[35,28],[34,31],[36,36],[28,41],[23,38],[15,38],[12,44],[3,43],[-2,37]],
 [[-17,21],[-10,30],[-6,36],[10,37],[11,33],[20,31],[32,31],[35,28],[43,12],[51,12],[42,0],[40,-10],[35,-20],[32,-29],[20,-35],[18,-33],[12,-17],[13,-6],[9,4],[-8,4],[-17,14]],
 [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[131,-31],[115,-34]],
 [[-5,50],[1,51],[-2,57],[-5,58],[-6,54]],
 [[95,5],[106,-6],[104,-6],[95,3]],[[109,1],[117,7],[119,1],[116,-4],[110,-3]],
 [[105,-6],[114,-8],[114,-7],[106,-6]],[[120,18],[122,18],[122,14],[120,14]],[[122,8],[126,8],[126,6],[122,7]],
 [[130,32],[135,35],[140,41],[142,44],[140,36],[132,33]]
];
const ORIGIN={name:'Amritsar & Baddi',lat:31.2,lon:75.8,dx:-8,dy:-14,align:'right'};
const DEST=[
 {name:'United States',lat:40.7,lon:-74,dx:10,dy:-12,align:'left'},
 {name:'Philippines',lat:14.6,lon:121,dx:10,dy:-8,align:'left'},
 {name:'Malaysia',lat:3.1,lon:101.7,dx:10,dy:14,align:'left'},
 {name:'Nepal',lat:27.7,lon:85.3,dx:12,dy:14,align:'left'}
];
const LON0=-125,LON1=155,LAT0=72,LAT1=-45;

function inside(pt,poly){
  let c=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if(((yi>pt[1])!==(yj>pt[1]))&&(pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi))c=!c;
  }
  return c;
}

let W,H,dpr,scale,ox,oy,gap,dotsLayer,pins,arcs;
const proj=(lon,lat)=>[ox+(lon-LON0)*scale,oy+(LAT0-lat)*scale];

function build(){
  W=canvas.clientWidth;H=canvas.clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=W*dpr;canvas.height=H*dpr;
  scale=Math.min(W/(LON1-LON0),H/(LAT0-LAT1));
  ox=(W-(LON1-LON0)*scale)/2;oy=(H-(LAT0-LAT1)*scale)/2;
  gap=Math.max(5,Math.min(9,scale*1.05));

  dotsLayer=document.createElement('canvas');dotsLayer.width=W*dpr;dotsLayer.height=H*dpr;
  const d=dotsLayer.getContext('2d');d.scale(dpr,dpr);
  d.fillStyle='rgba(120,190,150,.38)';
  const r=Math.max(1.2,gap*.2);
  for(let y=oy;y<H-oy;y+=gap){
    for(let x=ox;x<W-ox;x+=gap){
      const lon=LON0+(x-ox)/scale,lat=LAT0-(y-oy)/scale;
      if(LAND.some(p=>inside([lon,lat],p))){d.beginPath();d.arc(x,y,r,0,7);d.fill()}
    }
  }
  const o=proj(ORIGIN.lon,ORIGIN.lat);
  pins=[{...ORIGIN,p:o},...DEST.map(t=>({...t,p:proj(t.lon,t.lat)}))];
  arcs=DEST.map((t,i)=>{
    const b=proj(t.lon,t.lat);
    const dist=Math.hypot(b[0]-o[0],b[1]-o[1]);
    return {a:o,b,c:[(o[0]+b[0])/2,Math.min(o[1],b[1])-dist*.32],delay:.4+i*.5};
  });
}
const bez=(a,c,b,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*c[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*c[1]+t*t*b[1]];

function draw(time){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(dotsLayer,0,0,W,H);
  const t=reduce?99:time/1000;

  arcs.forEach((ar,i)=>{
    const prog=Math.min(1,Math.max(0,(t-ar.delay)/1.6));
    if(prog<=0)return;
    ctx.beginPath();
    const n=48,end=Math.floor(n*prog);
    for(let k=0;k<=end;k++){const p=bez(ar.a,ar.c,ar.b,k/n);k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}
    ctx.strokeStyle='rgba(255,122,51,.75)';ctx.lineWidth=1.6;ctx.stroke();
    if(prog>=1&&!reduce){
      const q=((t*0.22+i*.25)%1);
      const p=bez(ar.a,ar.c,ar.b,q);
      ctx.beginPath();ctx.arc(p[0],p[1],3.2,0,7);ctx.fillStyle='#ffd7b8';ctx.fill();
    }
  });

  ctx.font='600 12px Sora,sans-serif';
  pins.forEach((p,i)=>{
    const [x,y]=p.p;
    if(!reduce){
      const ph=((t*.6)+i*.3)%1;
      ctx.beginPath();ctx.arc(x,y,4+ph*16,0,7);
      ctx.strokeStyle=`rgba(242,160,61,${.55*(1-ph)})`;ctx.lineWidth=1.4;ctx.stroke();
    }
    ctx.beginPath();ctx.arc(x,y,i===0?5.5:4,0,7);ctx.fillStyle=i===0?'#f2a03d':'#ff7a33';ctx.fill();
    ctx.fillStyle='#eaf3ec';ctx.textAlign=p.align;
    ctx.fillText(p.name,x+p.dx,y+p.dy);
  });
}

function loop(ts){draw(ts);requestAnimationFrame(loop)}
function start(){build();if(reduce){draw(0)}}
let rz;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(start,150)});
build();
if(reduce){draw(0)}else{requestAnimationFrame(loop)}

/* years counter 0 -> 70 */
const yearsEl=document.getElementById('years');
if(reduce){yearsEl.textContent=70}else{
  const t0=performance.now(),dur=1800;
  (function tick(n){const p=Math.min(1,(n-t0)/dur);yearsEl.textContent=Math.round(70*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)})(t0);
}
