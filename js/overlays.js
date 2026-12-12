/* Overlays and hazards at a parcel, overlay map layers and building footprints. */
/* ---------- overlays and hazards at the parcel ---------- */
const LUKE='https://maps.goodyearaz.gov/server/rest/services/Basemaps/Luke_Air_Force_Base_Vicinity_Map/MapServer',LUKE_BOX=[-112.67,33.29,-112.13,33.77];
const MESA_PL='https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningLayers/MapServer';
const OZ1='https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/Opportunity_Zones/FeatureServer/13',OZ2='https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/OpportunityZones2/FeatureServer/0';
const AZGS='https://services1.arcgis.com/Ezk9fcjSUkeadg6u/arcgis/rest/services/',FISS=AZGS+'AZGS_Mapped_Earth_Fissures/FeatureServer/12',FSTUDY=AZGS+'AZGS_Fissure_study_areas/FeatureServer/14';
const FIS_TYPE={'321':['Continuous','#ff5c5c'],'322':['Discontinuous','#ffb74d'],'323':['Reported, unconfirmed','#fff176'],'324':['Unsurveyed','#bdbdbd']};
const GIL_HBOX=[-111.80,33.345,-111.78,33.365];const TEMPE_HIST='https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/Historic_District/FeatureServer/0',GIL_HERIT='https://maps.gilbertaz.gov/arcgis/rest/services/HeritageBoundary/MapServer/0';
const ELEV='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer';
const isAir=n=>/AIRPORT|DVAO/i.test(n||'');
const OV_SOURCES=[
 {box:BOX.Phoenix,url:PHX_PLAN+'/8',fields:'NAME,REGULATORY',item:t=>({kind:isAir(t.NAME)?'airport':'plan',name:t.NAME,adu:isAir(t.NAME)?'check':null})},
 {box:BOX.Phoenix,url:PHX_PLAN+'/6',fields:'NAME,STATUS',item:t=>({kind:'historic',name:'Historic: '+t.NAME+(t.STATUS?' ('+t.STATUS+')':'')})},
 {box:BOX.Tempe,url:TEMPE_HIST,fields:'DistrictName',item:t=>({kind:'historic',name:'Tempe historic district: '+t.DistrictName})},
 {box:BOX.Mesa,url:MESA_PL+'/11',fields:'Name',item:t=>({kind:'historic',name:'Mesa historic district: '+t.Name})},
 {box:BOX.Mesa,url:MESA_PL+'/10',fields:'Name',item:t=>({kind:'historic',name:'Mesa historic landmark: '+t.Name})},
 {box:BOX.Mesa,url:MESA_PL+'/3',fields:'Name_Short,Airport',item:t=>({kind:'airport',name:t.Airport+' overflight area '+String(t.Name_Short||'').replace(/^AOA\s*/,''),adu:'check'})},
 {box:BOX.Mesa,url:'https://gis.mesaaz.gov/mesaaz/rest/services/Planning/ZoningOverlay/MapServer/0',fields:'Overlay,Description',item:t=>({kind:'plan',name:'Mesa overlay '+t.Overlay+(t.Description?' · '+t.Description:'')})},
 {box:GIL_HBOX,url:GIL_HERIT,fields:'NAME',item:t=>({kind:'historic',name:'Gilbert '+(t.NAME||'Heritage District')})},
 {box:LUKE_BOX,url:LUKE+'/2',fields:'Name',item:()=>({kind:'military',name:'Luke AFB vicinity (City of Goodyear map)',adu:'no'})},
 {box:LUKE_BOX,url:LUKE+'/3',where:"HIDE IS NULL OR HIDE<>'YES'",fields:'SURFACE',item:t=>({kind:'military',name:'Luke AFB accident potential zone'+(t.SURFACE?' '+t.SURFACE:'')})},
 {url:OZ2,fields:'Census_Tract_Number,Rural_QOZ',item:t=>({kind:'oz',name:'Opportunity Zone 2.0, tract '+t.Census_Tract_Number+(/^y|true|1/i.test(String(t.Rural_QOZ))?' (rural)':'')+' · Jan 1, 2027 to Dec 31, 2036'})},
 {url:OZ1,fields:'TRACT',item:t=>({kind:'oz',name:'Opportunity Zone (2018 map), tract '+t.TRACT+' · ends Dec 31, 2028'})}];
const inBox=(c,b)=>!b||(c.lng>=b[0]&&c.lng<=b[2]&&c.lat>=b[1]&&c.lat<=b[3]);
async function overlaysAt(c){
  const rs=await Promise.allSettled(OV_SOURCES.filter(s=>inBox(c,s.box)).map(s=>{const q=ms=>withTimeout(arc(s.url+'/query',{...PT(c),...(s.where?{where:s.where}:{}),outFields:s.fields}),ms);
    return q(8000).catch(()=>q(12000)).then(d=>(d.features||[]).map(f=>{const t={};for(const k in f.attributes)t[k.split('.').pop()]=f.attributes[k];return s.item(t)}))}));
  const out=[],seen=new Set();rs.forEach(r=>{if(r.status==='fulfilled')r.value.forEach(o=>{if(!seen.has(o.name)){seen.add(o.name);out.push(o)}})});
  return {list:out,failed:rs.filter(r=>r.status!=='fulfilled').length}}
const OV_ICON={airport:'✈︎',military:'✈︎',historic:'🏛',oz:'＄',plan:'▦'};
const ovHTML=o=>o.list.length?o.list.map(x=>(x.adu==='no'||x.adu==='check'?'<b style="color:#ff8a65">':'')+esc((OV_ICON[x.kind]||'')+' '+x.name)+(x.adu==='no'?' · state ADU law doesn'+"'"+'t apply here':x.adu==='check'?' · state ADU law doesn'+"'"+'t apply where airport noise is over 65 dB':'')+(x.adu?'</b>':'')).join('<br>')+(o.failed?'<br><span class="m">'+o.failed+' source(s) didn'+"'"+'t answer</span>':''):
  '<span class="m">None found'+(o.failed?' ('+o.failed+' source(s) didn'+"'"+'t answer)':'')+'</span>';
// Earth fissures within half a mile, and the AZGS study area if the parcel is in one.
async function fissuresNear(c){
  const [d,s]=await Promise.all([arc(FISS+'/query',{geometry:c.lng+','+c.lat,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',distance:805,units:'esriSRUnit_Meter',outFields:'Symbol',returnGeometry:true,outSR:4326,geometryPrecision:6,resultRecordCount:500}),
    arc(FSTUDY+'/query',{...PT(c),outFields:'Name,PDF'}).catch(()=>({features:[]}))]);
  const P=planar(c.lat,c.lng);let best=null;
  (d.features||[]).forEach(f=>(f.geometry&&f.geometry.paths||[]).forEach(p=>{if(p.length<2)return;const dd=distPoly([0,0],p.map(q=>P.fwd([q[1],q[0]])));if(!best||dd<best.d)best={d:dd,sym:String(f.attributes.Symbol)}}));
  return {best,study:(s.features||[])[0]}}
// Grade across the lot from USGS 3DEP 1 m elevation: a plane fitted to points inside the lot.
async function lotSlope(rings){
  const lot=rings.slice().sort((x,y)=>Math.abs(ringArea(y))-Math.abs(ringArea(x)))[0],b=L.latLngBounds(lot),pts=[];
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){const p=[b.getSouth()+(b.getNorth()-b.getSouth())*(i+.5)/7,b.getWest()+(b.getEast()-b.getWest())*(j+.5)/7];if(pip(p,[lot]))pts.push(p)}
  if(pts.length<4)lot.slice(0,12).forEach(p=>pts.push(p));
  const d=await arc(ELEV+'/getSamples',{geometry:JSON.stringify({points:pts.map(p=>[p[1],p[0]]),spatialReference:{wkid:4326}}),geometryType:'esriGeometryMultipoint',returnFirstValueOnly:true});
  const P=planar(pts[0][0],pts[0][1]),S=(d.samples||[]).map(s=>{const z=parseFloat(s.value);return isFinite(z)&&z>-1000?[...P.fwd([s.location.y,s.location.x]),z]:null}).filter(Boolean);
  if(S.length<4)return null;
  // Least squares z = ax + by + c
  let sx=0,sy=0,sz=0,sxx=0,syy=0,sxy=0,sxz=0,syz=0;const n=S.length;S.forEach(([x,y,z])=>{sx+=x;sy+=y;sz+=z;sxx+=x*x;syy+=y*y;sxy+=x*y;sxz+=x*z;syz+=y*z});
  const mx=sx/n,my=sy/n,mz=sz/n,Cxx=sxx/n-mx*mx,Cyy=syy/n-my*my,Cxy=sxy/n-mx*my,Cxz=sxz/n-mx*mz,Cyz=syz/n-my*mz,det=Cxx*Cyy-Cxy*Cxy;
  if(Math.abs(det)<1e-9)return null;
  const ga=(Cxz*Cyy-Cyz*Cxy)/det,gb=(Cyz*Cxx-Cxz*Cxy)/det,zs=S.map(s=>s[2]);
  const dir=['east','northeast','north','northwest','west','southwest','south','southeast'][Math.round(((Math.atan2(-gb,-ga)*180/Math.PI)+360)%360/45)%8];
  return {pct:Math.hypot(ga,gb)*100,fall:(Math.max(...zs)-Math.min(...zs))*FT,lo:Math.min(...zs)*FT,hi:Math.max(...zs)*FT,dir,n}}

/* ---------- overlay map layers: drawn from each agency's features in view ---------- */
function vecOverlay(srcs,minZoom){const g=L.layerGroup();let req=0;
  g.load=async()=>{if(!map.hasLayer(g))return;const id=++req;if(map.getZoom()<minZoom){g.clearLayers();return}
    const b=map.getBounds(),tol=(360/(256*2**map.getZoom())).toFixed(8),near2=s=>!s.box||!(b.getWest()>s.box[2]||b.getEast()<s.box[0]||b.getSouth()>s.box[3]||b.getNorth()<s.box[1]);
    const rs=await Promise.allSettled(srcs.filter(near2).map(s=>arc(s.url+'/query',{where:s.where||'1=1',geometry:env(b),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',
      outFields:s.fields||'OBJECTID',returnGeometry:true,outSR:4326,geometryPrecision:6,maxAllowableOffset:tol,resultRecordCount:2000}).then(d=>[s,d.features||[]])));
    if(id!==req)return;g.clearLayers();
    rs.forEach(r=>{if(r.status!=='fulfilled')return;const [s,fs]=r.value;fs.forEach(f=>{const st={...s.style(f.attributes||{}),interactive:false,renderer:fillCanvas},gm=f.geometry||{};
      if(gm.rings)L.polygon(ringsToLatLngs(gm),st).addTo(g);else if(gm.paths)L.polyline(gm.paths.map(p=>p.map(q=>[q[1],q[0]])),st).addTo(g)})})};
  return g}
const HIST_ST=()=>({color:'#ffcc80',weight:2,fillColor:'#ffcc80',fillOpacity:.18});
const histLayer=vecOverlay([{box:BOX.Phoenix,url:PHX_PLAN+'/6',style:HIST_ST},{box:BOX.Tempe,url:TEMPE_HIST,style:HIST_ST},{box:BOX.Mesa,url:MESA_PL+'/11',style:HIST_ST},{box:BOX.Mesa,url:MESA_PL+'/10',style:HIST_ST},{box:GIL_HBOX,url:GIL_HERIT,style:HIST_ST}],13);
const airLayer=vecOverlay([{box:LUKE_BOX,url:LUKE+'/2',style:()=>({color:'#ff5c5c',weight:2.5,dashArray:'8 6',fill:false})},
  {box:LUKE_BOX,url:LUKE+'/3',where:"HIDE IS NULL OR HIDE<>'YES'",style:()=>({color:'#ff5c5c',weight:1.5,fillColor:'#ff5c5c',fillOpacity:.2})},
  {box:BOX.Mesa,url:MESA_PL+'/3',style:()=>({color:'#ffb74d',weight:2,fillColor:'#ffb74d',fillOpacity:.08})},
  {box:BOX.Phoenix,url:PHX_PLAN+'/8',where:"UPPER(NAME) LIKE '%AIRPORT%'",style:()=>({color:'#ff8a80',weight:2,fillColor:'#ff8a80',fillOpacity:.12})}],10);
const ozLayer=vecOverlay([{url:OZ1,style:()=>({color:'#fff',weight:2,dashArray:'6 6',fill:false})},{url:OZ2,style:()=>({color:'#39e58c',weight:2,fillColor:'#39e58c',fillOpacity:.15})}],10);
const fisLayer=vecOverlay([{url:FSTUDY,style:()=>({color:'#fff',weight:1.5,dashArray:'5 6',fill:false,opacity:.8})},
  {url:FISS,fields:'Symbol',style:t=>({color:(FIS_TYPE[t.Symbol]||[0,'#bdbdbd'])[1],weight:4,dashArray:t.Symbol==='322'?'8 5':t.Symbol==='323'?'2 5':null})}],11);
const planLayer=new ExportLayer(PHX_PLAN,'8',{opacity:.5,minZoom:11,z:2,box:bx(BOX.Phoenix)});
const slopeLayer=new ExportLayer(ELEV,null,{rule:'Slope Map',opacity:.5,minZoom:14,z:1});
const vecLayers=[histLayer,airLayer,ozLayer,fisLayer];

/* ---------- building footprints (FEMA / ORNL USA Structures) ---------- */
const bldGroup=L.layerGroup(),savedGroup=L.layerGroup();let bldReq=0;
async function loadBuildings(){if(!map.hasLayer(bldGroup))return;const id=++bldReq;
  if(map.getZoom()<17){bldGroup.clearLayers();return}
  try{const fs=await featsIn(USA_STRUCT,env(map.getBounds()),4326,'BUILD_ID');
    if(id!==bldReq)return;bldGroup.clearLayers();
    fs.forEach(f=>L.polygon(ringsToLatLngs(f.geometry),{color:'#4fc3f7',weight:1.5,fillColor:'#4fc3f7',fillOpacity:.15,interactive:false,renderer:fillCanvas}).addTo(bldGroup))}
  catch(e){toast('Building footprints didn'+"'"+'t load',3000)}}

