'use strict';
const icons={
  cells:'M3 5 10 2 20 5 22 14 16 22 5 19 2 12Z M10 2 11 10 2 12 M11 10 16 14 22 14 M16 14 16 22 M6 7h.2M16 8h.2M10 15h.2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  route:'M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 1 0 0 6M9 5h8a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h8',
  orbit:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M2 18 22 6M3 15l-1 3 3 .5M19 5.5l3 .5-1 3',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3q-2 1-2 3M12 17.5v.1',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  cross:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5M12 11v2',
  layers:'M12 3 2 8l10 5 10-5-10-5M2 12l10 5 10-5M2 16l10 5 10-5',
  down:'M6 9l6 6 6-6',focus:'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',
  pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
  hand:'M7 13V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v6q0 8-7 8c-4 0-6-3-10-9-1-2 1-3 2.5-2z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7v.1',
  check:'M4 12l5 5L20 6',right:'M9 6l6 6-6 6',
  plane:'M21 3Q19 1 16 4l-4 4-8-1-2 2 7 3-4 5-3 .1-1 1 5 2 2 3 1-1-.1-3 5-4 3 7 2-2-1-9 3-4q2-2 0-4z',
  locate:'M3 10 21 3 14 21l-3-8-8-3z',link:'M10 8l3-3a5 5 0 0 1 7 7l-3 3M14 16l-3 3a5 5 0 0 1-7-7l3-3M8 16l8-8',
  nearby:'M3 6a15 15 0 0 1 18 0M6 10a10 10 0 0 1 12 0M9 14a5 5 0 0 1 6 0M12 19v.2'
};
function icon(k){return '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:n<1?3:n<100?1:0});
// UI copy is stored as [English, Simplified Chinese]. Original airport names stay searchable.
let lang='en';
const messages={
  zonesTab:['Nearest','最近机场'],
  zones:['Spherical Voronoi','球面 Voronoi 分区'],
  zonesHint:['Each region belongs to its nearest airport. Click anywhere on the globe to see the airport and distance.','每个分区内的地点都离同一座机场最近。点击地球任意位置，查看对应机场和距离。'],
  zonesHelp:['Choose Nearest to see regions based on great-circle distance. The boundaries change with the airport filter. Pick a location or use your device location.','点击「最近机场」查看按球面距离划分的区域。筛选机场后分区也会更新。可手动选点或点击「使用我的位置」查询。'],
  area:['Zoom to region','查看分区'],
  locating:['Locating…','正在定位…'],
  queryLocation:['Enter coordinates','输入经纬度'],
  zonesHover:['Click a region to find the nearest airport','点击分区查看最近机场'],
  reset: ["Back to start", "回到初始视图"],
  modes: ["Modes", "功能模式"],
  explore: ["Explore", "地球探索"],
  measure: ["Distance", "机场测距"],
  opposite: ["Antipode", "地球另一端"],
  random: ["Random airport", "随机机场"],
  help: ["Help", "使用说明"],
  globe: ["Airport globe. Drag to rotate, scroll to zoom and click to select a location.", "可交互的机场地球仪，拖动旋转、滚轮缩放、点击选点"],
  search: ["Search airports", "搜索机场"],
  placeholder: ["Airport, city or code", "搜索机场、城市或三字码"],
  coords: ["Enter coordinates", "输入经纬度"],
  filter: ["Filter airports", "筛选机场"],
  home: ["Reset view", "重置视角"],
  zoomIn: ["Zoom in", "放大"],
  zoomOut: ["Zoom out", "缩小"],
  drag: ["Drag to rotate", "拖动旋转"],
  scroll: ["Scroll to zoom", "滚轮缩放"],
  click: ["Click to find nearby airports", "点击查找附近机场"],
  close: ["Close", "关闭"],
  large: ["Large airport", "大型机场"],
  medium: ["Medium airport", "中型机场"],
  small: ["Small airport", "小型机场"],
  seaplane: ["Seaplane base", "水上机场"],
  heliport: ["Heliport", "直升机场"],
  all: ["All airports", "全部机场"],
  scheduled: ["Scheduled service", "定期航班"],
  special: ["Seaplanes & heliports", "水上及直升机场"],
  nearby: ["Nearby airports", "附近机场"],
  type: ["Airport type", "机场类型"],
  other: ["Other", "其他"],
  latitude: ["Latitude", "纬度"],
  longitude: ["Longitude", "经度"],
  elevation: ["Elevation", "海拔"],
  yes: ["Yes", "有"],
  no: ["No", "无"],
  expand: ["Expand or collapse", "展开或收起"],
  closePanel: ["Close panel", "关闭面板"],
  details: ["Airport details", "机场详情"],
  focus: ["Zoom in", "定位机场"],
  fromHere: ["Measure from here", "从这里测距"],
  nearest: ["Nearest airport", "距离最近的机场"],
  antiCoords: ["Antipode coordinates", "对跖点坐标"],
  position: ["Selected location", "所选位置"],
  viewDetails: ["View airport", "查看机场详情"],
  return: ["Back to origin", "返回原点"],
  zoomPoint: ["Zoom to point", "放大选点"],
  end: ["To", "终"],
  start: ["From", "起"],
  pickEnd: ["Select destination", "搜索或点选终点"],
  pickStart: ["Select origin", "搜索或点选起点"],
  greatCircle: ["Great-circle distance", "大圆距离"],
  measureHint: ["Select an airport or search by code. Click anywhere else to use the nearest airport. The line shows the shortest path on the globe. Actual flights may follow a different route.", "点击机场或搜索三字码。点击空白位置会选取最近机场。连线表示球面最短路径，不代表实际航线。"],
  clear: ["Start over", "重新选择"],
  swap: ["Swap", "交换起终点"],
  antiHint: ["Click the globe or search for an airport to find the nearest airport on the opposite side of Earth.", "任意点选地球表面，或搜索一个机场，即可飞到地球另一端，查看离对跖点最近的机场。"],
  count: [" airports", " 座机场"],
  first: ["Choose an origin first", "请先选择起点"],
  chooseEnd: ["Choose a destination", "请选择终点"],
  chooseStart: ["Choose an origin", "请选择起点"],
  go: ["Go to coordinates", "前往坐标"],
  noMatches: ["No matching airports. Check your spelling or airport filter.", "没有匹配的机场。请检查拼写或机场筛选条件。"],
  sign: ["Use positive values for north and east, negative values for south and west.", "北纬和东经为正，南纬和西经为负。"],
  confirm: ["Go", "确定"],
  useLocation: ["Use my location", "使用我的位置"],
  failed: ["Location unavailable. Allow location access or enter coordinates manually.", "无法取得位置，请允许浏览器定位或手动输入坐标。"],
  helpExplore: ["Exploring the globe", "探索地球"],
  gestures: ["Drag to rotate and scroll or pinch to zoom. Click an airport for details, or click elsewhere to find the five nearest airports. Shift-click to ignore markers. On mobile, tap the arrow to expand the card.", "拖动旋转，滚轮或双指缩放。点击机场查看详情，点击空白处查找最近的五座机场。按住 Shift 点击可忽略标记。手机上点卡片的箭头展开详情。"],
  searchHint: ["Press / to search by IATA or ICAO code, city or airport name. Some Chinese city names are also supported. You can enter latitude and longitude, such as 49.285, -123.120.", "按 / 搜索三字码、ICAO、英文城市名或部分中文城市名。也可以输入纬度和经度，例如 49.285, -123.120。"],
  map: ["Map and distances", "地图与距离"],
  legend: ["Gold dots mark large airports, light blue dots mark others and mint highlights your selection. Zoom to 5× to see every airport in the active filter. Searches include all matching airports at every zoom level. Distances follow the globe’s surface and may differ from road and flight distances.", "金色表示大型机场，浅蓝色表示其他机场，薄荷绿表示选中位置。放大至 5 倍可显示筛选范围内的所有机场。查询使用完整筛选结果，距离按球面计算，不表示行车距离或实际航线。"],
  data: ["Data sources", "数据来源"],
  sourceIntro: ["Airport data from ", "机场数据取自 "],
  sourceEnd: [" IATA-coded airports. Coverage may be incomplete. For exploration only. Map data from ", " 条三字码记录。数据可能有遗漏，仅供探索。底图来自 "],
  built: [", rendered with D3 and TopoJSON. Your browser calculates distances locally.", "，使用 D3 与 TopoJSON 绘制。位置查询由浏览器在本地计算。"],
  title: ["AeroAtlas · Global Airport Explorer", "AeroAtlas · 全球机场探索"],
  largeFilter: ["Large airports", "大型机场"],
  switchLanguage: ["Switch to Chinese", "切换到英文"],
  sourceOpen: [" (", "（"],
  sourceMid: ["), covering ", "），包含 "]
};
const t=key=>messages[key][lang==='en'?0:1];
const airportTypes=()=>({large:t('large'),medium:t('medium'),small:t('small'),seaplane_base:t('seaplane'),heliport:t('heliport')});
const filterLabels=()=>({all:t('all'),scheduled:t('scheduled'),large:t('largeFilter'),special:t('special')});
const passes={all:()=>true,scheduled:a=>a.scheduled,large:a=>a.type==='large',special:a=>['heliport','seaplane_base'].includes(a.type)};
const details=$('#details'),query=$('#query'),matches=$('#matches'),options=$('#options'),modal=$('#modal');
let nearby=[],results=[],cursor=0,timer;
const where=a=>[a.city,(lang==='en'?catalog.countries[a.country]||a.country:zhCountry(a.country))].filter(Boolean).map(esc).join(' · ');
const write=(text)=>{const n=$('#notice');n.textContent=text;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2900);};
function row(a,d){
  return '<button class="row" data-code="'+a.code+'" title="'+esc(a.name)+'"><strong>'+a.code+'</strong><span>'+esc(a.city||a.name)+'</span><small>'+fmt(d)+' km</small>'+icon('right')+'</button>';
}
function nearbyList(n){
  return '<div class="near"><h3>'+icon('nearby') + t('nearby')+'</h3>'+nearby.slice(0,n).map(({a,d})=>row(a,d)).join('')+'</div>';
}
function stats(p){
  const [lat,lon]=coordsText(p);
  const pairs=p.code?[['ICAO',esc(p.icao||'—')],[t('type'),airportTypes()[p.type]||t('other')],[t('latitude'),lat],[t('longitude'),lon],[t('elevation'),p.feet==null?'—':fmt(Math.round(p.feet*.3048))+' m'],[t('scheduled'),p.scheduled?t('yes'):t('no')]]:[[t('latitude'),lat],[t('longitude'),lon]];
  return '<div class="stats">'+pairs.map(([label,value])=>'<div><span>'+label+'</span><b>'+value+'</b></div>').join('')+'</div>';
}
function heading(label,type){
  return '<div class="heading"><span>'+icon(type)+' '+label+'</span><div><button data-action="expand" aria-label="'+t('expand')+'">'+icon('down')+'</button><button data-action="close" aria-label="'+t('closePanel')+'">'+icon('x')+'</button></div></div>';
}
const flightArt='<svg class="flight-art" viewBox="0 0 140 78" fill="none"><g stroke="#65ebd5" stroke-width="1.3" stroke-dasharray="4 5"><path d="M3 71C43 75 69 38 48 36S44 83 110 21"/></g><g fill="#66e5d4" transform="translate(95 2) scale(1.35)"><path d="'+icons.plane+'"/></g></svg>';
function airportCard(a){
  return heading(t('details'),'plane')+'<div class="hero"><div class="iata">'+a.code+flightArt+'</div><h2>'+esc(a.name)+'</h2><p>'+icon('pin')+where(a)+'</p></div><div class="extra">'+stats(a)+
    '<div class="card-actions"><button class="primary" data-action="focus">'+icon('cross') + t('focus')+'</button><button data-action="distance">'+icon('route') + t('fromHere')+'</button></div>'+nearbyList(3)+'</div>';
}
function zoneControls(){
  return '<div class="zone-controls"><button class="primary" data-action="locate">'+icon('locate')+t('useLocation')+'</button><button data-action="coords" title="'+t('queryLocation')+'" aria-label="'+t('queryLocation')+'">'+icon('cross')+'</button></div><p class="geo-error" role="alert"></p>';
}
function zonesIntro(){
  return heading(t('zones'),'cells')+'<p class="zone-copy">'+t('zonesHint')+'</p>'+zoneControls();
}
function pointCard(p){
  const {a,d}=nearby[0];
  return heading(origin?t('opposite'):t('nearest'),origin?'orbit':'pin')+
    '<div class="hero"><div class="nearest"><b>'+a.code+'</b><span>'+fmt(d)+' km</span></div><h2>'+esc(a.name)+'</h2><p>'+icon('pin')+where(a)+'</p></div>'+
    '<div class="extra"><div class="point-info">'+(origin?t('antiCoords'):t('position'))+'</div>'+stats(p)+
    '<div class="card-actions"><button class="primary" data-code="'+a.code+'">'+t('viewDetails')+'</button><button data-action="point">'+(origin?t('return'):mode==='voronoi'?t('area'):t('zoomPoint'))+'</button></div>'+(mode==='voronoi'?zoneControls():'')+nearbyList(5)+'</div>';
}
function measureCard(){
  return heading(t('measure'),'route')+'<div class="journey">'+[0,1].map((i)=>{
    const a=route[i];return '<button data-stop="'+i+'"><span>'+(i?t('end'):t('start'))+'</span>'+(a?'<b>'+a.code+'</b> '+esc(a.city||a.name):(i?t('pickEnd'):t('pickStart')))+'</button>';
  }).join('')+'</div>'+(route.length===2?'<div class="distance"><span>'+t('greatCircle')+'</span><b>'+fmt(km(...route))+' <small>km</small></b></div>':'')+
  '<div class="extra"><p class="note">'+t('measureHint')+'</p><div class="card-actions"><button data-action="clear">'+t('clear')+'</button><button data-action="swap" '+(route.length<2?'disabled':'')+'>'+t('swap')+'</button></div></div>';
}
function render(){
  details.scrollTop=0;
  nearby=selected?nearest(selected,pool):[];
  details.hidden=mode==='explore'&&!selected;
  details.innerHTML=mode==='measure'?measureCard():selected?(selected.code?airportCard(selected):pointCard(selected)):
   mode==='voronoi'?zonesIntro():mode==='opposite'?heading(t('opposite'),'orbit')+'<p class="note">'+t('antiHint')+'</p>':'';
  document.querySelectorAll('[data-mode]').forEach(b=>{
    b.classList.toggle('active',mode===b.dataset.mode);
    b.setAttribute('aria-pressed',String(mode===b.dataset.mode));
  });
  $('[data-text="click"]').textContent=t(mode==='voronoi'?'zonesHover':'click');
  $('#count').textContent=fmt(pool.length)+t('count');
  $('#filters span').textContent=filterLabels()[filter];
  $('#filters').classList.toggle('filtered',filter!=='all');
  const expand=details.querySelector('[data-action="expand"]');
  if(expand)expand.hidden=!details.querySelector('.extra');
  const empty=details.hidden;
  if(document.body.classList.contains('overview')!==empty){
    document.body.classList.toggle('overview',empty);
    if(width)fit();
  }
  redraw();
}
function hideMenus(){
  matches.hidden=options.hidden=true;$('#filters').setAttribute('aria-expanded','false');
}
function closeSearch(){query.value='';query.blur();hideMenus();}
let editStop=-1;
function changeMode(next,first=null){
  tip.hidden=true;mode=next;selected=null;origin=null;route=first?[first]:[];editStop=-1;
  details.classList.remove('expanded');closeSearch();render();
}
function choose(p,source){
  closeSearch();details.classList.remove('expanded');tip.hidden=true;
  if(mode==='measure'){
    const a=p.code?p:nearest(p,pool,1)[0].a;
    if(editStop>=0){route[editStop]=a;editStop=-1;}
    else if(route.length===2)route=[a];else route.push(a);
    if(route.length===2){
      const [u,v]=route;
      const [lon,lat]=d3.geoInterpolate([u.lon,u.lat],[v.lon,v.lat])(.5);
      fly({lat,lon},clamp(.73/Math.max(.001,Math.sin(km(u,v)/R/2)),1,440));
    }else if(source!=='map')fly(a,2);
  }else if(mode==='voronoi'){
    selected={lat:p.lat,lon:p.lon};
    origin=null;
    const a=nearestAt(selected)||nearest(selected,pool,1)[0].a;
    if(source!=='map')fly(a,cellZoom(a));
    else if(mobile.matches && xy(p)?.[1]>height-164)fly(p,view.zoom);
  }else if(mode==='opposite'){
    origin=p;selected=antipode(p);fly(selected,2.3);
  }else{
    selected=p;origin=null;
    if(source!=='map')fly(p,source==='near'?Math.max(5,Math.min(32,view.zoom)):p.code?3:7);
    else if(mobile.matches && xy(p)?.[1]>height-170)fly(p,view.zoom);
  }
  render();
}
function applyFilter(key){
  filter=key;pool=airports.filter(passes[key]);allowed=new Set(pool);
  if(selected?.code&&!allowed.has(selected))selected={lat:selected.lat,lon:selected.lon};
  if(!route.every(a=>allowed.has(a))){route=[];editStop=-1;}
  hideMenus();render();
  if(mode==='voronoi' && selected && view.zoom>3){
    const a=nearby[0].a;
    if(!diagramCache.has(filter))diagramCache.set(filter,makeDiagram(pool));
    fly(a,cellZoom(a));
  }
}
details.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.code){mode='explore';choose(byCode.get(b.dataset.code),'near');return;}
  if(b.dataset.stop!=null){
    const i=+b.dataset.stop;
    if(i>route.length){write(t('first'));return;}
    editStop=i;query.focus();write(i?t('chooseEnd'):t('chooseStart'));return;
  }
  switch(b.dataset.action){
    case 'coords':$('#coords').click();break;
    case 'locate':requestLocation(b,details.querySelector('.geo-error'),false);break;
    case 'expand':details.classList.toggle('expanded');break;
    case 'close':changeMode('explore');break;
    case 'distance':changeMode('measure',selected);break;
    case 'focus':fly(selected,180);details.classList.remove('expanded');break;
    case 'point':if(mode==='voronoi'){const a=nearby[0].a;fly(a,cellZoom(a));}else if(origin){const p=origin;mode='explore';choose(p,'search');}else fly(selected,50);details.classList.remove('expanded');break;
    case 'clear':changeMode('measure');break;
    case 'swap':route.reverse();render();break;
  }
};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  const target=b.dataset.mode;
  if(target===mode && target==='explore')return;
  if(target==='voronoi' && mode==='explore' && selected){
    const {lat,lon}=selected;
    changeMode(target);
    selected={lat,lon};render();return;
  }
  changeMode(target);
});
$('#brand').onclick=()=>{
  changeMode('explore');applyFilter('all');fly(initial,1);
};
$('#random').onclick=()=>{
  const a=pool[Math.floor(Math.random()*pool.length)];
  if(mode!=='explore')changeMode('explore');
  choose(a,'search');
};
$('#filters').onclick=()=>{
  const wasHidden=options.hidden;hideMenus();if(!wasHidden)return;
  options.innerHTML=Object.entries(filterLabels()).map(([k,label])=>'<button data-key="'+k+'">'+label+'<small>'+fmt(airports.filter(passes[k]).length)+'</small>'+(filter===k?icon('check'):'')+'</button>').join('');
  options.hidden=false;$('#filters').setAttribute('aria-expanded','true');
};
options.onclick=e=>{const b=e.target.closest('button');if(b)applyFilter(b.dataset.key);};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.filter,.search'))hideMenus();});
function showSearch(){
  const s=query.value.trim();cursor=0;hideMenus();if(!s)return;
  const ll=s.split(/[，,\s]+/).map(Number);
  results=ll.length===2&&!/^[,，]|[,，]$/.test(s)&&valid(...ll)?[{lat:ll[0],lon:ll[1]}]:search(s,pool);
  matches.innerHTML=results.length?results.map((a,i)=>'<button data-index="'+i+'" class="'+(i?'':'current')+'"><strong>'+(a.code||icon('pin'))+'</strong><span>'+(a.code?esc(a.name):t('go'))+'<small>'+(a.code?where(a):coordsText(a).join(', '))+'</small></span></button>').join(''):'<p class="note">'+t('noMatches')+'</p>';
  matches.hidden=false;
}
query.oninput=query.onfocus=showSearch;
matches.onclick=e=>{const b=e.target.closest('button');if(b)choose(results[b.dataset.index],'search');};
query.onkeydown=e=>{
  if(e.isComposing||matches.hidden||!results.length)return;
  if(e.key==='Enter'){choose(results[cursor],'search');return;}
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();matches.children[cursor].classList.remove('current');
  cursor=(cursor+(e.key==='ArrowUp'?-1:1)+results.length)%results.length;
  const item=matches.children[cursor];item.classList.add('current');item.scrollIntoView({block:'nearest'});
};
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='Escape'){if(!matches.hidden||!options.hidden||document.activeElement===query)closeSearch();else changeMode('explore');}
  if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus();}
});
function showDialog(html){hideMenus();$('#content').innerHTML=html;modal.showModal();}
$('#dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){
  const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
}};
$('#coords').onclick=()=>{
  showDialog('<h2>'+t('coords')+'</h2><p>'+t('sign')+'</p><form><label>'+t('latitude')+'<input required type="number" step="any" min="-90" max="90" placeholder="49.285" autofocus></label><label>'+t('longitude')+'<input required type="number" step="any" min="-180" max="180" placeholder="-123.120"></label><button class="primary">'+t('confirm')+'</button></form><button id="locate">'+icon('locate') + t('useLocation')+'</button><p id="err" role="alert"></p>');
  const form=$('#content form');
  form.onsubmit=e=>{e.preventDefault();modal.close();choose({lat:form.elements[0].valueAsNumber,lon:form.elements[1].valueAsNumber},'search');};
  const locate=$('#locate');
  locate.onclick=()=>requestLocation(locate,$('#err'),true);
};
function requestLocation(button,error,inDialog){
  const current=()=>button.isConnected&&(!inDialog||modal.open);
  const reset=()=>{button.disabled=false;button.innerHTML=icon('locate')+t('useLocation');};
  const fail=()=>{if(current()){reset();error.textContent=t('failed');}};
  if(!navigator.geolocation){fail();return;}
  error.textContent='';button.disabled=true;button.textContent=t('locating');
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if(!current())return;
    if(inDialog)modal.close();
    choose({lat:coords.latitude,lon:coords.longitude},'location');
  },fail,{timeout:10000,maximumAge:30000});
}
$('#source').onclick=$('#help').onclick=()=>showDialog(
 '<h2>AeroAtlas <small>v1.0</small></h2><h3>'+t('helpExplore')+'</h3><p>'+t('gestures')+'</p>'+
 '<p>'+t('searchHint')+'</p>'+
 '<h3>'+t('zones')+'</h3><p>'+t('zonesHelp')+'</p>'+
 '<h3>'+t('map')+'</h3><p>'+t('legend')+'</p>'+
 '<h3>'+t('data')+'</h3><p>'+t('sourceIntro')+'<a href="https://ourairports.com/data/" target="_blank" rel="noopener">OurAirports</a>'+t('sourceOpen')+catalog.date+t('sourceMid') + fmt(airports.length) + t('sourceEnd')+'<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>'+t('built')+'</p>');
function refreshLanguage(){
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  document.title=t('title');
  for(const node of document.querySelectorAll('[data-text]'))node.textContent=t(node.dataset.text);
  for(const attr of ['title','aria-label','placeholder']){
    for(const node of document.querySelectorAll('[data-'+attr+']')){
      node.setAttribute(attr,t(node.getAttribute('data-'+attr)));
    }
  }
  const button=$('#language');
  button.title=t('switchLanguage');
  button.setAttribute('aria-label',button.title);
  button.firstElementChild.lang=lang==='en'?'zh-CN':'en';
  button.firstElementChild.textContent=lang==='en'?'中文':'EN';
  $('#notice').hidden=true;
  hideMenus();
  render();
}
$('#language').onclick=()=>{
  lang=lang==='en'?'zh':'en';
  refreshLanguage();
  if(query.value.trim())showSearch();
};
refreshLanguage();
fit();
