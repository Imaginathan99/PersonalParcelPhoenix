/* Middle housing overlays, recent sales nearby and FEMA flood zone wording. */
/* ---------- middle housing overlays (A.R.S. 9-462.13, in effect Jan 1, 2026) ---------- */
// Cities of 75,000+ must allow duplexes to fourplexes and townhomes on single-family lots within a mile of downtown.
// Only Phoenix publishes its boundary as map data; add other cities here when they do.
const MH_SOURCES=[
 {city:'Phoenix',name:'Middle Housing (MH) Overlay District',url:PHX_PLAN+'/8',where:"NAME LIKE 'Middle Housing%'",
  info:'https://www.phoenix.gov/administration/departments/pdd/planning-zoning/zoning-rezoning/text-amendments/z-ta-1-25-y.html'}];
const MH_COL='#39e58c',mhGroup=L.layerGroup();let mhData=null;
// The overlays are small (a few thousand points in all), so fetch them once and keep them.
function mhAreas(){if(!mhData)mhData=Promise.all(MH_SOURCES.map(s=>
    arc(s.url+'/query',{where:s.where,outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6})
      .then(d=>(d.features||[]).map(f=>({...s,rings:ringsToLatLngs(f.geometry)}))).catch(()=>{s.failed=true;return []})))
    .then(a=>{const out=a.flat();if(!out.length)mhData=null;return out});
  return mhData}
async function loadMH(){if(!map.hasLayer(mhGroup))return;
  const areas=await mhAreas();if(!map.hasLayer(mhGroup))return;mhGroup.clearLayers();
  areas.forEach(a=>L.polygon(a.rings,{color:MH_COL,weight:2.5,fillColor:MH_COL,fillOpacity:.1,interactive:false}).addTo(mhGroup));
  const failed=MH_SOURCES.filter(s=>s.failed).map(s=>s.city);
  if(failed.length)toast('Middle housing overlay didn'+"'"+'t load for '+failed.join(', '),4000)}

/* Recent sales near a parcel, from the Assessor's last-sale fields. A sale of several parcels at once is listed once. */
const SALE_FT=1300,num=v=>{const n=parseFloat(String(v??'').replace(/[^0-9.]/g,''));return isFinite(n)?n:0};
async function nearbySales(feature,c){
  const since=new Date(Date.now()-730*864e5).toISOString().slice(0,10),a0=feature.attributes;
  const d=await arc(PARCELS+'/query',{where:"DEED_DATE >= DATE '"+since+"' AND SALE_PRICE IS NOT NULL",geometry:c.lng+','+c.lat,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',
    distance:Math.round(SALE_FT*.3048),units:'esriSRUnit_Meter',outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6,orderByFields:'DEED_DATE DESC',resultRecordCount:300});
  const groups=new Map();
  for(const f of d.features||[]){const a=f.attributes,price=num(a.SALE_PRICE);if(price<1000)continue;
    const k=a.SALE_DATE+'|'+price+'|'+a.DEED_DATE,g=groups.get(k);
    if(g){g.n++;g.lot+=num(a.LAND_SIZE);g.liv+=num(a.LIVING_SPACE);if(!g.addr&&a.PHYSICAL_ADDRESS)g.addr=addr1(a)}
    else groups.set(k,{f,a,price,date:a.SALE_DATE,deed:a.DEED_DATE,n:1,lot:num(a.LAND_SIZE),liv:num(a.LIVING_SPACE),addr:addr1(a),
      built:String(a.CONST_YEAR||'').trim(),use:String(a.PUC||'').trim(),self:a.APN===a0.APN,
      dist:map.distance(c,L.latLng(+a.LATITUDE||c.lat,+a.LONGITUDE||c.lng))*FT})}
  const list=[...groups.values()].sort((x,y)=>(y.deed||0)-(x.deed||0));
  // Median price per living sq ft among sales of the same kind of property as this one
  const cls=String(a0.PUC||'').trim().slice(0,2),same=list.filter(x=>x.liv>300&&x.n===1&&x.use.slice(0,2)===cls).map(x=>x.price/x.liv).sort((p,q)=>p-q);
  const median=same.length>=3?'Median $'+Math.round(same[same.length>>1]).toLocaleString('en-US')+' per living sq ft across '+same.length+' sales with use code '+cls+'xx (like this parcel)':'';
  return {list,median}}
const saleTxt=x=>[x.date+' · '+money(x.price)+(x.liv>300?' · $'+Math.round(x.price/x.liv).toLocaleString('en-US')+'/sf':'')+(x.self?' · this parcel':''),
  (x.addr||'No address')+(x.n>1?' + '+(x.n-1)+' more parcel'+(x.n>2?'s':''):''),
  [x.liv>0?Math.round(x.liv).toLocaleString('en-US')+' sf living':'',x.lot?Math.round(x.lot).toLocaleString('en-US')+' sf lot':'',x.built&&'built '+x.built,x.use&&'use '+x.use,Math.round(x.dist).toLocaleString('en-US')+' ft away'].filter(Boolean).join(' · ')];
const saleHTML=x=>{const [l1,l2,l3]=saleTxt(x);return '<b>'+esc(l1)+'</b><br>'+esc(l2)+'<br><span class="m">'+esc(l3)+'</span>'};

// FEMA flood zone in plain words
function floodTxt(f){const z=String(f.FLD_ZONE||'').trim(),s=String(f.ZONE_SUBTY||''),bfe=+f.STATIC_BFE;
  if(f.SFHA_TF==='T')return 'Zone '+z+' · 1% annual chance (100-year) floodplain'+(bfe>-9000&&bfe?' · base flood elevation '+bfe+' ft':'')+'. Flood insurance is usually required with a mortgage.';
  if(z==='X'&&/0\.2/.test(s))return 'Zone X (shaded) · 0.2% annual chance (500-year) flood area';
  if(z==='X'&&/LEVEE/i.test(s))return 'Zone X · protected by a levee';
  if(z==='X')return 'Zone X · minimal flood hazard';
  if(z==='D')return 'Zone D · flood hazard not studied';
  return 'Zone '+z+(s?' · '+s.toLowerCase():'')}

