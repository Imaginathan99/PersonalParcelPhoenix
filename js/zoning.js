/* Zoning standards, setbacks, the zoning at a parcel and what can be built. */
/* ---------- zoning standards & setbacks (Phoenix Zoning Ordinance, standard option) ---------- */
// From phoenix.municipal.codes, Chapter 6, Dec 2026. Feet. is = each interior side; isTot = both interior sides together.
const PHX_ZO='https://phoenix.municipal.codes/ZO/';
const ST2='2 stories, 30 ft',ADU10=' + 10% for an ADU or attached shade = ',ONE40=' (40% if every building is one story and under 20 ft)';
const PHX_STD={
  'S-1':{sec:603,f:40,r:30,ss:30,is:30,h:ST2,cov:'20% + 5% for an ADU or attached shade (10% + 5% over 2 acres)',covPct:20,lot:'1 acre'},
  'S-2':{sec:604,f:40,r:30,ss:30,is:30,h:ST2,cov:'10% + 5% for an ADU or attached shade',covPct:10,lot:'3 acres'},
  'RE-43':{sec:605,f:40,r:30,ss:30,is:30,h:ST2,cov:'20%'+ONE40,covPct:20,lot:'43,560 sf · 165 × 175 ft'},
  'RE-35':{sec:609,f:40,r:40,ss:20,is:20,h:ST2,cov:'25%'+ONE40,covPct:25,lot:'150 × 175 ft',dens:1.2},
  'RE-24':{sec:606,f:30,r:20,ss:15,is:10,h:ST2,cov:'25%'+ONE40,covPct:25,lot:'24,000 sf · 130 × 120 ft'},
  'R1-18':{sec:610,f:25,r:30,ss:10,is:10,h:ST2,cov:'30%'+ADU10+'40%',covPct:30,lot:'130 × 120 ft',dens:2.0},
  'R1-14':{sec:607,f:30,r:20,ss:15,is:10,h:ST2,cov:'25%'+ONE40,covPct:25,lot:'14,000 sf · 110 × 120 ft'},
  'R1-10':{sec:611,f:25,r:25,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'80 × 94 ft',dens:3.5},
  'R1-8':{sec:612,f:20,r:25,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'70 × 94 ft',dens:4.5},
  'R1-6':{sec:613,f:20,r:25,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:5.5},
  'R-2':{sec:614,f:20,r:25,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:10.0},
  'R-3':{sec:615,f:25,r:15,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:14.5},
  'R-3A':{sec:616,f:25,r:15,ss:10,is:3,isTot:10,h:ST2,cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:22.0},
  'R-4':{sec:617,f:20,r:15,ss:10,is:3,isTot:10,h:'3 stories, 40 ft',cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:29.0},
  'R-5':{sec:618,f:20,r:15,ss:10,is:3,isTot:10,h:'4 stories, 48 ft',cov:'50%'+ADU10+'60%',covPct:50,lot:'60 × 94 ft',dens:43.5},
  'R-4A':{sec:619,f:20,r:15,ss:5,is:5,h:'48 ft',cov:'50%',covPct:50,lot:'6,000 sf · 60 × 94 ft',note:'1,000 sf of lot per unit. The rear yard may be measured from the center of a 16 ft or wider alley.'},
  'C-O':{sec:621,f:20,r:15,ss:5,is:5,h:'56 ft',cov:'50%',covPct:50,lot:'6,000 sf · 60 × 94 ft',note:'The rear yard may be measured from the center of a 16 ft or wider alley.'},
  'C-1':{sec:622,comm:1},'C-2':{sec:623,comm:1},'C-3':{sec:624,comm:1}};
// C-1, C-2, C-3: street setback averages 25 ft (20 ft minimum for up to half the frontage); interior setbacks depend on the neighbor's zoning and the building's height.
const COMM_INT=z=>/^(S-|RE-|R1-|R-2|R-3$)/.test(z)?[25,50,100,150]:/^(R-3A|R-4|R-5)/.test(z)?[10,15,30,45]:/^(C-|A-|P-)/.test(z)?[0,0,0,0]:[10,10,10,10];
const zoneKey=s=>{const m=/^\s*(RE-43|RE-35|RE-24|R1-18|R1-14|R1-10|R1-8|R1-6|R-4A|R-3A|R-2|R-3|R-4|R-5|S-1|S-2|C-O|C-1|C-2|C-3)(?![\w-])/i.exec(String(s||''));return m?m[1].toUpperCase():null};
// Phoenix entries in the common form used below (numbers pulled from the text above).
for(const [k,s] of Object.entries(PHX_STD)){Object.assign(s,{city:'Phoenix',url:PHX_ZO+s.sec,cite:'Zoning Ordinance §'+s.sec,sf:/^(S-|RE-|R1-)/.test(k),gross:1});
  const d=/(\d+) × (\d+) ft/.exec(s.lot||''),a=/([\d,]+) sf/.exec(s.lot||''),st=/(\d) stories/.exec(s.h||'');
  if(d){s.lotW=+d[1];s.lotD=+d[2]}if(a)s.lotSf=+a[1].replace(/,/g,'');if(/^1 acre/.test(s.lot||''))s.lotSf=43560;if(/^3 acres/.test(s.lot||''))s.lotSf=130680;if(st)s.st=+st[1]}
PHX_STD['R-4A'].perUnit=1000;

/* Tempe, Mesa, Chandler, Gilbert and Scottsdale: each city's zoning map, and its residential district standards read from the official code (Dec 2026).
   f front, fG garage front, r rear, ss street side, is each interior side, isTot both interior sides, hFt height, st stories, covPct building coverage %,
   lotCov all lot coverage %, lotSf / lotW / lotD minimum lot, dens units per acre (net if net), perUnit lot sf per unit, sf single-family district. */
const cols=(codes,o,common)=>Object.fromEntries(codes.map((c,i)=>[c,{...common,...Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v[i]:v]))}]));
const MUNI='https://library.municode.com/az/';
const CH_H='25 ft at the setback line, up to 35 ft under a 45° plane';
const CITY_ZONE={
 TEMPE:{city:'Tempe',url:'https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/zoning_districts/FeatureServer/0',field:'ZoningCode',
  cite:'Zoning and Development Code Tables 4-202A/B',link:MUNI+'tempe/codes/zoning_and_development_code?nodeId=ZONING_DEVELOPMENT_CODE_PT4_DEST',
  note:'Next to a dedicated public alley, side and rear setbacks are measured from the middle of the alley. A corner street side next to a key lot adds 10 ft.',
  std:{...cols(['AG','R1-15','R1-10','R1-8','R1-7','R1-6','R1-5','R1-4'],{dens:[1,2.4,2.8,3.35,3.75,4,6,8],lotSf:[43560,15000,10000,8000,7000,6000,5000,4000],lotW:[115,115,90,80,70,60,null,null],lotD:[150,120,100,100,100,100,null,null],
      hFt:[30,30,30,30,30,30,30,35],covPct:[25,45,45,45,45,45,null,null],f:[40,35,30,20,20,20,20,15],fG:[null,null,null,null,null,null,null,20],is:[20,15,10,7,7,5,5,5],r:[35,30,25,20,15,15,15,15],ss:[25,20,15,10,10,10,10,10]},{sf:1}),
    ...cols(['R-2','R-3R','R-3','R-4','R-5'],{dens:[10,15,20,25,30],perUnit:[3600,2900,2180,1740,1450],hFt:[30,30,30,40,50],covPct:[45,45,50,60,70],f:20,is:10,r:[15,15,15,10,10],ss:10},{})}},
 MESA:{city:'Mesa',url:'https://gis.mesaaz.gov/mesaaz/rest/services/Planning/ZoningOverlay/MapServer/1',field:'Zoning',
  cite:'Zoning Ordinance Tables 11-5-3 and 11-5-5',link:MUNI+'mesa/codes/code_of_ordinances?nodeId=COOR_TIT11ZOOR_ART2BAZO_CH5REDI',
  std:{...cols(['RS-90','RS-43','RS-35','RS-15','RS-9','RS-7','RS-6'],{lotSf:[90000,43560,35000,15000,9000,7000,6000],lotW:[150,130,130,110,75,65,55],lotD:[150,150,150,120,100,94,90],lotCov:[40,40,50,50,60,60,60],covPct:[25,25,35,40,45,45,50],
      hFt:30,f:[22,22,22,22,15,10,10],fG:[30,30,30,30,25,20,20],is:[20,10,10,7,7,5,5],isTot:[40,30,30,20,17,15,15],ss:[30,20,10,10,10,10,10],r:[30,30,30,30,25,20,20]},
      {sf:1,mh:1,note:'Rear setback is 30 ft where the lot backs onto an arterial street.'}),
    ...cols(['RSL-4.5','RSL-4.0','RSL-3.0','RSL-2.5'],{lotSf:[4000,3600,2925,2400],lotW:[50,45,45,40],lotD:[80,80,65,60],lotCov:[70,75,80,80],hFt:30,f:[15,15,15,14],fG:18,ss:8,is:[4.5,4,4,3],isTot:[10,9,8,6],r:[15,12,10,10]},{sf:1,mh:1}),
    ...cols(['RM-2','RM-3','RM-4','RM-5'],{lotSf:[7200,6000,6000,6000],dens:[15,20,30,43],perUnit:[2904,2183,1452,1000],hFt:[30,40,40,50],lotCov:[70,70,70,80],covPct:[45,50,55,65],f:20,ss:20,is:10,r:15},
      {net:1,note:'Drawn for 2 units on a local street. Front and street-facing sides run 20 to 30 ft by street class. With 3 or more units, interior sides and rear are 20 ft for one story and 15 ft per story (RM-5: 15 ft plus 10 ft per added story), and at least 25 ft next to RS zoning.'})}},
 CHANDLER:{city:'Chandler',url:'https://gis.chandleraz.gov/appsanonymous/rest/services/planning/interactive_planning_map/MapServer/0',field:'ZONE_CODE',
  cite:'City Code Chapter 35',link:MUNI+'chandler/codes/code_of_ordinances?nodeId=PTVIPL_CH35LAUSZO',node:MUNI+'chandler/codes/code_of_ordinances?nodeId=PTVIPL_CH35LAUSZO_',
  note:'The front yard depends on the street'+"'"+'s right-of-way: 20 ft (50–59 ft wide), 25 ft (60–79), 30 ft (80–99), 50 ft (wider). Drawn at 20 ft; a corner street side is half the front yard.',
  std:{'AG-1':{sec:'35-403',n:'ARTIV-ADI_35-403HEARRE',sf:1,f:20,ss:30,is:30,r:40,h:CH_H,hFt:35,covPct:40,perUnit:43000,net:1},
   'SF-33':{sec:'35-503',n:'ARTVSFNGMIDI_35-503HEARRE',sf:1,f:20,ss:15,is:15,r:40,h:CH_H,hFt:35,covPct:40,covGross:1,lotSf:33000,lotW:115},
   'SF-18':{sec:'35-603',n:'ARTVISFNGMIDI_35-603HEARRE',sf:1,f:20,ss:10,is:10,isTot:25,r:20,h:CH_H,hFt:35,covPct:40,covGross:1,lotSf:18000,lotW:115},
   'SF-10':{sec:'35-603.1',n:'ARTVI.1SFNGMIDI',sf:1,f:20,ss:10,is:5,isTot:15,r:15,h:CH_H,hFt:35,covPct:40,covGross:1,lotSf:10000,lotW:90},
   'SF-8.5':{sec:'35-703',n:'ARTVIINGMIDI_35-703HEARRE',sf:1,f:20,ss:10,is:5,isTot:15,r:10,h:CH_H,hFt:35,covPct:40,covGross:1,lotSf:8500,lotW:70},
   'MF-1':{sec:'35-803',n:'ARTVIII-MNSREDI_35-803HEARRE',f:20,ss:10,is:5,r:10,h:CH_H,hFt:35,covPct:45,dens:12,net:1,note:'No building may hold more than 6 units.'},
   'MF-2':{sec:'35-903',n:'ARTIX-MMIREDI_35-903HEARRE',f:20,ss:10,is:5,r:10,h:'45 ft',hFt:45,covPct:45,dens:18,net:1},
   'MF-3':{sec:'35-1003',n:'ARTX-HNSREDI_35-1003HEARRE',f:20,ss:10,is:5,r:10,h:'45 ft',hFt:45,covPct:50,dens:18,net:1}}},
 GILBERT:{city:'Gilbert',url:'https://maps.gilbertaz.gov/arcgis/rest/services/OD/Growth_Development_Maps_1/MapServer/8',field:'ZCODE',
  cite:'Land Development Code Table 2.104',link:'https://www.gilbertaz.gov/home/showdocument?id=8465',
  note:'Table 2.104 has no separate street-side setback (drawn like an interior side). Sides are 15 ft next to arterials, collectors and denser or nonresidential land (§2.106 D); fronts can drop for side-entry or recessed garages (§2.106 C).',
  std:{...cols(['SF-43','SF-35','SF-15','SF-10','SF-8','SF-7','SF-6'],{lotSf:[43000,35000,15000,10000,8000,7000,6000],lotW:[145,140,110,85,75,65,55],lotD:[150,150,120,110,100,100,100],hFt:[35,35,30,30,30,30,30],st:2,
      f:[40,40,30,25,20,20,20],is:[30,20,15,10,10,5,5],ss:[30,20,15,10,10,5,5],isTot:[null,null,null,null,null,15,15],r:[40,40,30,30,25,20,20],covPct:[30,30,35,40,40,40,40],cov1:[30,30,35,45,45,45,45]},{sf:1}),
    'SF-D':{sf:1,perUnit:3000,hFt:36,st:3,f:10,ss:5,is:0,sideTxt:'0 or 5',r:10,covPct:50,cov1:60},
    'SF-A':{perUnit:2000,hFt:36,st:3,f:10,ss:0,is:0,r:10,covPct:55,cov1:65}}},
 SCOTTSDALE:{city:'Scottsdale',url:'https://maps.scottsdaleaz.gov/arcgis/rest/services/OpenData/MapServer/24',field:'full_zoning',
  cite:'Zoning Ordinance Article V',link:MUNI+'scottsdale/codes/code_of_ordinances?nodeId=VOLII_APXBBAZOOR_ARTVDIRE',node:MUNI+'scottsdale/codes/code_of_ordinances?nodeId=VOLII_APXBBAZOOR_ARTVDIRE_S',
  note:'The district text sets no lot coverage limit. ESL (Environmentally Sensitive Lands), amended development standards and other overlays shown after the district name can replace these. Corner and double-frontage lots keep a front yard on each street in R1-18 and larger.',
  std:{'R1-130':{sec:'5.024',lotSf:130000,lotW:200,f:60,ss:60,is:30,r:60},'R1-70':{sec:'5.034',lotSf:70000,lotW:250,f:60,ss:60,is:30,r:60},
   'R1-43':{sec:'5.104',lotSf:43000,lotW:150,f:40,ss:40,is:20,r:35},'R1-35':{sec:'5.204',lotSf:35000,lotW:135,f:40,ss:40,is:15,r:35},
   'R1-18':{sec:'5.304',lotSf:18000,lotW:120,f:35,ss:35,is:10,r:30},'R1-10':{sec:'5.404',lotSf:10000,lotW:80,f:30,ss:15,is:7,r:25},
   'R1-7':{sec:'5.504',lotSf:7000,lotW:70,f:20,ss:5,is:5,r:25,note:'Corner street side is 10 ft next to a key lot. Rear is 22 ft with an 8 ft alley dedication.'},
   'R1-5':{sec:'5.554',lotSf:4700,lotW:45,lotD:85,f:15,ss:10,is:0,isTot:10,sideTxt:'0 or at least 5, 10 total',sideLbl:'0 or 5+',r:15,note:'Rear is 15 or 25 ft depending on the district behind.'}}}};
for(const C of Object.values(CITY_ZONE))for(const [z,s] of Object.entries(C.std)){
  if(C.city==='Scottsdale'){s.hFt=30;s.sf=1}
  Object.assign(s,{city:C.city,cityNote:C.note,cite:C.cite+(s.sec?' §'+s.sec:''),url:s.sec&&C.node?C.node+(s.n||s.sec+'PRDEST'):C.link});
  if(s.ss==null)s.ss=s.is;if(!s.h)s.h=(s.st?s.st+' stories, ':'')+s.hFt+' ft'}
// The table key a zoning string starts with: "SF-10/PAD" → SF-10, "R1-7 ESL" → R1-7.
const keyIn=(tab,s)=>{s=String(s||'').toUpperCase().trim();let best=null;for(const k in tab)if(s.startsWith(k)&&!/[A-Z0-9.]/.test(s.charAt(k.length))&&(!best||k.length>best.length))best=k;return best};
const covOf=std=>std.covPct||std.lotCov||null;
// Lot side distances (ft) for each role; the two interior sides are drawn at half their required total.
function stdSetbacks(std){if(std.comm)return {front:25,street:25,rear:null,interior:null};
  return {front:std.f,rear:std.r,street:std.ss??std.is,interior:std.isTot?std.isTot/2:std.is}}

const pipXY=(p,r)=>{let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if(((yi>p[1])!==(yj>p[1]))&&(p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi))ins=!ins}return ins};
const distPoly=(p,pts)=>{let b=Infinity;for(let i=1;i<pts.length;i++)b=Math.min(b,segInfo(p,pts[i-1],pts[i])[0]);return b};
const streetCore=s=>String(s||'').toUpperCase().replace(/\b(N|S|E|W|NORTH|SOUTH|EAST|WEST|AVE?|AVENUE|ST|STREET|RD|ROAD|DR|DRIVE|LN|LANE|BLVD|PL|PLACE|WAY|CT|CIR|PKWY|TRL|TER|SQ|HWY)\b/g,' ').replace(/\s+/g,' ').trim();
/* Work out which lot line is the front, rear, street side or interior side, then step each one in by its setback.
   Flat x/y in any unit; u = units per foot. lot: one ring. nbrs: [{ring, zone}]. streets: [{name, pts}]. */
function setbackPlan(lot,nbrs,streets,addrStreet,std,u,zoneAt){
  const out=lotLinesXY([[lot]],0.4*u);let A=ringArea(lot);
  const lines=out.lines.filter(l=>l.len>=2*u).map(l=>{const a=l.pts[0],b=l.pts[l.pts.length-1],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    let n=[(b[1]-a[1])/len,-(b[0]-a[0])/len];if(pipXY([l.mid[0]+n[0]*.5*u,l.mid[1]+n[1]*.5*u],lot)){n=[-n[0],-n[1]]}
    const probe=[l.mid[0]+n[0]*4*u,l.mid[1]+n[1]*4*u],nb=nbrs.find(x=>pipXY(probe,x.ring));
    let st=null,sd=Infinity;if(!nb)streets.forEach(s=>{const d=distPoly(l.mid,s.pts);if(d<sd){sd=d;st=s}});
    return {...l,n,nbZone:nb?nb.zone:null,street:!nb&&st&&sd<90*u?st.name:null,alley:!nb&&!(st&&sd<90*u)}});
  if(!lines.length)return null;
  // Commercial interior setbacks depend on the zoning next door (across the alley, if there is one).
  if(std.comm&&zoneAt)lines.forEach(l=>{if(!l.street){const z=zoneAt([l.mid[0]+l.n[0]*(l.alley?28:6)*u,l.mid[1]+l.n[1]*(l.alley?28:6)*u]);if(z)l.nbZone=z}});
  const core=streetCore(addrStreet),onSt=lines.filter(l=>l.street);
  let front=onSt.filter(l=>core&&streetCore(l.street)===core).sort((x,y)=>y.len-x.len)[0]||onSt.slice().sort((x,y)=>x.len-y.len)[0]||lines.slice().sort((x,y)=>x.len-y.len)[0];
  const dot=(p,q)=>p[0]*q[0]+p[1]*q[1];
  const rear=lines.filter(l=>l!==front&&dot(l.n,front.n)<-.6).sort((x,y)=>y.len-x.len)[0];
  const sb=stdSetbacks(std);
  lines.forEach(l=>{l.role=l===front?'front':l===rear?'rear':l.street?'street side':'interior side';
    if(std.comm){const tab=l.street?null:COMM_INT(l.nbZone||'');l.d=l.street?25:tab?tab[1]:0;
      l.label=l.street?"25' street":tab[1]?tab[1]+"' next to "+(l.nbZone||'?'):"0'"}
    else{l.d=l.role==='front'?sb.front:l.role==='rear'?sb.rear:l.role==='street side'?sb.street:sb.interior;
      l.label=(l.role==='interior side'&&(std.sideTxt||std.isTot)?(std.sideLbl||std.sideTxt||std.is+'–'+(std.isTot-std.is)):l.d)+"' "+(l.role==='interior side'?'side':l.role)}});
  // Buildable area: the lot cut back by every lot line's setback.
  let poly=lot.slice();if(A<0)poly.reverse();
  for(const l of lines){if(!l.d)continue;
    for(let i=1;i<l.pts.length;i++){const a=l.pts[i-1],b=l.pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue;
      let n=[(b[1]-a[1])/len,-(b[0]-a[0])/len];if(dot(n,l.n)<0)n=[-n[0],-n[1]];
      const o=[a[0]-n[0]*l.d*u,a[1]-n[1]*l.d*u],side=p=>(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1];  // <= 0 is inside
      const next=[];for(let k=0;k<poly.length;k++){const P=poly[k],Q=poly[(k+1)%poly.length],sp=side(P),sq=side(Q);
        if(sp<=0)next.push(P);if((sp<=0)!==(sq<=0)){const t=sp/(sp-sq);next.push([P[0]+t*(Q[0]-P[0]),P[1]+t*(Q[1]-P[1])])}}
      poly=next;if(poly.length<3)break}
    if(poly.length<3)break}
  return {lines,buildable:poly.length>=3?poly:null,area:poly.length>=3?Math.abs(ringArea(poly))/(u*u):0}}

const sbGroup=L.layerGroup().addTo(map);let sbPlan=null;
async function showSetbacks(feature,std,zone){
  sbGroup.clearLayers();sbPlan=null;if(!std||!$('lSet').checked)return null;
  const a=feature.attributes,rings=ringsToLatLngs(feature.geometry);if(!rings.length)return null;
  const lot=rings.slice().sort((x,y)=>Math.abs(ringArea(y))-Math.abs(ringArea(x)))[0],P=planar(lot[0][0],lot[0][1]);
  const b=L.latLngBounds(lot),pad=.0006,box=L.latLngBounds([b.getSouth()-pad,b.getWest()-pad],[b.getNorth()+pad,b.getEast()+pad]);
  const [nf,sf,zf]=await Promise.all([
    arc(PARCELS+'/query',{geometry:env(b.pad(.3)),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'APN,CITY_ZONING',returnGeometry:true,outSR:4326,geometryPrecision:6}).then(d=>d.features||[]).catch(()=>[]),
    streetsIn(env(box),4326).catch(()=>[]),
    std.comm?arc(PHX_PLAN+'/9/query',{geometry:env(box),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6}).then(d=>d.features||[]).catch(()=>[]):[]]);
  if(selFeature!==feature)return null;
  const nbrs=nf.filter(f=>f.attributes.APN!==a.APN).flatMap(f=>ringsToLatLngs(f.geometry).map(r=>({ring:r.map(P.fwd),zone:zoneKey(f.attributes.CITY_ZONING)||String(f.attributes.CITY_ZONING||'').trim()})));
  const streets=sf.map(s=>({name:s.name,pts:s.paths.map(q=>P.fwd([q[1],q[0]]))}));
  const zpolys=zf.map(f=>{const at={};for(const k in f.attributes)at[k.split('.').pop()]=f.attributes[k];const z=String(at.ZONING||'').trim();return {zone:zoneKey(z)||z.split(/\s+/)[0],rings:ringsToLatLngs(f.geometry).map(r=>r.map(P.fwd))}});
  const zoneAt=zpolys.length?p=>{const hit=zpolys.find(z=>{let n=0;z.rings.forEach(r=>{if(pipXY(p,r))n++});return n%2});return hit&&hit.zone}:null;
  const plan=setbackPlan(lot.map(P.fwd),nbrs,streets,a.PHYSICAL_STREET_NAME,std,.3048,zoneAt);if(!plan)return null;
  sbPlan={...plan,zone,feature,std,P,lot:lot.map(P.fwd)};
  if(plan.buildable)L.polygon(plan.buildable.map(P.inv),{color:'#ff9f1c',weight:2,dashArray:'7 5',fillColor:'#ff9f1c',fillOpacity:.12,interactive:false}).addTo(sbGroup);
  plan.lines.forEach(l=>{if(l.d==null)return;const m=[l.mid[0]-l.n[0]*Math.max(l.d,4)*.3048*.5,l.mid[1]-l.n[1]*Math.max(l.d,4)*.3048*.5];
    L.marker(P.inv(m),{icon:L.divIcon({className:'dimw sbl',html:'<span>'+esc(l.label)+'</span>',iconSize:[0,0]}),interactive:false,keyboard:false}).addTo(sbGroup)});
  return plan}
// County street centerlines (local and arterial) in an envelope; paths in the requested spatial reference.
const CO_STREETS='https://gis.maricopa.gov/arcgis/rest/services/IndividualService/Street/MapServer/';
async function streetsIn(envJSON,sr){
  const q=i=>arc(CO_STREETS+i+'/query',{geometry:envJSON,geometryType:'esriGeometryEnvelope',inSR:sr,spatialRel:'esriSpatialRelIntersects',outFields:'FullStreetName,Classification',returnGeometry:true,outSR:sr,resultRecordCount:2000}).then(d=>d.features||[]).catch(()=>[]);
  const fs=(await Promise.all([1,2,3].map(q))).flat();
  return fs.flatMap(f=>(f.geometry&&f.geometry.paths||[]).map(p=>({name:f.attributes.FullStreetName||'',cls:f.attributes.Classification||'',paths:p})))}
function stdHTML(std,zone,a,plan,z){
  const lotSf=+a.LAND_SIZE||0,ac=lotSf/43560,url=std.url||PHX_ZO+std.sec,row=(k,v)=>'<dt>'+k+'</dt><dd>'+v+'</dd>';
  let h='<h3>Zoning standards · '+esc(std.city||'Phoenix')+' '+esc(zone)+'</h3><dl>';
  if(std.comm){h+=row('Street setback','25 ft average<br><span class="m">20 ft minimum for up to half the frontage; 30 ft average over 2 stories</span>')+
      row('Interior setbacks','By the neighbor'+"'"+'s zoning and building height<br><span class="m">Next to S-1 to R-3: 25 / 50 / 100 / 150 ft for 1–4 stories. Next to R-3A to R-4A: 10 / 15 / 30 / 45 ft. Next to commercial or industrial: 0 ft.</span>')}
  else{const cov=covOf(std),n=v=>Number(v).toLocaleString('en-US');
    h+=row('Front setback',std.f+' ft'+(std.fG?' · garage '+std.fG+' ft':''))+row('Rear setback',std.r+' ft')+row('Street side',(std.ss??std.is)+' ft')+
      row('Interior sides',std.sideTxt?esc(std.sideTxt)+' ft':std.isTot?std.isTot+' ft total, '+std.is+' ft minimum each':std.is+' ft each')+
      row('Height',esc(std.h))+
      row('Lot coverage',(std.cov?esc(std.cov):std.covPct&&std.lotCov?'Buildings '+std.covPct+'%, all roofed and paved area '+std.lotCov+'%':std.cov1?std.covPct+'% with 2+ stories, '+std.cov1+'% all one story':cov?cov+'%'+(std.covGross?'<br><span class="m">The code caps “gross building area” at '+cov+'% of the lot and doesn'+"'"+'t say whether upper floors count. Confirm with the city.</span>':''):'No limit in the district standards')+
        (lotSf&&cov?'<br><span class="m">'+n(Math.round(lotSf*cov/100))+' sf of building footprint on this lot</span>':''))+
      (std.dens||std.perUnit?row('Density',[std.dens&&std.dens+' units / acre'+(std.gross?' (gross)':std.net?' (net)':''),std.perUnit&&n(std.perUnit)+' sf of lot per unit'].filter(Boolean).join(' · ')+
        (std.gross&&ac?'<br><span class="m">About '+Math.floor(std.dens*ac*10)/10+' on this lot'+"'"+'s net area; gross area counts half the street</span>':'')):'')+
      row('Minimum lot',std.lot?esc(std.lot):[std.lotSf&&n(std.lotSf)+' sf',std.lotW&&std.lotW+(std.lotD?' × '+std.lotD:'')+' ft'].filter(Boolean).join(' · ')||'—')+(std.note?row('Note',esc(std.note)):'')}
  if(plan&&plan.buildable)h+=row('Inside setbacks',Math.round(plan.area).toLocaleString('en-US')+' sf<br><span class="m">Orange dashed area on the map. Front taken as the '+esc((plan.lines.find(l=>l.role==='front')||{}).street||'shortest street')+' side</span>');
  return h+'</dl><div class="sub">'+(z&&z.warn&&z.warn.length?'<b style="color:#ff8a65">'+esc(z.warn.join(' '))+'</b> ':'')+(std.city==='Phoenix'?'Standard option, ':'District standards, ')+lk(url,esc(std.cite))+'. '+(std.cityNote?esc(std.cityNote)+' ':'')+
    'Overlays, PADs and PUDs, rezoning stipulations and variances can change these. Check with the city before design.</div>'}

/* ---------- the zoning at a parcel: the city's own map where we have it, else the Assessor's zoning field ---------- */
const PT=c=>({geometry:c.lng+','+c.lat,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',returnGeometry:false});
async function zoningAt(a,c){
  const J=String(a.JURISDICTION||'').toUpperCase(),ck=Object.keys(CITY_ZONE).find(k=>J.includes(k));
  const warnOf=(raw,key,src)=>{const w=[],rest=key?String(raw).toUpperCase().trim().slice(key.length).replace(/^[\s/-]+/,'').trim():'';
    if(/\b(PAD|PCD|PUD|PD)\b/.test(String(raw).toUpperCase()))w.push('This is a planned development ('+esc(raw)+'): its own approved standards replace the district table.');
    else if(rest)w.push('“'+rest+'” after the district name is an overlay or suffix that can change these standards.');
    if(src==='assessor')w.push('The city'+"'"+'s zoning map didn'+"'"+'t answer, so this uses the Assessor'+"'"+'s zoning field, which can lag behind rezonings.');return w};
  if(ck){const C=CITY_ZONE[ck];let raw='',src='city';
    try{const d=await arc(C.url+'/query',{...PT(c),outFields:C.field});const f=(d.features||[])[0];raw=f?String(f.attributes[C.field]||'').trim():''}catch(e){src='assessor'}
    if(!raw){raw=String(a.CITY_ZONING||'').trim();src='assessor'}
    const key=keyIn(C.std,raw);return {city:C.city,raw,label:raw,key,std:key?C.std[key]:null,src,warn:warnOf(raw,key,src),link:C.link}}
  try{const d=await arc(PHX_PLAN+'/9/query',{...PT(c),outFields:'*'}),f=(d.features||[])[0];
    if(!f)return {none:/PHOENIX/.test(J)?'Not on Phoenix'+"'"+'s zoning map here':'No city zoning map here for '+(a.JURISDICTION||'this area')+' · see the Assessor field'};
    const at={};for(const k in f.attributes)at[k.split('.').pop()]=f.attributes[k];
    const key=zoneKey(at.ZONING)||zoneKey(at.LABEL1),raw=String(at.ZONING||at.LABEL1||'').trim();
    return {city:'Phoenix',raw,label:(at.LABEL1||at.ZONING||'')+(at.ZONING_DESIG?' — '+at.ZONING_DESIG:''),link:isLink(at.URL)?at.URL.trim():null,key,std:key?PHX_STD[key]:null,src:'city',warn:warnOf(raw,key,'city')}}
  catch(e){const raw=String(a.CITY_ZONING||'').trim(),key=/PHOENIX/.test(J)?zoneKey(raw):null;
    return key?{city:'Phoenix',raw,label:raw,key,std:PHX_STD[key],src:'assessor',warn:warnOf(raw,key,'assessor')}:{none:'Unavailable'}}}

/* ---------- what can be built: homes, footprint, ADUs (A.R.S. 9-461.18) and a rough lot-split check ---------- */
const ARS=(t,s)=>lk('https://www.azleg.gov/ars/'+t+'/'+s+'.htm','A.R.S. '+t+'-'+String(s).replace(/^0+/,'').replace(/-0*/,'.'));
function aduExclusion(ov){const list=ov||[];
  const mil=list.find(o=>o.adu==='no'),air=list.find(o=>o.adu==='check');
  if(mil)return {no:1,txt:'Inside the '+mil.name+'. State ADU rights don'+"'"+'t apply in the statutory vicinity of a military airport ('+ARS(28,'08461')+'); the city'+"'"+'s own rules decide.'};
  if(air)return {check:1,txt:'In the '+esc(air.name)+'. State ADU rights don'+"'"+'t apply near an airport where noise is over 65 dB ('+ARS(9,'00461-18')+' G); check the noise contour with the city.'};
  return null}
// The district's minimum lot area, and how many lots a lot's area allows under it (and under density, where the city counts gross acres).
const minLotSf=std=>std.lotSf||(std.sf&&std.perUnit)||null;
const lotsByArea=(std,lotSf)=>{const minA=minLotSf(std);
  return Math.min(minA?Math.floor(lotSf/minA+1e-9):Infinity,std.gross&&std.dens?Math.floor(std.dens*lotSf/43560+1e-9):Infinity)};
// The district standards for a zoning name, from the city that drew it ('Assessor' = the Assessor's field: use the parcel's jurisdiction).
function stdFor(z,a){if(!z||!z.raw)return null;
  const J=String(a.JURISDICTION||'').toUpperCase(),ck=z.city==='Assessor'?Object.keys(CITY_ZONE).find(k=>J.includes(k)):Object.keys(CITY_ZONE).find(k=>CITY_ZONE[k].city===z.city);
  if(ck){const C=CITY_ZONE[ck],key=keyIn(C.std,z.raw);return key?C.std[key]:null}
  if(z.city==='Phoenix'||/PHOENIX/.test(J)){const key=zoneKey(z.raw);return key?PHX_STD[key]:null}
  return null}
// Living area as a share of the lot. Under this, the house is small for the lot.
const SMALL_HOUSE=.15;
const livingSf=a=>parseFloat(String(a.LIVING_SPACE||'').replace(/[^0-9.]/g,''))||0;
const houseShare=a=>{const l=livingSf(a),s=+a.LAND_SIZE||0;return l>0&&s>0?l/s:null};
function splitTxt(std,a,plan){
  const lotSf=+a.LAND_SIZE||0,n=v=>Math.round(v).toLocaleString('en-US');if(!lotSf)return null;
  const fr=plan&&plan.lines.find(l=>l.role==='front'),front=fr?fr.len/.3048:null;
  const minA=minLotSf(std),minW=std.lotW||null;
  const byW=minW&&front?Math.floor(front/minW+1e-6):Infinity,byD=std.gross&&std.dens?Math.floor(std.dens*lotSf/43560+1e-9):Infinity;
  const k=Math.min(lotsByArea(std,lotSf),byW);if(!isFinite(k))return null;
  const why=[minA&&n(lotSf)+' sf ÷ '+n(minA)+' sf minimum',minW&&front&&n(front)+' ft of frontage ÷ '+minW+' ft minimum width',isFinite(byD)&&std.dens+' homes per acre'].filter(Boolean).join(' · ');
  const deep=std.lotD&&front?lotSf/front:null;
  if(k<2)return 'Not under the standard minimums<br><span class="m">'+why+'</span>';
  return 'Possibly '+k+' lots side by side'+(deep&&deep<std.lotD?', but the lot is only about '+n(deep)+' ft deep ('+std.lotD+' ft minimum)':'')+'<br><span class="m">'+why+
    '. A split into 2 or 3 lots with no new street is a land division; 4 or more, or any new street, is a subdivision ('+ARS(9,'00463-02')+'). The city'+"'"+'s lot-split rules, access, utilities and easements decide.</span>'}
function buildHTML(s){const {z,plan,a}=s,std=z&&z.std;if(!std||std.comm)return '';
  const lotSf=+a.LAND_SIZE||0,ac=lotSf/43560,n=v=>Math.round(v).toLocaleString('en-US'),row=(k,v)=>'<dt>'+k+'</dt><dd>'+v+'</dd>';
  const ex=aduExclusion(s.ov),liv=parseFloat(String(a.LIVING_SPACE||'').replace(/[^0-9.]/g,''))||0;
  let homes;
  if(std.sf){homes='1 house'+(ex&&ex.no?'':' + at least 1 attached and 1 detached ADU')+
      (ac>=1&&!(ex&&ex.no)?'<br><span class="m">On an acre or more, 1 more detached ADU if one ADU is rented as income-restricted housing (80% of area median income or less).</span>':'')+
      (s.mh?'<br><span class="m">Or duplex to fourplex and townhomes: this lot is in the middle housing overlay.</span>':'')+
      (std.mh?'<br><span class="m">Middle housing (duplex to fourplex, townhomes) is a permitted use here (Mesa Zoning Ordinance §11-31-38).</span>':'')}
  else{const byD=std.dens&&lotSf?Math.floor(std.dens*ac+1e-9):Infinity,byA=std.perUnit&&lotSf?Math.floor(lotSf/std.perUnit+1e-9):Infinity,u=Math.min(byD,byA);
    homes=isFinite(u)?'About '+u+' unit'+(u===1?'':'s')+'<br><span class="m">'+[isFinite(byD)&&std.dens+' per acre × '+ac.toFixed(2)+' ac = '+byD,isFinite(byA)&&n(lotSf)+' sf ÷ '+n(std.perUnit)+' sf per unit = '+byA].filter(Boolean).join(' · ')+
      (std.gross?'. Phoenix counts gross acres (half the street), which can add a little.':'')+'</span>':'—'}
  const cov=covOf(std),fp=cov&&lotSf?lotSf*cov/100:null,inside=plan&&plan.buildable?plan.area:null,lim=Math.min(fp||Infinity,inside||Infinity);
  let h='<h3>What can I build here?</h3><dl>'+row('Homes',homes)+
    row('Footprint',[fp&&n(fp)+' sf by '+(std.covPct?'building':'lot')+' coverage ('+cov+'%)',inside&&n(inside)+' sf inside the setbacks'].filter(Boolean).join('<br>')+
      (std.covGross?'<br><span class="m">Chandler caps “gross building area”; if upper floors count, this is a total floor area limit.</span>':'')+(isFinite(lim)?'<br><span class="m">'+(fp&&inside?'The smaller one limits you ('+n(lim)+' sf). ':'')+'Existing buildings that stay count against it.</span>':''))+
    row('Height',esc(std.h));
  if(std.st&&isFinite(lim))h+=row('Floor area (rough)','About '+n(lim*std.st)+' sf on '+std.st+' stories<br><span class="m">Footprint × stories, before parking, open space and design.</span>');
  if(std.sf){const sz=liv>0?Math.min(1000,Math.floor(liv*.75)):null;
    h+=row('ADU (state law)',(ex?ex.txt+'<br>':'')+(ex&&ex.no?'':'The city must allow an ADU of at least '+(sz?n(sz)+' sf (75% of the '+n(liv)+' sf house, capped at 1,000)':'75% of the house or 1,000 sf, whichever is less')+
      '. Side and rear ADU setbacks can'+"'"+'t exceed 5 ft. The city can'+"'"+'t require extra parking, matching design or a relationship between the occupants, and both units may be rented long-term. Not on a utility easement without the utility'+"'"+'s written consent.'))}
  const share=houseShare(a);
  if(std.sf&&share!=null)h+=row('House vs. lot',n(liv)+' sf of living area on a '+n(lotSf)+' sf lot ('+Math.round(share*100)+'%)'+
    (share<SMALL_HOUSE?'<br><span class="m">Small for the lot (under '+SMALL_HOUSE*100+'%): room for an addition, ADUs or a split. The lot finder can search for these.</span>':''));
  const sp=splitTxt(std,a,plan);if(sp)h+=row('Lot split',sp);
  return h+'</dl><div class="sub">A first look from '+esc(std.city)+'’s district standards and '+ARS(9,'00461-18')+'. Overlays, HOA rules, easements, fire access and the building code can lower these.</div>'}

