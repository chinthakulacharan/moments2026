const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),nm=$('name'),tg=$('tag'),go=$('go');
const RAMP=" .'`^,:;il!i><~+_-?[]{}1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",GL="01{}[]<>/|+*#@%&$";
const W=900,COLS=220,REV=4.5,BAND=9,SEG=9,LAST=20;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let shots=[],rows=0,cw=0,ch=0,start=0,raf=0,n=0,prev=0;
const fx=$('fx'),fctx=fx.getContext('2d');
let hearts=[],acc=0,dpr=1;
function sizeFx(){dpr=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*dpr;fx.height=innerHeight*dpr}
addEventListener('resize',sizeFx);sizeFx();
const HC=['#ff6b8a','#ff8fa8','#ffc2d1','#ff6b8a','#7dffb0'];
function heart(c,x,y,s){
  c.beginPath();c.moveTo(x,y+s*.3);
  c.bezierCurveTo(x,y-s*.1,x-s*.5,y-s*.1,x-s*.5,y+s*.25);
  c.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);
  c.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.25);
  c.bezierCurveTo(x+s*.5,y-s*.1,x,y-s*.1,x,y+s*.3);c.fill();
}
const PC=['#ff4d6d','#ff7a93','#e0245e','#ffb3c1'],EM=['💐','🌹','🌸','🌷'];
const CAPTIONS=['Your smile 🌸','Morning glow 💐'];
function drawFx(dt,kind,tl){
  const H=innerHeight,Wd=innerWidth,r=Math.random;
  if(kind){
    acc+=({heart:tl<10?9:4,petal:8,flower:2.2})[kind]*dt;
    while(acc>=1){acc--;
      if(kind==='petal'){const vy=70+r()*90;hearts.push({k:'p',x:r()*Wd,y:-24,s:10+r()*12,vy,ph:r()*6.28,sw:20+r()*30,age:0,life:(H+48)/vy,c:PC[(r()*PC.length)|0],rot:r()*6.28,vr:(r()-.5)*3})}
      else if(kind==='flower'){const vy=60+r()*70;hearts.push({k:'e',e:EM[(r()*EM.length)|0],x:r()*Wd,y:H+40,s:22+r()*22,vy:-vy,ph:r()*6.28,sw:12+r()*22,age:0,life:(H+80)/vy,rot:0,vr:0})}
      else{const vy=50+r()*70;hearts.push({k:'h',x:r()*Wd,y:H+30,s:12+r()*26,vy:-vy,ph:r()*6.28,sw:10+r()*20,age:0,life:(H+60)/vy,c:HC[(r()*HC.length)|0],rot:0,vr:0})}
    }
  }
  fctx.setTransform(dpr,0,0,dpr,0,0);fctx.clearRect(0,0,Wd,H);
  hearts=hearts.filter(h=>h.age<h.life);
  for(const h of hearts){
    h.age+=dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;
    const x=h.x+Math.sin(h.age*1.6+h.ph)*h.sw;
    fctx.globalAlpha=Math.sin(Math.PI*h.age/h.life)*.9;
    if(h.k==='h'){fctx.fillStyle=h.c;heart(fctx,x,h.y,h.s)}
    else if(h.k==='p'){fctx.save();fctx.translate(x,h.y);fctx.rotate(h.rot);fctx.fillStyle=h.c;fctx.beginPath();fctx.ellipse(0,0,h.s*.38,h.s*.6,0,0,6.2832);fctx.fill();fctx.restore()}
    else{fctx.save();fctx.translate(x,h.y);fctx.rotate(Math.sin(h.age)*.4);fctx.font=h.s+'px serif';fctx.textAlign='center';fctx.textBaseline='middle';fctx.fillText(h.e,0,0);fctx.restore()}
  }
  fctx.globalAlpha=1;
}
const FONT=()=>ch*.95+'px ui-monospace,Menlo,Consolas,monospace';
const clamp=v=>Math.max(0,Math.min(1,v)),ease=z=>z*z*(3-2*z);
go.disabled=true;go.textContent='Loading…';

function build(img){
  cw=W/COLS;ch=cw*2;rows=Math.round(COLS*(img.height/img.width)*.5);
  const s=document.createElement('canvas');s.width=COLS;s.height=rows;
  const sc=s.getContext('2d');sc.drawImage(img,0,0,COLS,rows);
  const d=sc.getImageData(0,0,COLS,rows).data;
  cv.width=W;cv.height=Math.round(rows*ch);
  const off=document.createElement('canvas');off.width=cv.width;off.height=cv.height;
  const o=off.getContext('2d');o.fillStyle='#000';o.fillRect(0,0,off.width,off.height);
  o.font=FONT();o.textBaseline='top';
  const grid=new Array(COLS*rows);
  for(let y=0;y<rows;y++)for(let x=0;x<COLS;x++){
    const i=(y*COLS+x)*4;
    grid[y*COLS+x]=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;
  }
  const vals=grid.filter(v=>v>.08).sort((a,b)=>a-b);
  const lo=vals[Math.floor(vals.length*.05)]||0,hi=vals[Math.floor(vals.length*.98)]||1;
  for(let y=0;y<rows;y++)for(let x=0;x<COLS;x++){
    const k=y*COLS+x;
    if(grid[k]<=.08){grid[k]=0;continue}
    const l=Math.pow(clamp((grid[k]-lo)/(hi-lo)),.9);
    grid[k]=l;
    if(l>.07){
      const v=Math.round(80+175*l);
      o.fillStyle='rgb('+v+','+v+','+v+')';
      o.fillText(RAMP[Math.min(RAMP.length-1,Math.floor(l*RAMP.length))],x*cw,y*ch);
    }
  }
  return {grid,off};
}

function frame(now){
  const t=(now-start)/1000;
  const dt=prev?Math.min(.05,(now-prev)/1000):0;prev=now;
  const i=Math.min(n-1,Math.floor(t/SEG)),tl=t-i*SEG,last=i===n-1;
  const sh=shots[i];
  const p=clamp(tl/REV),ry=p*(rows+BAND);
  ctx.fillStyle='#000';ctx.fillRect(0,0,cv.width,cv.height);
  const clip=Math.max(0,Math.min(rows,ry-BAND))*ch;
  if(clip>0)ctx.drawImage(sh.off,0,0,cv.width,clip,0,0,cv.width,clip);
  if(p<1){
    ctx.font=FONT();ctx.textBaseline='top';
    const y0=Math.max(0,Math.floor(ry-BAND)),y1=Math.min(rows-1,Math.floor(ry));
    for(let y=y0;y<=y1;y++){
      const a=Math.max(0,1-(ry-y)/BAND);
      for(let x=0;x<COLS;x++){
        if(sh.grid[y*COLS+x]>.07&&Math.random()<.55){
          ctx.fillStyle='rgba(125,255,176,'+(a*.9).toFixed(2)+')';
          ctx.fillText(GL[(Math.random()*GL.length)|0],x*cw,y*ch);
        }
      }
    }
  }
  const z=last?1+.3*ease(clamp((tl-6)/12)):1+.15*clamp(tl/SEG);
  cv.style.transform='scale('+z.toFixed(4)+')';
  cv.style.opacity=last?1:1-clamp((tl-(SEG-.8))/.8);
  const nmT=last?'Rashmi':'',tgT=last?'My favourite woman':(CAPTIONS[i]||'');
  if(nm.textContent!==nmT)nm.textContent=nmT;
  if(tg.textContent!==tgT)tg.textContent=tgT;
  nm.style.opacity=last?clamp((tl-5.2)/1.4):0;
  tg.style.opacity=last?clamp((tl-7.2)/1.4):clamp((tl-3.2)/1)*(1-clamp((tl-(SEG-.8))/.8));
  drawFx(dt,last?(tl>7?'heart':null):(tl>3?(i%2?'flower':'petal'):null),tl);
  raf=requestAnimationFrame(frame);
}

function begin(){
  $('start').style.display='none';
  const run=()=>{start=performance.now()-(reduce?((n-1)*SEG+30)*1000:0);prev=0;raf=requestAnimationFrame(frame)};
  if(reduce||!window.playIntro)run();else window.playIntro(run);
}
Promise.all(window.PORTRAITS.map(src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.src=src}))).then(imgs=>{
  shots=imgs.map(build);n=shots.length;go.disabled=false;go.textContent='Tap to open';
});
go.addEventListener('click',()=>{if(n)begin()});
