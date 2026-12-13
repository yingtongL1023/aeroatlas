'use strict';
const $ = s => document.querySelector(s);
const earth=$('#earth'), sky=$('#sky'), ctx=earth.getContext('2d');
const projection=d3.geoOrthographic().precision(.45);
const path=d3.geoPath(projection,ctx);
const grid=d3.geoGraticule().step([15,15])();
function shapes(w){
  return {land:topojson.feature(w,w.objects.land),
    borders:topojson.mesh(w,w.objects.countries,(a,b)=>a!==b)};
}
const coarse=shapes(world110), fine=shapes(world50);
const featured='YVR YUL JFK SFO LAX ORD DEN MIA MEX SEA YYZ HNL ANC DFW ATL IAH YWG YYC DCA BOS LAS PHX YEG YHZ GRU EZE LIM BOG SCL KEF LHR CDG FRA MAD FCO ARN IST CAI CPT JNB NBO DEL DXB SIN HKG HND ICN PEK PVG SYD PER AKL BKK DOH DPS TPE'.split(' ');
const order=[...airports].sort((a,b)=>priority(b)-priority(a));
function priority(a){const i=featured.indexOf(a.code);return i>=0?100-i:(a.type==='large'?3:0)+a.scheduled;}
const mobile=matchMedia('(max-width: 760px)');
const initial={lon:-30,lat:25,zoom:1};
const view={...initial};
let width,height,cx,cy,base,radius,ratio,animation,frame,refine;
let marks=[], tags=[], pool=airports, allowed=new Set(pool);
let selected=null, origin=null, route=[], mode='explore', filter='all';
let fast=false;
const labelFont='600 11px ui-monospace,Menlo,monospace';
function fit(){
  width=earth.clientWidth; height=earth.clientHeight;
  ratio=Math.min(2,window.devicePixelRatio||1);
  for(const surface of [sky,earth]){
    surface.width=Math.round(width*ratio);surface.height=Math.round(height*ratio);
    surface.getContext('2d').scale(ratio,ratio);
  }
  const empty=document.body.classList.contains('overview');
  const indent=mobile.matches||empty?0:Math.min(384,Math.max(336,width*.32));
  cx=(width+indent)/2-(indent?14:0);
  cy=mobile.matches? (height-(empty?30:141)+60)/2 : height*.483;
  base=mobile.matches?Math.min(width*.447,(height-(empty?112:228))*.47):Math.min((width-indent-66)*.475,height*.433);
  base=Math.max(85,base);
  stars(); draw();
}
function stars(){
  const c=sky.getContext('2d');
  const bg=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(base*1.8,width*.64));
  bg.addColorStop(0,'#102946');bg.addColorStop(.52,'#091526');bg.addColorStop(1,'#040914');
  c.fillStyle=bg;c.fillRect(0,0,width,height);
  let seed=5237;
  function random(){seed=seed*16807%2147483647;return seed/2147483647;}
  for(let i=0;i<width*height/680;i++){
    const x=width*random(),y=height*random(),s=random()**6;
    c.fillStyle='rgba(185,221,255,'+(.12+.58*random())+')';
    c.beginPath();c.arc(x,y,.27+.69*s,0,Math.PI*2);c.fill();
    if(s>.97){c.fillStyle='#8bbcff15';c.beginPath();c.arc(x,y,2.5,0,Math.PI*2);c.fill();}
  }
}
function gradient(stops,...args){
  const g=ctx.createRadialGradient(...args);
  for(const [n,color] of stops)g.addColorStop(n,color);
  return g;
}
function disc(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function ring(x,y,r,color,size=1){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
}
function drawMap(){
  const r=radius, atlas=fast&&view.zoom<3?coarse:fine;
  const halo=clamp(r*.20,35,105);
  disc(cx,cy,r+halo,gradient([[0,'#42bafa88'],[.12,'#259bff4d'],[.5,'#176dde16'],[1,'#237ef600']],cx,cy,r-2,cx,cy,r+halo));
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.clip();
  const light=[cx-r*.32,cy-r*.46,r*.02,cx,cy,r*1.06];
  ctx.fillStyle=gradient([[0,'#15416c'],[.52,'#0d2b50'],[1,'#06162f']],...light);
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle=gradient([[0,'#306687'],[.6,'#20486b'],[1,'#123353']],...light);
  ctx.beginPath();path(atlas.land);ctx.fill();
  ctx.lineWidth=.75;ctx.strokeStyle='#65b1cd99';ctx.stroke();
  ctx.beginPath();path(atlas.borders);ctx.strokeStyle='#89b7d25c';ctx.lineWidth=.68;ctx.stroke();
  ctx.beginPath();path(grid);ctx.lineWidth=.68;ctx.strokeStyle='#92cfff29';ctx.stroke();
  ctx.fillStyle=gradient([[0,'#061b3400'],[.74,'#010c1d00'],[.94,'#02091e55'],[1,'#05153688']],cx,cy,0,cx,cy,r);
  ctx.fillRect(0,0,width,height);
  const glow=Math.min(54,r*.18);
  ctx.fillStyle=gradient([[0,'#2788ff00'],[.66,'#2382ff12'],[.91,'#49a5ff44'],[1,'#87e1ffa8']],cx,cy,r-glow,cx,cy,r);
  ctx.fillRect(0,0,width,height);ctx.restore();
  ring(cx,cy,r,'#88d6ffbb',1.15);
}
function xy(a){
  const delta=(a.lon-view.lon)*RAD,phi=view.lat*RAD;
  const s=a.sin??Math.sin(a.lat*RAD),c=a.cos??Math.cos(a.lat*RAD);
  const z=s*Math.sin(phi)+c*Math.cos(phi)*Math.cos(delta);
  if(z<.002)return null;
  return [cx+radius*c*Math.sin(delta),cy-radius*(s*Math.cos(phi)-c*Math.cos(delta)*Math.sin(phi)),z];
}
function arc(a,b,colour){
  ctx.save();ctx.beginPath();path({type:'LineString',coordinates:[[a.lon,a.lat],[b.lon,b.lat]]});
  ctx.strokeStyle=colour;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.stroke();ctx.restore();
}
function badge(p,a,selected,avoid=null){
  const code=a.code;
  const [x,y]=p;
  ctx.font=selected?'bold 13px Menlo,monospace':labelFont;
  const w=ctx.measureText(code).width+(selected?18:8), h=selected?26:17;
  const left=clamp(x-w/2,3,width-w-3);
  let top=y<(selected?47:30)?y+14:y-h-(selected?16:5);
  if(avoid && Math.abs(avoid[0]-x)<w/2+11 && Math.abs(avoid[1]-top-h/2)<h/2+11){
    top=top<y?y+16:Math.max(3,y-h-16);
  }
  ctx.fillStyle=selected?'#67f0d6':'#06192fc9';ctx.beginPath();ctx.roundRect(left,top,w,h,selected?6:4);ctx.fill();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=selected?'#06222e':'#dfedfc';
  ctx.fillText(code,left+w/2,top+h/2+1);
  tags.push({left,top,w,h,a});
}
// Spherical Voronoi cells. In the gnomonic plane tangent at site s, the
// bisector with q is the straight line (s + x*east + y*north)·(s-q) = 0.
// A cell with angular radius r cannot be cut by sites farther than 2r.
const diagramCache = new Map();
function makeDiagram(sites){
  const nodes=sites.map(a=>[a.cos*Math.cos(a.lon*RAD),a.cos*Math.sin(a.lon*RAD),a.sin,a]);
  function build(list,depth=0){
    if(!list.length)return null;
    const axis=depth%3,mid=list.length>>1;
    list.sort((a,b)=>a[axis]-b[axis]);
    return {q:list[mid],axis,lo:build(list.slice(0,mid),depth+1),hi:build(list.slice(mid+1),depth+1)};
  }
  const tree=build(nodes.slice());
  return nodes.map(s=>{
    const a=s[3],sin=Math.sin(a.lon*RAD),cos=Math.cos(a.lon*RAD);
    // All four airport sets cover Earth within 58 degrees. The seed square
    // contains a spherical cap of angular radius atan(8) > 82 degrees.
    let poly=[[-8,-8],[-8,8],[8,8],[8,-8]],limit=4;
    function clip(q){
      const dx=s[0]-q[0],dy=s[1]-q[1],dz=s[2]-q[2];
      const d2=dx*dx+dy*dy+dz*dz;
      if(!d2||d2>limit)return;
      const h=d2*.5, u=dy*cos-dx*sin, v=dz*a.cos-(dx*cos+dy*sin)*a.sin;
      let prev=poly[poly.length-1],prevD=h+u*prev[0]+v*prev[1],cut=false;
      const next=[];
      for(const p of poly){
        const d=h+u*p[0]+v*p[1];
        if((d<0)!==(prevD<0)){
          const k=prevD/(prevD-d);
          next.push([prev[0]+k*(p[0]-prev[0]),prev[1]+k*(p[1]-prev[1])]);
        }
        if(d>=0)next.push(p);else cut=true;
        prev=p;prevD=d;
      }
      if(cut){
        poly=next;
        let r2=0;
        for(const p of poly)r2=Math.max(r2,p[0]*p[0]+p[1]*p[1]);
        limit=4*r2/(1+r2)+1e-14;
      }
    }
    function visit(node){
      if(!node)return;
      const {q,axis,lo,hi}=node,delta=s[axis]-q[axis];
      visit(delta<0?lo:hi);
      clip(q);
      if(delta*delta<=limit)visit(delta<0?hi:lo);
    }
    visit(tree);
    let reach=0;
    const vectors=poly.map(([x,y])=>{
      const k=1/Math.sqrt(1+x*x+y*y);
      reach=Math.max(reach,Math.sqrt(2-2*k));
      return [(s[0]-x*sin-y*a.sin*cos)*k,(s[1]+x*cos-y*a.sin*sin)*k,(s[2]+y*a.cos)*k];
    });
    const coords=vectors.map(([x,y,z])=>[Math.atan2(y,x)/RAD,Math.asin(clamp(z,-1,1))/RAD]);
    coords.push(coords[0]);
    const color=(a.code.charCodeAt(0)*31+a.code.charCodeAt(1)*17+a.code.charCodeAt(2))%6;
    return {a,s,vectors,reach,color,shape:{type:'Polygon',coordinates:[coords]}};
  });
}
function drawDiagram(){
  if(!diagramCache.has(filter))diagramCache.set(filter,makeDiagram(pool));
  const cells=diagramCache.get(filter),target=selected?.code?selected:nearby[0]?.a;
  const sin=Math.sin(view.lon*RAD),cos=Math.cos(view.lon*RAD);
  const sl=Math.sin(view.lat*RAD),cl=Math.cos(view.lat*RAD);
  const shades=['#49e5c53a','#7083ff4a','#4ab5ff4a','#b388ff3d','#18acc840','#8ddaf536'];
  let highlight;
  ctx.save();ctx.lineJoin='round';
  ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.clip();
  ctx.lineWidth=view.zoom<2?.42:.75;ctx.strokeStyle=view.zoom<2?'#95e7f679':'#a5edf5a8';
  for(const cell of cells){
    const {a,s,vectors,reach,color,shape}=cell;
    const t=s[0]*cos+s[1]*sin,z=cl*t+sl*s[2];
    if(z < -reach)continue;
    const size=reach*radius;
    const x=cx+radius*(s[1]*cos-s[0]*sin),y=cy-radius*(cl*s[2]-sl*t);
    if(x < -size||y < -size||x>width+size||y>height+size)continue;
    if(a===target){highlight=shape;continue;}
    ctx.beginPath();
    // For tiny visible cells the projected chord differs by <0.25 px.
    // Larger cells and the horizon use D3's great-circle resampling and clipping.
    if(z>reach && size*reach<.45){
      for(let j=0;j<vectors.length;j++){
        const p=vectors[j];
        const u=cx+radius*(p[1]*cos-p[0]*sin);
        const v=cy-radius*(p[2]*cl-(p[0]*cos+p[1]*sin)*sl);
        if(j)ctx.lineTo(u,v);else ctx.moveTo(u,v);
      }
      ctx.closePath();
    }else path(shape);
    ctx.fillStyle=shades[color];ctx.fill();ctx.stroke();
  }
  if(highlight){
    ctx.beginPath();path(highlight);ctx.fillStyle='#55ffd864';ctx.fill();
    ctx.strokeStyle='#83ffe2';ctx.lineWidth=2.2;ctx.stroke();
  }
  ctx.restore();
}

function cellZoom(a){
  const cell=diagramCache.get(filter)?.find(c=>c.a===a);
  return cell?clamp(.70/cell.reach,1,1000):8;
}
function nearestAt(p){
  // Maximize the dot product of unit vectors, equivalent to minimizing angular distance.
  if(!p)return null;
  const cells=diagramCache.get(filter);
  if(!cells)return null;
  const cos=Math.cos(p.lat*RAD),x=cos*Math.cos(p.lon*RAD),y=cos*Math.sin(p.lon*RAD),z=Math.sin(p.lat*RAD);
  let best=-Infinity,airport=null;
  for(const {s,a} of cells){
    const score=x*s[0]+y*s[1]+z*s[2];
    if(score>best){best=score;airport=a;}
  }
  return airport;
}
function drawPoints(){
  marks=[];tags=[];
  const focus=mode==='measure'?route:[selected,origin].filter(Boolean);
  if(mode==='measure'&&route.length===2)arc(...route,'#6bf6db');
  if(mode!=='measure'&&selected&&!selected.code){
    const closest=nearby[0]?.a;
    if(closest){arc(selected,closest,'#71f7de');focus.push(closest);}
  }
  const hot=focus.map(a=>({a,p:xy(a)})).filter(({p})=>p && p[0]>=0 && p[0]<=width && p[1]>=0 && p[1]<=height);
  const taken=hot.map(t=>t.p), labels=[];
  const zoom=view.zoom, full=zoom>=5, medium=zoom>=1.9;
  const gap=zoom>10?0:zoom>4?3:zoom>2?5:6;
  const occupied=new Set();
  for(const a of order){
    if(!allowed.has(a)||focus.includes(a))continue;
    if(filter!=='special' && !full && (medium?(!a.scheduled && a.type!=='large' && a.type!=='medium'):a.type!=='large'))continue;
    const p=xy(a);if(!p)continue;
    const [x,y,z]=p;
    if(x<0||y<0||x>width||y>height)continue;
    if(!full && gap){
      const key=Math.floor(y/gap)*10000+Math.floor(x/gap);
      if(occupied.has(key))continue;
      occupied.add(key);
    }
    const large=a.type==='large', size=(large?1.85:1.45)*(zoom>3?1.28:1)*clamp(z*2,.53,1);
    if(mode==='voronoi'){
      if(zoom>=3||filter==='special')disc(x,y,zoom<5?1.35:1.9,large?'#ffda8b':'#d4f7ff');
      continue;
    }
    if(large){disc(x,y,size*2.6,'#ffc86629');disc(x,y,size*1.7,'#ffc46644');}
    disc(x,y,size,large?'#ffda8b':a.scheduled?'#9ce9ff':'#bad2f1');
    marks.push({x,y,a});
    if(z>.27&&(zoom>2.6||featured.includes(a.code))&&labels.length<(zoom>2.6?95:mobile.matches?7:15)
       &&taken.every(t=>Math.abs(t[0]-x)>(zoom>2.6?48:68)||Math.abs(t[1]-y)>(zoom>2.6?31:50))){
      taken.push(p);labels.push({p,a});
    }
  }
  for(const {p,a} of labels)badge(p,a,false);
  for(const {a,p} of hot.reverse()){
    const [x,y]=p;
    if(!a.code){
      ring(x,y,10,'#fff',1.5);
      disc(x,y,3,'#ffffff');
      continue;
    }
    disc(x,y,18,'#3afedf24');ring(x,y,12,'#6cfbd698',1.3);
    disc(x,y,6.5,'#63f6d4');ring(x,y,6.5,'#e8ffff',1.5);
    badge(p,a,true,selected&&!selected.code?xy(selected):null);marks.push({x,y,a});
  }
}
function draw(){
  radius=base*view.zoom;
  projection.translate([cx,cy]).scale(radius).rotate([-view.lon,-view.lat,0])
    .clipExtent([[0,0],[width,height]]);
  ctx.clearRect(0,0,width,height);
  drawMap();
  if(mode==='voronoi')drawDiagram();
  drawPoints();
  $('#readout').textContent=coordsText(view,2).join('   ')+'  ·  '+view.zoom.toFixed(1)+'×';
}
function redraw(){
  fast=true;clearTimeout(refine);
  if(!frame)frame=requestAnimationFrame(()=>{frame=null;draw();});
  refine=setTimeout(()=>{fast=false;draw();},120);
}
function fly(p,z=2.6){
  cancelAnimationFrame(animation);
  const from={...view}, t0=performance.now(), delta=wrap(p.lon-view.lon);
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.abs(delta)>65?1000:600;
  function tick(now){
    const t=duration?clamp((now-t0)/duration,0,1):1, k=t*t*(3-2*t);
    view.lat=from.lat+(p.lat-from.lat)*k;view.lon=wrap(from.lon+delta*k);
    view.zoom=Math.exp(Math.log(from.zoom)*(1-k)+Math.log(z)*k-Math.sin(k*Math.PI)*Math.min(1.4,Math.abs(delta)*.015)*Math.log(Math.min(from.zoom,z))*.7);
    redraw();if(t<1)animation=requestAnimationFrame(tick);
  }
  tick(t0);
}
function point(x,y){
  if(Math.hypot(x-cx,y-cy)>radius)return null;
  const [lon,lat]=projection.invert([x,y]);return {lat,lon:wrap(lon)};
}
function zoom(f,x=cx,y=cy){
  cancelAnimationFrame(animation);
  const anchor=point(x,y),next=clamp(view.zoom*f,.78,1200);
  if(anchor && next>=1 && Math.hypot(x-cx,y-cy)<base*next*.99){
    const k=1-view.zoom/next;
    view.lat=clamp(view.lat+(anchor.lat-view.lat)*k,-90,90);
    view.lon=wrap(view.lon+wrap(anchor.lon-view.lon)*k);
  }
  view.zoom=next;redraw();
}
const pointers=new Map();
let moved=false,start,span;
const tip=$('#tooltip');
function local(e){const b=earth.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
function hit(x,y,r=8){
  for(let i=tags.length-1;i>=0;i--){
    const t=tags[i];
    if(x>=t.left && x<=t.left+t.w && y>=t.top && y<=t.top+t.h)return t.a;
  }
  let best=null;
  for(const m of marks){
    const d=Math.hypot(m.x-x,m.y-y);if(d<=r){best=m.a;r=d;}
  }
  return best;
}
function pinch(){
  const [[x,y],[a,b]]=pointers.values();
  return [Math.hypot(x-a,y-b),(x+a)/2,(y+b)/2];
}
earth.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  cancelAnimationFrame(animation);
  earth.setPointerCapture(e.pointerId);tip.hidden=true;
  start=local(e);pointers.set(e.pointerId,start);moved=pointers.size>1;
  if(pointers.size===2)span=pinch()[0];
});
earth.addEventListener('pointermove',e=>{
  const [x,y]=local(e),old=pointers.get(e.pointerId);
  if(!old){
    const cursorPoint=mode==='voronoi'?point(x,y):null;
    const a=mode==='voronoi'?nearestAt(cursorPoint):hit(x,y);
    earth.style.cursor=cursorPoint?'crosshair':a?'pointer':'grab';
    tip.hidden=!a;
    if(a){
      tip.textContent=a.code+'  ·  '+a.name+(cursorPoint?'  ·  '+fmt(km(cursorPoint,a))+' km':'');
      tip.style.left=clamp(x+14,8,width-tip.offsetWidth-8)+'px';
      tip.style.top=clamp(y+15,4,height-tip.offsetHeight-4)+'px';
    }
    return;
  }
  pointers.set(e.pointerId,[x,y]);
  if(pointers.size===2){const [d,u,v]=pinch();if(span>0)zoom(d/span,u,v);span=d;return;}
  if(!moved && Math.hypot(x-start[0],y-start[1])<4)return;
  moved=true;earth.style.cursor='grabbing';
  view.lon=wrap(view.lon-(x-old[0])/radius/RAD/Math.max(.1,Math.cos(view.lat*RAD)));
  view.lat=clamp(view.lat+(y-old[1])/radius/RAD,-90,90);redraw();
});
earth.addEventListener('pointerleave',()=>tip.hidden=true);
earth.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);moved=true;});
earth.addEventListener('pointerup',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);earth.style.cursor='grab';
  if(moved)return;
  const [x,y]=local(e), p=point(x,y);
  const a=mode==='voronoi'||e.shiftKey?null:hit(x,y,e.pointerType==='touch'?13:7);
  if(!p && !a)return;
  choose(a||p,'map');
});
earth.addEventListener('wheel',e=>{
  e.preventDefault();tip.hidden=true;
  zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?.045:e.ctrlKey?.012:.0028),-.52,.52)),...local(e));
},{passive:false});
earth.addEventListener('keydown',e=>{
  if(e.key==='+'||e.key==='=')zoom(1.55);
  if(e.key==='-')zoom(.65);
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();cancelAnimationFrame(animation);
  const step=12/view.zoom;
  view.lon=wrap(view.lon+({'ArrowLeft':-step,'ArrowRight':step}[e.key]||0));
  view.lat=clamp(view.lat+({'ArrowUp':step,'ArrowDown':-step}[e.key]||0),-90,90);
  redraw();
});
$('#plus').onclick=()=>zoom(1.65);
$('#minus').onclick=()=>zoom(1/1.65);
$('#home').onclick=()=>fly(initial,1);
window.addEventListener('resize',fit);
