/* CAD export: DXF, the aerial with a world file, and the ZIP. */
/* CAD: DXF (R12) lot lines in Arizona State Plane Central feet, a copy moved to 0,0, and the aerial with a world file. */
// Lat/lng to NAD83 / Arizona Central (EPSG:2223), international feet: transverse Mercator (Krüger series).
const azCentral=(()=>{const a=6378137,f=1/298.257222101,n=f/(2-f),A=a/(1+n)*(1+n*n/4+n**4/64),al=[n/2-2*n*n/3+5*n**3/16,13*n*n/48-3*n**3/5,61*n**3/240],
  k0=.9999,lon0=-(111+55/60)*Math.PI/180,c=2*Math.sqrt(n)/(1+n);
  const tm=(lat,lng)=>{const p=lat*Math.PI/180,l=lng*Math.PI/180-lon0,t=Math.sinh(Math.atanh(Math.sin(p))-c*Math.atanh(c*Math.sin(p))),xi=Math.atan2(t,Math.cos(l)),eta=Math.atanh(Math.sin(l)/Math.sqrt(1+t*t));
    let E=eta,N=xi;for(let j=1;j<=3;j++){E+=al[j-1]*Math.cos(2*j*xi)*Math.sinh(2*j*eta);N+=al[j-1]*Math.sin(2*j*xi)*Math.cosh(2*j*eta)}return [k0*A*E,k0*A*N]};
  const N0=tm(31,-(111+55/60))[1];return ll=>{const [e,nn]=tm(ll.lat??ll[0],ll.lng??ll[1]);return [(e+213360)/.3048,(nn-N0)/.3048]}})();
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
// Uncompressed ZIP of [{name, data}].
function zipBlob(files){
  const enc=new TextEncoder(),parts=[],cd=[],d=new Date(),dt=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate(),tm=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1;let off=0;
  for(const f of files){const nm=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data),sz=data.length;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    parts.push(new Uint8Array(h.buffer),nm,data);cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+sz}
  const cs=cd.reduce((s,p)=>s+p.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
const LAYERS=[['SITE-LOTS',1],['SITE-BOUNDARY',4],['SITE-DIMS',2],['SETBACKS',30],['SETBACK-TEXT',30],['PARCELS',8],['PARCEL-APN',9],['BUILDINGS',150],
  ['STREET-CL',253],['STREET-NAME',7],['CONTOUR-INDEX',94],['CONTOUR-INTER',96],['CONTOUR-LABEL',94],['SPOT-ELEV',94],['MEASURE',6],['SKETCH',3],['AERIAL-EXTENT',3],['NOTES',7]];
// Cut a polyline to a rectangle (Liang–Barsky on each segment); returns the pieces inside.
function clipPath(pts,[x0,y0,x1,y1]){const out=[];let cur=null;
  for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay;let t0=0,t1=1,ok=true;
    for(const [p,q] of [[-dx,ax-x0],[dx,x1-ax],[-dy,ay-y0],[dy,y1-ay]]){if(p===0){if(q<0){ok=false;break}continue}const r=q/p;if(p<0){if(r>t1){ok=false;break}if(r>t0)t0=r}else{if(r<t0){ok=false;break}if(r<t1)t1=r}}
    if(!ok){if(cur){out.push(cur);cur=null}continue}
    const A=[ax+t0*dx,ay+t0*dy],B=[ax+t1*dx,ay+t1*dy];
    if(!cur||t0>0){if(cur)out.push(cur);cur=[A]}cur.push(B);if(t1<1){out.push(cur);cur=null}}
  if(cur)out.push(cur);return out.filter(p=>p.length>1)}
// Where along a polyline to put a label: the middle of its longest segment, with the text turned to read left to right.
function labelAt(pts){let best=null,bl=-1;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(l>bl){bl=l;best=i}}
  const a=pts[best-1],b=pts[best];let deg=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(deg>90)deg-=180;if(deg<=-90)deg+=180;return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,rot:deg,len:bl}}

function dxfText(ents,ext){
  const g=[];const p=(c,v)=>g.push(c,v);
  p(0,'SECTION');p(2,'HEADER');p(9,'$ACADVER');p(1,'AC1009');p(9,'$INSUNITS');p(70,2);
  p(9,'$EXTMIN');p(10,ext[0].toFixed(3));p(20,ext[1].toFixed(3));p(30,0);p(9,'$EXTMAX');p(10,ext[2].toFixed(3));p(20,ext[3].toFixed(3));p(30,0);p(0,'ENDSEC');
  p(0,'SECTION');p(2,'TABLES');p(0,'TABLE');p(2,'LTYPE');p(70,1);p(0,'LTYPE');p(2,'CONTINUOUS');p(70,0);p(3,'Solid line');p(72,65);p(73,0);p(40,'0.0');p(0,'ENDTAB');
  p(0,'TABLE');p(2,'LAYER');p(70,LAYERS.length);LAYERS.forEach(([n,c])=>{p(0,'LAYER');p(2,n);p(70,0);p(62,c);p(6,'CONTINUOUS')});p(0,'ENDTAB');p(0,'ENDSEC');
  p(0,'SECTION');p(2,'ENTITIES');
  for(const e of ents){
    if(e.t==='poly'){p(0,'POLYLINE');p(8,e.layer);p(66,1);p(10,0);p(20,0);p(30,e.z?e.z.toFixed(2):0);p(70,e.closed?1:0);
      e.pts.forEach(q=>{p(0,'VERTEX');p(8,e.layer);p(10,q[0].toFixed(4));p(20,q[1].toFixed(4));p(30,0)});p(0,'SEQEND');p(8,e.layer)}
    else if(e.t==='text'){const s=String(e.str).replace(/[^\x20-\x7e]/g,'-');p(0,'TEXT');p(8,e.layer);p(10,e.x.toFixed(4));p(20,e.y.toFixed(4));p(30,0);p(40,e.h.toFixed(3));p(1,s);
      if(e.rot)p(50,e.rot.toFixed(3));if(e.center){p(72,1);p(73,2);p(11,e.x.toFixed(4));p(21,e.y.toFixed(4));p(31,0)}}}
  p(0,'ENDSEC');p(0,'EOF');
  return g.join('\r\n')+'\r\n'}

/* The same drawing as an AutoCAD 2000 DXF (AC1015) with an IMAGE entity: AutoCAD opens it with the aerial already placed,
   as long as the JPEG sits in the same folder. Every object carries a handle and its owner, as R2000 readers expect. */
function dxf2000(ents,ext,img){
  const g=[],p=(c,v)=>g.push(c,v);let hn=0x20;const H=()=>(hn++).toString(16).toUpperCase();
  const n=v=>(+v).toFixed(4),lays=[['0',7],...LAYERS,['AERIAL',7]];
  const h={root:H(),grp:H(),imgDict:H(),rvars:H(),imgDef:H(),imgReact:H(),msBR:H(),psBR:H(),img:H()};
  // HEADER: the handle seed is written last, once every handle is known
  const head=()=>{const o=[];const q=(c,v)=>o.push(c,v);q(0,'SECTION');q(2,'HEADER');q(9,'$ACADVER');q(1,'AC1015');q(9,'$DWGCODEPAGE');q(3,'ANSI_1252');q(9,'$INSUNITS');q(70,2);
    q(9,'$EXTMIN');q(10,n(ext[0]));q(20,n(ext[1]));q(30,0);q(9,'$EXTMAX');q(10,n(ext[2]));q(20,n(ext[3]));q(30,0);q(9,'$HANDSEED');q(5,(hn+16).toString(16).toUpperCase());q(0,'ENDSEC');return o};
  p(0,'SECTION');p(2,'CLASSES');
  [['IMAGEDEF','AcDbRasterImageDef',0,0],['IMAGEDEF_REACTOR','AcDbRasterImageDefReactor',1,0],['RASTERVARIABLES','AcDbRasterVariables',0,0],['IMAGE','AcDbRasterImage',127,1]]
    .forEach(([a,b,f,e])=>{p(0,'CLASS');p(1,a);p(2,b);p(3,'ISM');p(90,f);p(280,0);p(281,e)});
  p(0,'ENDSEC');
  p(0,'SECTION');p(2,'TABLES');
  const table=(name,rows,extra)=>{const th=H();p(0,'TABLE');p(2,name);p(5,th);p(330,0);p(100,'AcDbSymbolTable');p(70,rows.length);if(extra)extra();rows.forEach(r=>r(th));p(0,'ENDTAB')};
  const rec=(type,sub,th,hc,own)=>{p(0,type);p(hc||5,own||H());p(330,th);p(100,'AcDbSymbolTableRecord');p(100,sub)};
  table('VPORT',[th=>{rec('VPORT','AcDbViewportTableRecord',th);p(2,'*Active');p(70,0);p(10,0);p(20,0);p(11,1);p(21,1);p(12,n((ext[0]+ext[2])/2));p(22,n((ext[1]+ext[3])/2));
    p(13,0);p(23,0);p(14,1);p(24,1);p(15,1);p(25,1);p(16,0);p(26,0);p(36,1);p(17,0);p(27,0);p(37,0);p(40,n((ext[3]-ext[1])*1.1));p(41,1.5);p(42,50);p(43,0);p(44,0);p(50,0);p(51,0);
    p(71,0);p(72,100);p(73,1);p(74,3);p(75,0);p(76,0);p(77,0);p(78,0)}]);
  table('LTYPE',['ByBlock','ByLayer','Continuous'].map(nm=>th=>{rec('LTYPE','AcDbLinetypeTableRecord',th);p(2,nm);p(70,0);p(3,nm==='Continuous'?'Solid line':'');p(72,65);p(73,0);p(40,0)}));
  table('LAYER',lays.map(([nm,col])=>th=>{rec('LAYER','AcDbLayerTableRecord',th);p(2,nm);p(70,0);p(62,col);p(6,'Continuous')}));
  table('STYLE',[th=>{rec('STYLE','AcDbTextStyleTableRecord',th);p(2,'Standard');p(70,0);p(40,0);p(41,1);p(50,0);p(71,0);p(42,2.5);p(3,'txt');p(4,'')}]);
  table('VIEW',[]);table('UCS',[]);
  table('APPID',[th=>{rec('APPID','AcDbRegAppTableRecord',th);p(2,'ACAD');p(70,0)}]);
  table('DIMSTYLE',[th=>{rec('DIMSTYLE','AcDbDimStyleTableRecord',th,105);p(2,'Standard');p(70,0)}],()=>{p(100,'AcDbDimStyleTable');p(71,0)});
  table('BLOCK_RECORD',[th=>{rec('BLOCK_RECORD','AcDbBlockTableRecord',th,5,h.msBR);p(2,'*Model_Space')},th=>{rec('BLOCK_RECORD','AcDbBlockTableRecord',th,5,h.psBR);p(2,'*Paper_Space')}]);
  p(0,'ENDSEC');
  p(0,'SECTION');p(2,'BLOCKS');
  [[h.msBR,'*Model_Space',0],[h.psBR,'*Paper_Space',1]].forEach(([br,nm,ps])=>{
    p(0,'BLOCK');p(5,H());p(330,br);p(100,'AcDbEntity');if(ps)p(67,1);p(8,'0');p(100,'AcDbBlockBegin');p(2,nm);p(70,0);p(10,0);p(20,0);p(30,0);p(3,nm);p(1,'');
    p(0,'ENDBLK');p(5,H());p(330,br);p(100,'AcDbEntity');if(ps)p(67,1);p(8,'0');p(100,'AcDbBlockEnd')});
  p(0,'ENDSEC');
  p(0,'SECTION');p(2,'ENTITIES');
  const ent=(type,layer,hd)=>{p(0,type);p(5,hd||H());p(330,h.msBR);p(100,'AcDbEntity');p(8,layer)};
  if(img){const [x0,y0,px,w,hgt]=img;ent('IMAGE','AERIAL',h.img);p(100,'AcDbRasterImage');p(90,0);p(10,n(x0));p(20,n(y0));p(30,0);p(11,n(px));p(21,0);p(31,0);p(12,0);p(22,n(px));p(32,0);
    p(13,w);p(23,hgt);p(340,h.imgDef);p(70,3);p(280,0);p(281,50);p(282,50);p(283,0);p(360,h.imgReact);p(71,1);p(91,2);p(14,-.5);p(24,-.5);p(14,w-.5);p(24,hgt-.5)}
  for(const e of ents){
    if(e.t==='poly'){ent('LWPOLYLINE',e.layer);p(100,'AcDbPolyline');p(90,e.pts.length);p(70,e.closed?1:0);if(e.z)p(38,n(e.z));e.pts.forEach(q=>{p(10,n(q[0]));p(20,n(q[1]))})}
    else if(e.t==='text'){const s=String(e.str).replace(/[^\x20-\x7e]/g,'-');ent('TEXT',e.layer);p(100,'AcDbText');p(10,n(e.x));p(20,n(e.y));p(30,0);p(40,(+e.h).toFixed(3));p(1,s);if(e.rot)p(50,(+e.rot).toFixed(3));
      if(e.center){p(72,1);p(11,n(e.x));p(21,n(e.y));p(31,0)}p(100,'AcDbText');if(e.center)p(73,2)}}
  p(0,'ENDSEC');
  p(0,'SECTION');p(2,'OBJECTS');
  p(0,'DICTIONARY');p(5,h.root);p(330,0);p(100,'AcDbDictionary');p(281,1);p(3,'ACAD_GROUP');p(350,h.grp);if(img){p(3,'ACAD_IMAGE_DICT');p(350,h.imgDict);p(3,'ACAD_IMAGE_VARS');p(350,h.rvars)}
  p(0,'DICTIONARY');p(5,h.grp);p(330,h.root);p(100,'AcDbDictionary');p(281,1);
  if(img){const [,,,w,hgt,file]=img;
    p(0,'DICTIONARY');p(5,h.imgDict);p(330,h.root);p(100,'AcDbDictionary');p(281,1);p(3,file.replace(/\.[^.]+$/,''));p(350,h.imgDef);
    p(0,'RASTERVARIABLES');p(5,h.rvars);p(102,'{ACAD_REACTORS');p(330,h.root);p(102,'}');p(330,h.root);p(100,'AcDbRasterVariables');p(90,0);p(70,0);p(71,1);p(72,0);
    p(0,'IMAGEDEF');p(5,h.imgDef);p(102,'{ACAD_REACTORS');p(330,h.imgDict);p(330,h.imgReact);p(102,'}');p(330,h.imgDict);p(100,'AcDbRasterImageDef');p(90,0);p(1,file);p(10,w);p(20,hgt);p(11,1);p(21,1);p(280,1);p(281,0);
    p(0,'IMAGEDEF_REACTOR');p(5,h.imgReact);p(330,h.img);p(100,'AcDbRasterImageDefReactor');p(90,2);p(330,h.img)}
  p(0,'ENDSEC');p(0,'EOF');
  return head().concat(g).join('\r\n')+'\r\n'}

async function makeCAD(c,status){
  const yr=$('yr').value,fmt=v=>v.toFixed(2),cleanAPN=s=>String(s||'').replace(/[^0-9A-Za-z]/g,'');
  // The site in State Plane, straight from the Assessor
  let site=[];
  if(c.feats){status('Getting lot lines…');const apns=c.feats.map(f=>cleanAPN(f.attributes.APN)).filter(Boolean);
    site=(await arc(PARCELS+'/query',{where:"APN IN ('"+apns.join("','")+"')",outFields:'APN,APN_DASH,PHYSICAL_ADDRESS,PHYSICAL_STREET_NAME',returnGeometry:true,outSR:2223})).features||[]}
  let meas=null;
  // The map's lat/lng is WGS84; the Assessor's State Plane is NAD83, about a meter apart here. Measure that shift on the nearest parcel.
  const nadShift=async p0=>{try{const qp=sr=>arc(PARCELS+'/query',{geometry:p0.lng+','+p0.lat,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',distance:60,units:'esriSRUnit_Meter',outFields:'APN',orderByFields:'APN',resultRecordCount:1,returnGeometry:true,outSR:sr});
      const [g4,g2]=await Promise.all([qp(4326),qp(2223)]),v4=g4.features[0].geometry.rings[0][0],v2=g2.features[0].geometry.rings[0][0],v=azCentral([v4[1],v4[0]]),dx=v2[0]-v[0],dy=v2[1]-v[1];
      return Math.hypot(dx,dy)<20?[dx,dy]:[0,0]}catch(e){return [0,0]}};
  if(c.kind==='measure'){const [dx,dy]=await nadShift(mPts[0].getLatLng());meas=mPath().map(azCentral).map(q=>[q[0]+dx,q[1]+dy])}
  // Sketched buildings on the open parcel, moved the same way.
  let sketch=null;const skr=c.kind==='parcel'&&sbPlan&&sbPlan.feature===c.feats[0]?sketchRings():[];
  if(skr.length){const [dx,dy]=await nadShift(L.latLng(skr[0][0][0],skr[0][0][1]));sketch=skr.map(r=>r.map(p=>{const q=azCentral(p);return [q[0]+dx,q[1]+dy]}))}
  const sitePts=site.length?site.flatMap(f=>f.geometry.rings.flat()):meas;
  let bx0,by0,bx1,by1;
  if(sitePts&&sitePts.length){const xs=sitePts.map(p=>p[0]),ys=sitePts.map(p=>p[1]);[bx0,by0,bx1,by1]=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    const pad=Math.max(60,Math.max(bx1-bx0,by1-by0)*.35);bx0-=pad;by0-=pad;bx1+=pad;by1+=pad}
  else{const b=map.getBounds(),cs=[b.getNorthWest(),b.getNorthEast(),b.getSouthWest(),b.getSouthEast()].map(azCentral);
    [bx0,by0,bx1,by1]=[Math.min(...cs.map(p=>p[0])),Math.min(...cs.map(p=>p[1])),Math.max(...cs.map(p=>p[0])),Math.max(...cs.map(p=>p[1]))]}
  if(bx1-bx0>6000||by1-by0>6000)throw new Error('That area is too big for CAD. Zoom in to a few blocks, or select parcels first.');
  // Aerial: as sharp as the server allows (about 3 in per pixel), up to 4,096 px a side
  const px=Math.max(.25,Math.ceil(Math.max(bx1-bx0,by1-by0)/4096*100)/100),iw=Math.ceil((bx1-bx0)/px),ih=Math.ceil((by1-by0)/px);
  bx1=bx0+iw*px;by1=by0+ih*px;
  status('Getting parcels and the '+yr+' aerial…');
  const env2223=JSON.stringify({xmin:bx0,ymin:by0,xmax:bx1,ymax:by1,spatialReference:{wkid:2223}});
  const aerialURL=MCA+'/Imagery/Aerials'+yr+'/MapServer/export?'+new URLSearchParams({bbox:[bx0,by0,bx1,by1].join(','),bboxSR:2223,imageSR:2223,size:iw+','+ih,format:'jpg',compressionQuality:85,f:'image'});
  const std=c.kind==='parcel'&&sbPlan&&sbPlan.feature===c.feats[0]?sbPlan.std:null,soft=p=>p.catch(()=>null);
  const [others,jpg,streets,conts,spots,blds,zf]=await Promise.all([parcelsIn(env2223,2223,'APN,APN_DASH,CITY_ZONING'),fetch(aerialURL).then(r=>{if(!r.ok)throw new Error('Aerial didn'+"'"+'t load');return r.arrayBuffer()}).then(b=>new Uint8Array(b)),
    soft(streetsIn(env2223,2223)),soft(featsIn(CONTOURS+'/1',env2223,2223,'Elevation_Feet,ContourType')),soft(featsIn(CONTOURS+'/2',env2223,2223,'Elevation_Feet')),
    soft(featsIn(USA_STRUCT,env2223,2223,'BUILD_ID,IMAGE_DATE')),std&&std.comm?soft(featsIn(PHX_PLAN+'/9',env2223,2223,'*')):null]);
  status('Building the drawing…');
  const siteAPN=new Set(site.map(f=>f.attributes.APN));
  const W=bx1-bx0,th=Math.min(12,Math.max(1.5,W/120));  // text height in feet, scaled to the area
  const ents=[];
  const cen=r=>{let x=0,y=0;r.forEach(q=>{x+=q[0];y+=q[1]});return [x/r.length,y/r.length]};
  for(const f of others){if(siteAPN.has(f.attributes.APN))continue;
    f.geometry.rings.forEach(r=>ents.push({t:'poly',layer:'PARCELS',pts:r.slice(0,-1),closed:true}));
    const r0=f.geometry.rings[0];if(r0)ents.push({t:'text',layer:'PARCEL-APN',x:cen(r0)[0],y:cen(r0)[1],h:th*.6,str:f.attributes.APN_DASH||f.attributes.APN,center:true})}
  for(const f of site){f.geometry.rings.forEach(r=>ents.push({t:'poly',layer:'SITE-LOTS',pts:r.slice(0,-1),closed:true}));
    const r0=f.geometry.rings[0];if(r0)ents.push({t:'text',layer:'PARCEL-APN',x:cen(r0)[0],y:cen(r0)[1],h:th*.8,str:f.attributes.APN_DASH||f.attributes.APN,center:true})}
  let out=null;
  if(site.length){out=lotLinesXY(site.map(f=>f.geometry.rings.map(r=>r.slice(0,-1))),1.3);
    const sc=cen(site.flatMap(f=>f.geometry.rings[0]||[]));
    out.lines.forEach(l=>{ents.push({t:'poly',layer:'SITE-BOUNDARY',pts:l.pts,closed:false});
      if(l.len<1)return;const a=l.pts[0],b=l.pts[l.pts.length-1];let ang=Math.atan2(b[1]-a[1],b[0]-a[0]);let nx=-Math.sin(ang),ny=Math.cos(ang);
      if((l.mid[0]+nx-sc[0])**2+(l.mid[1]+ny-sc[1])**2<(l.mid[0]-sc[0])**2+(l.mid[1]-sc[1])**2){nx=-nx;ny=-ny}  // put the label outside the site
      let deg=ang*180/Math.PI;if(deg>90)deg-=180;if(deg<=-90)deg+=180;
      ents.push({t:'text',layer:'SITE-DIMS',x:l.mid[0]+nx*th*.9,y:l.mid[1]+ny*th*.9,h:th,str:fmt(l.len)+"'",rot:deg,center:true})})}
  if(meas){ents.push({t:'poly',layer:'MEASURE',pts:mClosed?meas.slice(0,-1):meas,closed:mClosed})}
  if(sketch)sketch.forEach(r=>ents.push({t:'poly',layer:'SKETCH',pts:r,closed:true}));
  const box=[bx0,by0,bx1,by1],have={};
  // Street centerlines and names
  if(streets){const named={};streets.forEach(s=>clipPath(s.paths,box).forEach(pc=>{ents.push({t:'poly',layer:'STREET-CL',pts:pc,closed:false});have.streets=1;
      const L0=labelAt(pc);if(s.name&&L0.len>th*8&&(!named[s.name]||named[s.name].len<L0.len))named[s.name]={...L0,name:s.name}}));
    Object.values(named).forEach(n=>{if(typeof n==='object')ents.push({t:'text',layer:'STREET-NAME',x:n.x,y:n.y,h:th*.9,str:n.name,rot:n.rot,center:true})})}
  // Contours (with real elevations) and spot elevations
  if(conts)conts.forEach(f=>{const z=+f.attributes.Elevation_Feet,idx=/index/i.test(f.attributes.ContourType||'');
    (f.geometry.paths||[]).forEach(p=>clipPath(p,box).forEach(pc=>{ents.push({t:'poly',layer:idx?'CONTOUR-INDEX':'CONTOUR-INTER',pts:pc,closed:false,z});have.contours=1;
      const L0=labelAt(pc);if(L0.len>th*4)ents.push({t:'text',layer:'CONTOUR-LABEL',x:L0.x,y:L0.y,h:th*.6,str:String(z),rot:L0.rot,center:true})}))});
  if(spots)spots.forEach(f=>{const g=f.geometry;if(g&&g.x>=bx0&&g.x<=bx1&&g.y>=by0&&g.y<=by1){ents.push({t:'text',layer:'SPOT-ELEV',x:g.x,y:g.y,h:th*.55,str:'+'+(+f.attributes.Elevation_Feet).toFixed(1)});have.contours=1}});
  // Building footprints (FEMA / ORNL USA Structures, traced from imagery)
  let bldYr='';if(blds)blds.forEach(f=>{(f.geometry.rings||[]).forEach(r=>ents.push({t:'poly',layer:'BUILDINGS',pts:r.slice(0,-1),closed:true}));have.buildings=1;
    const y=f.attributes.IMAGE_DATE&&new Date(f.attributes.IMAGE_DATE).getFullYear();if(y&&!bldYr)bldYr=y});
  // Zoning setbacks and the buildable area, worked out again in State Plane feet
  if(std&&site.length){const lot=site[0].geometry.rings.slice().sort((x,y)=>Math.abs(ringArea(y))-Math.abs(ringArea(x)))[0].slice(0,-1);
    const nbrs=others.filter(f=>!siteAPN.has(f.attributes.APN)).flatMap(f=>f.geometry.rings.map(r=>({ring:r,zone:zoneKey(f.attributes.CITY_ZONING)||''})));
    const zp=(zf||[]).map(f=>{const at={};for(const k in f.attributes)at[k.split('.').pop()]=f.attributes[k];const z=String(at.ZONING||'').trim();return {zone:zoneKey(z)||z.split(/\s+/)[0],rings:f.geometry.rings}});
    const zoneAt=zp.length?p=>{const h=zp.find(z=>z.rings.filter(r=>pipXY(p,r)).length%2);return h&&h.zone}:null;
    const plan=setbackPlan(lot,nbrs,(streets||[]).map(s=>({name:s.name,pts:s.paths})),site[0].attributes.PHYSICAL_STREET_NAME||selFeature.attributes.PHYSICAL_STREET_NAME,std,1,zoneAt);
    if(plan){if(plan.buildable)ents.push({t:'poly',layer:'SETBACKS',pts:plan.buildable,closed:true});have.setbacks=(std.city||'Phoenix')+' '+sbPlan.zone;
      plan.lines.forEach(l=>{if(l.d==null)return;const L0=labelAt(l.pts),off=Math.max(l.d,th*1.5)/2;ents.push({t:'text',layer:'SETBACK-TEXT',x:L0.x-l.n[0]*off,y:L0.y-l.n[1]*off,h:th*.6,str:l.label,rot:L0.rot,center:true})})}}
  ents.push({t:'poly',layer:'AERIAL-EXTENT',pts:[[bx0,by0],[bx1,by0],[bx1,by1],[bx0,by1]],closed:true});
  // Local copy: the site's lower-left corner (whole feet) becomes 0,0
  const sp=sitePts&&sitePts.length?sitePts:[[bx0,by0]],ox=Math.floor(Math.min(...sp.map(p=>p[0]))),oy=Math.floor(Math.min(...sp.map(p=>p[1])));
  const [title]=expTitle(c),base=fileBase(c),notes=(dx,dy,label)=>[title,label,'Lot lines from Maricopa County Assessor maps, not a survey.','Aerial '+yr+': lower-left '+fmt(bx0-dx)+', '+fmt(by0-dy)+' · '+fmt(W)+' x '+fmt(by1-by0)+' ft (layer AERIAL-EXTENT)'].map((s,i)=>({t:'text',layer:'NOTES',x:bx0-dx+th,y:by1-dy-th*(1.6+i*1.5),h:th*(i?.7:1),str:s}));
  const shift=(e,dx,dy)=>e.t==='poly'?{...e,pts:e.pts.map(q=>[q[0]-dx,q[1]-dy])}:{...e,x:e.x-dx,y:e.y-dy};
  const dxfSP=dxfText(ents.concat(notes(0,0,'Arizona State Plane Central (NAD83, EPSG:2223), international feet')),[bx0,by0,bx1,by1]);
  const dxfLocal=dxfText(ents.concat(notes(ox,oy,'Local feet: 0,0 = State Plane E '+ox+', N '+oy)).map(e=>shift(e,ox,oy)),[bx0-ox,by0-oy,bx1-ox,by1-oy]);
  const aer='aerial-'+yr;
  const dxfACAD=dxf2000(ents.concat(notes(ox,oy,'Local feet: 0,0 = State Plane E '+ox+', N '+oy)).map(e=>shift(e,ox,oy)),[bx0-ox,by0-oy,bx1-ox,by1-oy],[bx0-ox,by0-oy,px,iw,ih,aer+'.jpg']);
  const jgw=[px,0,0,-px,bx0+px/2,by1-px/2].map(v=>v.toFixed(6)).join('\r\n')+'\r\n';
  const readme=[title,'Exported '+new Date().toLocaleString('en-US')+' from Parcel Map. Lot lines come from Maricopa County Assessor maps, not a survey.','',
    'FILES',
    base+'-stateplane.dxf   Lot lines in Arizona State Plane Central (NAD83, EPSG:2223), international feet.',
    base+'-local.dxf        The same drawing moved so the site'+"'"+'s lower-left corner is near 0,0. Easier for Revit.',
    base+'-autocad.dxf      The local drawing as an AutoCAD 2000 DXF with the aerial already placed (layer AERIAL). Keep the .jpg in the same folder. If your program rejects it, use the local DXF.',
    aer+'.jpg + '+aer+'.jgw   Assessor '+yr+' aerial and its world file (State Plane).','',
    'LAYERS',
    'SITE-LOTS      the selected parcel(s)','SITE-BOUNDARY  outer lot lines of the site, joined where straight','SITE-DIMS      lot line lengths in feet',
    ...(have.setbacks?['SETBACKS       buildable area inside the '+have.setbacks+' setbacks ('+(std&&std.cite||'zoning code')+'; check overlays, PADs, stipulations and the code)','SETBACK-TEXT   setback distance on each lot line']:[]),
    'PARCELS        neighboring parcels','PARCEL-APN     parcel numbers',
    ...(have.buildings?['BUILDINGS      building footprints traced from '+(bldYr||'older')+' imagery (FEMA / ORNL USA Structures). Check against the aerial.']:[]),
    ...(have.streets?['STREET-CL      street centerlines (Maricopa County)','STREET-NAME    street names']:[]),
    ...(have.contours?['CONTOUR-INDEX  index contours, CONTOUR-INTER intermediate contours: 10 ft interval, each polyline at its real elevation (NAVD88 feet)','CONTOUR-LABEL  contour elevations','SPOT-ELEV      spot elevations']:[]),
    'MEASURE        your measurement, if any',...(sketch?['SKETCH         your sketched building footprint(s) from the map']:[]),'AERIAL-EXTENT  outline of the aerial image','NOTES          title and placement notes','',
    'Lengths are State Plane grid distances. Around Phoenix they run about 0.02% shorter than ground distances (0.04 ft per 200 ft).','',
    'LOCAL ORIGIN',
    'Local 0,0 is State Plane E '+ox+', N '+oy+'. Add those to local coordinates to get State Plane.','',
    'PLACING THE AERIAL (it is '+iw+' x '+ih+' px, '+px+' ft per pixel, '+fmt(W)+' x '+fmt(by1-by0)+' ft)',
    'State Plane drawing: lower-left corner '+fmt(bx0)+', '+fmt(by0),
    'Local drawing:       lower-left corner '+fmt(bx0-ox)+', '+fmt(by0-oy),
    'Civil 3D, Map 3D, QGIS, ArcGIS: keep the .jgw next to the .jpg and the image places itself in State Plane.',
    'AutoCAD: open '+base+'-autocad.dxf and the aerial is already in place. With the other DXFs, IMAGEATTACH the .jpg at the lower-left corner above. If it comes in at the wrong size, use ALIGN or SCALE to fit it to the AERIAL-EXTENT rectangle.',
    'Revit: Insert > Import CAD, choose the local DXF, set Import units to Feet and Positioning to Auto - Origin to Origin. Then Insert > Image, and move and scale the image so its corners match the AERIAL-EXTENT rectangle.',''].join('\r\n');
  return zipBlob([{name:base+'-stateplane.dxf',data:dxfSP},{name:base+'-local.dxf',data:dxfLocal},{name:base+'-autocad.dxf',data:dxfACAD},{name:aer+'.jpg',data:jpg},{name:aer+'.jgw',data:jgw},{name:'README.txt',data:readme}])}

// Hand the file over. iPhone needs a fresh tap to open the share sheet, so offer a button once it's ready.
function offerFile(blob,name,box=$('expOut')){
  const file=new File([blob],name,{type:blob.type}),url=URL.createObjectURL(blob),sz=blob.size>1e6?(blob.size/1e6).toFixed(1)+' MB':Math.max(1,Math.round(blob.size/1e3))+' KB';
  const share=navigator.canShare&&matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[file]});
  box.innerHTML='<b>'+esc(name)+'</b> · '+sz+'<div class="row">'+(share?'<button class="btn" data-share style="border-color:var(--acc)">Save or share…</button>':'')+
    '<a class="btn"'+(share?'':' style="border-color:var(--acc)"')+' href="'+url+'" download="'+esc(name)+'">Download</a></div>';
  if(share)box.querySelector('[data-share]').addEventListener('click',async()=>{try{await navigator.share({files:[file],title:name})}catch(e){if(e.name!=='AbortError')toast('Sharing failed. Use Download.')}})}
let expBusy=false;
async function runExport(fmt){
  if(expBusy)return;expBusy=true;const out=$('expOut'),c=expContext(),status=t=>{out.textContent=t};
  document.querySelectorAll('[data-fmt]').forEach(b=>b.disabled=true);
  try{let blob,name;const base=fileBase(c);
    if(fmt==='cad'){blob=await makeCAD(c,status);name=base+'-cad.zip'}
    else{status('Drawing the map…');blob=fmt==='pdf'?await makePDF(c):await makePNG(c);name=base+'.'+fmt}
    offerFile(blob,name)}
  catch(e){status('Export failed: '+(e.message||e))}
  finally{expBusy=false;document.querySelectorAll('[data-fmt]').forEach(b=>b.disabled=false)}}
document.querySelectorAll('[data-fmt]').forEach(b=>b.addEventListener('click',()=>runExport(b.dataset.fmt)));
$('expBtn').addEventListener('click',()=>{
  if($('exp').classList.contains('open')){closeSheets();if(selFeature)openSheet('info');return}
  const c=expContext(),[t]=expTitle(c);
  $('expWhat').textContent=c.kind==='parcel'?'Parcel: '+t:c.kind==='multi'?t+' selected':c.kind==='measure'?'Your measurement':'The current map view. Open a parcel or select several to export their details.';
  $('expOut').textContent='';openSheet('exp')});

