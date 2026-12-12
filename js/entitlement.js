/* Entitlement path (Phoenix). */
/* ---------- entitlement path (Phoenix): rezoning options for the selected lot, the city's steps and forms, and a projected hearing calendar ---------- */
// Process content is condensed from the city's Rezoning Process Packet (effective 3/13/2026), PUD Procedures Outline (revised 7/2026),
// the 2026 and 2027 rezoning hearing schedules and the Village Planning Committee schedule, read December 2026. Links go to the originals; they control.
const SHAPE_APPS='https://maps.phoenix.gov/pds/rest/services/ShapePHX/ShapePHX_Application_Points/MapServer/0';
const PDD_DOCS='https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/';
const ENT_SRC={packet:['Rezoning Process Packet (effective 3/13/2026)',PDD_DOCS+'planning-zoning-zoning-rezoning/rezoning-process-packet.pdf'],
 pud:['PUD Procedures Outline (revised 7/2026)',PDD_DOCS+'planning-zoning-zoning-rezoning/pud-procedures-outline.pdf'],
 h26:['2026 Rezoning Hearing Schedule',PDD_DOCS+'planning-zoning-pz/2026-rezoning-schedule.pdf'],
 h27:['2027 Rezoning Hearing Schedule',PDD_DOCS+'planning-zoning-pz/2027-rezoning-schedule.pdf'],
 vpc:['Village Planning Committee meeting schedule',PDD_DOCS+'planning-zoning-pz/vpc-meeting-schedule.pdf'],
 mail:['Property Owner Mailing Lists',PDD_DOCS+'pz/pdd_pz_pdf_00277.pdf'],
 apps:['Zoning applications and forms','https://www.phoenix.gov/administration/departments/pdd/planning-zoning/zoning-applications.html'],
 wu:['Zoning Ordinance Ch. 13, Walkable Urban Code','https://phoenix.municipal.codes/ZO/13'],
 pudzo:['Zoning Ordinance Sec. 671, PUD','https://phoenix.municipal.codes/ZO/671'],
 pudcases:['PUD narratives online','https://www.phoenix.gov/pdd/planning-zoning/pzservices/pud-cases'],
 shape:['SHAPE PHX portal','https://shapephx.phoenix.gov/']};
// Base densities read from the city's zoning layer (Z_DESIG_LUT), with their Zoning Ordinance sections.
const MF_DIST=[['R-3',14.5,'615'],['R-3A',22,'616'],['R-4',29,'617'],['R-5',43.5,'618']];
// Cases worth a sentence, from the city's case records. Keyed Z-<n>-<yy>.
const CASE_NOTES={'Z-58-19':'Residential PUD for affordable apartments (CPLC), about 9.5 acres at the NEC of 6th Ave & Broadway, rezoned from R1-6 RSIO. Village Planning Committee May 2020, Planning Commission June 2020, Council approved July 1, 2020 (Ordinance G-6716). Neighbors opposed on the record; an irrigation stipulation came back through PHO-1-22 and PHO-2-24.',
 'Z-53-25':'WU T5:6 on about 5.5 acres of city-owned land at the SEC of Central & Broadway. Filed May 2, 2025; Village Planning Committee Aug 12, 2025; Planning Commission Sep 4, 2025; approved.'};
const caseKey=s=>{const m=/Z-?\s*(\d+)-(\d{2})/i.exec(String(s||''));return m?'Z-'+(+m[1])+'-'+m[2]:''};
// Planning Commission date and the Council date for non-appealed cases (2026 and 2027 schedules). No July Planning Commission.
const PC_CC=[['2026-01-08','2026-02-04'],['2026-02-05','2026-03-04'],['2026-03-05','2026-04-08'],['2026-04-06','2026-05-06'],['2026-05-07','2026-06-03'],['2026-06-04','2026-07-01'],
 ['2026-08-06','2026-09-09'],['2026-09-03','2026-10-07'],['2026-10-01','2026-11-04'],['2026-11-05','2026-12-02'],['2026-12-03',''],
 ['2027-01-07','2027-02-10'],['2027-02-04','2027-03-03'],['2027-03-04','2027-04-07'],['2027-04-01','2027-05-12'],['2027-05-06','2027-06-02'],['2027-06-03','2027-07-01'],
 ['2027-08-05','2027-09-15'],['2027-09-02','2027-10-06'],['2027-10-07','2027-11-10'],['2027-11-04','2027-12-01'],['2027-12-02','']];
// Village Planning Committees: [weekday 0=Sun, nth week, time, place], from the city's VPC schedule.
const VPC_RULE={'ahwatukee':[1,4,'6:00 p.m.','Pecos Park Community Center, 17010 S. 48th St.'],'alhambra':[2,4,'6:00 p.m.','Washington Activity Center, 2240 W. Citrus Way'],
 'camelback':[2,1,'6:00 p.m.','Devonshire Community Center, 2802 E. Devonshire Ave.'],'central city':[1,2,'6:00 p.m.','Emerson Court, 1817 N. 7th St.'],
 'deer valley':[1,1,'6:00 p.m.','Goelet A. Beuf Community Center, 3435 W. Pinnacle Peak Rd.'],'desert view':[2,1,'6:30 p.m.','Paradise Valley Community Center, 17402 N. 40th St.'],
 'encanto':[1,1,'6:00 p.m.','Phoenix College, Willo Room, 3310 N. 10th Ave.'],'estrella':[2,3,'6:15 p.m.','Fowler Elementary School District, 1617 S. 67th Ave.'],
 'laveen':[1,2,'6:30 p.m.','Laveen Education Center, 5001 W. Dobbins Rd.'],'maryvale':[3,2,'6:00 p.m.','Desert West Community Center, 6501 W. Virginia Ave.'],
 'north gateway':[4,2,'6:00 p.m.','Goelet A. Beuf Community Center, 3435 W. Pinnacle Peak Rd.'],'north mountain':[3,3,'6:00 p.m.','Sunnyslope Community Center, 802 E. Vogel Ave.'],
 'paradise valley':[1,1,'6:00 p.m.','Paradise Valley Community Center, 17402 N. 40th St.'],'rio vista':[2,2,'6:00 p.m.','Goelet A. Beuf Community Center, 3435 W. Pinnacle Peak Rd.'],
 'south mountain':[2,2,'6:00 p.m.','South Mountain Community College Library, Rooms L162 & L163, 7050 S. 24th St.']};
const NTH=['','1st','2nd','3rd','4th'],DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const vpcRule=v=>{const k=Object.keys(VPC_RULE).find(k=>String(v||'').toLowerCase().includes(k));return k?VPC_RULE[k]:null};
const dOf=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fmtD=d=>d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):'TBD';
const addWork=(d,n)=>{let x=new Date(d);while(n>0){x=addD(x,1);if(x.getDay()%6)n--}return x};
function nthDow(y,m,dow,n){const f=new Date(y,m,1),off=(dow-f.getDay()+7)%7;return new Date(y,m,1+off+7*(n-1))}
function nextVPC(after,rule){for(let i=0;i<30;i++){const d=nthDow(after.getFullYear(),after.getMonth()+i,rule[0],rule[1]);if(d>=after)return d}return null}
const SF_RE=/^(R1-|RE-)/;
// Gap between two polygons in meters (0 when they overlap), from vertex-to-edge distances both ways.
const polyDist=(A,B)=>{let d=Infinity;A.forEach(r=>r.forEach(p=>{d=Math.min(d,distRings(p,B))}));B.forEach(r=>r.forEach(p=>{d=Math.min(d,distRings(p,A))}));return d};
// A historic footprint is on the lot when its center is; one that only touches the line is "next to" it (ON_M).
const histGap=(rr,rings)=>{const r=rr[0]||[],cen=r.reduce((s,p)=>[s[0]+p[0]/r.length,s[1]+p[1]/r.length],[0,0]);return pip(cen,rings)?0:Math.max(ON_M,polyDist(rr,rings))};
const unq=at=>{const o={};for(const k in at)o[k.split('.').pop()]=at[k];return o};
function entEnv(rings,padM){let a=90,b=-90,c=180,d=-180;rings.forEach(r=>r.forEach(([la,ln])=>{a=Math.min(a,la);b=Math.max(b,la);c=Math.min(c,ln);d=Math.max(d,ln)}));
  const dy=padM/111320,dx=padM/(111320*Math.cos(a*Math.PI/180));return JSON.stringify({xmin:c-dx,ymin:a-dy,xmax:d+dx,ymax:b+dy,spatialReference:{wkid:4326}})}
const GQ=(g,t)=>({geometry:g,geometryType:t,inSR:4326,spatialRel:'esriSpatialRelIntersects'});

// Everything the analysis needs, fetched in parallel. A source that fails is listed, not fatal.
async function entFacts(f){
  const a=f.attributes,rings=ringsToLatLngs(f.geometry),c=L.polygon(rings).getBounds().getCenter(),nV=rings.reduce((s,r)=>s+r.length,0);
  const lotG=nV<200?GQ(JSON.stringify({rings:f.geometry.rings,spatialReference:{wkid:4326}}),'esriGeometryPolygon'):GQ(entEnv(rings,0),'esriGeometryEnvelope');
  const geo={returnGeometry:true,outSR:4326,geometryPrecision:6},box=m=>GQ(entEnv(rings,m),'esriGeometryEnvelope');
  const q=(url,p)=>withTimeout(arc(url+'/query',{where:'1=1',outFields:'*',returnGeometry:false,...p}),25000).then(d=>d.features||[]);
  const jobs={zone:q(PHX_PLAN+'/9',{...box(150),...geo,maxAllowableOffset:0.000005}),
    gp:q(PHX_PLAN+'/7',{...lotG,...geo,maxAllowableOffset:0.000005}),
    ov:q(PHX_PLAN+'/8',{...lotG,outFields:'NAME,REGULATORY,YEAR_ADOPTED'}),
    vil:q(PHX_PLAN+'/10',{...PT(c)}),
    hist:q(PHX_PLAN+'/6',{...box(150),...geo}),
    nbr:q(PARCELS,{...lotG,distance:60,units:'esriSRUnit_Foot',outFields:'APN,APN_DASH,OWNER_NAME,PHYSICAL_ADDRESS,PUC,LAND_SIZE',...geo}),
    apps:q(SHAPE_APPS,{...box(400),outFields:'NAME,APPLICATION_TYPE,SUBTYPE,STATUS,CREATED_DATE,APARCEL_APN,LATITUDE,LONGITUDE',resultRecordCount:400}),
    prec:q(PHX_PLAN+'/9',{...box(1700),where:"GISADM.ZONING.ZONING IN ('WU','PUD')",...geo,maxAllowableOffset:0.00002}),
    buf:q(PARCELS,{...lotG,distance:600,units:'esriSRUnit_Foot',outFields:'APN,OWNER_NAME',resultRecordCount:2000}),
    impact:q(PHX_PUB+'ImpactFees/MapServer/0',{...PT(c),outFields:'FEE_AREA,FEE_CODE'}),
    infill:q(PHX_PUB+'InfillDevelopment/MapServer/0',{...PT(c),outFields:'PIN'})};
  const keys=Object.keys(jobs),rs=await Promise.allSettled(Object.values(jobs)),R={},failed=[];
  rs.forEach((r,i)=>{if(r.status==='fulfilled')R[keys[i]]=r.value;else{R[keys[i]]=[];failed.push(keys[i])}});
  return {f,a,rings,c,R,failed}}

// Share of the lot in each polygon's category, from a grid of about 600 points, with where on the lot each one sits.
function entShares(rings,P,polys,keyOf){const xy=rings.map(r=>r.map(p=>P.fwd(p))).flat(),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),st=Math.max(1,Math.sqrt((x1-x0)*(y1-y0)/600)),tally=new Map();let n=0;
  for(let x=x0+st/2;x<x1;x+=st)for(let y=y0+st/2;y<y1;y+=st){const ll=P.inv([x,y]);if(!pip(ll,rings))continue;n++;
    const f=polys.find(p=>pip(ll,p.rings)),k=f?keyOf(f.at):'';const t=tally.get(k)||{k,n:0,sx:0,sy:0,at:f?f.at:null};t.n++;t.sx+=x;t.sy+=y;tally.set(k,t)}
  return [...tally.values()].map(t=>({...t,pct:t.n/Math.max(1,n),cx:t.sx/t.n,cy:t.sy/t.n})).sort((a,b)=>b.n-a.n)}
const dirWord=(x,y,s)=>Math.hypot(x,y)<s?'':(Math.abs(x)>Math.abs(y)?(x>0?'east':'west'):(y>0?'north':'south'));
// "R-3 about 70% (north) · C-2 about 30% (south)": each category's share of the lot, and which side it sits on.
const shareTxt=(list,scale)=>list.filter(s=>s.pct>=.02).map(s=>{const d=dirWord(s.cx,s.cy,scale);return (s.k||'not mapped')+(list.length>1?' about '+Math.round(s.pct*100)+'%'+(d?' ('+d+')':''):'')}).join(' · ')||'—';
// Narrowest width of the lot and its length along that direction (meters).
function entDims(lotXY){const pts=lotXY.flat();let best=null;
  for(const r of lotXY)for(let i=0;i<r.length-1;i++){const dx=r[i+1][0]-r[i][0],dy=r[i+1][1]-r[i][1],L0=Math.hypot(dx,dy);if(L0<2)continue;const ux=dx/L0,uy=dy/L0;
    let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const p of pts){const s=p[0]*ux+p[1]*uy,t=-p[0]*uy+p[1]*ux;a=Math.min(a,s);b=Math.max(b,s);c=Math.min(c,t);d=Math.max(d,t)}
    if(!best||d-c<best.w)best={w:d-c,l:b-a}}return best}
// Walk the lot line every ~3 m: which neighbor is across it (within 4 m), which way it faces, and the zoning 6 m beyond it.
function entEdges(rings,P,nbrs,zoneAt){const lotXY=rings.map(r=>r.map(p=>P.fwd(p))),sides={};let sfx=0,sfy=0,sfLen=0,sfAcross=0;
  for(const r of lotXY)for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L0=Math.hypot(dx,dy);if(L0<.5)continue;
    let nx=dy/L0,ny=-dx/L0;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pip(P.inv([m[0]+nx*1.5,m[1]+ny*1.5]),rings)){nx=-nx;ny=-ny}
    const side=['North','East','South','West'][Math.round(((Math.atan2(nx,ny)*180/Math.PI)+360)%360/90)%4],n=Math.max(1,Math.round(L0/3)),step=L0/n;
    for(let k=0;k<n;k++){const t=(k+.5)/n,p=[a[0]+dx*t,a[1]+dy*t],ll=P.inv(p);let best=null,bd=4;
      for(const nb of nbrs){const d=distRings(ll,nb.rings);if(d<bd){bd=d;best=nb}}
      const S=sides[side]||(sides[side]={len:0,street:0,nb:new Map(),zones:new Map(),sf:0,alley:new Map(),azones:new Map(),alen:0,gaps:[]});S.len+=step;
      const z=zoneAt(P.inv([p[0]+nx*6,p[1]+ny*6])),zl=z?String(z.ZONING||'').trim():'';
      if(SF_RE.test(zl)){S.sf+=step;sfLen+=step;sfx+=nx*step;sfy+=ny*step;if(!best)sfAcross+=step}
      // Nothing on the line: a parcel 4-16 m away is across an alley (or a strip the Assessor maps separately)
      if(!best){let far=null,fd=16;for(const nb of nbrs){const d=distRings(ll,nb.rings);if(d<fd){fd=d;far=nb}}
        if(!far){S.street+=step;continue}
        const za=zoneAt(P.inv([p[0]+nx*(fd+4),p[1]+ny*(fd+4)])),zla=za?String(za.ZONING||'').trim():'';
        S.alley.set(far,(S.alley.get(far)||0)+step);S.alen+=step;S.gaps.push(fd);if(zla)S.azones.set(zla,(S.azones.get(zla)||0)+step);
        if(SF_RE.test(zla)&&!SF_RE.test(zl)){S.sf+=step;sfLen+=step;sfAcross+=step;sfx+=nx*step;sfy+=ny*step}continue}
      S.nb.set(best,(S.nb.get(best)||0)+step);if(zl)S.zones.set(zl,(S.zones.get(zl)||0)+step)}}
  // Depth of the lot measured away from the single-family edge(s)
  let sfDepth=null;if(sfLen>0){const h=Math.hypot(sfx,sfy)||1,ux=sfx/h,uy=sfy/h,s=lotXY.flat().map(p=>p[0]*ux+p[1]*uy);sfDepth=Math.max(...s)-Math.min(...s)}
  return {sides,sfLen,sfAcross,sfDepth}}

function entAnalyze(F){const {a,rings,c,R,failed}=F,P=planar(c.lat,c.lng),acres=(a.LAND_SIZE||0)/43560,ftR=m=>Math.round(m*FT/5)*5,lotXY=rings.map(r=>r.map(p=>P.fwd(p)));
  const zones=R.zone.map(f=>({at:unq(f.attributes),rings:ringsToLatLngs(f.geometry)})),zoneAt=ll=>{const z=zones.find(z=>pip(ll,z.rings));return z?z.at:null};
  const dims=entDims(lotXY),scale=dims?dims.w/4:10;
  const zs=entShares(rings,P,zones,at=>String(at.LABEL1||at.ZONING||'').replace(/\*+$/,'').trim());
  const gps=entShares(rings,P,R.gp.map(f=>({at:unq(f.attributes),rings:ringsToLatLngs(f.geometry)})),at=>String(at.DESCRIPTIO||'').trim());
  const zCases=[...new Set(zs.map(s=>String(s.at&&s.at.REDEFINE1||'').trim()).filter(Boolean))],gpCases=[...new Set(gps.map(s=>s.at&&s.at.DETAILS).filter(v=>v&&String(v).trim()))];
  const ov=R.ov.map(f=>unq(f.attributes)).map(o=>({name:String(o.NAME||'').trim(),reg:/^(y|yes|true|1)/i.test(String(o.REGULATORY||'')),yr:o.YEAR_ADOPTED})).filter(o=>o.name);
  const tod=ov.find(o=>/\bTOD\b|transit/i.test(o.name)),rsio=ov.find(o=>/rio salado/i.test(o.name));
  const village=R.vil.length?String(unq(R.vil[0].attributes).NAME||'').trim():'',rule=vpcRule(village);
  const nbrs=R.nbr.filter(n=>n.attributes.APN!==a.APN).map(n=>({at:n.attributes,rings:ringsToLatLngs(n.geometry)}));
  const E=entEdges(rings,P,nbrs,zoneAt),sfFt=ftR(E.sfLen),depthFt=E.sfDepth?ftR(E.sfDepth):null;
  const sfSides=Object.keys(E.sides).filter(s=>E.sides[s].sf>3);
  const nbTxt=(m,zm,len,how)=>{const nbs=[...m.entries()].sort((x,y)=>y[1]-x[1]).map(x=>x[0]),homes=nbs.filter(n=>/^01/.test(String(n.at.PUC||''))),other=nbs.filter(n=>!homes.includes(n));
    const zl=[...zm.entries()].sort((x,y)=>y[1]-x[1]).map(z=>z[0]+(SF_RE.test(z[0])?' (single-family district)':''));
    return ftR(len)+' ft '+how+' '+nbs.length+' parcel'+(nbs.length>1?'s':'')+(zl.length?', zoned '+zl.join(', '):'')+
      (homes.length?', '+(homes.length===nbs.length?(nbs.length>1?'all homes':'a home'):homes.length+' homes'):'')+
      (other.length?' · '+other.slice(0,2).map(n=>String(n.at.OWNER_NAME||'owner unknown').trim()+(n.at.LAND_SIZE>20000?' ('+(n.at.LAND_SIZE/43560).toFixed(1)+' ac)':'')).join('; '):'')};
  const edges=['North','East','South','West'].filter(s=>E.sides[s]).map(s=>{const S=E.sides[s],parts=[],shared=S.len-S.street-S.alen;
    if(S.nb.size)parts.push(nbTxt(S.nb,S.zones,shared,'shared with'));
    if(S.alley.size){const g=S.gaps.sort((x,y)=>x-y)[S.gaps.length>>1];parts.push(nbTxt(S.alley,S.azones,S.alen,'across a '+Math.round(g*FT/5)*5+'-ft alley, street or strip from'))}
    if(S.street>3)parts.push(ftR(S.street)+' ft of street frontage');return [s,parts.join(' · ')]});
  const histAll=R.hist.map(f=>{const t=unq(f.attributes),g=f.geometry,d=!g?9999:g.rings?histGap(ringsToLatLngs(g),rings):distRings([g.y,g.x],rings);return {...t,d}}).filter(h=>h.d<120).sort((x,y)=>x.d-y.d);
  const hist=histAll.map(h=>String(h.NAME||'Historic property').trim()+(h.ADDRESS?', '+String(h.ADDRESS).trim():'')+': '+(h.d<ON_M?'on this lot':h.d===ON_M?'next to this lot':'about '+ftR(h.d)+' ft away')+(h.STATUS?' · '+String(h.STATUS).trim():'')+(h.SURVEY?' · '+String(h.SURVEY).trim():''));
  const histOn=histAll.filter(h=>h.d<ON_M);
  const norm=s=>String(s||'').replace(/[^0-9A-Z]/gi,'').toUpperCase(),myApn=norm(a.APN),appMap=new Map();
  R.apps.forEach(f=>{const t=f.attributes,k=String(t.NAME||'').trim();if(!k)return;const ll=[t.LATITUDE,t.LONGITUDE],on=norm(t.APARCEL_APN)===myApn||(isFinite(ll[0])&&pip(ll,rings));
    const d=isFinite(ll[0])&&ll[0]?distRings(ll,rings):null,e=appMap.get(k);if(e){e.on=e.on||on;return}
    appMap.set(k,{name:k,type:String(t.APPLICATION_TYPE||'').trim(),sub:String(t.SUBTYPE||'').trim(),status:String(t.STATUS||'').trim(),date:t.CREATED_DATE,on,d,apn:t.APARCEL_APN})});
  const apps=[...appMap.values()].sort((x,y)=>(y.on-x.on)||((y.date||0)-(x.date||0)));
  const appTxt=p=>p.name+' · '+[p.type,p.sub].filter(Boolean).join(', ')+(p.status?' · '+p.status:'')+(realDate(p.date)?' · filed '+fmtDate(p.date):'')+(p.on?' · this parcel':p.apn?' · APN '+p.apn:'');
  const fact=apps.find(p=>p.on&&/fact/i.test(p.type+' '+p.name));
  // Nearby WU and PUD zoning, grouped by case
  const pm=new Map();R.prec.forEach(f=>{const t=unq(f.attributes),rr=ringsToLatLngs(f.geometry),k=caseKey(t.REDEFINE1)||String(t.REDEFINE1||t.LABEL1||'').trim();
    const d=polyDist(rr,rings);
    const e=pm.get(k);if(e){e.d=Math.min(e.d,d);return}pm.set(k,{k,raw:String(t.REDEFINE1||'').trim(),label:String(t.LABEL1||t.ZONING||'').replace(/\*+$/,'').trim(),zone:String(t.ZONING||''),d,note:CASE_NOTES[caseKey(t.REDEFINE1)]||''})});
  const prec=[...pm.values()].filter(p=>p.d<1700).sort((x,y)=>x.d-y.d).slice(0,8);
  const mi=m=>m<ON_M?'adjacent':m<160?Math.round(m*FT/10)*10+' ft':(m/1609.34).toFixed(1)+' mi';
  const others=R.buf.filter(x=>x.attributes.APN!==a.APN),owners=new Set(others.map(x=>String(x.attributes.OWNER_NAME||'').trim().toUpperCase()).filter(Boolean));
  const ac=Math.max(1,Math.ceil(acres-1e-9)),money0=n=>'$'+Math.round(n).toLocaleString('en-US');
  return {a,acres,ac,dims,zs,gps,zCases,gpCases,ov,tod,rsio,village,rule,edges,sfSides,sfFt,depthFt,across:E.sfAcross>E.sfLen/2,hist,histOn,apps,appTxt,fact,prec,mi,
    notice:R.buf.length?{parcels:others.length,owners:owners.size}:null,failed,money0,
    frontFt:ftR(Object.values(E.sides).reduce((s,S)=>s+(S.street>3?S.street:0),0)),
    feeArea:R.impact.length?String(R.impact[0].attributes.FEE_AREA||'').trim():(failed.includes('impact')?null:''),
    infill:failed.includes('infill')?null:R.infill.length>0,
    skyFt:Math.round(distM([c.lat,c.lng],SKY_HARBOR)*FT)}}

// The three paths, with what this lot's facts say about each.
function entPaths(an,proj){const {acres,ac,tod,rsio,sfSides,sfFt,depthFt,prec,money0,across}=an,lihtc=proj==='lihtc';
  const sfTxt=sfSides.length?sfSides.join(' and ').toLowerCase():'';
  const wuNear=prec.filter(p=>p.zone==='WU'),pudNear=prec.filter(p=>p.zone==='PUD');
  const T=[['T5:5',56],['T5:6',80],['T5:7',100]].map(([t,h])=>{const d=Math.min(h-5,75);return t+' '+h+' ft (full height '+d+' ft back'+(depthFt?', '+Math.round(100*d/depthFt)+'% of the '+depthFt+'-ft depth':'')+')'});
  const conv={name:'Multifamily district (R-3A, R-4 or R-5)',
    sum:'Rezone to a standard multifamily district with fixed standards.',
    pros:['Fixed, familiar standards; the packet puts the process at about 4 to 6 months from application to Council.',
      'Base density on '+acres.toFixed(2)+' net acres: '+MF_DIST.slice(1).map(([z,d])=>z+' '+d+' du/ac, about '+Math.floor(acres*d)+' units').join(' · ')+'. Gross acres to the street centerlines count more.'],
    cons:['Setbacks, height and lot coverage come from the district table; relief means variances or a later PUD.',
      ...(sfSides.length?['Next to single-family zoning on the '+sfTxt+' ('+sfFt+' ft), so expect stipulations on height and setbacks there.']:[]),
      ...(tod?['Staff may ask why not WU, since the lot is in the '+tod.name+'.']:[])],
    fee:'R-3A '+money0(2655+210*ac)+' · R-4 or R-5 '+money0(3080+325*ac)+' ($2,655 + $210/ac; $3,080 + $325/ac, acres rounded up to '+ac+')'};
  const wu={name:'Walkable Urban Code, T5 transect',
    sum:tod?'Form-based zoning available inside TOD districts: height, frontage and build-to rules instead of a units-per-acre cap.':'WU applies only inside a TOD district, and this lot isn'+"'"+'t mapped in one.',
    pros:tod?['In the '+tod.name+(tod.yr?' (adopted '+tod.yr+')':'')+', where the General Plan points to WU.',
      'Height by transect: '+T.join(' · ')+'.',
      ...(wuNear.length?['WU nearby: '+wuNear.slice(0,3).map(p=>p.label+' ('+(p.raw||p.k)+', '+an.mi(p.d)+')').join(' · ')+'.']:[]),
      'Same 4 to 6 month process as other rezonings; standards are already written, so there is no narrative to negotiate.']:[],
    cons:tod?[...(sfSides.length?['Single-family zoning along the '+sfTxt+' ('+sfFt+' ft): within 10 ft of that district height is capped at 15 ft, rising 1 ft per foot of setback, with no step-back beyond 75 ft.'+(across?' The homes are across a street or alley, not on your lot line; confirm with staff how the transition is measured from that district line.':'')]:[]),
      'Frontage and build-to rules along the street shape the plan; less room to tailor than a PUD.',
      ...(rsio&&rsio.reg?[rsio.name+' is regulatory here and still applies.']:[])]:['Not available unless the lot is in a TOD district.'],
    fee:'T5:2 to T5:7 '+money0(3910+415*ac)+' ($3,910 + $415/ac, acres rounded up to '+ac+')'};
  const pud={name:'PUD (Planned Unit Development)',
    sum:'You write the uses, standards and design guidelines in a development narrative that is adopted with the zoning.',
    pros:['Standards fit this lot'+(an.dims?' (about '+Math.round(an.dims.w*FT)+' by '+Math.round(an.dims.l*FT)+' ft)':'')+': heights, setbacks and step-downs you propose'+(sfSides.length?', including the '+sfTxt+' edge':'')+'.',
      ...(pudNear.length?['PUD nearby: '+pudNear.slice(0,3).map(p=>(p.raw||p.k)+' ('+an.mi(p.d)+')').join(' · ')+'.']:[]),
      ...(lihtc?['The city'+"'"+'s PUD Design Expectations list housing at varied and attainable income levels as an objective.']:[])],
    cons:['The PUD outline says 6 to 8 months, longer if the narrative needs several revisions.',
      'More meetings: a required neighborhood meeting, a second one if issues remain, and an informational Village Planning Committee visit before the vote.',
      'Expected to be superior to conventional zoning (Design Expectations); staff review the narrative in rounds.',
      ...(rsio?['A PUD can'+"'"+'t remove or change overlay districts, so the '+rsio.name+' stays.']:[])],
    fee:money0(4200+70*ac)+' ($4,200 + $70/ac, acres rounded up to '+ac+'); a major amendment later costs the same'};
  let lean,why;
  if(tod){lean='wu';why='The lot is in the '+tod.name+', the General Plan supports multifamily'+(sfSides.length?', and the main constraint (single-family zoning on the '+sfTxt+') is handled by WU'+"'"+'s built-in height transition':'')+'. Consider a PUD instead if the plan needs relief from WU frontage or transition rules, or more height near the homes than the transition allows.'}
  else{lean='conv';why='The lot isn'+"'"+'t in a TOD district, so WU isn'+"'"+'t available. A multifamily district is the shorter path; a PUD if the site needs custom standards.'}
  return {conv,wu,pud,lean,why}}

// The city's steps for the chosen path, with what this lot adds.
function entSteps(an,path,proj){const S=[],P=path==='pud',add=(t,when,d,notes,forms)=>S.push({t,when,d,notes:(notes||[]).filter(Boolean),forms:forms||[]});
  const L=k=>ENT_SRC[k],n=an.notice;
  add('Due diligence','Now','Title report and survey, existing utilities, past zoning cases and stipulations on the site, and the General Plan designation.',
    [an.zCases.length&&'Zoning cases on the lot'+"'"+'s current districts: '+an.zCases.join(', ')+'.',an.gpCases.length&&'General Plan: '+an.gpCases.join('; ')+'.',
     ...an.histOn.map(h=>String(h.NAME||'A building').trim()+' on this lot is in the city'+"'"+'s historic survey ('+String(h.STATUS||'status not given').trim()+'). Ask the Historic Preservation Office about demolition review early.')],[L('apps')]);
  add(P?'PUD pre-application meeting':'Rezoning pre-application meeting','Request up to 3 weeks before you want to meet',
    P?'Required before the city accepts a PUD application. The request needs two copies of: a site plan (required for PUDs of 20 acres or less), an aerial, a parcel map, a context plan, the project intent and design concept, a preliminary list of uses, and a development standards table (density and units, setbacks, landscape setbacks, height in feet and stories, lot coverage).'
     :'Required before the city accepts the application. Send a site plan, an aerial and a parcel map (elevations optional) through SHAPE PHX or the Zoning Counter.',
    [],[L(P?'pud':'packet'),L('shape')]);
  add('Development pre-application meeting (Site Planning)','Before filing','Gets the project (KIVA) number the TIA and the application refer to. Site Planning: 602-495-0302, pdd.siteplanning@phoenix.gov.',[],[L('packet')]);
  if(P||an.fact)add('PUD Infrastructure Fact Finding Summary',P?'Before filing (required for a PUD unless waived)':'Already on file',P?'Site Planning reviews the site for infrastructure issues the narrative has to address. Apply through SHAPE PHX.':'Site Planning'+"'"+'s summary of water, sewer, streets and drainage for the site; useful for any path even though only a PUD requires it.',
    [an.fact&&'Already on file for this parcel: '+an.appTxt(an.fact)+'. Confirm with Site Planning that it covers this project.'],[L('pud')]);
  add('Traffic Impact Analysis','Scope it 6 to 8 weeks before filing','Set up a scoping meeting with Street Transportation (602-262-6284). Submit the engineer-sealed TIA at the Payments and Submittals Counter with your project number; proof of submittal goes in with the application.',[],[L(P?'pud':'packet')]);
  add('SRP or APS utility and irrigation check','Before filing','Ask SRP (plan submittal portal) or APS (CCCcontroldesk@apsc.com) about existing utility or irrigation lines; include the email with the application.',
    [an.prec.some(p=>caseKey(p.raw)==='Z-58-19')&&'Z-58-19 nearby came back to hearing over an irrigation stipulation; settle irrigation early.'],[]);
  add('School district notice','30 days before filing','Registered mail to the district'+"'"+'s designated contact with a cover letter, location map, full-size site plan and the School District Response Form; copy the Zoning Section. The district has 37 days to respond.',[],[L(P?'pud':'packet')]);
  add('File the application','Target date','The city has 30 days to check completeness (15 days to fix gaps, then a 15-day re-review).',
    [P?'PUD submittal: development narrative (5 bound copies to the Long Range Planning Team), PUD Application Form, PUD Project Information Form, Development Narrative checklist, Ownership Authorization (notarized), legal description with Section, Township and Range, site plan and color elevations, context plan with photos, pre-app notes, Fact Finding Summary, school notice proof, SRP/APS email, electronic copies (one PDF per document; legal description also in Word or text). The narrative is posted online within 5 working days.'
      :'Submittal: Principals and Development Team, Application Information, Ownership Authorization (notarized) with a legal description that includes Section, Township and Range, Project Information form, context plan with photos, pre-app comments, development pre-app number, school notice proof, TIA proof, SRP/APS email, site plan and four-sided elevations, electronic copies, fees.',
     path==='wu'?'WU T5 fee $3,910 + $415 per acre.':path==='pud'?'PUD fee $4,200 + $70 per acre.':'R-3A fee $2,655 + $210 per acre; R-4 or R-5 $3,080 + $325 per acre.'],[L(P?'pud':'packet'),L('apps')]);
  add('First notice letters',P?'Within 10 working days of filing':'Within 10 working days of completeness','To owners within 600 ft, the nearest resident in each of the four directions, and registered neighborhood organizations within 1 mile (staff provide that list). At least 10 calendar days before the neighborhood meeting; notarized affidavit within 10 working days after.',
    [n&&n.parcels+' parcels with '+n.owners+' different owners are within 600 ft of this lot (Assessor).'],[L('mail')]);
  add(P?'Neighborhood meeting (required)':'Neighborhood meeting','Before the post-application meeting','Summary to staff within 5 working days: date, place, attendance, issues raised and how you'+"'"+'ll address them.',
    [an.prec.some(p=>caseKey(p.raw)==='Z-58-19')&&'Neighbors opposed Z-58-19 nearby; plan the outreach before the first letter goes out.'],[]);
  if(P){add('Narrative review rounds','After the application is complete','Staff route the narrative to other departments and send revision letters. Resubmit 5 bound copies with a response to every comment until staff find it satisfactory.',[],[L('pud'),L('pudcases')]);
    add('Second neighborhood meeting','Once staff find the narrative satisfactory','Required if issues remain (the Planning Director can waive it). Letters at least 10 days before; held before the post-application meeting.',[],[]);
    add('Informational Village Planning Committee meeting','One month before the recommendation meeting','Present the case. Post the sign at least 15 days before and send letters at least 10 days before.',[],[]);}
  add('Post-application meeting',P?'Once the narrative is satisfactory':'About 4 weeks after completeness','Staff share recommended stipulations and set the Village Planning Committee, Planning Commission and Council dates. '+(P?'The Prop 207 takings waiver is due by this meeting.':'Record the Prop 207 takings waiver once the case number is assigned.'),[],[]);
  add('Second notice letters','Within 10 working days of the post-application meeting','Same recipients; at least 10 calendar days before the Village Planning Committee. Affidavit due 2 weeks before the meeting.',[],[]);
  add('Post the site sign','At least 15 calendar days before the first committee meeting','4 by 8 ft, double-sided, perpendicular to the street; more than one sign on large sites or several frontages. Notarized affidavit and photo 2 weeks before; remove within 7 days of Council action.',
    [an.edges.filter(e=>/street/.test(e[1])).length>1&&'This lot has more than one street frontage; ask whether it needs more than one sign.'],[L('packet')]);
  add('Citizen Participation Report','At least 2 weeks before the committee meeting','Letters, mailing lists, affidavits, sign photo, meeting summaries, issues you can'+"'"+'t resolve and why, and changes made in response.',[],[]);
  add('Village Planning Committee recommendation',an.rule?NTH[an.rule[1]]+' '+DOW[an.rule[0]]+' of the month, '+an.rule[2]:'Monthly','The committee hears the staff report and votes a recommendation to the Planning Commission.'+(P?' Deliver public hearing draft narratives 15 days before.':''),
    [an.village&&an.village+' Village'+(an.rule?': '+an.rule[3].replace(/\.$/,''):'')+'.'],[L('vpc')]);
  add('Planning Commission','About 3 to 5 weeks after the committee','Public hearing. Appeals within 7 days; a written protest filed within 7 days can require a three-quarters Council vote.'+(P?' 12 bound narratives 15 days before.':''),[],[L('h27')]);
  add('City Council','The Council date paired with the Commission date','Non-appealed cases are adopted without further hearing. The ordinance takes effect 30 days after Council action.'+(P?' Then file the final narrative (2 corrected copies with the approval date on the cover).':''),[],[L('h27')]);
  add('After zoning','Next','Site plan review, then building permits.',
    [proj==='lihtc'&&'Tax credits: line up the Council date plus 30 days with the application calendar in ADOH'+"'"+'s current Qualified Allocation Plan, and check what zoning status it requires at application.',
     an.histOn.length&&'Demolition of the historic-survey building may need Historic Preservation review before a permit.'],[]);
  return S}

// Projected dates from the filing date, using the published schedules and each committee's regular meeting day.
function entSched(an,path,fileD){const out=[],add=(d,t,n)=>out.push({d,t,n:n||''}),P=path==='pud',rule=an.rule;
  add(addD(fileD,-70),'Request the pre-application meeting; scope the TIA','Pre-app usually within 3 weeks of the request');
  add(addD(fileD,-30),'School district notice by registered mail','');
  add(fileD,'File the application','');
  const comp=addD(fileD,30);add(comp,'Application complete','If complete on the first check');
  const post=addD(comp,P?98:28);add(post,'Post-application meeting',P?'Assumes about two narrative revision rounds':'About 4 weeks after completeness');
  const vpc=rule?nextVPC(addD(post,21),rule):addD(post,28);let first=vpc;
  if(P&&rule){const info=nextVPC(addD(vpc,-38),rule);if(info&&info<vpc){first=info;add(info,'Informational Village Planning Committee meeting','')}}
  add(addWork(post,10),'Second notice letters out (by)','');
  add(addD(first,-15),'Sign posted (by)','');add(addD(vpc,-14),'Citizen Participation Report due; sign affidavit and photo','');
  add(vpc,(an.village?an.village+' ':'')+'Village Planning Committee recommendation',rule?'':'Date from the village'+"'"+'s calendar');
  const pcRow=PC_CC.find(r=>dOf(r[0])>=addD(vpc,21));
  if(pcRow){const pc=dOf(pcRow[0]);add(pc,'Planning Commission','');
    if(pcRow[1]){const cc=dOf(pcRow[1]);add(cc,'City Council adoption (if not appealed)','');add(addD(cc,30),'Zoning takes effect','30 days after Council')}
    else add(null,'City Council','Not yet scheduled')}
  else add(null,'Planning Commission and Council','After the published 2027 schedule');
  out.sort((x,y)=>(x.d?x.d.getTime():Infinity)-(y.d?y.d.getTime():Infinity));
  const cc=out.find(o=>/Council adoption/.test(o.t));
  return {rows:out,months:cc?Math.round((cc.d-fileD)/2629800000*10)/10:null}}

