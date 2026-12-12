/* Multi-select, measure and building sketch. */
/* ---------- tools: select several parcels, and measure ---------- */
let mode=null;
const FT=3.28084;
const ftTxt=m=>{const f=m*FT;return f>=5280?(f/5280).toFixed(2)+' mi':f.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+' ft'};
const sfTxt=m2=>{const f=m2*FT*FT;return Math.round(f).toLocaleString('en-US')+' sf · '+(f/43560).toFixed(3)+' ac'};
const dimLabel=(ll,text,group)=>L.marker(ll,{icon:L.divIcon({className:'dimw',html:'<span>'+esc(text)+'</span>',iconSize:[0,0]}),interactive:false,keyboard:false}).addTo(group);
// Local flat projection in meters around a point (accurate to well under 0.1% across a neighborhood).
function planar(lat0,lng0){const p=lat0*Math.PI/180,mx=111412.84*Math.cos(p)-93.5*Math.cos(3*p),my=111132.92-559.82*Math.cos(2*p)+1.175*Math.cos(4*p);
  return {fwd:q=>[(q[1]-lng0)*mx,(q[0]-lat0)*my],inv:q=>[lat0+q[1]/my,lng0+q[0]/mx]}}
// Ground distance in meters on the GRS80 ellipsoid (Leaflet's map.distance uses a sphere, about 0.2% short here).
const gDist=(a,b)=>{const P=planar((a.lat+b.lat)/2,(a.lng+b.lng)/2),p=P.fwd([a.lat,a.lng]),q=P.fwd([b.lat,b.lng]);return Math.hypot(q[0]-p[0],q[1]-p[1])};
const ringArea=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return s/2};
const segInfo=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2:0,tc=Math.max(0,Math.min(1,t));return [Math.hypot(a[0]+tc*dx-p[0],a[1]+tc*dy-p[1]),t]};

/* Outer boundary of several parcels: drop the lot lines they share, then join straight runs (and gentle curves) into single lot lines. */
function lotOutline(parcels){
  const f0=parcels[0].rings[0][0],P=planar(f0[0],f0[1]);
  const r=lotLinesXY(parcels.map(p=>p.rings.map(r=>r.map(P.fwd))),0.4);
  return {area:r.area,perimeter:r.perimeter,lines:r.lines.map(l=>({len:l.len,latlngs:l.pts.map(P.inv),mid:P.inv(l.mid)}))}}
// The same on flat x/y coordinates (meters on screen, State Plane feet for CAD). TOL is in those units.
function lotLinesXY(polys,TOL){
  const ANG=4*Math.PI/180;
  const E=polys.map(rs=>{const out=[];rs.forEach(r=>{for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])>0.01)out.push([a,b])}});return out});
  let area=0;polys.forEach(rs=>{area+=Math.abs(rs.reduce((s,r)=>s+ringArea(r),0))});
  const segs=[];
  E.forEach((es,i)=>es.forEach(([a,b])=>{
    // Split at the neighbors' corners so a partly shared line keeps its unshared piece.
    const ts=[0,1];
    polys.forEach((rs,k)=>{if(k!==i)rs.forEach(r=>r.forEach(v=>{const [d,t]=segInfo(v,a,b);if(d<TOL&&t>0.001&&t<0.999)ts.push(t)}))});
    ts.sort((x,y)=>x-y);
    for(let j=0;j<ts.length-1;j++){if(ts[j+1]-ts[j]<1e-6)continue;
      const p=[a[0]+(b[0]-a[0])*ts[j],a[1]+(b[1]-a[1])*ts[j]],q=[a[0]+(b[0]-a[0])*ts[j+1],a[1]+(b[1]-a[1])*ts[j+1]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      if(!E.some((es2,k)=>k!==i&&es2.some(([c,d])=>segInfo(m,c,d)[0]<TOL)))segs.push([p,q])}}));
  const N=[],nid=p=>{for(let i=0;i<N.length;i++)if(Math.hypot(N[i][0]-p[0],N[i][1]-p[1])<TOL)return i;N.push(p);return N.length-1};
  const ed=segs.map(([p,q])=>({u:nid(p),v:nid(q),len:Math.hypot(q[0]-p[0],q[1]-p[1]),used:false})).filter(e=>e.u!==e.v);
  const adj=N.map(()=>[]);ed.forEach((e,i)=>{adj[e.u].push(i);adj[e.v].push(i)});
  const other=(e,n)=>e.u===n?e.v:e.u,dir=(a,b)=>Math.atan2(N[b][1]-N[a][1],N[b][0]-N[a][0]);
  const straight=n=>{if(adj[n].length!==2)return false;const p=other(ed[adj[n][0]],n),q=other(ed[adj[n][1]],n);let d=Math.abs(dir(p,n)-dir(n,q));if(d>Math.PI)d=2*Math.PI-d;return d<ANG};
  const walk=(s,ei)=>{const pts=[s];let n=s,len=0;for(;;){const e=ed[ei];e.used=true;len+=e.len;n=other(e,n);pts.push(n);if(n===s||!straight(n))break;const nx=adj[n].find(i=>!ed[i].used);if(nx==null)break;ei=nx}return {pts:pts.map(i=>N[i]),len}};
  const lines=[];
  N.forEach((_,n)=>{if(!straight(n))adj[n].forEach(ei=>{if(!ed[ei].used)lines.push(walk(n,ei))})});
  ed.forEach((e,ei)=>{if(!e.used)lines.push(walk(e.u,ei))});
  const mid=(pts,len)=>{let h=len/2;for(let i=1;i<pts.length;i++){const s=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(h<=s){const t=s?h/s:0;return [pts[i-1][0]+t*(pts[i][0]-pts[i-1][0]),pts[i-1][1]+t*(pts[i][1]-pts[i-1][1])]}h-=s}return pts[pts.length-1]};
  return {area,perimeter:lines.reduce((s,l)=>s+l.len,0),lines:lines.map(l=>({len:l.len,pts:l.pts,mid:mid(l.pts,l.len)}))}}

const pLayer=L.layerGroup().addTo(map);let picked=[],pOut=null;
function togglePick(f){const a=f.attributes,key=a.APN||a.OBJECTID,i=picked.findIndex(p=>p.key===key);
  if(i>=0)picked.splice(i,1);else picked.push({key,f,rings:ringsToLatLngs(f.geometry)});drawPicked()}
function drawPicked(){pLayer.clearLayers();pOut=null;
  picked.forEach(p=>L.polygon(p.rings,{color:'#ff3d7f',weight:1,dashArray:'4 4',fillColor:'#ff3d7f',fillOpacity:.22,interactive:false}).addTo(pLayer));
  if(picked.length){pOut=lotOutline(picked);
    pOut.lines.forEach(l=>{L.polyline(l.latlngs,{color:'#00e5ff',weight:3,interactive:false}).addTo(pLayer);if(l.len*FT>=1)dimLabel(l.mid,ftTxt(l.len),pLayer)})}
  renderTool()}

const mLayer=L.layerGroup().addTo(map),mDraw=L.layerGroup().addTo(map);let mPts=[],mClosed=false;
function addMeasurePt(ll){const first=!mPts.length;
  const m=L.marker(ll,{icon:L.divIcon({className:'vtx'+(first?' first':''),iconSize:[30,30]}),draggable:true,autoPan:false,keyboard:false}).addTo(mLayer);
  m.on('drag',drawMeasure);
  m.on('click',()=>{if(m===mPts[0]&&mPts.length>=3&&!mClosed){mClosed=true;drawMeasure()}});
  mPts.push(m);drawMeasure()}
const mPath=()=>{const ll=mPts.map(m=>m.getLatLng());return mClosed?ll.concat([ll[0]]):ll};
const mTotal=()=>{const p=mPath();let s=0;for(let i=1;i<p.length;i++)s+=gDist(p[i-1],p[i]);return s};
const mArea=()=>{const ll=mPts.map(m=>m.getLatLng()),P=planar(ll[0].lat,ll[0].lng);return Math.abs(ringArea(ll.map(x=>P.fwd([x.lat,x.lng]))))};
function drawMeasure(){mDraw.clearLayers();const p=mPath();
  if(p.length>1){
    if(mClosed)L.polygon(p,{stroke:false,fillColor:'#00e5ff',fillOpacity:.15,interactive:false}).addTo(mDraw);
    L.polyline(p,{color:'#00e5ff',weight:3,interactive:false}).addTo(mDraw);
    for(let i=1;i<p.length;i++)dimLabel(L.latLng((p[i-1].lat+p[i].lat)/2,(p[i-1].lng+p[i].lng)/2),ftTxt(gDist(p[i-1],p[i])),mDraw)}
  renderTool()}


/* ---------- sketch a building: shapes on the open parcel, checked live against its setbacks and coverage ---------- */
const skLayer=L.layerGroup().addTo(map),skDraw=L.layerGroup().addTo(map);let skShapes=[],skFeature=null;
const skCur=()=>{const s=skShapes[skShapes.length-1];return s&&!s.closed?s:null};
function addSketchPt(ll){let s=skCur();if(!s){s={m:[],closed:false};skShapes.push(s)}
  const first=!s.m.length,m=L.marker(ll,{icon:L.divIcon({className:'vtx sk'+(first?' first':''),iconSize:[30,30]}),draggable:true,autoPan:false,keyboard:false}).addTo(skLayer);
  m.on('drag',drawSketch);m.on('click',()=>{if(m===s.m[0]&&s.m.length>=3&&!s.closed){s.closed=true;drawSketch()}});
  s.m.push(m);drawSketch()}
const skXY=s=>s.m.map(m=>{const p=m.getLatLng();return sbPlan.P.fwd([p.lat,p.lng])});
// Each closed shape's area (sf), and which setbacks it crosses (by how much).
function sketchCheck(){if(!sbPlan)return null;const F=1/.3048,cov=covOf(sbPlan.std),lotSf=+sbPlan.feature.attributes.LAND_SIZE||Math.abs(ringArea(sbPlan.lot))*F*F;
  let total=0;const hits={},outside=[];
  skShapes.forEach((s,i)=>{if(s.m.length<2)return;const xy=skXY(s);if(s.closed)total+=Math.abs(ringArea(xy))*F*F;
    // Corners and edge points every ~2 ft, so an edge that cuts a corner of a setback is caught too.
    const pts=[];for(let k=0;k<xy.length-(s.closed?0:1);k++){const a=xy[k],b=xy[(k+1)%xy.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.6));for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
    if(!s.closed)pts.push(xy[xy.length-1]);
    pts.forEach(p=>{if(!pipXY(p,sbPlan.lot)){outside[i]=1;return}
      sbPlan.lines.forEach((l,li)=>{if(!l.d)return;const d=distPoly(p,l.pts)*F;if(d<l.d-.05){const by=l.d-d;if(!hits[li]||by>hits[li].by)hits[li]={l,by,shape:i+1}}})})});
  // Overlapping shapes: count shared area once (sampled on a fine grid; exact sum when nothing overlaps).
  const closed=skShapes.filter(s=>s.closed).map(skXY);let overlap=false;
  if(closed.length>1){const all=closed.flat(),x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]));
    const N=300,sx=(x1-x0)/N,sy=(y1-y0)/N;let inAny=0,multi=0;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=[x0+(i+.5)*sx,y0+(j+.5)*sy];let k=0;for(const r of closed)if(pipXY(p,r))k++;if(k)inAny++;if(k>1)multi++}
    if(multi){overlap=true;total=inAny*sx*sy*F*F}}
  return {total,overlap,lotSf,cov,pct:lotSf?total/lotSf*100:0,hits:Object.values(hits),outside:outside.filter(Boolean).length}}
function drawSketch(){skDraw.clearLayers();if(!sbPlan)return renderTool();const ck=sketchCheck();
  skShapes.forEach((s,i)=>{const ll=s.m.map(m=>m.getLatLng());if(ll.length<2)return;
    const bad=ck.hits.some(h=>h.shape===i+1),col=bad?'#ff5c5c':'#39e58c';
    if(s.closed)L.polygon(ll,{color:col,weight:3,fillColor:col,fillOpacity:.22,interactive:false}).addTo(skDraw);else L.polyline(ll,{color:col,weight:3,dashArray:'6 5',interactive:false}).addTo(skDraw);
    const path=s.closed?ll.concat([ll[0]]):ll;for(let k=1;k<path.length;k++)dimLabel(L.latLng((path[k-1].lat+path[k].lat)/2,(path[k-1].lng+path[k].lng)/2),ftTxt(gDist(path[k-1],path[k])),skDraw)});
  renderTool()}
function sketchHTML(){if(!sbPlan)return '<b>Sketch</b><br><span class="m">Open a parcel with zoning standards first; the sketch is checked against its setbacks.</span>';
  const ck=sketchCheck(),n=v=>Math.round(v).toLocaleString('en-US');
  if(!skShapes.length)return '<b>Sketch a building</b><br><span class="m">Tap the map to place corners, then tap the first corner to close the shape. Or use Add box for a rectangle set square to the front lot line.</span>';
  const open=skCur();
  return '<b>'+(ck.overlap?'About ':'')+n(ck.total)+' sf footprint'+(ck.lotSf?' · '+ck.pct.toFixed(1)+'% of the lot':'')+'</b>'+(ck.overlap?' <span class="m">(overlaps counted once)</span>':'')+
    (ck.cov?'<br>'+(ck.pct<=ck.cov?'<span class="ok">✓ Within '+ck.cov+'% '+(sbPlan.std.covPct?'building':'lot')+' coverage</span>':'<span class="bad">✕ Over the '+ck.cov+'% coverage limit by '+n((ck.pct-ck.cov)/100*ck.lotSf)+' sf</span>'):'<br><span class="m">No coverage limit in these standards</span>')+
    '<br>'+(ck.hits.length?[...new Set(ck.hits.map(h=>'<span class="bad">✕ '+(Math.round(h.by*10)/10).toFixed(1)+' ft into the '+h.l.d+' ft '+esc(h.l.role)+' setback'+(skShapes.length>1?' (shape '+h.shape+')':'')+'</span>'))].join('<br>'):'<span class="ok">✓ Clear of all setbacks</span>')+
    (ck.outside?'<br><span class="bad">✕ Part of the sketch is outside the lot</span>':'')+
    '<br><span class="m">'+(open?'Tap the first corner to close this shape.':'Tap the map to start another shape. Drag a corner to adjust it.')+' Checked against the setbacks drawn on the map; projections, eaves and accessory buildings have their own rules.</span>'}
async function ensurePlan(){if(sbPlan||!selFeature)return;const z=parcelRecs.zone;if(!z||!z.std)return;
  if(!$('lSet').checked){$('lSet').checked=true;$('lSet').dispatchEvent(new Event('change'))}
  await showSetbacks(selFeature,z.std,z.key).catch(()=>null)}
function addBox(){if(!sbPlan){toast('Open a parcel with zoning standards first');return}
  const v=prompt('Box size in feet, width × depth (width runs along the front lot line)','40 x 60');if(!v)return;
  const m=String(v).match(/([\d.]+)\s*[x×*,\s]\s*([\d.]+)/i);if(!m){toast('Type it like 40 x 60');return}
  const W=+m[1]*.3048,D=+m[2]*.3048,fr=sbPlan.lines.find(l=>l.role==='front');if(!fr||!(W>0&&D>0))return;
  const a=fr.pts[0],b=fr.pts[fr.pts.length-1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-fr.n[0],-fr.n[1]];  // n points into the lot
  const poly=sbPlan.buildable||sbPlan.lot;let cx=0,cy=0;poly.forEach(p=>{cx+=p[0];cy+=p[1]});cx/=poly.length;cy/=poly.length;
  // Front edge on the front setback line, centered across the buildable area.
  const dFront=((cx-a[0])*n[0]+(cy-a[1])*n[1]),off=(fr.d||0)*.3048,start=[cx+n[0]*(off-dFront),cy+n[1]*(off-dFront)];
  const c=[[start[0]-u[0]*W/2,start[1]-u[1]*W/2],[start[0]+u[0]*W/2,start[1]+u[1]*W/2],[start[0]+u[0]*W/2+n[0]*D,start[1]+u[1]*W/2+n[1]*D],[start[0]-u[0]*W/2+n[0]*D,start[1]-u[1]*W/2+n[1]*D]];
  if(skCur())skShapes.pop().m.forEach(mk=>skLayer.removeLayer(mk));
  c.forEach(p=>{const q=sbPlan.P.inv(p);addSketchPt(L.latLng(q[0],q[1]))});skCur().closed=true;drawSketch()}
function clearSketch(){skLayer.clearLayers();skDraw.clearLayers();skShapes=[]}
// Sketch shapes in lat/lng (closed ones only), for export.
const sketchRings=()=>skShapes.filter(s=>s.closed).map(s=>s.m.map(m=>{const p=m.getLatLng();return [p.lat,p.lng]}));
function renderTool(){const T=$('toolTxt');
  if(mode==='sketch'){T.innerHTML=sketchHTML();return}
  if(mode==='multi'){const n=picked.length;
    if(!n){T.innerHTML='<b>Select parcels</b><br><span class="m">Tap parcels to add them. Tap one again to remove it.</span>';return}
    const asr=picked.every(p=>+p.f.attributes.LAND_SIZE>0)?picked.reduce((s,p)=>s+(+p.f.attributes.LAND_SIZE),0):0;
    T.innerHTML='<b>'+n+' parcel'+(n>1?'s':'')+' · '+sfTxt(pOut.area)+'</b>'+
      '<br>Perimeter '+ftTxt(pOut.perimeter)+' · '+pOut.lines.length+' lot line'+(pOut.lines.length===1?'':'s')+
      (asr?'<br><span class="m">Assessor lot sizes add up to '+Math.round(asr).toLocaleString('en-US')+' sf · '+(asr/43560).toFixed(3)+' ac. The area above is measured from the mapped lines.</span>':'')+
      '<details><summary>Parcels</summary><ol>'+picked.map(p=>'<li>'+esc(String(p.f.attributes.PHYSICAL_ADDRESS||'No address').replace(/\s+/g,' '))+' <span class="m">· '+esc(p.f.attributes.APN_DASH||p.f.attributes.APN||'')+'</span></li>').join('')+'</ol></details>'}
  else if(mode==='measure'){const n=mPts.length;
    if(!n)T.innerHTML='<b>Measure</b><br><span class="m">Tap the map to drop points.</span>';
    else if(n===1)T.innerHTML='<b>Measure</b><br><span class="m">Tap another point.</span>';
    else if(mClosed)T.innerHTML='<b>Area '+sfTxt(mArea())+'</b><br>Perimeter '+ftTxt(mTotal())+'<br><span class="m">Drag a point to adjust it.</span>';
    else T.innerHTML='<b>'+ftTxt(mTotal())+'</b> · '+(n-1)+' segment'+(n>2?'s':'')+'<br><span class="m">Drag a point to adjust it.'+(n>=3?' Tap the first point to close the shape and get its area.':'')+'</span>'}}

function clearTool(){picked=[];pOut=null;pLayer.clearLayers();mLayer.clearLayers();mDraw.clearLayers();mPts=[];mClosed=false}
async function setMode(m){const keep=selFeature,prev=mode;
  mode=mode===m?null:m;clearTool();
  $('multiBtn').classList.toggle('act',mode==='multi');$('measBtn').classList.toggle('act',mode==='measure');$('skBtn').classList.toggle('act',mode==='sketch');
  $('tBox').hidden=mode!=='sketch';$('tMail').hidden=mode!=='multi';
  $('tool').hidden=!mode;
  // A sketch stays with its parcel (for export) until another parcel opens or it is cleared; markers lock outside sketch mode.
  skShapes.forEach(s=>s.m.forEach(mk=>mk.dragging&&(mode==='sketch'?mk.dragging.enable():mk.dragging.disable())));
  if(mode==='sketch'){closeSheets();$('results').style.display='none';
    if(!keep){toast('Open a parcel first, then tap Sketch');mode=null;$('skBtn').classList.remove('act');$('tool').hidden=true;$('tBox').hidden=true;return}
    renderTool();await ensurePlan();if(mode==='sketch')drawSketch();return}
  if(mode){closeSheets();clearSel();$('results').style.display='none'}
  else if(prev==='sketch'&&keep){openSheet('info')}
  if(mode==='multi'&&keep)togglePick(keep);  // start from the parcel that was open
  renderTool()}
$('multiBtn').addEventListener('click',()=>setMode('multi'));
$('measBtn').addEventListener('click',()=>setMode('measure'));
$('skBtn').addEventListener('click',()=>setMode('sketch'));
$('tBox').addEventListener('click',addBox);
$('tMail').addEventListener('click',()=>{if(!picked.length){toast('Select parcels first');return}openMail()});
$('tDone').addEventListener('click',()=>setMode(mode));
$('tClear').addEventListener('click',()=>{if(mode==='sketch'){clearSketch();drawSketch();return}clearTool();renderTool()});
$('tUndo').addEventListener('click',()=>{
  if(mode==='sketch'){const s=skShapes[skShapes.length-1];if(!s)return;if(s.closed)s.closed=false;else{const mk=s.m.pop();if(mk)skLayer.removeLayer(mk);if(!s.m.length)skShapes.pop()}drawSketch();return}
  if(mode==='multi'){picked.pop();drawPicked()}
  else if(mode==='measure'){if(mClosed)mClosed=false;else{const m=mPts.pop();if(m)mLayer.removeLayer(m)}drawMeasure()}});
$('tCopy').addEventListener('click',async()=>{let t='';
  if(mode==='multi'&&pOut)t=picked.length+' parcels: '+picked.map(p=>p.f.attributes.APN_DASH||p.f.attributes.APN).join(', ')+'\nArea '+sfTxt(pOut.area)+'\nPerimeter '+ftTxt(pOut.perimeter)+'\nLot lines: '+pOut.lines.filter(l=>l.len*FT>=1).map(l=>ftTxt(l.len)).join(', ');
  else if(mode==='sketch'&&skShapes.length){t=$('toolTxt').innerText.split('\n').filter(x=>!/^Tap |Checked against/.test(x)).join('\n')}
  else if(mode==='measure'&&mPts.length>1){const p=mPath(),segs=[];for(let i=1;i<p.length;i++)segs.push(ftTxt(gDist(p[i-1],p[i])));
    t=(mClosed?'Area '+sfTxt(mArea())+'\nPerimeter ':'Distance ')+ftTxt(mTotal())+'\nSegments: '+segs.join(', ')}
  if(!t){toast('Nothing to copy yet');return}
  try{await navigator.clipboard.writeText(t);toast('Copied')}catch(e){toast(t.split('\n')[0],4000)}});

/* Tools menu: measure, sketch, select several and export, with labels, behind one button in the rail */
{const btn=$('toolsBtn'),menu=$('toolsMenu');
  const show=on=>{menu.hidden=!on;btn.setAttribute('aria-expanded',on)};
  btn.addEventListener('click',e=>{e.stopPropagation();show(menu.hidden)});
  menu.addEventListener('click',e=>{if(e.target.closest('.ib'))show(false)});
  document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('#toolsMenu,#toolsBtn'))show(false)},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);btn.focus()}});
  // The rail's Tools button lights up while one of its tools is on, so it's clear how you got into that mode.
  const sync=()=>btn.classList.toggle('act',!!menu.querySelector('.ib.act'));
  new MutationObserver(sync).observe(menu,{subtree:true,attributes:true,attributeFilter:['class']})}
