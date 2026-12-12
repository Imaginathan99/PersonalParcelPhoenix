/* Layer switches, aerial year compare, record links, self-update, offline areas and sheets. */
/* ---------- layer toggles ---------- */
// Restore the saved time range before the first permit/case load below.
$('days').value=store.get('days2','365');
const toggles={lSaved:savedGroup,lRef:refLayer,lPar:parcelGroup,lSet:sbGroup,lFld:floodLayer,lUtil:utilGroup,lEase:easeLayer,lTopo:contourLayer,lBld:bldGroup,lLab:labelLayer,lZon:zoningLayer,lMH:mhGroup,lPer:permitGroup,lCase:caseGroup,lPlan:planLayer,lHist:histLayer,lAir:airLayer,lOZ:ozLayer,lFis:fisLayer,lSlope:slopeLayer};
for(const [id,layer] of Object.entries(toggles)){
  const el=$(id);el.checked=store.get(id,el.checked);
  const apply=()=>{if(el.checked){layer.addTo(map)}else{map.removeLayer(layer);if(id==='lPar'&&map.hasLayer(parcelImg))map.removeLayer(parcelImg)}store.set(id,el.checked);if(id==='lPar')loadParcels();if(vecLayers.includes(layer)&&el.checked)layer.load();if(id==='lBld')loadBuildings();if(id==='lMH')loadMH();if(id==='lPer')loadPermits();if(id==='lCase'){loadCases();if(el.checked)proposedZoning.addTo(map);else map.removeLayer(proposedZoning)}};
  el.addEventListener('change',apply);apply()}
$('yr').addEventListener('change',e=>{setAerial(e.target.value);if(cmpLayer)startCompare($('cmpYr').value)});

/* ---------- compare aerial years: an older year on the left of a draggable divider ---------- */
let cmpLayer=null,cmpX=.5;
const swipe=document.createElement('div');swipe.id='swipe';swipe.hidden=true;
swipe.innerHTML='<div class="sw-line"></div><button class="sw-h" aria-label="Drag to compare years">⇔</button><span class="sw-l"></span><span class="sw-r"></span><button class="sw-x" aria-label="Stop comparing">×</button>';
document.body.appendChild(swipe);
function clipCompare(){if(!cmpLayer)return;const el=cmpLayer.getContainer();if(!el)return;
  const sz=map.getSize(),nw=map.containerPointToLayerPoint([0,0]),se=map.containerPointToLayerPoint(sz),x=nw.x+sz.x*cmpX;
  el.style.clip='rect('+nw.y+'px,'+x+'px,'+se.y+'px,'+nw.x+'px)';
  swipe.style.setProperty('--x',(sz.x*cmpX)+'px')}
function startCompare(yr){stopCompare(true);if(!yr||yr==='off')return;
  cmpLayer=L.tileLayer(MCA+'/Imagery/Aerials'+yr+'/MapServer/tile/{z}/{y}/{x}',{maxZoom:22,maxNativeZoom:21,keepBuffer:4,zIndex:2});
  let down=false;cmpLayer.on('tileerror',()=>{if(!down&&map.getZoom()>=21){down=true;cmpLayer.options.maxNativeZoom=20;cmpLayer.redraw()}});
  cmpLayer.on('load tileload',clipCompare);cmpLayer.addTo(map);
  swipe.querySelector('.sw-l').textContent=yr;swipe.querySelector('.sw-r').textContent=$('yr').value;swipe.hidden=false;$('cmpYr').value=yr;clipCompare()}
function stopCompare(keep){if(cmpLayer){map.removeLayer(cmpLayer);cmpLayer=null}swipe.hidden=true;if(!keep)$('cmpYr').value='off'}
map.on('move zoom resize viewreset zoomanim',()=>requestAnimationFrame(clipCompare));
$('cmpYr').addEventListener('change',e=>{startCompare(e.target.value);if(cmpLayer){closeSheets();toast('Drag the ⇔ handle to compare',2500)}});
swipe.querySelector('.sw-x').addEventListener('click',()=>stopCompare());
{const h=swipe.querySelector('.sw-h');
  const mv=e=>{const r=map.getContainer().getBoundingClientRect();cmpX=Math.min(.98,Math.max(.02,(e.clientX-r.left)/r.width));clipCompare()};
  h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);h.addEventListener('pointermove',mv);
    h.addEventListener('pointerup',()=>h.removeEventListener('pointermove',mv),{once:true})});
  h.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){cmpX=Math.min(.98,Math.max(.02,cmpX+(e.key==='ArrowLeft'?-.05:.05)));clipCompare();e.preventDefault()}})}
$('days').addEventListener('change',e=>{store.set('days2',e.target.value);loadPermits();loadCases()});
let mvT;map.on('moveend',()=>{clearTimeout(mvT);mvT=setTimeout(()=>{loadParcels();loadBuildings();loadPermits(true);loadCases(true);vecLayers.forEach(g=>g.load())},250)});

/* ---------- tap a record: copy its number as the link opens ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('a[data-copy]');if(!a)return;
  const n=a.dataset.copy;try{navigator.clipboard.writeText(n).then(()=>toast(n+' copied. In the portal, tap Search and paste it.',5000),()=>{})}catch(err){}});

/* ---------- self-update: home-screen apps can hold an old copy; reload when a newer one is published ---------- */
async function checkUpdate(){try{const r=await fetch(location.pathname+'?check='+Date.now(),{cache:'no-store'});const t=await r.text();
  const m=/id="vnum">([^<]+)</.exec(t),cur=$('vnum').textContent;
  if(m&&m[1]>cur){toast('Updating to the latest version…');setTimeout(()=>location.replace(location.pathname+'?v='+encodeURIComponent(m[1])+(new URLSearchParams(location.search).get('apn')?'&apn='+encodeURIComponent(new URLSearchParams(location.search).get('apn')):'')),700)}}catch(e){}}
checkUpdate();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate()});

/* ---------- offline: a service worker keeps the app, tiles seen and query answers; "Save this area" fetches them ahead ---------- */
const swOK='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost');
if(swOK)navigator.serviceWorker.register('sw.js').catch(()=>{});
const offDB=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const q=indexedDB.open('parcelmap-offline',1);
    q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('parcels',{keyPath:'k'});db.createObjectStore('areas',{keyPath:'id'})};q.onsuccess=()=>res(q.result);q.onerror=()=>{dbp=null;rej(q.error)}}));
  const tx=async(st,mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})};
  return {putMany:(st,arr)=>tx(st,'readwrite',s=>{arr.forEach(v=>s.put(v))}),all:st=>tx(st,'readonly',s=>s.getAll()),clear:st=>tx(st,'readwrite',s=>s.clear()),del:(st,k)=>tx(st,'readwrite',s=>s.delete(k))}})();
const tileXY=(lat,lng,z)=>{const n=2**z,r=lat*Math.PI/180;return [Math.floor((lng+180)/360*n),Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)]};
const TILE_CAP=4000;
function tilePlan(b,z0){
  const srcs=()=>[aerial._url,map.hasLayer(refLayer)?refLayer._url:null,labelLayer._url].filter(Boolean);
  let list=[],zMax=Math.min(20,z0+3);
  for(;zMax>=z0;zMax--){list=[];
    for(let z=Math.max(12,z0-2);z<=zMax;z++){const [x0,y0]=tileXY(b.getNorth(),b.getWest(),z),[x1,y1]=tileXY(b.getSouth(),b.getEast(),z);
      for(const u of srcs()){if(u===labelLayer._url&&z<17)continue;if(u===refLayer._url&&z>19)continue;
        for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)list.push(u.replace('{z}',z).replace('{x}',x).replace('{y}',y))}}
    if(list.length<=TILE_CAP)break}
  return {list,zMax}}
let offBusy=false;
async function saveArea(){
  if(offBusy)return;const st=$('offStat');
  if(!swOK){st.textContent='Offline saving needs the https web address (or the home-screen app).';return}
  if(map.getZoom()<15){st.textContent='Zoom in to a neighborhood (about ½ mile across or less) first.';return}
  const b=map.getBounds(),{list,zMax}=tilePlan(b,map.getZoom());
  if(zMax<map.getZoom()){st.textContent='This view is too big to save. Zoom in one or two steps.';return}
  offBusy=true;$('offSave').disabled=true;
  try{await navigator.serviceWorker.ready;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    // Parcels with full details, so tapping and search work without signal
    st.textContent='Saving parcels…';
    const q={geometry:env(b.pad(.1)),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6,orderByFields:'OBJECTID',resultRecordCount:1000};
    const fs=await arcAll(PARCELS+'/query',q,5000);
    await offDB.putMany('parcels',fs.map(f=>{const xs=[],ys=[];(f.geometry.rings||[]).forEach(r=>r.forEach(p=>{xs.push(p[0]);ys.push(p[1])}));
      return {k:f.attributes.APN||f.attributes.OBJECTID,bbox:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],f}}));
    // Map tiles, six at a time, through the service worker (which keeps them)
    let done=0,fail=0,i=0;const t0=Date.now();
    const worker=async()=>{while(i<list.length){const u=list[i++];try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)fail++;await r.arrayBuffer()}catch(e){fail++}
      if(++done%20===0||done===list.length)st.textContent='Saving map tiles… '+done.toLocaleString('en-US')+' of '+list.length.toLocaleString('en-US')}};
    await Promise.all(Array.from({length:6},worker));
    const c=b.getCenter();
    await offDB.putMany('areas',[{id:Date.now(),t:Date.now(),b:[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()],c:[c.lat,c.lng],z:map.getZoom(),zMax,tiles:list.length-fail,parcels:fs.length,
      name:(selFeature&&addr1(selFeature.attributes))||('Area near '+c.lat.toFixed(4)+', '+c.lng.toFixed(4))}]);
    st.textContent='Saved '+fs.length.toLocaleString('en-US')+' parcels and '+(list.length-fail).toLocaleString('en-US')+' map tiles (zoom '+Math.max(12,map.getZoom()-2)+'–'+zMax+') in '+Math.round((Date.now()-t0)/1000)+' s.'+(fail?' '+fail+' tiles didn'+"'"+'t load (often blank areas).':'');
    listAreas()}
  catch(e){st.textContent='Saving stopped: '+(e.message||e)}
  finally{offBusy=false;$('offSave').disabled=false}}
async function listAreas(){let a=[];try{a=(await offDB.all('areas')).sort((x,y)=>y.t-x.t)}catch(e){}
  let est='';try{if(navigator.storage&&navigator.storage.estimate){const s=await navigator.storage.estimate();est=' · '+(s.usage/1048576).toFixed(0)+' MB used on this device'}}catch(e){}
  $('offList').innerHTML=a.length?a.map(x=>'<button class="sale" data-id="'+x.id+'"><b>'+esc(x.name)+'</b><br><span class="m">'+new Date(x.t).toLocaleDateString('en-US')+' · '+x.parcels.toLocaleString('en-US')+' parcels · '+x.tiles.toLocaleString('en-US')+' tiles to zoom '+x.zMax+'</span></button>').join('')+'<div class="sub">'+a.length+' area'+(a.length>1?'s':'')+est+'</div>':'';
  $('offList').onclick=e=>{const btn=e.target.closest('[data-id]');if(!btn)return;const x=a.find(y=>y.id==btn.dataset.id);closeSheets();map.flyToBounds([[x.b[0],x.b[1]],[x.b[2],x.b[3]]],{duration:1.1})};
  $('offClear').style.display=a.length?'':'none'}
async function clearOffline(){if(!confirm('Delete all saved offline areas and stored map tiles from this device? Saved parcels (★) and their notes stay.'))return;
  await offDB.clear('parcels');await offDB.clear('areas');
  for(const k of await caches.keys())if(k.startsWith('pm-tiles')||k.startsWith('pm-data'))await caches.delete(k);
  $('offStat').textContent='Offline data cleared.';listAreas()}
$('offSave').addEventListener('click',saveArea);$('offClear').addEventListener('click',clearOffline);
const netBadge=()=>$('offline').style.display=navigator.onLine?'none':'';
addEventListener('online',netBadge);addEventListener('offline',netBadge);netBadge();

/* ---------- sheets ---------- */
function openSheet(id){for(const s of document.querySelectorAll('.sheet'))s.classList.toggle('open',s.id===id)}
// Wide screens show sheets as a side panel on the left (see the CSS), with no dragging.
const WIDE=matchMedia('(min-width:900px)');
function closeSheets(){for(const s of document.querySelectorAll('.sheet'))s.classList.remove('open')}
/* The parcel sheet rests at three heights like a maps place card: peek (title, key facts, actions), half and full. */
const DETENTS=['peek','half','full'];
function setDetent(d){const s=$('info');if(!s)return;DETENTS.forEach(k=>s.classList.toggle('d-'+k,k===d));s.dataset.d=d;
  if(d==='peek'){const acts=s.querySelector('.acts');if(acts)s.style.setProperty('--peek',Math.round(acts.getBoundingClientRect().bottom-s.getBoundingClientRect().top+s.scrollTop+parseFloat(getComputedStyle(s).paddingBottom)+4)+'px');s.scrollTop=0}}
const stepDetent=dir=>{const s=$('info'),i=DETENTS.indexOf(s.dataset.d||'half')+dir;if(i<0){const c=s.querySelector('[data-close]');if(c)c.click();else closeSheets();return}setDetent(DETENTS[Math.min(i,2)])};
{const s=$('info');
  // Tap the grabber to cycle; tap the peeking card to raise it; scrolling the half-height card raises it to full.
  s.addEventListener('click',e=>{if(Date.now()-(s._dragT||0)<400)return;if(e.target.closest('.grab')){setDetent(s.dataset.d==='full'?'half':s.dataset.d==='half'?'full':'half');return}
    if(s.dataset.d==='peek'&&!e.target.closest('a,button,input,select,textarea,summary,label'))setDetent('half')});
  s.addEventListener('scroll',()=>{if(s.dataset.d==='half'&&s.scrollTop>40&&!s.classList.contains('drag'))setDetent('full')},{passive:true})}
/* drag a sheet down by its handle or header to dismiss; it follows the finger, then springs open or away */
for(const s of document.querySelectorAll('.sheet')){let y0=null,dy=0,raw=0,pts=[];
  s.addEventListener('pointerdown',e=>{if(WIDE.matches||!s.classList.contains('open')||(e.pointerType==='mouse'&&e.button)||!e.target.closest('.grab,.sh')||e.target.closest('a,button,input,select,textarea'))return;
    y0=e.clientY;dy=0;raw=0;pts=[[e.timeStamp,e.clientY]];s.setPointerCapture(e.pointerId);s.classList.add('drag')});
  s.addEventListener('pointermove',e=>{if(y0==null)return;const d=e.clientY-y0;raw=d;dy=d>0?d:-Math.sqrt(-d)*2.5;
    s.style.transform='translateY('+dy+'px)';pts.push([e.timeStamp,e.clientY]);if(pts.length>6)pts.shift()});
  const end=()=>{if(y0==null)return;y0=null;s.classList.remove('drag');s.style.transform='';
    const a=pts[0],b=pts[pts.length-1],v=b&&a&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0;
    if(s.id==='info'){if(Math.abs(raw)>8)s._dragT=Date.now();if(raw<-40||(v<-.4&&raw<-15))stepDetent(1);else if(raw>80||(v>.5&&raw>20))stepDetent(-1);return}
    if(dy>110||(v>.5&&dy>20)){const c=s.querySelector('[data-close]');if(c)c.click();else closeSheets()}};
  s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end)}
$('layersBtn').addEventListener('click',()=>{if($('layers').classList.contains('open'))closeSheets();else{openSheet('layers');listAreas()}});
document.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c){closeSheets();if(c.dataset.close==='info')clearSel();else if(c.dataset.close==='exp'&&selFeature)openSheet('info')}});

/* Back closes things: a sheet, the Tools menu or an active tool adds one history entry when it opens,
   so the phone's Back gesture (or the browser's Back button) closes it instead of leaving the app. */
{let ours=false,ignore=0,t=null;
  const top=()=>{const m=$('toolsMenu');if(m&&!m.hidden)return 'menu';const s=document.querySelector('.sheet.open');if(s)return s;return $('tool')&&!$('tool').hidden?'tool':null};
  const sync=()=>{clearTimeout(t);t=setTimeout(()=>{const open=!!top();
    if(open&&!ours){history.pushState({pm:1},'');ours=true}
    else if(!open&&ours){ours=false;if(history.state&&history.state.pm){ignore++;history.back()}}},80)};
  addEventListener('popstate',()=>{if(ignore){ignore--;return}if(!ours)return;ours=false;const x=top();
    if(x==='menu')$('toolsBtn').click();
    else if(x==='tool')$('tDone').click();
    else if(x){const c=x.querySelector('[data-close]');if(c)c.click();else closeSheets()}
    sync()});
  const obs=new MutationObserver(sync);
  document.querySelectorAll('.sheet,#tool,#toolsMenu').forEach(el=>obs.observe(el,{attributes:true,attributeFilter:['class','hidden']}))}
