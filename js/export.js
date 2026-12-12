/* Image and PDF export. */
/* ---------- export: image, PDF, CAD ---------- */
// What is being exported: the multi-select set, a measurement, the open parcel, or the plain map view.
function expContext(){
  if(mode==='multi'&&picked.length)return {kind:'multi',feats:picked.map(p=>p.f)};
  if(mode==='measure'&&mPts.length>1)return {kind:'measure'};
  if(selFeature)return {kind:'parcel',feats:[selFeature]};
  return {kind:'view'}}
const addr1=a=>String(a.PHYSICAL_ADDRESS||'').replace(/\s+/g,' ').trim();
function expTitle(c){
  if(c.kind==='parcel'){const a=c.feats[0].attributes;return [addr1(a)||'Parcel '+(a.APN_DASH||a.APN),'APN '+(a.APN_DASH||a.APN||'')+(a.JURISDICTION?' · '+a.JURISDICTION:'')+' · Maricopa County, AZ']}
  if(c.kind==='multi')return [c.feats.length+' parcels','APN '+c.feats.map(f=>f.attributes.APN_DASH||f.attributes.APN).join(', ')];
  if(c.kind==='measure')return ['Measurement','Maricopa County, AZ'];
  const m=map.getCenter();return ['Map view',m.lat.toFixed(5)+', '+m.lng.toFixed(5)+' · Maricopa County, AZ']}
const fileBase=c=>{const t=c.kind==='parcel'?'parcel-'+(c.feats[0].attributes.APN_DASH||c.feats[0].attributes.APN):c.kind==='multi'?c.feats.length+'-parcels-'+(c.feats[0].attributes.APN_DASH||c.feats[0].attributes.APN):c.kind;
  return (t+'-'+localISO(new Date())).replace(/[^A-Za-z0-9-]+/g,'-')};

const loadImg=url=>new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>rej(new Error(new URL(url).hostname+' image didn'+"'"+'t load'));i.src=url});
// Parcels in an envelope, paging past the Assessor's 1,000-feature limit (up to 3,000).
async function parcelsIn(envJSON,sr,fields){
  const q={geometry:envJSON,geometryType:'esriGeometryEnvelope',inSR:sr,spatialRel:'esriSpatialRelIntersects',outFields:fields||'APN',returnGeometry:true,outSR:sr,orderByFields:'OBJECTID',resultRecordCount:1000};
  return arcAll(PARCELS+'/query',q)}

// The area to draw, in map pixels at the current zoom: the selection with room around it, or the current view, widened to the given width/height ratio.
function expFrame(c,aspect){
  const z=map.getZoom();let b=null;
  if(c.kind==='multi')b=L.latLngBounds(picked.flatMap(p=>p.rings.flat()));
  else if(c.kind==='parcel'&&sel)b=sel.getBounds();
  else if(c.kind==='measure')b=L.latLngBounds(mPts.map(m=>m.getLatLng()));
  let nw,se;
  if(b){nw=map.project(b.getNorthWest(),z);se=map.project(b.getSouthEast(),z);
    const mpp=40075016.686*Math.cos(b.getCenter().lat*Math.PI/180)/(256*2**z),minW=45/mpp;  // at least ~150 ft across
    const pad=Math.max(se.x-nw.x,se.y-nw.y)*.3+20;nw=nw.subtract([pad,pad]);se=se.add([pad,pad]);
    if(se.x-nw.x<minW){const d=(minW-(se.x-nw.x))/2;nw.x-=d;se.x+=d}}
  else{const pb=map.getPixelBounds();nw=pb.min;se=pb.max}
  let w=se.x-nw.x,h=se.y-nw.y;const cx=(nw.x+se.x)/2,cy=(nw.y+se.y)/2;
  if(w/h<aspect)w=h*aspect;else h=w/aspect;
  return {z,nw:L.point(cx-w/2,cy-h/2),se:L.point(cx+w/2,cy+h/2)}}

// Redraw the map for a frame onto a canvas W×H px: server-rendered rasters for imagery and overlays, then every line, dot and label on the map.
async function renderMapCanvas(fr,W,H){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  g.fillStyle='#0d1013';g.fillRect(0,0,W,H);
  const k=W/(fr.se.x-fr.nw.x),u=Math.max(1,W/700);
  const P=ll=>{const p=map.project(ll,fr.z);return [(p.x-fr.nw.x)*k,(p.y-fr.nw.y)*k]};
  const llNW=map.unproject(fr.nw,fr.z),llSE=map.unproject(fr.se,fr.z),a=L.CRS.EPSG3857.project(llNW),b=L.CRS.EPSG3857.project(llSE);
  const s=Math.min(1,4096/Math.max(W,H));
  const ex=(base,o)=>loadImg(base+(o.rule?'/exportImage?':'/export?')+new URLSearchParams({bbox:[a.x,b.y,b.x,a.y].join(','),bboxSR:3857,imageSR:3857,size:Math.round(W*s)+','+Math.round(H*s),
    ...(o.rule?{renderingRule:JSON.stringify({rasterFunction:o.rule}),format:'png'}:{dpi:Math.round(96*u*s),format:o.jpg?'jpg':'png32',transparent:!o.jpg}),f:'image',...(o.layers?{layers:'show:'+o.layers}:{})}));
  const under=[{img:ex(aerial._url.replace(/\/tile\/.*$/,''),{jpg:true}),op:1,need:true}];
  const llC=map.unproject(fr.nw.add(fr.se).divideBy(2),fr.z);
  for(const l of [slopeLayer,floodLayer,contourLayer,zoningLayer,planLayer,proposedZoning,easeLayer,...utilLayers])if(map.hasLayer(l)&&fr.z>=l.o.minZoom&&(!l.o.box||l.o.box.contains(llC)))under.push({img:ex(l.url,{layers:l.layers,rule:l.o.rule}),op:l.o.opacity});
  const over=[];
  // Street names come from the same tiles as on screen: Esri's server leaves labels out when asked for a close-up image.
  const tiles=(l)=>{const zt=Math.min(fr.z,l.options.maxNativeZoom||fr.z),f2=2**(fr.z-zt),cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;const g2=cv2.getContext('2d');
    const x0=Math.floor(fr.nw.x/f2/256),x1=Math.floor(fr.se.x/f2/256),y0=Math.floor(fr.nw.y/f2/256),y1=Math.floor(fr.se.y/f2/256),jobs=[];
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)jobs.push(loadImg(L.Util.template(l._url,{z:zt,x,y,s:'a'})).then(im=>g2.drawImage(im,(x*256*f2-fr.nw.x)*k,(y*256*f2-fr.nw.y)*k,256*f2*k+.5,256*f2*k+.5)).catch(()=>{}));
    return Promise.all(jobs).then(()=>cv2)};
  if(map.hasLayer(refLayer))over.push({img:tiles(refLayer),op:.9});
  if(map.hasLayer(labelLayer)&&fr.z>=17)over.push({img:ex(MCA+'/ParcelLabel/MapServer',{}),op:1});
  const groundFt=(fr.se.x-fr.nw.x)*40075016.686*Math.cos(llNW.lat*Math.PI/180)/(256*2**fr.z)*FT;
  const parc=map.hasLayer(parcelGroup)&&groundFt<6000?parcelsIn(JSON.stringify({xmin:llNW.lng,ymin:llSE.lat,xmax:llSE.lng,ymax:llNW.lat,spatialReference:{wkid:4326}}),4326).catch(()=>null):Promise.resolve(null);
  const got=async list=>Promise.all(list.map(j=>j.img.catch(e=>{if(j.need)throw e;return null})));
  const [ui,oi,pf]=await Promise.all([got(under),got(over),parc]);
  const paint=(imgs,list)=>imgs.forEach((im,i)=>{if(im){g.globalAlpha=list[i].op;g.drawImage(im,0,0,W,H);g.globalAlpha=1}});
  paint(ui,under);
  const flat=ll=>!ll.length?[]:(ll[0] instanceof L.LatLng?[ll]:ll.flatMap(flat));
  const pathOf=(rings,close)=>{const p=new Path2D();rings.forEach(r=>{r.forEach((ll,i)=>{const [x,y]=P(ll);i?p.lineTo(x,y):p.moveTo(x,y)});if(close)p.closePath()});return p};
  const style=(o,p)=>{if(o.fill){g.globalAlpha=o.fillOpacity??.2;g.fillStyle=o.fillColor||o.color;g.fill(p,'evenodd')}
    if(o.stroke!==false){g.globalAlpha=o.opacity??1;g.strokeStyle=o.color;g.lineWidth=(o.weight??3)*u;g.lineJoin=g.lineCap='round';g.setLineDash(o.dashArray?String(o.dashArray).split(/[ ,]+/).map(v=>v*u):[]);g.stroke(p)}
    g.globalAlpha=1;g.setLineDash([])};
  // Lot lines: the export frame's own parcels (the map only holds what was on screen); fall back to what's loaded.
  if(pf)pf.forEach(f=>style({color:'#ffd23f',weight:1.4,fill:false},pathOf(ringsToLatLngs(f.geometry).map(r=>r.map(p=>L.latLng(p))),true)));
  else if(!pf&&map.hasLayer(parcelImg))paint([await ex(MCA+'/Parcels/MapServer',{layers:'0'}).catch(()=>null)],[{op:1}]);
  paint(oi,over);
  map.eachLayer(l=>{
    if(!(l instanceof L.Path)||parcelGroup.hasLayer(l))return;
    if(l instanceof L.CircleMarker){const [x,y]=P(l.getLatLng()),r=l instanceof L.Circle?(l._radius||0)*k:(l.options.radius||10)*u,p=new Path2D();p.arc(x,y,Math.max(r,1),0,Math.PI*2);style(l.options,p);return}
    style(l.options,pathOf(flat(l.getLatLngs()),l instanceof L.Polygon))});
  const decode=t=>{const d=document.createElement('textarea');d.innerHTML=t;return d.value};
  map.eachLayer(l=>{
    if(!(l instanceof L.Marker))return;const io=(l.options.icon&&l.options.icon.options)||{},html=String(io.html||''),cls=String(io.className||''),[x,y]=P(l.getLatLng());
    if(x<-50||y<-50||x>W+50||y>H+50)return;
    if(/class="case"/.test(html)){const s2=11*u;g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=(/background:([^;"]+)/.exec(html)||[])[1]||'#fff';g.strokeStyle='#111';g.lineWidth=2*u;g.fillRect(-s2/2,-s2/2,s2,s2);g.strokeRect(-s2/2,-s2/2,s2,s2);g.restore()}
    else if(cls.includes('dimw')){const t=decode((/<span>([\s\S]*?)<\/span>/.exec(html)||[])[1]||'');g.font='600 '+12*u+'px Helvetica, Arial, sans-serif';const w=g.measureText(t).width+12*u,h=18*u;
      const sb=cls.includes('sbl');g.fillStyle=sb?'rgba(255,159,28,.93)':'rgba(0,0,0,.8)';g.beginPath();g.roundRect?g.roundRect(x-w/2,y-h/2,w,h,6*u):g.rect(x-w/2,y-h/2,w,h);g.fill();g.fillStyle=sb?'#111':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+u/2);g.textAlign='start';g.textBaseline='alphabetic'}
    else if(cls.includes('vtx')){const f=cls.includes('first'),sk=cls.includes(' sk'),ac=sk?'#39e58c':'#00e5ff';g.beginPath();g.arc(x,y,6*u,0,Math.PI*2);g.fillStyle=f?ac:'#fff';g.fill();g.lineWidth=2*u;g.strokeStyle=f?'#fff':sk?ac:'#00a8bf';g.stroke()}
    else if(/class="me"/.test(html)){g.beginPath();g.arc(x,y,8*u,0,Math.PI*2);g.fillStyle='#2f8cff';g.fill();g.lineWidth=3*u;g.strokeStyle='#fff';g.stroke()}});
  // North arrow and scale bar
  const ftPx=groundFt/W;
  g.save();g.translate(W-34*u,38*u);g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(0,0,22*u,0,Math.PI*2);g.fill();
  g.fillStyle='#fff';g.beginPath();g.moveTo(0,-15*u);g.lineTo(8*u,9*u);g.lineTo(0,4*u);g.lineTo(-8*u,9*u);g.closePath();g.fill();
  g.font='bold '+9*u+'px Helvetica, Arial, sans-serif';g.textAlign='center';g.fillText('N',0,19*u);g.restore();
  const nice=[5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000].filter(v=>v/ftPx<=W*.28).pop()||5,bw=nice/ftPx,x0=14*u,y0=H-16*u;
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x0-8*u,y0-26*u,bw+16*u+40*u,34*u);
  for(let i=0;i<4;i++){g.fillStyle=i%2?'#111':'#fff';g.fillRect(x0+bw*i/4,y0-6*u,bw/4,6*u)}g.strokeStyle='#fff';g.lineWidth=u;g.strokeRect(x0,y0-6*u,bw,6*u);
  g.fillStyle='#fff';g.font=10*u+'px Helvetica, Arial, sans-serif';g.fillText('0',x0-3*u,y0-10*u);g.fillText(nice.toLocaleString('en-US')+' ft',x0+bw-6*u,y0-10*u);
  return {canvas:cv,groundFt}}

/* Page layout shared by the PNG and PDF writers: lists of drawing ops in points (1/72 in). */
const INK=[.1,.12,.14],MUTE=[.42,.46,.5],RULE=[.8,.82,.85],ACC=[.6,.42,0];
const mctx=document.createElement('canvas').getContext('2d');
const FONT=(s,b)=>(b?'bold ':'')+s+'px Helvetica, Arial, sans-serif';
const tw=(t,s,b)=>{mctx.font=FONT(s,b);return mctx.measureText(t).width};
function wrap(str,w,s,b){const out=[];
  for(const para of String(str).split('\n')){let line='';
    for(const word of para.split(/\s+/).filter(Boolean)){const t=line?line+' '+word:word;if(tw(t,s,b)<=w){line=t;continue}
      if(line)out.push(line);line=word;
      while(tw(line,s,b)>w&&line.length>1){let n=line.length-1;while(n>1&&tw(line.slice(0,n),s,b)>w)n--;out.push(line.slice(0,n));line=line.slice(n)}}
    out.push(line)}
  return out}
function pageWriter(W,H,paged){
  const M=36,FOOT=22,pages=[];let ops,y;
  const newPage=()=>{ops=[];pages.push(ops);y=M};newPage();
  const room=h=>{if(paged&&y+h>H-M-FOOT&&y>M)newPage()};
  const w={M,W,H,pages,get y(){return y},set y(v){y=v},room,ops:()=>ops,
    text(str,o={}){const s=o.s||9,lh=s*(o.lh||1.32),x=o.x??M,ww=o.w??(W-M-x),lines=wrap(str,ww,s,o.b);
      for(const t of lines){room(lh);ops.push({k:'t',x:o.right?W-M-tw(t,s,o.b):x,y:y+s,s,b:o.b,c:o.c||INK,str:t});y+=lh}},
    rule(c){ops.push({k:'l',x1:M,y1:y,x2:W-M,y2:y,c:c||RULE,w:.6})},
    head(t){room(40);y+=10;w.text(t,{s:11,b:true,c:ACC});y+=1;w.rule();y+=5},
    kv(k,v,kw){const s=9,lh=s*1.32,ks=wrap(k,kw-8,s),vs=wrap(v||'—',W-2*M-kw,s),h=Math.max(ks.length,vs.length)*lh+2;room(h);
      ks.forEach((t,i)=>ops.push({k:'t',x:M,y:y+s+i*lh,s,c:MUTE,str:t}));vs.forEach((t,i)=>ops.push({k:'t',x:M+kw,y:y+s+i*lh,s,c:INK,str:t}));y+=h},
    item(lines,note){const s=8.5,lh=s*1.3;let n=0;const all=[];if(note)all.push([note,MUTE,false]);lines.forEach((t,i)=>all.push([t,i?INK:INK,i===0]));
      const wr=all.map(([t,c,b])=>wrap(t,W-2*M-10,s,b).map(x=>[x,c,b])).flat();
      room(Math.min(wr.length,4)*lh+6);ops.push({k:'l',x1:M,y1:y,x2:W-M,y2:y,c:RULE,w:.4});y+=3;
      wr.forEach(([t,c,b])=>{room(lh);ops.push({k:'t',x:M+(n++?6:0),y:y+s,s,b,c,str:t});y+=lh});y+=3},
    swatches(list){let x=M;const s=8.5;room(14);for(const [lab,col,diamond] of list){const tws=tw(lab,s)+22;if(x+tws>W-M){x=M;y+=13;room(14)}
      ops.push({k:'r',x,y:y+2,w:7,h:7,c:col,d:diamond});ops.push({k:'t',x:x+11,y:y+9,s,c:INK,str:lab});x+=tws}y+=15}};
  return w}
const hexRGB=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const permitLines=p=>[cityTxt(p.city)+' · Permit '+p.num,p.type,[(p.status&&p.status!==(p.dateLabel||'Issued')?p.status+' · ':'')+(p.dateLabel||'Issued')+' '+fmtDate(p.date)+(p.expires?' · Expires '+fmtDate(p.expires):'')],p.addr,p.name&&String(p.name).trim(),p.scope,p.who,p.extra].flat().filter(Boolean).map(String);
const caseLines=c=>[cityTxt(c.city)+' · '+c.num,c.type||'Case',c.status,...(c.dates||[]).filter(Boolean).map(d=>d[0]+': '+d[1]),c.zoning&&'Zoning '+c.zoning,c.addr,c.name,c.scope,c.who,c.link&&'Documents: '+c.link].filter(Boolean).map(String);
const cityTxt=c=>c||'';

// Lay out the whole export: title, the map, then the details for what's selected.
// Text of an element even while its sheet is hidden (innerText is empty for visibility:hidden), with line breaks kept.
const txtOf=el=>{const c=el.cloneNode(true);c.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));c.querySelectorAll('div,p,li').forEach(b=>b.append('\n'));return c.textContent.replace(/[ \t]+/g,' ')};
async function buildPages(c,paperPt,paged){
  const [W,H]=paperPt,w=pageWriter(W,H,paged),M=w.M,[title,sub]=expTitle(c),now=new Date();
  let mapW=W-2*M,aspect=c.kind==='view'?Math.min(4/3,Math.max(3/4,innerWidth/innerHeight)):4/3,mapH=mapW/aspect;
  const maxH=paged?Math.min(H*.62,H-2*M-120):H*.62;if(mapH>maxH){mapH=maxH;mapW=mapH*aspect}
  const fr=expFrame(c,aspect),dpi=200;
  const {canvas,groundFt}=await renderMapCanvas(fr,Math.round(mapW*dpi/72),Math.round(mapH*dpi/72));
  w.text(now.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),{s:9,c:MUTE,right:true});w.y-=12;
  w.text(title,{s:16,b:true,w:W-2*M-110});w.text(sub,{s:9,c:MUTE});w.y+=4;
  w.ops().push({k:'i',x:M+(W-2*M-mapW)/2,y:w.y,w:mapW,h:mapH,img:canvas});w.y+=mapH+4;
  w.text('Aerial '+$('yr').value+' · Maricopa County Assessor'+(paged?' · Scale 1 in = '+Math.round(groundFt/(mapW/72)).toLocaleString('en-US')+' ft on a '+($('expPaper').value==='tabloid'?'11×17':'Letter')+' page':'')+' · North is up',{s:7.5,c:MUTE});
  // Legend for what's in the frame
  const inF=ll=>{const p=map.project(ll,fr.z);return p.x>=fr.nw.x&&p.x<=fr.se.x&&p.y>=fr.nw.y&&p.y<=fr.se.y};
  const sw=new Map();
  permitGroup.eachLayer(l=>{if(inF(l.getLatLng())){const col=l.options.fillColor,n=(CATS.find(x=>x[1]===col)||['Other'])[0];sw.set('Permit: '+n,[hexRGB(col),false])}});
  caseGroup.eachLayer(l=>{if(l instanceof L.Marker&&inF(l.getLatLng())){const col=(/background:([^;"]+)/.exec(l.options.icon.options.html)||[])[1];if(col){const city=Object.keys(CITY_COL).find(k=>CITY_COL[k]===col)||'';sw.set(city+' case',[hexRGB(col),true])}}});
  if(map.hasLayer(mhGroup))sw.set('Middle housing overlay',[hexRGB(MH_COL),false]);
  if(map.hasLayer(histLayer))sw.set('Historic district',[hexRGB('#ffcc80'),false]);
  if(map.hasLayer(airLayer))sw.set('Airport / military zone',[hexRGB('#ff5c5c'),false]);
  if(map.hasLayer(ozLayer))sw.set('Opportunity Zone 2.0',[hexRGB('#39e58c'),false]);
  if(map.hasLayer(fisLayer))Object.values(FIS_TYPE).forEach(([n,col])=>sw.set('Earth fissure: '+n.toLowerCase(),[hexRGB(col),false]));
  if(map.hasLayer(slopeLayer))sw.set('Slope (USGS 3DEP): yellow gentle to red-brown steep',[hexRGB('#c86432'),false]);
  if(sketchRings().length)sw.set('Sketch',[hexRGB('#39e58c'),false]);
  if(sbPlan&&sbPlan.buildable&&map.hasLayer(sbGroup))sw.set('Inside zoning setbacks ('+sbPlan.zone+')',[hexRGB('#ff9f1c'),false]);
  if(sw.size){w.y+=4;w.swatches([...sw].map(([k,v])=>[k,v[0],v[1]]))}
  const KW=120;
  if(c.kind==='parcel'){
    w.head('Parcel');
    const rows=sel=>document.querySelectorAll(sel).forEach(dt=>{const dd=dt.nextElementSibling;w.kv(dt.textContent.trim(),dd?txtOf(dd).replace(/\s*\n\s*/g,' · ').trim():'',KW)});
    rows('#infoBody > dl dt');
    const shp=document.querySelector('#shapeLink a');if(shp)w.kv('SHAPE PHX',shp.href,KW);
    const vt=document.querySelector('#infoBody .vt');if(vt){w.head('Values & taxes');vt.querySelectorAll('tr').forEach((tr,i)=>{if(!i)return;const td=[...tr.children].map(x=>txtOf(x).trim());
      w.kv(td[0],td.length>3&&td[2]?(document.querySelector('#infoBody .vt th:nth-child(2)').textContent+': '+td[1]+' · '+document.querySelector('#infoBody .vt th:nth-child(3)').textContent+': '+td[2]+(td[3]?' ('+td[3]+')':'')):td[1],KW)});
      w.kv('Tax bill',treasURL(selFeature?selFeature.attributes:{}),KW)}
    const bh=$('bHere');if(bh&&bh.querySelector('h3')){w.head('What can I build here?');rows('#bHere dl dt');const n=bh.querySelector('.sub');if(n){w.y+=2;w.text(n.textContent.trim(),{s:8,c:MUTE})}}
    if(sketchRings().length&&sbPlan){const d=document.createElement('div');d.innerHTML=sketchHTML();w.head('Sketch (green on the map)');
      d.innerHTML.split('<br>').map(h=>{const e=document.createElement('div');e.innerHTML=h;return e.textContent.trim()}).filter(t=>t&&!/^Tap /.test(t)).forEach(t=>w.text(t,{s:9}))}
    const zs=$('zStd');if(zs&&zs.querySelector('h3')){w.head(zs.querySelector('h3').textContent.trim());rows('#zStd dl dt');const n=zs.querySelector('.sub,.empty');if(n){w.y+=2;w.text(n.textContent.trim(),{s:8,c:MUTE})}}
    const recs=(r,lines,label)=>{w.head(label);
      if(!r){w.text('Still loading when exported.',{c:MUTE});return}
      if(!r.onR.length&&!r.nearR.length){w.text('None on record in the cities'+"'"+' public map data.',{c:MUTE});return}
      r.onR.forEach(x=>w.item(lines(x)));
      if(r.nearR.length){w.y+=4;w.text('Nearby (within '+Math.round(NEAR_M*3.28)+' ft; the city may have placed them just outside the lot line)',{s:8.5,b:true,c:MUTE});
        r.nearR.forEach(([d,x])=>w.item(lines(x),'~'+Math.round(d*3.28)+' ft from this parcel'))}};
    if(parcelRecs.sales&&parcelRecs.sales.list.length){w.head('Recent sales within '+SALE_FT.toLocaleString('en-US')+' ft (last 2 years)');if(parcelRecs.sales.median)w.text(parcelRecs.sales.median,{s:8,c:MUTE});parcelRecs.sales.list.slice(0,20).forEach(x=>w.item(saleTxt(x)))}
    recs(parcelRecs.cases,caseLines,'Zoning & planning cases');
    recs(parcelRecs.permits,permitLines,'Permits')}
  else if(c.kind==='multi'&&pOut){
    const asr=picked.every(p=>+p.f.attributes.LAND_SIZE>0)?picked.reduce((s,p)=>s+(+p.f.attributes.LAND_SIZE),0):0;
    w.head('Combined site');
    w.kv('Area',sfTxt(pOut.area)+(asr?' (Assessor lot sizes add up to '+Math.round(asr).toLocaleString('en-US')+' sf)':''),KW);
    w.kv('Perimeter',ftTxt(pOut.perimeter),KW);
    w.kv('Lot lines',pOut.lines.filter(l=>l.len*FT>=1).map(l=>ftTxt(l.len)).join(', '),KW);
    w.head('Parcels');
    picked.forEach(p=>{const a=p.f.attributes;w.item([addr1(a)||'No address','APN '+(a.APN_DASH||a.APN)+' · '+(a.OWNER_NAME||''),'Zoning (Assessor) '+(a.CITY_ZONING||'—')+' · Lot '+(a.LAND_SIZE?Math.round(a.LAND_SIZE).toLocaleString('en-US')+' sf':'—')+(a.CONST_YEAR?' · Built '+a.CONST_YEAR:'')])})}
  else if(c.kind==='measure'){
    const p=mPath(),segs=[];for(let i=1;i<p.length;i++)segs.push(ftTxt(gDist(p[i-1],p[i])));
    w.head('Measurement');
    if(mClosed){w.kv('Area',sfTxt(mArea()),KW);w.kv('Perimeter',ftTxt(mTotal()),KW)}else w.kv('Distance',ftTxt(mTotal()),KW);
    w.kv('Segments',segs.join(', '),KW)}
  w.y+=10;w.text('Sources: Maricopa County Assessor (aerial, parcels, owner and value); City of Phoenix, Tempe, Mesa, Chandler, Scottsdale, Gilbert and Peoria GIS (zoning, permits, cases); Esri (street labels). Lot lines and measurements come from mapped parcel lines, not a survey.',{s:7,c:MUTE});
  if(paged)w.pages.forEach((ops,i)=>ops.push({k:'t',x:M,y:H-M+8,s:7,c:MUTE,str:title+' · page '+(i+1)+' of '+w.pages.length}));
  return {pages:w.pages,height:paged?H:w.y+M}}

function drawOps(g,ops,S){
  for(const o of ops){
    if(o.k==='t'){g.font=FONT(o.s*S,o.b);g.fillStyle='rgb('+o.c.map(v=>Math.round(v*255))+')';g.fillText(o.str,o.x*S,o.y*S)}
    else if(o.k==='l'){g.strokeStyle='rgb('+o.c.map(v=>Math.round(v*255))+')';g.lineWidth=o.w*S;g.beginPath();g.moveTo(o.x1*S,o.y1*S);g.lineTo(o.x2*S,o.y2*S);g.stroke()}
    else if(o.k==='r'){g.fillStyle='rgb('+o.c.map(v=>Math.round(v*255))+')';if(o.d){g.save();g.translate((o.x+o.w/2)*S,(o.y+o.h/2)*S);g.rotate(Math.PI/4);g.fillRect(-o.w*S/2.6,-o.h*S/2.6,o.w*S/1.3,o.h*S/1.3);g.restore()}else g.fillRect(o.x*S,o.y*S,o.w*S,o.h*S)}
    else if(o.k==='i')g.drawImage(o.img,o.x*S,o.y*S,o.w*S,o.h*S)}}
async function makePNG(c){
  const W=612,{pages,height}=await buildPages(c,[W,1e9],false);
  const S=Math.min(2.5,Math.sqrt(16e6/(W*height)));  // stay under iOS's canvas size limit
  const cv=document.createElement('canvas');cv.width=Math.round(W*S);cv.height=Math.round(height*S);const g=cv.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);drawOps(g,pages[0],S);
  return new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error('Image too large for this device')),'image/png'))}

// A small PDF writer: standard Helvetica text (WinAnsi), lines, boxes and JPEG images.
const WIN={'€':128,'‚':130,'…':133,'‹':139,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153,'›':155};
const pdfStr=s=>{let o='';for(const ch of String(s)){let c=WIN[ch]||ch.codePointAt(0);if(c>255||(c>=127&&c<160&&!WIN[ch]))c=63;
  o+=c===40||c===41||c===92?'\\'+String.fromCharCode(c):c<32?' ':c<127?String.fromCharCode(c):'\\'+c.toString(8).padStart(3,'0')}return '('+o+')'};
const jpegOf=cv=>new Promise((res,rej)=>cv.toBlob(async b=>b?res(new Uint8Array(await b.arrayBuffer())):rej(new Error('JPEG failed')),'image/jpeg',.9));
async function makePDF(c){
  const paper=$('expPaper').value==='tabloid'?[792,1224]:[612,792],{pages}=await buildPages(c,paper,true);
  return pdfFromPages(pages,paper[0],paper[1])}
async function pdfFromPages(pages,W,H){
  const enc=new TextEncoder(),objs=[];const add=parts=>{objs.push(parts);return objs.length};
  const f=n=>(+n).toFixed(2).replace(/\.?0+$/,''),rgb=(c,op)=>c.map(f).join(' ')+' '+op;
  add([]);add([]);  // 1 catalog, 2 pages (filled below)
  const F1=add(['<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>']),F2=add(['<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>']);
  const kids=[];
  for(const ops of pages){let s='',xo='',n=0;
    for(const o of ops){
      if(o.k==='t')s+='BT /F'+(o.b?2:1)+' '+f(o.s)+' Tf '+rgb(o.c,'rg')+' '+f(o.x)+' '+f(H-o.y)+' Td '+pdfStr(o.str)+' Tj ET\n';
      else if(o.k==='l')s+=f(o.w)+' w '+rgb(o.c,'RG')+' '+f(o.x1)+' '+f(H-o.y1)+' m '+f(o.x2)+' '+f(H-o.y2)+' l S\n';
      else if(o.k==='r'){if(o.d){const cx=o.x+o.w/2,cy=H-(o.y+o.h/2),r=o.w/1.8;s+=rgb(o.c,'rg')+' '+[[0,r],[r,0],[0,-r],[-r,0]].map(([dx,dy],i)=>f(cx+dx)+' '+f(cy+dy)+(i?' l':' m')).join(' ')+' h f\n'}
        else s+=rgb(o.c,'rg')+' '+f(o.x)+' '+f(H-o.y-o.h)+' '+f(o.w)+' '+f(o.h)+' re f\n'}
      else if(o.k==='i'){const jp=await jpegOf(o.img),id=add(['<</Type/XObject/Subtype/Image/Width '+o.img.width+'/Height '+o.img.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jp.length+'>>\nstream\n',jp,'\nendstream']);
        xo+='/Im'+(++n)+' '+id+' 0 R';s+='q '+f(o.w)+' 0 0 '+f(o.h)+' '+f(o.x)+' '+f(H-o.y-o.h)+' cm /Im'+n+' Do Q\n'}}
    const cs=add(['<</Length '+s.length+'>>\nstream\n'+s+'endstream']);
    kids.push(add(['<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</Font<</F1 '+F1+' 0 R/F2 '+F2+' 0 R>>/XObject<<'+xo+'>>>>/Contents '+cs+' 0 R>>']))}
  objs[0]=['<</Type/Catalog/Pages 2 0 R>>'];objs[1]=['<</Type/Pages/Kids['+kids.map(k=>k+' 0 R').join(' ')+']/Count '+kids.length+'>>'];
  const out=[new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10])];let len=out[0].length;const offs=[];
  const push=p=>{const b=typeof p==='string'?enc.encode(p):p;out.push(b);len+=b.length};
  objs.forEach((parts,i)=>{offs.push(len);push((i+1)+' 0 obj\n');parts.forEach(push);push('\nendobj\n')});
  const xref=len;push('xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+(objs.length+1)+'/Root 1 0 R>>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(out,{type:'application/pdf'})}

