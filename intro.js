(function(){
const cv=document.getElementById('intro'),c=cv.getContext('2d');
const N=1500,FONT="'Bebas Neue',Impact,sans-serif",R=Math.random;
const clamp=v=>Math.max(0,Math.min(1,v));
let W,H,dpr,P=[],stars=[],streaks=[],raf,t0,last,stage=-1,fired=false,cb,HS;
const ST=[
 {d:1,l:['3'],px:360,g:4,r:1.5},{d:1,l:['2'],px:360,g:4,r:1.5},{d:1,l:['1'],px:360,g:4,r:1.5},
 {d:.75,l:['YOU'],px:220,g:9,r:3,led:1},{d:.75,l:['ARE'],px:220,g:9,r:3,led:1},{d:.75,l:['MY'],px:220,g:9,r:3,led:1},
 {d:1,l:['FAVOURITE'],px:220,g:9,r:3,led:1},{d:1,l:['PERSON'],px:220,g:9,r:3,led:1},
 {d:1.7,l:['YOU ARE MY','FAVOURITE','PERSON'],px:150,g:8,r:2.6,led:1},
 {d:4.2,heart:1},{d:1.4,end:1}
];
ST.forEach((s,i)=>{s.d*=i<8?1.6:i===8?1.4:i===9?1.25:1});
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr}
function fit(lines,max,px){const o=document.createElement('canvas').getContext('2d');let s=px;for(;s>12;s-=2){o.font=s+'px '+FONT;if(Math.max(...lines.map(l=>o.measureText(l).width))<=max)break}return s}
function textPts(lines,px,g){
  const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
  const s=Math.min(fit(lines,W*.84,px),H*.4/lines.length*1.6);x.font=s+'px '+FONT;
  const lh=s*1.05,y0=H*.42-(lines.length-1)*lh/2;
  lines.forEach((l,i)=>x.fillText(l,W/2,y0+i*lh));
  const d=x.getImageData(0,0,W,H).data,pts=[];
  for(let y=0;y<H;y+=g)for(let xx=0;xx<W;xx+=g)if(d[(y*W+xx)*4+3]>140)pts.push([xx,y]);
  return pts;
}
function hp(t){return[16*Math.pow(Math.sin(t),3),-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]}
function heartPts(){
  const s=Math.min(W*.46,H*.28)/17;HS={cx:W/2,cy:H*.38,s};
  const pts=[];
  for(let i=0;i<520;i++){const a=hp(i/520*6.2832);pts.push([HS.cx+a[0]*s,HS.cy+a[1]*s,1])}
  for(let i=0;i<980;i++){const a=hp(R()*6.2832),k=Math.sqrt(R())*.97;pts.push([HS.cx+a[0]*s*k,HS.cy+a[1]*s*k,0])}
  return pts;
}
function enter(i){
  const s=ST[i];stage=i;
  if(s.end){P.forEach(p=>{p.on=0;p.vx+=(R()-.5)*900;p.vy+=(R()-.5)*900;p.tx=p.hx;p.ty=p.hy});return}
  const pts=s.heart?heartPts():textPts(s.l,s.px,s.g);
  for(let k=pts.length-1;k>0;k--){const j=(R()*(k+1))|0;const t=pts[k];pts[k]=pts[j];pts[j]=t}
  P.forEach((p,k)=>{
    p.vx+=(R()-.5)*260;p.vy+=(R()-.5)*260;
    if(k<pts.length){const q=pts[k];p.tx=q[0];p.ty=q[1];p.on=1;p.r=s.r||1.6;p.out=q[2]||0;p.heart=!!s.heart}
    else{p.on=0;p.r=1;p.heart=false}
  });
}
function bg(dt){
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  c.fillStyle='#06020c';c.fillRect(0,0,W,H);
  const g=c.createRadialGradient(W/2,H*.78,10,W/2,H*.78,H*.62);
  g.addColorStop(0,'rgba(110,50,230,.45)');g.addColorStop(1,'rgba(110,50,230,0)');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.lineWidth=1;
  for(const s of streaks){
    s.y+=s.v*dt;if(s.y-s.l>H){s.y=-10;s.x=R()*W}
    c.strokeStyle='rgba(200,190,255,'+s.a+')';c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x,s.y-s.l);c.stroke();
  }
  const tm=performance.now()/1000;
  for(const s of stars){c.fillStyle='rgba(255,255,255,'+(.25+.5*Math.abs(Math.sin(tm*s.f+s.p))).toFixed(2)+')';c.fillRect(s.x,s.y,1.4,1.4)}
}
function heartPath(){
  c.beginPath();
  for(let i=0;i<=120;i++){const a=hp(i/120*6.2832),x=HS.cx+a[0]*HS.s,y=HS.cy+a[1]*HS.s;i?c.lineTo(x,y):c.moveTo(x,y)}
  c.closePath();
}
function fire(){
  if(fired)return;fired=true;cv.style.opacity=0;cb();
  setTimeout(()=>{cancelAnimationFrame(raf);cv.style.display='none'},1000);
}
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
  let acc=0,i=0;for(;i<ST.length;i++){if(t<acc+ST[i].d)break;acc+=ST[i].d}
  if(i>=ST.length){fire();return}
  if(i!==stage)enter(i);
  const lt=t-acc,s=ST[i];
  c.setTransform(dpr,0,0,dpr,0,0);bg(dt);
  c.globalCompositeOperation='lighter';
  const tm=now/1000;
  for(const p of P){
    p.vx+=((p.tx-p.x)*14-p.vx*7.5)*dt;p.vy+=((p.ty-p.y)*14-p.vy*7.5)*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(!p.on){p.tx=p.hx+Math.sin(tm+p.k*9)*14;p.ty=p.hy+Math.cos(tm*.8+p.k*7)*14}
    c.globalAlpha=p.on?(p.heart?.55+.45*Math.abs(Math.sin(tm*2+p.k*20)):1):.3;
    c.fillStyle=p.heart?(p.out?'#ffd6f3':p.cp):'#fff';
    c.beginPath();c.arc(p.x,p.y,p.r,0,6.2832);c.fill();
  }
  c.globalAlpha=1;
  if(s.heart){
    const a=clamp((lt-.9)/1),pul=1+.015*Math.sin(tm*4);
    c.save();c.globalAlpha=a;c.strokeStyle='#ff6fd8';c.lineWidth=2.6;c.shadowColor='#ff3fc8';c.shadowBlur=22;
    c.translate(HS.cx,HS.cy);c.scale(pul,pul);c.translate(-HS.cx,-HS.cy);heartPath();c.stroke();c.restore();
    const tx='YOU ARE MY FAVOURITE PERSON',fs=Math.min(34,fit([tx],W*.88,34));
    c.save();c.globalAlpha=clamp((lt-1.3)/1);c.font=fs+'px '+FONT;if('letterSpacing'in c)c.letterSpacing='2px';
    c.textAlign='center';c.fillStyle='#fff';c.shadowColor='#ff5fd0';c.shadowBlur=14;
    c.fillText(tx,W/2,HS.cy+17*HS.s+fs*1.6);c.restore();
  }
  if(s.end&&lt>.25&&!fired){fire();return}
  raf=requestAnimationFrame(loop);
}
window.playIntro=function(done){
  cb=done;cv.style.display='block';cv.style.opacity=1;size();
  P=[];for(let k=0;k<N;k++){const x=R()*W,y=R()*H,kk=R();
    P.push({x,y,hx:x,hy:y,tx:x,ty:y,vx:0,vy:0,on:0,r:1,k:kk,out:0,heart:false,cp:'rgb(255,'+(70+kk*110|0)+','+(190+kk*60|0)+')'})}
  stars=[];for(let k=0;k<90;k++)stars.push({x:R()*W,y:R()*H,f:1+R()*2,p:R()*6});
  streaks=[];for(let k=0;k<38;k++)streaks.push({x:R()*W,y:R()*H,l:20+R()*50,v:140+R()*260,a:(.12+R()*.3).toFixed(2)});
  cv.onclick=fire;
  (document.fonts&&document.fonts.load?document.fonts.load("100px 'Bebas Neue'").catch(()=>{}):Promise.resolve()).then(()=>{
    t0=last=performance.now();raf=requestAnimationFrame(loop);
  });
};
})();
