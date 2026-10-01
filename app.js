(function(){
'use strict';

// ---- Tabs ----
document.querySelector('.tabs').addEventListener('click',function(e){
  var b=e.target.closest('[role=tab]');if(!b)return;
  document.querySelectorAll('[role=tab]').forEach(function(t){t.setAttribute('aria-selected','false')});
  b.setAttribute('aria-selected','true');
  document.querySelectorAll('.panel').forEach(function(p){p.hidden=p.id!==b.dataset.tab});
  if(b.dataset.tab==='map')drawMap();
  if(b.dataset.tab==='combat')startTicks();
});

// ---- Recoil ----
var patterns={
  ar:[[0,-3],[.5,-3.5],[1,-4],[1.5,-4.2],[2,-4.5],[1.8,-5],[1,-5.5],[.2,-6],[-1,-5.5],[-2,-5],[-2.5,-4.5],[-2,-4.5],[-1.5,-5],[0,-5.5],[1,-5],[2,-4.5],[2.5,-4],[2,-3.5],[1,-4],[0,-4.5],[-1,-5],[-2,-4.5],[-1.5,-3.5],[0,-3.5],[1,-3.5],[1.5,-4],[1,-4.5],[0,-5],[-.5,-4.5],[0,-4]],
  smg:[[0,-2],[.3,-2.2],[.6,-2.5],[.8,-2.8],[1,-2.5],[.8,-2.8],[.4,-3],[0,-3.2],[-.4,-3],[-.8,-2.8],[-.6,-2.5],[-.3,-2.8],[0,-2.5],[.3,-2.2],[.5,-2.5],[.3,-2.8],[0,-3],[-.3,-2.8],[-.5,-2.5],[-.3,-2.2],[0,-2.5],[.2,-2.8],[.4,-2.5],[.2,-2.2],[0,-2.5]],
  pistol:[[0,-5],[0,-4],[0,-3.5]]
};
var rc=document.getElementById('recoil'),ctx=rc.getContext('2d'),rpts=[],rw='ar';
function drawRecoil(){
  var w=rc.width,h=rc.height;ctx.fillStyle='#0A0B0D';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#1A1D20';ctx.lineWidth=1;
  for(var i=0;i<=8;i++){var y=i*h/8;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  for(var j=0;j<=8;j++){var x=j*w/8;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(w/2,h-30,3,0,Math.PI*2);ctx.fill();
  if(rpts.length<2)return;
  ctx.beginPath();ctx.strokeStyle='rgba(200,255,0,0.4)';ctx.lineWidth=2;
  rpts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.stroke();
  rpts.forEach(function(p,i){
    ctx.fillStyle=i===rpts.length-1?'#C8FF00':'rgba(200,255,0,0.6)';
    ctx.beginPath();ctx.arc(p[0],p[1],i===rpts.length-1?5:3,0,Math.PI*2);ctx.fill();
  });
}
drawRecoil();
document.getElementById('rweapon').addEventListener('change',function(e){rw=e.target.value;rpts=[];drawRecoil()});
document.getElementById('rreset').addEventListener('click',function(){rpts=[];drawRecoil()});
document.getElementById('rfire').addEventListener('click',function(){
  var pat=patterns[rw],w=rc.width,h=rc.height,cx=w/2,cy=h-30,scale=8;
  rpts=[[cx,cy]];var fi=0;
  var iv=setInterval(function(){
    if(fi>=pat.length){clearInterval(iv);return}
    var last=rpts[rpts.length-1];
    rpts.push([last[0]+pat[fi][0]*scale,last[1]+pat[fi][1]*scale]);
    fi++;drawRecoil();
  },70);
});

// ---- Map ----
var mc=document.getElementById('mapcanvas'),mx=mc.getContext('2d');
var zones=[
  {x:60,y:180,w:120,h:140,c:'#C8FF00',a:.15,l:'Team A Spawn'},
  {x:620,y:180,w:120,h:140,c:'#C8FF00',a:.15,l:'Team B Spawn'},
  {x:330,y:60,w:140,h:100,c:'#F97316',a:.2,l:'Mid — long sightlines, AR territory'},
  {x:330,y:340,w:140,h:100,c:'#F97316',a:.2,l:'Lower mid — close range, SMG favored'},
  {x:200,y:30,w:100,h:60,c:'#3B82F6',a:.2,l:'Upper flank A'},
  {x:500,y:30,w:100,h:60,c:'#3B82F6',a:.2,l:'Upper flank B'},
  {x:200,y:410,w:100,h:60,c:'#3B82F6',a:.2,l:'Lower flank A'},
  {x:500,y:410,w:100,h:60,c:'#3B82F6',a:.2,l:'Lower flank B'},
  {x:260,y:170,w:50,h:50,c:'#A855F7',a:.25,l:'Bomb site A (S&D)'},
  {x:500,y:280,w:50,h:50,c:'#A855F7',a:.25,l:'Bomb site B (S&D)'}
];
var covers=[
  [250,120,30,20],[340,170,20,40],[440,180,20,40],[250,300,30,20],[440,320,30,20],
  [180,200,20,80],[600,200,20,80],[350,250,60,15],[360,150,40,10],
  [100,250,15,40],[700,250,15,40],[280,400,40,15],[480,400,40,15]
];
var hoveredZone=null;
function drawMap(){
  var w=mc.width,h=mc.height;mx.fillStyle='#0A0B0D';mx.fillRect(0,0,w,h);
  mx.strokeStyle='#1A1D20';mx.lineWidth=.5;
  for(var i=0;i<w;i+=40){mx.beginPath();mx.moveTo(i,0);mx.lineTo(i,h);mx.stroke()}
  for(var j=0;j<h;j+=40){mx.beginPath();mx.moveTo(0,j);mx.lineTo(w,j);mx.stroke()}
  zones.forEach(function(z){
    mx.fillStyle=z.c;mx.globalAlpha=z===hoveredZone?.35:z.a;
    mx.fillRect(z.x,z.y,z.w,z.h);mx.globalAlpha=1;
    mx.strokeStyle=z.c;mx.lineWidth=z===hoveredZone?2:1;mx.strokeRect(z.x,z.y,z.w,z.h);
  });
  covers.forEach(function(c){mx.fillStyle='#444';mx.fillRect(c[0],c[1],c[2],c[3])});
  // Lanes
  mx.strokeStyle='#333';mx.lineWidth=1;mx.setLineDash([6,4]);
  [[180,110,620,110],[180,250,620,250],[180,390,620,390]].forEach(function(l){
    mx.beginPath();mx.moveTo(l[0],l[1]);mx.lineTo(l[2],l[3]);mx.stroke();
  });
  mx.setLineDash([]);
  mx.fillStyle='#555';mx.font='11px Inter,sans-serif';
  mx.fillText('LANE A (long)',370,105);mx.fillText('LANE B (mid)',370,245);mx.fillText('LANE C (close)',370,385);
  if(hoveredZone){
    mx.fillStyle='rgba(0,0,0,.8)';var tw=mx.measureText(hoveredZone.l).width+20;
    mx.fillRect(hoveredZone.x,hoveredZone.y-28,tw,24);
    mx.fillStyle='#eee';mx.font='12px Inter,sans-serif';mx.fillText(hoveredZone.l,hoveredZone.x+10,hoveredZone.y-12);
  }
}
drawMap();
mc.addEventListener('mousemove',function(e){
  var r=mc.getBoundingClientRect(),sx=mc.width/r.width,sy=mc.height/r.height;
  var mx2=((e.clientX-r.left)*sx),my2=((e.clientY-r.top)*sy);
  var found=null;
  zones.forEach(function(z){if(mx2>=z.x&&mx2<=z.x+z.w&&my2>=z.y&&my2<=z.y+z.h)found=z});
  if(found!==hoveredZone){hoveredZone=found;drawMap()}
});
mc.addEventListener('mouseleave',function(){hoveredZone=null;drawMap()});

// ---- Server ticks ----
var tickEl=document.getElementById('ticks'),tickAnim=null;
function startTicks(){
  if(tickAnim)return;
  tickEl.innerHTML='';
  var cvs=document.createElement('canvas');cvs.width=800;cvs.height=60;cvs.style.cssText='width:100%;height:60px;border-radius:6px';
  tickEl.appendChild(cvs);var tc=cvs.getContext('2d'),frame=0;
  function draw(){
    tc.fillStyle='#1A1D20';tc.fillRect(0,0,800,60);
    // Server ticks
    for(var i=0;i<30;i++){
      var x=i*26+10-((frame*2)%26);
      tc.fillStyle=i%2?'rgba(200,255,0,.15)':'rgba(200,255,0,.08)';
      tc.fillRect(x,4,2,20);
    }
    tc.fillStyle='#555';tc.font='10px IBM Plex Mono';tc.fillText('Server 60 tick',10,18);
    // Client interpolation
    var cx=400+Math.sin(frame*.03)*180;
    tc.fillStyle='rgba(200,255,0,.7)';tc.beginPath();tc.arc(cx,44,5,0,Math.PI*2);tc.fill();
    tc.fillStyle='rgba(200,255,0,.2)';tc.beginPath();tc.arc(cx-20,44,4,0,Math.PI*2);tc.fill();
    tc.fillStyle='#555';tc.font='10px IBM Plex Mono';tc.fillText('Client predicted position',10,50);
    frame++;tickAnim=requestAnimationFrame(draw);
  }
  draw();
}
})();
