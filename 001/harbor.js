// 海港远景只在视口变化时重画。动态星光、潮汐和扭蛋在前景独立更新。
window.drawHarbor = function(c, edge, top, bottom) {
  let seed=216;
  const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pi=Math.PI, full=pi*2;
  function el(x,y,w,h,color,ang=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,ang,0,full);c.fill()}
  function rc(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function path(q,f,s,w=1){let p=new Path2D(q);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
  function grad(y,h,stops){const g=c.createLinearGradient(0,y,0,h);for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g}
  function halo(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');el(x,y,r,r,g)}
  const l=225-edge,r=225+edge;
  rc(l,top,2*edge,467-top,grad(-60,471,['#141438','#30286c','#5f4692','#bd739f','#ffbb91']));
  halo(243,472,246,'#ffd1978c');
  // 山坳上方的星群、银河和星轨
  c.save();
  for(let i=0;i<edge*1.1;i++){
    const x=l+R()*edge*2,y=top+R()*(355-top),a=.1+.8*R(),s=.24+R()**4*1.4;
    c.globalAlpha=a;
    el(x,y,s,s,R()>.6?'#ffdaa1':'#fbf2ff');
    if(s>1.37){el(x,y,s*.3,s*3,'#fff3c3');el(x,y,s*2.5,s*.32,'#fff3c3')}
  }
  for(let j=-3;j<4;j++) {
    let x=320+j*312+R()*48,y=40+R()*221;
    const g=c.createLinearGradient(x,y,x+78,y-32);
    g.addColorStop(0,'#ffe4b1cc');g.addColorStop(1,'#ffe4b100');
    c.globalAlpha=.77;path('M'+x+' '+y+'l98 -40 -92 40Z',g);el(x,y,1.9,1.6,'#fffbd0');
  }
  c.restore();
  const mx=Math.min(225+edge*.67,562),my=300;
  halo(mx,my,112,'#ffd19599');
  c.save();c.translate(mx,my);c.rotate(-.25);
  path('M17 -43 A46 46 0 1 0 42 20 A42 42 0 0 1 17 -43',grad(-45,50,['#fffad2','#ffdf8e','#ffb875']));
  el(-32,14,5,3,'#efa96c73',.8);el(-20,29,2,2,'#efa96c99');c.restore();
  for(let j=0;j<16+edge/40;j++){
    const y=295+R()*132,x=l+R()*2*edge,w=37+R()*85,h=w*(.06+R()*.1);
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=.26+R()*.3;
    path('M-1 0 Q-.85 -.32 -.46 -.29 Q-.28 -1.12 .04 -.81 Q.27 -1.5 .53 -.44 Q.86 -.38 1 -.08 Q.32 .1 -1 0','#ffb5b1');
    path('M-.81 .12 Q-.11 .23 .77 .09 Q.27 .35 -.81 .12','#ffdcba');c.restore()
  }
  // 隔海的山、屋顶与窗灯。
  for(let k=0;k<3;k++){
    let s='M'+(l-120)+' 460 ';
    for(let x=l-120;x<=r+160;x+=75){
      const y=402+k*17+R()*15;
      s+=' Q '+(x+39)+' '+(y-26*R())+' '+(x+75)+' '+(y+10*R());
    }
    path(s+' L'+(r+180)+' 461 L'+(l-120)+' 461 Z',['#a87299','#825b91','#513e79'][k]);
  }
  for(let x=l-40;x<r;x+=7+R()*6){
    let y=438+R()*14-6*Math.cos(x/30), w=7+R()*13;
    rc(x,y,w,461-y,'#524077');
    path('M'+(x-1)+' '+y+'l'+w/2+' -6 '+(w/2+2)+' 6Z','#513c75');
    for(let j=0;j<2;j++)if(R()>.33)rc(x+2+R()*(w-4),y+R()*8+2,1+R()*1.6,2+R(),R()>.3?'#ffc384':'#ffe2a6')
  }
  // 灯塔和暖色航标
  function tower(x,y,sc){
    c.save();c.translate(x,y);c.scale(sc,sc);c.lineJoin='round';
    const beam=c.createLinearGradient(0,-80,181,-88);beam.addColorStop(0,'#fff9aa8c');beam.addColorStop(1,'#fff4bf00');
    path('M0 -84 L174 -134 L184 -80 L0 -79Z',beam);
    path('M-16 0L-10 -72H10L17 0Z','#ffe6c5','#473668',2);
    path('M-11 -55L11 -65 L13 -49 L-13 -36Z M-14 -25L14 -38L15 -20L-16 -6Z','#e16c74');
    path('M-16 0L-10 -72H-3L-4 0Z','#45285b55');
    rc(-3,-52,5,9,'#43396a');rc(-3,-26,5,9,'#43396a');
    rc(-10,-91,20,19,'#fff7a8');rc(-14,-76,28,6,'#392d65');
    path('M-16 -91 L0 -103 L16 -91Z','#dc5e70','#462b60',2);
    path('M-10 -91V-74 M10 -91V-74 M0 -108V-103',null,'#492c63',3);
    halo(0,-82,30,'#ffd575dc');
    rc(-38,-17,25,17,'#d47a88');path('M-44 -15L-32 -29L-11 -29L-11 -15Z','#4b3669');
    rc(-31,-13,6,7,'#ffd990');c.restore()
  }
  let tx=225-Math.min(edge*.755,480);
  tower(tx,449,.93);
  for(let side of [-1,1]){
    let x=225+side*Math.min(edge*.84,479);
    for(let j=0;j<22;j++){
      const bx=x+side*(R()*120-27);
      el(bx,455,12+R()*21,4+R()*13,'#3c3364');
    }
    c.save();c.translate(x+side*55,448);c.scale(side,1);
    for(let j=0;j<9;j++){
      let h=13+R()*56;
      path('M0 2l12 -'+h+' 10 '+h+'Z','#43316a');c.translate(12,0)
    }
    c.restore()
  }
  // 潮水，航标倒影
  rc(l,458,r-l,bottom-458,grad(458,803,['#a888b8','#5366aa','#324e91','#24366e','#191c48','#13163a']));
  for(let i=0;i<edge*1.8;i++){
    const u=R()**2,y=459+u*250,x=l+R()*2*edge;
    el(x,y,1+R()*19,.26+R()*.9,R()>.5?'#ffd3da40':'#7adaff3d')
  }
  for(let j=0;j<120;j++){
    const t=R(),x=mx+(R()-.5)*(35+170*t),y=458+t*180;
    el(x,y,1+18*R(),.3+1.7*R(),'rgba(255,191,159,'+(1-t)*.66+')')
  }
  for(let j=0;j<46;j++){
    let u=R(),x=tx+(R()-.5)*(13+104*u);
    el(x,459+u*90,R()*10+2,R()*1.3+.3,'rgba(255,209,122,'+(1-u)*.76+')');
  }
  // 近景的芦苇沿两侧斜坡生长。避开中央的触控区。
  for(let side of [-1,1]){
    c.save();c.translate(225+side*239,680);c.scale(side,1);
    path('M-12 61 Q66 -63 220 -60 Q340 -53 493 -120 L1800 -200 V800 H-12Z','#19244d');
    for(let j=0;j<edge-206;j+=7+R()*15){
      const y=32-108*(1-Math.exp(-j/111))-Math.max(0,j-260)*.22;
      for(let k=0;k<6;k++){
        const h=37+R()*84,dx=2+R()*38;
        c.save();c.translate(j,y+15);c.rotate(-.67+R()*1.34);
        path('M0 0 Q-'+dx+' -'+h*.5+' -'+dx+' -'+h+' Q4 -'+h*.5+' 6 0Z',R()<.8?'#172249':'#23305b');
        if(k===1)el(-dx,-h,3,11,'#14204b',-.2);
        c.restore()
      }
      if(R()<.32){halo(j,y-110,14,'#fff68f88');el(j,y-110,1.7,1.7,'#fff3aa')}
    }
    c.restore()
  }
  rc(l,603,r-l,bottom-603,grad(603,800,['#171a4600','#11143570','#0e1230c7']));
};
