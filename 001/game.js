(() => {
'use strict';
const $=id=>document.getElementById(id), screen=$('stage'), back=$('world'), g=screen.getContext('2d');
const {sin,cos,PI,abs,min,max,pow}=Math, TAU=PI*2;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)), ease=u=>u*u*(3-2*u);
const ink='#29234e', fog='#f9f7ff', butter='#fff1ac', lavender='#d4cffd';
const names=['月牙兔','蜜桃猫','浪花鲸','布丁鸭','星云狐','珊瑚龙','极光鳐','日冕狮'];
const colors=[['#ffd7e7','#ff788f','#bb4469'],['#c3fff9','#3cd6d4','#3383af'],['#e3dcff','#aa8af9','#7151be'],['#ffeba5','#ffa450','#d25b45'],['#fffdd2','#ffdb4d','#eb862f']];
const font='"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
let W,H,U,ox,oy,D,edge,top,bottom;
let mode='home',from='home',t=0,last=performance.now(),muted=false,audio;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const key='moondock.salvage.1';
let vault={best:0,stock:Array(8).fill(0),pity:0,muted:false};
try{
 const d=JSON.parse(localStorage.getItem(key)); if(d&&Array.isArray(d.stock)&&d.stock.length===8&&d.stock.every(n=>Number.isInteger(n)&&n>=0)){
  vault.stock=d.stock; vault.best=+d.best||0;vault.pity=clamp(+d.pity||0,0,3);muted=!!d.muted;
 }
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({...vault,muted}))}catch{}}
const owned=()=>vault.stock.filter(n=>n>0).length;
let time,score,caught,combo,streak,record,loot,balls,arm,x,dir,clock,fx,pop,newBest,badge;
function reset(){
 time=30;score=caught=combo=streak=record=clock=0;loot=[];fx=[];pop=arm=badge=null;newBest=false;
 x=225;dir=1;balls=[65,172,278,385].map((base,i)=>({base,x:base,y:509,gold:false,tint:[1,0,2,3][i],i,spawn:0}));
}
reset();
window.moonState=()=>({mode,time,score,best:vault.best,owned:owned(),caught,combo,x,ready:mode==='play'&&!arm&&time>0,targets:balls.map(b=>({x:b.x,gold:b.gold}))});
function tone(kind){
 if(muted||!audio)return;
 const a=audio,now=a.currentTime;
 function chirp(f1,f2,len,vol,delay=0,w='sine'){
  const z=now+delay,o=a.createOscillator(),v=a.createGain();o.type=w;
  o.frequency.setValueAtTime(f1,z);o.frequency.exponentialRampToValueAtTime(f2,z+len);
  v.gain.setValueAtTime(.0001,z);v.gain.exponentialRampToValueAtTime(vol,z+.008);v.gain.exponentialRampToValueAtTime(.0001,z+len);
  o.connect(v);v.connect(a.destination);o.start(z);o.stop(z+len+.01);
 }
 if(kind==='pop'){chirp(360,930,.13,.12);chirp(620,1400,.12,.06,.058)}
 if(kind==='drop'){chirp(690,113,.28,.055,0,'triangle');chirp(128,40,.08,.15)}
 if(kind==='miss'){chirp(230,50,.23,.14);chirp(145,63,.18,.08,.078)}
 if(kind==='grab'){chirp(290,750,.11,.1);chirp(100,36,.19,.17)}
 if(kind==='win'){chirp(510,1080+min(combo,7)*69,.21,.1);chirp(1500,1920,.34,.044,.06)}
 if(kind==='gold'){for(let i=0;i<6;i++)chirp(840+Math.random()*2100,3000,.26,.042,i*.046)}
}
function unlock(){if(!audio){try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{}}if(audio?.state==='suspended')audio.resume().catch(()=>{})}
function resize(){
 W=innerWidth;H=innerHeight;D=clamp(devicePixelRatio||1,W*H>1800000?1:1.65,2.5);
 const box=$('safe').getBoundingClientRect();U=min(W/450,box.height/800);
 ox=W/2-225*U;oy=box.y+(box.height-U*800)/2;edge=W/2/U;top=-oy/U;bottom=(H-oy)/U;
 for(const canvas of [back,screen]){
  canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
  const ctx=canvas.getContext('2d');ctx.setTransform(D*U,0,0,D*U,ox*D,oy*D);
  ctx.lineJoin=ctx.lineCap='round';ctx.textBaseline='middle';ctx.textAlign='center';
 }
 window.drawHarbor(back.getContext('2d'),edge,top-2,bottom+2);targets();paint();
}
function go(to){
 if(to==='book')from=mode;
 if(to==='home')reset();
 mode=to;last=performance.now();targets();paint();
 $('announce').textContent=({play:'对准扭蛋点屏幕下爪',book:'收藏图鉴，已收集 '+owned()+' 款',result:'本局 '+score+' 分，抓到 '+caught+' 枚',pause:'已暂停',home:'月亮打捞局'})[to];
}
function begin(){reset();go('play')}
function sound(){muted=!muted;save();targets();paint()}
function targets(){
 const layer=$('targets');layer.replaceChildren();
 function add(label,cx,cy,w,h,fn){
  const btn=document.createElement('button');btn.setAttribute('aria-label',label);
  Object.assign(btn.style,{left:ox+(cx-w/2)*U+'px',top:oy+(cy-h/2)*U+'px',width:w*U+'px',height:h*U+'px'});
  btn.onclick=e=>{e.stopPropagation();unlock();fn();if(fn!==drop)tone('pop')};if(fn===drop){
   btn.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){unlock();drop()}});
   btn.onclick=e=>{if(!e.detail){unlock();drop()}};
  }
  layer.append(btn);
 }
 if(mode==='home'||mode==='play')add(muted?'开启声音':'关闭声音',44,46,62,62,sound);
 if(mode==='home'){
  add('开始打捞',225,678,300,82,begin);
  add('图鉴',225,755,176,52,()=>go('book'));
 }else if(mode==='play'){
  add('暂停',106,46,59,62,()=>go('pause'));
  add('下爪',225,681,282,90,drop);
 }else if(mode==='pause'){
  add('继续',225,461,264,74,()=>go('play'));
  add('回到港口',225,538,222,56,()=>go('home'));
 }else if(mode==='book')add('返回',225,698,254,74,()=>go(from));
 else if(mode==='result'){
  add('再来一局',225,592,284,74,begin);
  add('图鉴',149,670,120,58,()=>go('book'));
  add('回到港口',301,670,152,58,()=>go('home'));
 }
}
function drop(){
 if(mode!=='play'||arm||time<=0)return;
 let b=balls.reduce((near,b)=>abs(b.x-x)<abs(near.x-x)?b:near);
 const dx=abs(b.x-x);
 arm={age:0,x,goal:b.y,ball:dx<=(caught?30:37)?b:null,perfect:dx<=11,latched:false};
 tone('drop');
}
function spray(px,py,n,palette){
 for(let i=0;i<(reduce?3:n);i++){
  const a=Math.random()*TAU,s=45+Math.random()*195;
  fx.push({x:px,y:py,vx:cos(a)*s,vy:sin(a)*s-120,r:Math.random()*4+2,life:.6+Math.random()*.4,color:palette[i%palette.length],star:i%3===0});
 }
}
const stars=['#fffad2','#ffcb67','#fb95a2','#ffffff','#7df6f3'];
function award(a){
 const b=a.ball,gold=b.gold;
 let id;
 if(gold){
  id= vault.pity>=3||Math.random()<.16 ? 7 : 4+Math.floor(Math.random()*3);
  vault.pity=id===7?0:vault.pity+1;
 }else id=vault.stock.every(v=>!v)?0:Math.floor(Math.random()*4);
 const first=!vault.stock[id];vault.stock[id]++;save();
 combo++;caught++;record=max(record,combo);
 const pts=(gold?300:100)+(a.perfect?50:0)+min(combo-1,8)*15;
 score+=pts;loot.push({id,first,gold});b.gold=false;b.tint=(b.tint+1+Math.floor(Math.random()*3))%4;b.spawn=.33;
 let bonus=false;
 if(gold)streak=0;
 else if(!balls.some(v=>v.gold)&&++streak===3){
  const candidate=balls[(b.i+2)%4];candidate.gold=true;streak=0;bonus=true;
  spray(candidate.x,candidate.y,21,stars);
 }
 pop={age:0,id,first,gold,pts,perfect:a.perfect,bonus};
 spray(225,319,gold?44:24,stars);tone(gold||bonus?'gold':'win');
 $('announce').textContent=names[id]+'，加 '+pts+' 分'+(bonus?'，出现金蛋':'');
}
function end(){
 newBest=score>vault.best;vault.best=max(score,vault.best);save();
 badge=loot.reduce((v,l)=>!v||l.id>v.id?l:v,null);
 go('result');tone(newBest?'gold':'pop');
}
function tick(dt){
 if(mode==='pause'||mode==='book')return;
 t+=dt;
 if(mode!=='play')return;
 time=max(0,time-dt);clock+=dt;
 for(const b of balls){
  b.spawn=max(0,b.spawn-dt);if(arm?.ball===b)continue;
  b.x=b.base+10*sin(clock*1.42+b.i*1.9);
  b.y=510+5*sin(clock*2.35+b.i*1.67);
 }
 if(pop&&(pop.age+=dt)>1.07)pop=null;
 fx=fx.filter(p=>{p.life-=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=400*dt;return p.life>0});
 if(arm){
  const a=arm;a.age+=dt;
  // 回收的后半段自动平移，让下一抓需要重新瞄准。
  const duration=a.ball ? .76 : .64;
  if(a.x>348)dir=-1;else if(a.x<102)dir=1;
  const u=clamp((a.age-duration+.31)/.31);
  x=a.x+dir*(49+min(15,clock*.55))*u*u*(2-u);
  if(!a.latched&&a.age>=.31){
   a.latched=true;
   if(!a.ball){combo=0;streak=0;pop={age:0,miss:true};tone('miss')}
   else tone('grab');
   spray(x,a.goal+19,14,['#a8f9ff','#77d7fa','#fff']);
  }
  if(a.age>=duration){
   if(a.ball)award(a);arm=null;
  }
 }else{
  x+=dir*(191+clock*2.7+min(33,combo*5))*dt;
  if(x>=427||x<=23){dir*=-1;x=clamp(x,23,427)}
 }
 if(!time&&!arm)end();
}
function frame(now){
 let dt=clamp((now-last)/1000,0,1);last=now;
 while(dt>.02){tick(.02);dt-=.02}tick(dt);paint();requestAnimationFrame(frame)
}
screen.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0&&mode==='play'){unlock();drop()}});
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.key==='Escape'||e.code==='KeyP'){
  if(mode==='play')go('pause');else if(mode==='pause')go('play');else if(mode==='book')go(from);else if(mode==='result')go('home');
 }else if(e.code==='Space'||e.key==='Enter'){
  if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&e.key==='Enter')return;
  e.preventDefault();unlock();
  if(mode==='play')drop();else if(mode==='pause')go('play');else if(mode==='book')go(from);else begin()
 }
});
function suspend(){if(mode==='play')go('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
addEventListener('blur',suspend);addEventListener('resize',resize);
// 原创海滨街机，场景统一使用 450 × 800 坐标。
function grad(y,z,...stops){const f=g.createLinearGradient(0,y,0,z);stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));return f}
function fill(f,s,w=1){
 if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke()}
}
function rect(x,y,w,h,r,f,s,b=1){g.beginPath();g.roundRect(x,y,w,h,r);fill(f,s,b)}
function ellipse(x,y,w,h,f,s,b=1,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);fill(f,s,b)}
function ball(x,y,r,f,s,b){ellipse(x,y,r,r,f,s,b)}
function path(d,f,s,w=1){
 const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}
}
function local(x,y,k,a,draw){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);draw();g.restore()}
function text(s,x,y,n,f=fog,w=800,outline='',b=0,family=font){
 g.font=w+' '+n+'px '+family;g.fillStyle=f;
 if(outline){g.strokeStyle=outline;g.lineWidth=b;g.strokeText(s,x,y)}
 g.fillText(s,x,y)
}
function number(s,x,y,n,f=fog,outline='',b=0){text(s,x,y,n,f,900,outline,b,'Arial,sans-serif')}
function sparkle(x,y,r,f,a=0){
 local(x,y,r,a,()=>path('M0 -1 Q.1 -.12 .76 0 Q.1 .13 0 1 Q-.1 .13 -.76 0 Q-.11 -.12 0 -1Z',f))
}
function star(x,y,r,f,s='',a=0){
 local(x,y,r,a,()=>path('M-.13 -.88 Q0 -1.11 .13 -.88 L.35 -.46 .84 -.37 Q1.09 -.32 .92 -.12 L.58 .22 .65 .73 Q.69 .97 .46 .85 L0 .62 -.46 .85 Q-.69 .97 -.65 .73 L-.58 .22 -.92 -.12 Q-1.09 -.32 -.84 -.37 L-.35 -.46Z',f,s,.095))
}
function glow(x,y,r,c){
 const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');ball(x,y,r,f)
}
function rays(cx,cy,n,len,alpha){
 local(cx,cy,1,t*.17,()=>{g.globalAlpha=alpha;for(let j=0;j<n;j++){
  g.rotate(TAU/n);path('M0 0 L-8 -'+len+' L8 -'+len+' Z',grad(-len,0,'#fff5af00','#fffcc5'))
 }})
}
function icon(name,x,y){
 local(x,y,1,0,()=>{
  if(name==='pause'){rect(-9,-11,7,22,3,fog);rect(3,-11,7,22,3,fog)}
  if(name==='sound'){
   path('M-13 -5H-8L0 -12V12L-8 5H-13Z',fog,fog,1.8);
   path(muted?'M5 -5L14 5M5 5L14 -5':'M5 -5 Q10 0 5 5 M9 -10Q19 0 9 10',null,fog,3)
  }
  if(name==='book'){
   path('M-14 -11Q-7 -13 0 -9Q7 -13 14 -11V10Q7 8 0 12Q-7 8 -14 10Z',butter,'#ffcb66',1.6);
   path('M0 -8V10 M-10 -4L-5 -3 M-10 1L-5 2 M5 -3L10 -4',null,'#aa653f',1.8)
  }
 })
}
function action(cy,label,w=294,h=69,isHot=true){
 const x=225-w/2,y=cy-h/2,s=ink;
 rect(x-4,y-3,w+8,h+16,32,'#191438aa');
 rect(x,y+7,w,h,32,isHot?'#bb4e34':'#524793',s,4);
 rect(x,y,w,h,32,isHot?grad(y,y+h,'#fff3ac','#ffda62','#ff9a48'):grad(y,y+h,'#a499dd','#7067bd'),s,4);
 rect(x+4,y+4,w-8,h-10,29,null,isHot?'#fff9cf':'#cbc4fa',2);
 ellipse(x+31,y+10,12,3,'#ffffffe0',null,0,-.28);
 text(label,225,cy+1,29,isHot?'#622f38':fog,900,isHot?'#622f38':ink,isHot?1.1:2);
 if(isHot){star(x+35,cy+2,10,'#fffadd','#df8b46',-.22);star(450-x-35,cy+2,10,'#fffadd','#df8b46',.22)}
}
function littleButtons(){
 function disc(x,name){ball(x,46,25,'#1b174aa6','#b1a4ed96',1.6);icon(name,x,46)}
 disc(44,'sound');if(mode==='play')disc(106,'pause')
}
function bookLink(x,y){
 rect(x-83,y-21,166,43,21,'#292358e6','#a09bda',1.5);icon('book',x-55,y);
 text('图鉴',x-13,y+1,18);number(owned()+' / 8',x+43,y+1,18,butter)
}
function shimmer(){
 for(let j=-7;j<=20;j++){
  const x=24+j*39,y=52+((j*193+5000)%314),r=2.6+2*sin(t*2+j*5);
  sparkle(x,y,r,'#fff6cfba')
 }
 for(let j=-12;j<39;j++){
  const x=17*j+1+sin(j*541)*67,y=471+((j*91+3000)%143);
  ellipse(x+4*cos(t+j),y+2*sin(t+j),5+4*sin(t*2+j),.8,'#d2ecff84')
 }
 for(let j=0;j<16;j++){
  const u=((j*11.43+t*.36)%4)/4;
  g.save();g.globalAlpha=sin(u*PI)*.55;
  ball(12+(j*97.4)%430+6*sin(t+j),590-u*113,1.4+j%4,null,'#c0fffb',1.4);g.restore();
 }
}
function capsule(x,y,r,index,visible=false){
 const [hi,base,shadow]=colors[index];
 local(x,y,r/38,.07*sin(t*1.62+x),()=>{
  ball(0,2,38,ink,ink,3);
  ball(0,0,37,grad(-37,36,hi,base,shadow),'#fff5d3',2);
  ball(0,-3,33,grad(-34,21,'#ffffff9c',hi+'33','#ffffff0b'));
  path('M-37 0 Q0 11 37 0 L36 7 Q0 17 -36 7Z',shadow,ink,2);
  path('M-36 -2 Q0 8 36 -2 L36 3 Q0 13 -36 3Z','#ffedd1',ink,1.9);
  ball(0,4,14,shadow,ink,1.8);ball(0,3,11.5,'#fff3cf');
  if(index===4)star(0,3,9,'#ffb423','#ae572c',-.12);
  else text('?',0,4,18,shadow,900,shadow,.45,'Arial');
  ellipse(-20,-21,10,4,'#ffffffef',null,0,-.66);
  ball(-29,-11,2.4,'#fff');ellipse(19,23,8,2.4,'#ffffff61',null,0,-.62);
 });
}
function waterBall(b,scale=1){
 const {x,y,gold}=b;
 ellipse(x,y+36,50,8,'#24276466');
 ellipse(x,y+35,44,5,null,'#80d7ff99',1.8);
 if(gold){glow(x,y,83,'#ffce59dc');rays(x,y,11,77,.65)}
 capsule(x,y,37*scale,gold?4:b.tint);
 path('M'+(x-32)+' '+(y+31)+'q24 10 60 0',null,'#b8f9ffbd',2.7);
 if(gold){
  sparkle(x-34,y-28,10+sin(t*6)*3,'#fffabd');sparkle(x+34,y+8,12,'#fff');
  text('金蛋',x,y-54,17,'#ffed92',900,ink,5)
 }
}
function rail(y){
 rect(11,y-5,428,16,8,'#282252',ink,3);rect(15,y-4,420,6,3,'#8477b2');
 for(let i=0;i<2;i++){
  const cx=i?431:19;rect(cx-8,y-11,16,29,6,'#f28c68',ink,3);ball(cx,y,3,'#ffe09d')
 }
 for(let i=0;i<17;i++)ball(34+i*24,y+6,1.5,'#e9b88f')
}
function claw(x,y,topY,s,open=1){
 // 抓臂的三个关节以收拢程度驱动。坐标原点为抓爪头。
 local(x,topY,1,0,()=>{
  rect(-29,-11,58,29,10,grad(-11,18,'#fff5a1','#ff9973'),ink,3);
  for(let i=-1;i<2;i++)ball(i*14,2,3.6,'#fff9bf',ink,1.7);
  rect(-11,15,22,10,3,'#8a84be',ink,3);
  const gap=max(2,y-topY-18*s-22);
  rect(-5,24,10,gap,4,'#736191',ink,2.5);rect(-3,24,3,gap,1,'#efe3fc');
  for(let k=31;k<gap+21;k+=10)rect(-4,k,8,3,1,'#474076')
 });
 local(x,y,s,0,()=>{
  for(let k of [-1,1]){
   g.save();g.scale(k,1);
   const a=36+open*10,b=35+open*15,c=16+open*27;
   const d='M12 6L'+a+' 25 L'+b+' 49 L'+c+' 65';
   path(d,null,ink,14);path(d,null,'#908dc1',8);path(d,null,'#fff1d1',3);
   ball(a,25,7,'#ffb47b',ink,2.5);ball(a,25,2.7,'#fffada');ball(c,65,4.8,'#ffb06c',ink,2);g.restore()
  }
  rect(-15,-22,30,13,5,'#9389bc',ink,3);rect(-26,-14,52,32,13,grad(-14,18,'#ffeb91','#ff795a'),ink,3.5);
  rect(-19,-7,38,16,7,ink);
  ellipse(-7,0,2.6,4,'#aff9ff');ellipse(7,0,2.6,4,'#aff9ff');
  path('M-2 2Q0 5 2 2',null,'#b8ffff',1.3)
 })
}
function home(){
 littleButtons();
 rect(141,28,168,36,18,'#221950ba','#746ac0',1.4);
 star(162,46,9,'#ffda73','',.16);text('最高分',203,47,16,lavender);number(vault.best,266,47,19,butter);
 // 一枚搪瓷招牌
 local(225,132,1,-.046,()=>{
  const title='月亮打捞局';
  for(let i=0;i<5;i++){
   local((i-2)*70,[4,-2,0,-5,1][i],1,[-.08,.03,-.03,.06,.07][i],()=>{
    for(let [y,col,w] of [[8,ink,16],[4,'#d86650',11],[0,'#fff6cd',9],[0,i<2?'#ffd24c':'#fffaf3',3]]){
     text(title[i],0,y,66,col,1000,col,w);
    }
    text(title[i],0,0,66,i<2?grad(-33,30,'#fff8a7','#ffcc43','#ff833e'):grad(-34,26,'#fffefb','#ffedd9','#ffb796'),1000,'#ba573d',1.12)
   })
  }
  star(-188,-29,12,'#ffe279',ink,-.3);sparkle(188,16,13,'#ffdc66')
 });
 text('M O O N    H A R B O R',225,194,13,'#fff4c7',800,'#453066',3,'Arial');
 rail(235);
 const dx=225+sin(t*1.37)*13,dy=375+sin(t*1.9)*5;
 glow(dx,dy,132,'#ffe699e6');rays(dx,dy,16,135,.52);
 local(dx,dy,1,.054*sin(t*1.4),()=>{
  ball(0,5,79,'#8054a8a3',ink,4);
  ball(0,0,79,grad(-80,80,'#ffeeddde','#ffb9cbc9','#b9bdffec'),'#fffbdd',4);
  ball(0,0,72,null,'#fffceba1',2);
  window.drawPlush(g,0,0,-2,139,t);
  path('M-73 26 Q0 57 73 26 Q53 79 0 79 Q-51 79 -73 26Z',grad(28,80,'#ffab9b','#fa607b','#bf4274'),ink,3);
  path('M-73 26Q0 57 73 26',null,'#fff4c0',6);
  star(0,46,17,'#ffe473','#a24850',.08);
  ellipse(-52,-44,16,5,'#ffffffd6',null,0,-.97);
  sparkle(64,-19,13,'#fff')
 });
 claw(dx,dy-81,235,1.35,1);
 for(let i=0;i<5;i++){
  const x=47+89*i,y=509+cos(i*1.9+t*1.8)*6;
  waterBall({x,y,tint:[2,0,4,1,0][i],gold:false},i===2?1.05:.9)
 }
 for(let [x,y,r] of [[103,371,12],[80,311,7],[338,416,13],[131,438,8],[324,350,8]])sparkle(x,y,r+sin(t*2+x)*3,'#fff4a5');
 text('瞄准扭蛋，轻点下爪',225,590,23,fog,900,ink,5);
 text('30 秒一局   ·   连抓 3 次出金蛋',225,621,17,butter,700,ink,4);
 action(678,'开始打捞');bookLink(225,755);
}
function playing(){
 littleButtons();
 rect(147,22,159,49,22,'#251c51bb','#9184d6',1.5);star(174,46,13,'#ffda73','',-.1);number(score,240,47,26,butter);
 text('连抓 '+combo,370,48,19,fog,800,ink,3);
 const warn=time<=5, col=warn?'#ff8991':'#83f9df';
 rect(24,96,336,16,8,ink,'#c0b8e8a6',1.5);
 if(time>.12)rect(27,99,330*time/30,10,5,col);
 number(Math.ceil(time)+'s',398,105,24,warn?'#ffad92':fog,ink,4);
 const hasGold=balls.some(b=>b.gold);
 text(hasGold?'金蛋出现了！':time<10?'最后冲刺！':'连抓三次出金蛋',195,155,19,hasGold?butter:fog,800,ink,4);
 for(let i=0;i<3;i++)star(303+i*26,154,11,hasGold||i<streak?'#ffda57':'#6c5aa0','#352752',.04);
 const ry=196;
 rail(ry);
 let cy=259,ax=x,open=1;
 const target=balls.find(b=>abs(x-b.x)<=(caught?30:37));
 if(!arm){
  g.save();g.setLineDash([4,9]);path('M'+x+' 289V500',null,target?'#fffcb8e6':'#fffde780',2.6);g.restore();
  if(target){
   glow(target.x,target.y,72,'#fffabc97');ball(target.x,target.y,43+1.5*cos(t*6),null,'#fffea2',3.5)
  }
  local(x,439+3*sin(t*5),1,0,()=>path('M-10 -6L0 5L10 -6Z',target?'#fff379':'#fff',ink,2.5))
 }else{
  const a=arm,down=ease(clamp(a.age/.31)),up=ease(clamp((a.age-.37)/(a.ball ? .38 : .27)));
  const p=down-up;
  cy+=(a.goal-53-259)*p;open=1-.92*ease(clamp((a.age-.27)/.115));
  if(a.ball)ax+=(a.ball.x-a.x)*p;
 }
 for(const b of balls)if(!(arm?.latched&&arm.ball===b))waterBall(b,1-b.spawn*2.34);
 if(arm?.latched&&arm.ball)capsule(ax,cy+52,36,arm.ball.gold?4:arm.ball.tint);
 claw(ax,cy,ry,.87,open);
 if(pop){
  const p=pop,u=clamp(p.age/.14),f=clamp((1.07-p.age)/.21);
  g.save();g.globalAlpha=f;
  const yy=362-12*p.age;
  if(p.miss){text('差一点！',225,yy,28,'#ffe3e2',900,ink,6)}
  else {
   const grow=.5+ease(u)*.5+sin(PI*u)*.2;
   glow(225,yy,117,'#ffdda6f0');rays(225,yy,11,107,.45);
   window.drawPlush(g,p.id,225,yy-8,125*grow,t);
   const label=(p.first?'新伙伴 · ':'')+names[p.id]+'  +'+p.pts;
   text(label,225,yy+64,20,p.gold?butter:fog,900,ink,5);
   if(p.perfect||p.bonus){
    const px=ax<225?332:118;
    text(p.bonus?'金蛋出现！':'正中！',px,289,21,butter,900,ink,5)
   }
  }
  g.restore()
 }
 for(let p of fx){
  g.save();g.globalAlpha=clamp(p.life*2);if(p.star)sparkle(p.x,p.y,p.r*1.9,p.color,t*4);
  else ball(p.x,p.y,p.r,p.color);g.restore()
 }
 text(caught===0?'抓爪对准时，点一下屏幕':hasGold?'瞄准金蛋，抓出稀有伙伴':'正中圆心多拿 50 分',225,598,20,fog,800,ink,4);
 action(681,arm?'打捞中…':'下 爪',282,72,!arm);
 if(!loot.length)text('轻点屏幕   /   按空格键',225,761,16,lavender);
 else{
  const tail=loot.slice(-7);
  tail.forEach((l,i)=>{let xx=225+48*(i-(tail.length-1)/2);ball(xx,763,21,'#504377',l.gold?butter:'#9987ce',1.7);window.drawPlush(g,l.id,xx,763,41,.8)})
 }
}
function panel(y,h,title){
 rect(224-edge,top-2,2*edge+4,bottom-top+4,0,'#0b0c32ad');
 rect(26,y+8,398,h,35,'#120f36',ink,4);
 rect(26,y,398,h,35,grad(y,y+h,'#62539e','#372d72','#282458'),'#201944',5);
 rect(32,y+6,386,h-12,30,null,'#bcb1f8',1.7);
 star(60,y+47,10,'#ffe695','',-.2);star(390,y+47,10,'#ffe695','',.25);
 text(title,225,y+50,31,butter,900,ink,5)
}
function book(){
 panel(47,707,'星海图鉴');
 text('已收集  '+owned()+' / 8',225,143,20,fog);
 for(let i=0;i<8;i++){
  let x=67+(i%4)*87+27,y=227+Math.floor(i/4)*163,v=vault.stock[i];
  const gold=i===7,rare=i>3,col=gold?'#ffde7d':rare?'#faa5da':'#a7e3ff';
  rect(x-39,y-52,78,128,19,'#231d50bd',v?col:'#7e71b5',1.6);
  if(v){
   glow(x,y,48,col+'88');window.drawPlush(g,i,x,y-6,80,t);
  }else{
   capsule(x,y-6,25,gold?4:rare?2:1)
  }
  text(v?names[i]:'未发现',x,y+40,16,v?fog:'#c1b8df');
  text(v?'× '+v:gold?'隐藏':rare?'稀有':'普通',x,y+61,14,col);
 }
 rect(56,502,338,117,20,'#24204fa6');
 text('连抓 3 次，金蛋就会出现',225,530,18,butter);
 text('金蛋必出稀有或隐藏款',225,561,16,lavender,600);
 text('再抓 '+(4-vault.pity)+' 颗金蛋，必得日冕狮',225,590,16,fog);
 action(698,'返回',245,62)
}
function result(){
 panel(69,666,newBest?'刷新纪录！':caught?'满载归港':'空手归港');
 number(score,225,195,59,butter,ink,5);
 text('最佳 '+vault.best+' 分     ·     最高连抓 '+record+' 次',225,244,17,fog);
 if(badge){
  glow(225,359,119,'#fff2ada6');rays(225,357,16,132,.67);
  window.drawPlush(g,badge.id,225,355,170,t);
  text((badge.first?'新伙伴  ·  ':'')+names[badge.id],225,467,22,badge.gold?butter:fog,900,ink,4);
  text('打捞 '+caught+' 枚    ·    新发现 '+loot.filter(l=>l.first).length+' 款',225,513,18,lavender);
 }else{
  window.drawPlush(g,0,225,350,157,t);
  text('看到金色光圈就下爪',225,464,20,fog);
  text('对准圆心还有额外加分',225,502,17,lavender)
 }
 action(592,'再来一局',278,66);
 icon('book',119,670);text('图鉴',162,671,18,butter);text('回到港口',301,671,18,fog);
}
function paint(){
 g.clearRect(222-edge,top-3,2*edge+6,bottom-top+6);shimmer();
 if(mode==='home')home();
 if(mode==='play'||mode==='pause')playing();
 if(mode==='pause'){
  panel(197,408,'暂停打捞');
  text('对准扭蛋，点一下屏幕',225,320,21,fog);
  text('连抓三次出金蛋   ·   正中加 50 分',225,364,17,lavender);
  action(461,'继续',255,63);text('回到港口',225,538,18,fog)
 }
 if(mode==='book')book();
 if(mode==='result')result()
}
resize();requestAnimationFrame(frame);
})();
