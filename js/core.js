/* Shared helpers, ArcGIS queries, the map, aerials, server-drawn layers and parcel lines. */
const MCA='https://gis.mcassessor.maricopa.gov/arcgis/rest/services';
const PARCELS=MCA+'/Parcels/MapServer/0';
const PHX_PLAN='https://maps.phoenix.gov/pub/rest/services/public/Planning_Permit/MapServer';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('pm_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pm_'+k,JSON.stringify(v))}catch(e){}}};

let toastT;
function toast(msg,ms=2600){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms)}

/* ---------- ArcGIS query: CORS fetch, JSONP fallback ---------- */
let jsonpN=0;
function jsonp(url,cbName='callback'){return new Promise((res,rej)=>{const cb='__pm'+(++jsonpN);const s=document.createElement('script');const tm=setTimeout(()=>{done();rej(new Error('timeout'))},15000);
  function done(){clearTimeout(tm);delete window[cb];s.remove()}
  window[cb]=d=>{done();res(d)};s.onerror=()=>{done();rej(new Error('jsonp failed'))};s.src=url+'&'+cbName+'='+cb;document.head.appendChild(s)})}
async function getJSON(full,cbName){
  try{const r=await fetch(full);return await r.json()}
  catch(e){try{return await jsonp(full,cbName)}catch(e2){throw new Error(new URL(full).hostname+' blocked or unreachable ('+(e.message||'fetch failed')+')')}}}
async function arc(url,params){
  const d=await getJSON(url+'?'+new URLSearchParams({...params,f:'json'}));
  if(d&&d.error)throw new Error(d.error.message||'Query error');return d}
// Every page of a query, past the server's per-request limit, up to max features.
async function arcAll(url,params,max=3000,page=1000){let out=[];
  for(let off=0;off<max;){const d=await arc(url,{...params,resultOffset:off,resultRecordCount:page}),fs=d.features||[];
    out=out.concat(fs);off+=fs.length;if(!fs.length||(!d.exceededTransferLimit&&fs.length<page))break}
  return out}
const env=b=>JSON.stringify({xmin:b.getWest(),ymin:b.getSouth(),xmax:b.getEast(),ymax:b.getNorth(),spatialReference:{wkid:4326}});

/* ---------- map ---------- */
const start=store.get('view',{c:[33.4484,-112.074],z:12});
// No tile fade: imagery shows the moment it arrives, instead of lines sitting over gray while tiles fade in.
const map=L.map('map',{zoomControl:false,maxZoom:22,attributionControl:true,fadeAnimation:false}).setView(start.c,start.z);
$('boot').remove();
// Warn when data won't load: a file opened straight from disk, a plain-http address, or an embedded preview. A local dev server is fine.
const devHost=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
if((location.protocol!=='https:'&&!devHost)||window.self!==window.top)setTimeout(()=>toast('Opened as '+(location.protocol==='https:'?'an embedded preview':location.protocol==='file:'?'a local file':'a plain http address')+'. Data and GPS only work at an https web address in Safari.',8000),600);
map.attributionControl.setPrefix(false);
map.on('moveend',()=>store.set('view',{c:[map.getCenter().lat,map.getCenter().lng],z:map.getZoom()}));

let aerial,staleAerials=[];
function setAerial(yr){
  if(aerial)staleAerials.push(aerial);
  const t=aerial=L.tileLayer(MCA+'/Imagery/Aerials'+yr+'/MapServer/tile/{z}/{y}/{x}',{maxZoom:22,maxNativeZoom:21,keepBuffer:4,attribution:'Imagery © Maricopa County Assessor'+"'"+'s Office',zIndex:1});
  // If the deepest tile level is missing, drop one level and redraw (once).
  let downgraded=false;t.on('tileerror',()=>{if(!downgraded&&map.getZoom()>=21){downgraded=true;t.options.maxNativeZoom=20;t.redraw()}});
  // Keep the previous year underneath until the new one has drawn, so the map never goes blank under the lines.
  const drop=()=>{if(t===aerial)staleAerials.splice(0).forEach(l=>map.removeLayer(l))};
  t.once('load',drop);setTimeout(drop,10000);
  t.addTo(map);store.set('yr',yr)}
setAerial(store.get('yr','2026'));$('yr').value=store.get('yr','2026');

const refLayer=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:22,maxNativeZoom:19,opacity:.9,zIndex:5,attribution:'Labels © Esri'});
const labelLayer=L.tileLayer(MCA+'/ParcelLabel/MapServer/tile/{z}/{y}/{x}',{maxZoom:22,maxNativeZoom:21,minZoom:17,zIndex:6});

/* Dynamic ArcGIS export image (used for Phoenix zoning, and parcels if vector loading fails) */
// Server-drawn images sit in their own pane under the vector lines, so an opaque one (slope) can't hide lot lines or overlays.
const imgPane=()=>{if(!map.getPane('imgs')){const p=map.createPane('imgs');p.style.zIndex=350;p.style.pointerEvents='none'}return 'imgs'};
// Each layer has a fixed stacking order (z): slope at the bottom, then filled areas, then lines, so two layers
// don't trade places depending on which picture happened to load last.
const ExportLayer=L.Layer.extend({
  initialize(url,layers,opts){this.url=url;this.layers=layers;this.o=Object.assign({opacity:1,minZoom:0,z:5},opts)},
  onAdd(m){this.m=m;m.on('moveend',this.refresh,this);this.refresh()},
  onRemove(m){m.off('moveend',this.refresh,this);this.seq=(this.seq||0)+1;this.m=null;if(this.img)m.removeLayer(this.img);this.img=null},
  refresh(){const m=this.m;if(!m)return;const id=this.seq=(this.seq||0)+1;
    if(m.getZoom()<this.o.minZoom||(this.o.box&&!m.getBounds().intersects(this.o.box))){if(this.img){m.removeLayer(this.img);this.img=null}return}
    const b=m.getBounds(),sz=m.getSize(),r=Math.min(window.devicePixelRatio||1,2);
    const sw=L.CRS.EPSG3857.project(b.getSouthWest()),ne=L.CRS.EPSG3857.project(b.getNorthEast());
    const p=new URLSearchParams({bbox:[sw.x,sw.y,ne.x,ne.y].join(','),bboxSR:3857,imageSR:3857,size:Math.round(sz.x*r)+','+Math.round(sz.y*r),dpi:Math.round(96*r),format:'png32',transparent:true,layers:'show:'+this.layers,f:'image'});
    if(this.o.rule){p.delete('layers');p.delete('dpi');p.set('renderingRule',JSON.stringify({rasterFunction:this.o.rule}));p.set('format','png')}
    const url=this.url+(this.o.rule?'/exportImage?':'/export?')+p,el=new Image();
    // Load and decode the picture off screen, then swap it in whole in one step: no half-drawn picture over the old one
    // (which looks darker where the two see-through images overlap), and a late answer, a failed one, or one that
    // arrives after the layer was switched off is dropped.
    el.onload=()=>(el.decode?el.decode():Promise.resolve()).catch(()=>{}).then(()=>{
      if(id!==this.seq||this.m!==m)return;
      const next=L.imageOverlay(el,b,{opacity:this.o.opacity,zIndex:this.o.z,interactive:false,pane:imgPane()}).addTo(m);
      if(this.img)m.removeLayer(this.img);this.img=next});
    el.src=url}
});
const zoningLayer=new ExportLayer(PHX_PLAN,'9',{opacity:.5,minZoom:12,z:3});
const parcelImg=new ExportLayer(MCA+'/Parcels/MapServer','0',{minZoom:16,z:9});
/* Flood zones, utilities, easements and contours: drawn by each agency's server */
const FEMA='https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer';
const bx=b=>L.latLngBounds([b[1],b[0]],[b[3],b[2]]);
const floodLayer=new ExportLayer(FEMA,'28',{opacity:.5,minZoom:12});
const utilLayers=[
  new ExportLayer('https://gis.chandleraz.gov/appsanonymous/rest/services/EM/PubWorksUtilities/MapServer','25,19,15,8,31',{minZoom:16,z:8,box:bx([-112.00,33.19,-111.66,33.37])}),
  new ExportLayer('https://gis.peoriaaz.gov/arcgis/rest/services/UT/wmUtilitiesV2/MapServer','27,51,76',{minZoom:16,z:8,box:bx([-112.47,33.55,-112.13,34.02])}),
  new ExportLayer('https://gis.mesaaz.gov/mesaaz/rest/services/Water/Hydrants/MapServer','0',{minZoom:16,z:8,box:bx([-111.92,33.26,-111.55,33.53])})];
const utilGroup=L.layerGroup(utilLayers);
const easeLayer=new ExportLayer('https://gis.peoriaaz.gov/arcgis/rest/services/UT/wmUtilitiesV2/MapServer','67,65',{opacity:.85,minZoom:15,z:7,box:bx([-112.47,33.55,-112.13,34.02])});
const CONTOURS='https://gis.maricopa.gov/arcgis/rest/services/GIO/Countywide10FootContour/MapServer';
const contourLayer=new ExportLayer(CONTOURS,'1,2',{opacity:.9,minZoom:15,z:6});
const USA_STRUCT='https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0';
const featsIn=(url,envJSON,sr,fields)=>arc(url+'/query',{geometry:envJSON,geometryType:'esriGeometryEnvelope',inSR:sr,spatialRel:'esriSpatialRelIntersects',outFields:fields,returnGeometry:true,outSR:sr,resultRecordCount:2000}).then(d=>d.features||[]);

/* ---------- parcels (vector, bright outlines) ---------- */
// Thousands of lot lines, footprints and overlay shapes draw much faster on one canvas than as separate SVG shapes.
// Fills sit under lines, and both sit under the SVG layer that holds what you tap and drag (selection, sketch, setbacks).
// They take no taps, so a tap always reaches the map or the shapes above.
const canvasPane=(name,z)=>{const p=map.createPane(name);p.style.zIndex=z;p.style.pointerEvents='none';return L.canvas({pane:name,padding:.5})};
const fillCanvas=canvasPane('fills',380),lineCanvas=canvasPane('lines',390);
const parcelGroup=L.layerGroup();let parcelReq=0,parcelVectorOK=true;
const parcelLines=new Map();  // OBJECTID -> polygon, kept while it stays in view so a pan only fetches the new lots
const PARCEL_MAX=3000;
const ringsToLatLngs=g=>(g&&g.rings||[]).map(r=>r.map(p=>[p[1],p[0]]));
const clearParcelLines=()=>{parcelGroup.clearLayers();parcelLines.clear()};
async function loadParcels(){
  if(!map.hasLayer(parcelGroup))return;
  const id=++parcelReq;
  if(map.getZoom()<17){clearParcelLines();if(map.getZoom()>=16&&!map.hasLayer(parcelImg))parcelImg.addTo(map);else if(map.getZoom()<16&&map.hasLayer(parcelImg))map.removeLayer(parcelImg);return}
  if(!parcelVectorOK){clearParcelLines();if(!map.hasLayer(parcelImg))parcelImg.addTo(map);return}
  // The old lines (or the zoom-16 picture) stay up until the new lines are ready, so they don't blink off on every move.
  // Ask which parcels are in view (ids only, no limit), then fetch shapes just for the ones not already drawn.
  try{const d=await arc(PARCELS+'/query',{geometry:env(map.getBounds()),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',returnIdsOnly:true});
    if(id!==parcelReq)return;
    const all=(d.objectIds||[]).sort((a,b)=>a-b),ids=all.slice(0,PARCEL_MAX),want=new Set(ids);
    const missing=ids.filter(o=>!parcelLines.has(o)),chunks=[];
    for(let i=0;i<missing.length;i+=250)chunks.push(missing.slice(i,i+250));
    const got=await Promise.all(chunks.map(c=>arc(PARCELS+'/query',{objectIds:c.join(','),outFields:'OBJECTID',returnGeometry:true,outSR:4326,geometryPrecision:6}).then(r=>r.features||[])));
    if(id!==parcelReq)return;
    for(const [o,poly] of parcelLines)if(!want.has(o)){parcelGroup.removeLayer(poly);parcelLines.delete(o)}
    got.flat().forEach(f=>{const o=f.attributes&&f.attributes.OBJECTID;if(o==null||parcelLines.has(o))return;
      const poly=L.polygon(ringsToLatLngs(f.geometry),{color:'#ffd23f',weight:1.4,fill:false,interactive:false,renderer:lineCanvas}).addTo(parcelGroup);parcelLines.set(o,poly)});
    if(map.hasLayer(parcelImg))map.removeLayer(parcelImg);
    if(all.length>PARCEL_MAX)toast('Showing the first '+PARCEL_MAX.toLocaleString('en-US')+' parcels. Zoom in for the rest.')}
  catch(e){if(id!==parcelReq)return;parcelVectorOK=false;loadParcels()}}

