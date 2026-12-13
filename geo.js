'use strict';
const RAD = Math.PI / 180, R = 6371.0088;
const clamp = (n, min, max) => Math.max(min, Math.min(max,n));
const wrap = x => ((x+180)%360+360)%360-180;
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const countryNames = new Intl.DisplayNames(['zh-Hans'], {type:'region'});
const zhCountry = code => countryNames.of(code) || catalog.countries[code] || code;
const airports = catalog.rows.map(([code,icao,name,city,country,lat,lon,type,scheduled,feet]) => ({
  code,icao,name,city,country,lat,lon,type,scheduled,feet,
  terms:normalize([code,icao,city,name,catalog.countries[country],zhCountry(country)].join(' ')),
  sin: Math.sin(lat*RAD), cos: Math.cos(lat*RAD)
}));
const byCode = new Map(airports.map(a=>[a.code,a]));
function km(a,b){
  const s = Math.sin((b.lat-a.lat)*RAD/2)**2 +
    Math.cos(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.sin((b.lon-a.lon)*RAD/2)**2;
  return 2*R*Math.asin(Math.sqrt(clamp(s,0,1)));
}
function nearest(p, pool, count=5){
  return pool.filter(a=>a!==p).map(a=>({a,d:km(p,a)})).sort((a,b)=>a.d-b.d).slice(0,count);
}
function antipode(p){return {lat:-p.lat,lon:wrap(p.lon+180)};}
function valid(lat,lon){
  return Number.isFinite(lat) && Math.abs(lat)<=90 && Number.isFinite(lon) && Math.abs(lon)<=180;
}
function coordsText(p,precision=4){
  return [Math.abs(p.lat).toFixed(precision)+'° '+(p.lat<0?'S':'N'),Math.abs(p.lon).toFixed(precision)+'° '+(p.lon<0?'W':'E')];
}
const aliases = {
  温哥华:'vancouver',蒙特利尔:'montreal',蒙特利爾:'montreal',多伦多:'toronto',渥太华:'ottawa',
  西雅图:'seattle',纽约:'new york',旧金山:'san francisco',洛杉矶:'los angeles',伦敦:'london',
  北京:'beijing',上海:'shanghai',香港:'hong kong',广州:'guangzhou',深圳:'shenzhen',台北:'taipei',
  成都:'chengdu',东京:'tokyo',首尔:'seoul',巴黎:'paris',新加坡:'singapore',悉尼:'sydney'
};
function search(text,pool){
  const s = normalize(aliases[text.trim()]||text);
  if(!s)return [];
  const score = a => a.code.toLowerCase()===s?0:a.icao.toLowerCase()===s?1:
    normalize(a.city)===s?2:a.code.toLowerCase().startsWith(s)?3:normalize(a.city).startsWith(s)?4:5;
  return pool.filter(a=>a.terms.includes(s)).map(a=>({a,rank:score(a)}))
    .sort((x,y)=>x.rank-y.rank || (y.a.type==='large')-(x.a.type==='large') || y.a.scheduled-x.a.scheduled)
    .slice(0,9).map(r=>r.a);
}
