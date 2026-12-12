/* Permits to build and estimated fees (Phoenix). */
/* ---------- permits to build and how their fees are figured ---------- */
const PHX_PUB='https://maps.phoenix.gov/pub/rest/services/public/',SKY_HARBOR=[33.4343,-112.0116];
const distM=(p,q)=>{const R=6371000,r=Math.PI/180,dl=(q[0]-p[0])*r,dn=(q[1]-p[1])*r,h=Math.sin(dl/2)**2+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const PERMIT_SRC={a2:['Phoenix City Code Appendix A.2, PDD fee schedule (Ord. G-7465, effective 1/20/2026)','https://phoenix.municipal.codes/CC/A.2'],
  bvd:['Phoenix Building Valuation Table, revised 1/20/2026 (ICC Building Valuation Data, Aug 2025)','https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/impact-fees/building-valuation-table.pdf'],
  fire:['Phoenix Fire Prevention Fee Schedule, effective 1/20/2026','https://www.phoenix.gov/content/dam/phoenix/firesite/documents/Fire%20Prevention%20Fee%20Schedule%20Effective%201-20-2026.pdf'],
  imp:['Phoenix impact fee schedules by land use, effective 6/23/2025','https://web-prod.phoenix.gov/content/dam/phoenix/pddsite/documents/impact-fees/2025-if-update/fee-schedules-by-land-use.pdf'],
  impest:['Impact fee estimates (email impactfees@phoenix.gov for multifamily)','https://www.phoenix.gov/administration/departments/pdd/growth-infrastructure/impact-fees/impact-fee-estimates.html'],
  water:['Phoenix water and sewer fees (meters, taps, Development Occupational Fees)','https://www.phoenix.gov/administration/departments/pdd/site-development/site-planning/plats.html'],
  dust:['Maricopa County Air Quality dust control permit fees, 2026','https://www.maricopa.gov/6351'],
  mces:['Maricopa County Environmental Health Code Ch. I fee schedule (rev. 8/19/2026)','https://www.maricopa.gov/DocumentCenter/View/5500/Chapter-1---General-Provisions-PDF'],
  cgp:['ADEQ AZPDES Construction General Permit','https://azdeq.gov/CGP']};
// ICC Aug 2025 cost per sf by construction type: [R-2 apartments, S-2 parking garage]
const BVD={IA:[234.59,152.69],IB:[224.64,144.69],IIA:[215.08,135.76],IIB:[205.32,129.18],IIIA:[185.03,114.91],IIIB:[178.92,107.75],IV:[204.80,122.55],VA:[162.43,93.27],VB:[155.12,85.03]};
// 2025 multifamily impact fees per unit: fire, police, parks, libraries, arterials, WW collection, WW treatment, water transmission, water treatment, WRAF (Off-Project); then storm drainage per acre
const IF_HEAD=['Fire','Police','Parks','Libraries','Major arterials','Wastewater collection','Wastewater treatment','Water transmission','Water treatment','Water resource (WRAF)'];
const IF_MF={'NORTHWEST':[872,237,958,147,1561,3435,2515,5057,1579,723,0],'DEER VALLEY':[872,237,958,147,1561,0,718,5057,1579,723,0],
  'NORTHEAST':[792,237,1002,90,1561,3435,2515,5057,1579,723,0],'PARADISE RIDGE':[792,237,1002,90,1561,3435,2515,5057,1579,723,12376],
  'ESTRELLA - NORTH':[1105,237,1416,139,0,0,718,613,1579,0,4828],'ESTRELLA - SOUTH':[1105,237,1416,139,0,3624,718,613,1579,723,4828],
  'LAVEEN - EAST':[1105,237,1416,139,0,0,718,613,1579,723,5604],'LAVEEN - WEST':[1105,237,1416,139,0,0,718,613,1579,723,5604],
  'AHWATUKEE':[1246,237,744,0,0,0,718,613,1579,723,0],'BALANCE OF THE CITY':[0,0,0,0,0,0,718,0,1579,723,0]};
const WATER_TAP={'1.5':4005,'2':4152,'3':8555,'4':9551,'6':12269};
// Table A, building permit fee on project valuation
function bldgFee(v){const k=(x,b)=>Math.ceil((v-x)/1000)*b;if(v<=1000)return 195;if(v<=1e4)return 195+k(1000,12);if(v<=5e4)return 303+k(1e4,10);
  if(v<=2e5)return 703+k(5e4,9);if(v<=1e6)return 2053+k(2e5,9);if(v<=1e7)return 9253+k(1e6,5);return 54253+k(1e7,5)}
// Sec. 137 grading and drainage permit on cubic yards
function gradeFee(cy){let f;if(cy<=300)f=390;else if(cy<=1000)f=100*Math.ceil(cy/100);else if(cy<=1e4)f=1000+100*Math.ceil((cy-1000)/1000);
  else if(cy<=1e5)f=1900+148*Math.ceil((cy-1e4)/1e4);else f=3232+148*Math.ceil((cy-1e5)/1e4);return Math.max(390,f)}
function entSize(an){const n=id=>{const v=parseFloat($(id).value);return isFinite(v)&&v>=0?v:null};
  const units=Math.max(1,Math.round(n('entUnits')||Math.max(4,Math.round(an.acres*40)))),sf=n('entSF')||units*1000,stories=Math.max(1,Math.round(n('entStories')||4));
  const meter=$('entMeter').value||(units<=40?'2':units<=120?'3':units<=300?'4':'6');
  return {units,sf,stories,type:$('entType').value,garage:n('entGarage')||0,meter,pool:+$('entPool').value,dist:n('entDist')??an.acres,
    unitsDefault:!n('entUnits'),sfDefault:!n('entSF'),meterAuto:!$('entMeter').value}}
function entPermits(an,o){const z=entSize(an),u=z.units,ac=Math.max(1,Math.ceil(an.acres-1e-9)),rows=[],a=an.a;
  const add=(ph,g,t,ag,how,est,cond,note)=>rows.push({ph,g,t,ag,how,est:est==null?null:Math.round(est),cond:cond||'',note:note||''});
  const n0=x=>Math.round(x).toLocaleString('en-US'),$0=an.money0,lihtc=o.proj==='lihtc';
  // Site plan
  const c1=u<=25?2500+40*u:u<=200?3500+25*u:7000+10*u,c1how=u<=25?'$2,500 + $40/unit':u<=200?'$3,500 + $25/unit':'$7,000 + $10/unit';
  add('Site plan','pdd','Preliminary site plan review','PDD Site Planning','Table C-1 multifamily '+c1how+' ('+u+' units = '+$0(c1)+'), plus the 25% Table C-2 surcharge for zoning stipulations or a regulatory overlay. Includes two Final Site Plan reviews.',c1*1.25,'','A rezoning always brings stipulations, so the surcharge is assumed. Third and later reviews are 20% of the fee each.');
  add('Site plan','pdd','Landscape plan review','PDD','Major landscape plan, $405 per sheet ('+(1+ac)+' sheets assumed)',405*(1+ac));
  add('Site plan','pdd','Site permit (landscape, ADA, design review, striping inspections)','PDD','Flat fee, collected with the building permit',975);
  add('Site plan','pdd','Right-of-way or easement dedication','PDD','$1,560 per property',1560,'If the street needs more width or the city asks for easements');
  add('Site plan','pdd','Parcel combination','PDD','Multifamily $1,365; lot division $1,560',1365,'Only if you assemble more than one parcel');
  // Civil
  const cy=Math.round(z.dist*43560/27),ws=2;
  add('Civil and site','pdd','Grading and drainage and paving plan review','PDD Civil','Combination office review $540 per 24×36 sheet ('+(2+ac)+' sheets assumed), plus storm water management review $405 per sheet',540*(2+ac)+405);
  add('Civil and site','pdd','Water and sewer plan review','PDD Civil','Combination water and sewer review $540 per sheet ('+ws+' assumed); fire line and hydrant plans on the civil set',540*ws);
  add('Civil and site','pdd','Master drainage report analysis','PDD Civil','$540 per report',540,'If off-site drainage reaches the site');
  add('Civil and site','pdd','Grading and drainage permit','PDD Civil','Sec. 137 on cubic yards moved, plus $195 as-built review. Assumes '+n0(cy)+' cy (1 ft over '+z.dist.toFixed(2)+' ac)',gradeFee(cy)+195,'','Earthwork is a guess until the civil engineer has a grading plan.');
  add('Civil and site','pdd','Storm water management permit','PDD Civil','$450 + $25 per acre disturbed',450+25*Math.max(1,Math.ceil(z.dist-1e-9)));
  if(cy>1e4)add('Civil and site','pdd','Haul permit','PDD Civil','$400 for the first 10,000 cy + $88 per additional 10,000 cy',400+88*Math.ceil((cy-1e4)/1e4));
  if(an.frontFt){const L=Math.ceil(an.frontFt/100),rowPlan=Math.max(1,Math.ceil(an.frontFt/400));
    add('Civil and site','pdd','Right-of-way (off-site) plan review','PDD Civil','$405 per sheet ('+rowPlan+' assumed for '+an.frontFt+' ft of frontage)',405*rowPlan);
    add('Civil and site','pdd','Right-of-way concrete permit (curb, gutter, sidewalk, driveways)','PDD Civil','$44 per 100 LF, $390 minimum, + $195 as-built ('+an.frontFt+' ft of frontage)',Math.max(390,44*L)+195);
    add('Civil and site','pdd','Right-of-way water and sewer permits (service taps)','PDD Civil','Water $220 and sewer $183 per 100 LF, $390 minimum each, + $195 as-built each',2*(390+195));
    add('Civil and site','pdd','Right-of-way paving permit','PDD Civil','$48 per 100 sq yd + $240 lab tests over $500, + $195 as-built',null,'If the street is widened or patched beyond the trenches')}
  if(a.CONST_YEAR||an.histOn.length){const ex=+a.LIVING_SPACE||0;
    add('Civil and site','pdd','Demolition permit','PDD Building','$390 + $6 per 1,000 sf of the building removed'+(ex?' ('+n0(ex)+' sf on the Assessor record)':''),390+(ex?6*Math.ceil(ex/1000):0),'',ex?'':'Add $6 per 1,000 sf of building.');
    if(an.histOn.length)add('Civil and site','pdd','Demolition application (historic screening, PBCC 105.3.1.1)','PDD and Historic Preservation','$390 flat',390,'','The historic survey maps '+an.histOn.map(h=>String(h.NAME||'a property').trim()).join(', ')+' on this lot, so expect Historic Preservation Office review before demolition.')}
  // Building
  const rate=BVD[z.type][0],gRate=BVD.IA[1],val=z.sf*rate+z.garage*gRate,bp=bldgFee(val);
  add('Building','pdd','Building permit','PDD Building','Table A on valuation. Valuation = '+n0(z.sf)+' sf × $'+rate.toFixed(2)+' (R-2, Type '+z.type+')'+(z.garage?' + '+n0(z.garage)+' sf garage × $'+gRate.toFixed(2)+' (S-2, Type IA)':'')+' = '+$0(val)+'. Over $10M: $54,253 + $5 per $1,000.',bp,'','The city uses its own valuation or yours, whichever is higher. Each building is figured separately; one building is assumed.');
  add('Building','pdd','Building plan review','PDD Building','80% of the building permit fee',bp*.8,'','Covers architectural, structural, mechanical, electrical and plumbing.');
  add('Building','pdd','Fire and life safety plan review','PDD Building','$195 per hour, $1,170 minimum (6 hours)',1170,'','Billed hourly; a large building runs past the minimum.');
  add('Building','pdd','Deferred submittals (trusses, fire sprinkler, etc.)','PDD Building','80% of the permit fee on each component, $390 minimum each',390*2,'','Two deferred components assumed.');
  add('Building','pdd','Phased permits (foundation or shell first)','PDD Building','Plan review 160% and permit 200% of the fee on each phase',null,'Only if you ask for early or phased permits');
  if(z.pool){add('Building','pdd','Pool permit (city)','PDD Building','Table A on the pool valuation, $234 minimum + $30 aquatics surcharge',264);
    const pr=[0,1205,1373,1708][z.pool];add('Building','cty','Public pool plan review and operating permit','Maricopa County Environmental Services','Plan review flat fee by water area ('+$0(pr)+'), plus a $299 semi-public bathing permit each year',pr+299)}
  // Fire
  const tsf=z.sf+z.garage,x40=Math.max(0,Math.ceil(tsf/4e4)-1),sp=z.stories>=4;
  add('Fire','fire','Fire sprinkler system (NFPA 13/13R)','Phoenix Fire Prevention','Plan review $487.50 for the first 40,000 sf + $195 per additional 40,000 sf'+(sp?' + $487.50 for the standpipe':'')+'; inspection $390 + $195 per additional 40,000 sf ('+n0(tsf)+' sf)',487.5+195*x40+(sp?487.5:0)+390+195*x40,'','$195 more for each extra hydraulic calculation, building on the same design or water tank.');
  add('Fire','fire','Fire alarm system','Phoenix Fire Prevention','Plan review $487.50 + $390 per additional 40,000 sf; inspection $487.50 + $375 per additional 40,000 sf',487.5+390*x40+487.5+375*x40,'','Detection devices add $195 to $390 per 10 devices.');
  add('Fire','fire','Underground fire line and hydrants','Phoenix Fire Prevention','Plan review $585 for 1–4 connections; inspection $195',585+195);
  add('Fire','fire','Fire access (fire lanes, premises ID)','Phoenix Fire Prevention','Plan review $390; inspection $390 + $97.50 per additional building',780);
  add('Fire','fire','Emergency responder radio coverage','Phoenix Fire Prevention','Plan review $390; inspection $780',1170,'If the radio coverage test fails and an amplifier system is needed');
  add('Fire','fire','Fire pump','Phoenix Fire Prevention','Plan review $780; inspection $780',1560,'If city water pressure can'+"'"+'t supply the sprinklers');
  add('Fire','fire','Automatic vehicle gate','Phoenix Fire Prevention','Plan review $292.50; inspection $292.50',585,'If the site is gated');
  // Water, sewer and impact fees
  const area=an.feeArea,comp=area&&IF_MF[area.toUpperCase()];
  if(comp){const per=comp.slice(0,10).reduce((s,v)=>s+v,0),storm=comp[10]*an.acres,gross=per*u+storm,adm=gross*.01;
    const parts=IF_HEAD.map((h,i)=>[h,comp[i]]).filter(p=>p[1]).map(p=>p[0]+' $'+n0(p[1])).join(', ');
    add('Water, sewer and impact fees','util','Development impact fees','PDD Impact Fees (paid at building permit)',area+' service area, multifamily per unit: '+parts+' = $'+n0(per)+' × '+u+' units'+(storm?' + storm drainage $'+n0(comp[10])+'/acre':'')+', plus the 1% administrative charge',gross+adm,'',
      (comp[9]?'Includes the $723/unit water resource fee for Off-Project areas; it is $0 if the lot is in an On-Project WRAF zone (not checked here). ':'')+'The city figures the exact amount; email impactfees@phoenix.gov with use, units, building sf and meter sizes.')}
  else add('Water, sewer and impact fees','util','Development impact fees','PDD Impact Fees',area===null?'The city'+"'"+'s impact fee map didn'+"'"+'t answer.':area?'Service area '+area+' is not in this table.':'No impact fee area mapped here.',null,'Look up the service area');
  const dof=720*u;add('Water, sewer and impact fees','util','Development Occupational Fees (water and sewer)','Water Services, collected by PDD before building permits','$360 water + $360 sewer per apartment unit inside the city',dof,'',an.infill?'This lot is in the city'+"'"+'s infill area, where these fees are waived with limitations for qualifying infill housing: ask Water Services (602-495-5601).':'');
  add('Water, sewer and impact fees','util','Water service tap and meter','Water Services',z.meter+'-inch domestic meter (full service fee, with paving)'+(z.meterAuto?', picked for '+u+' units':'')+(+z.meter>=3?'; 3-inch and larger need a developer-built vault and cost recovery':''),WATER_TAP[z.meter],'','Fee table dated 2008 on the city page; confirm the current amount. Irrigation and fire service meters are extra.');
  add('Water, sewer and impact fees','util','Sewer tap','Water Services','6-inch tap $95, commercial right-of-way permit $300, dye test $50, smoke test $50 (plus a $500 refundable bond)',495);
  // County and state
  const d=z.dist,dust=d<.1?0:d<1?570:d<10?1130:d<50?4120:d<100?6870:d<500?10310:16490,train=d>1?(d>=5?125:50)+50:50;
  if(dust)add('County and state','cty','Dust control permit','Maricopa County Air Quality','By acres disturbed ('+d.toFixed(2)+' ac: '+$0(dust)+' a year), plus Rule 310 training ('+(d>=5?'dust control coordinator, Comprehensive $125':d>1?'site superintendent, Basic $50':'')+(d>1?'; ':'')+'water truck drivers, Basic $50 each)',dust+train,'','Needed before any earth moving on 0.1 acre or more. Valid one year; renew if work runs longer.');
  if(d>=1)add('County and state','cty','Storm water Construction General Permit (Notice of Intent and SWPPP)','Arizona DEQ','Fee set by the acreage on the Notice of Intent, invoiced yearly while the permit is open',null,'Fee not confirmed here: see ADEQ'+"'"+'s current schedule','Required for 1 acre or more disturbed. File the NOI and keep the SWPPP on site before grading.');
  // Before occupancy
  add('Before occupancy','pdd','Temporary power inspection','PDD Building','$195 each',195);
  add('Before occupancy','pdd','Conditional utility clearance','PDD Building','$195 per hour, $195 minimum',195);
  add('Before occupancy','pdd','Certificate of occupancy','PDD Building','Included with the building permit; temporary or partial CO $780 per request',null,'Only a temporary or partial CO costs extra');
  add('Before occupancy','pdd','Signs','PDD Signs','Plan review $195 per hour, $195 minimum, plus a permit per sign',null,'For a monument or wall sign');
  const G={pdd:'City plan review and permits',fire:'Fire Prevention',util:'Water, sewer and impact fees',cty:'County and state'},tot={};let all=0,open=0;
  rows.forEach(r=>{if(r.cond||r.est==null){open++;return}tot[r.g]=(tot[r.g]||0)+r.est;all+=r.est});
  const notes=[];
  if(an.infill)notes.push('The lot is in the city'+"'"+'s infill area. City Code A.2 Sec. 254 lets the city skip building plan review and permit fees when its Infill Housing Program authorizes a waiver; that program has mostly served for-sale homes, so ask Neighborhood Services whether apartments qualify.');
  if(lihtc)notes.push('Tax-credit deals can count these fees in eligible basis; ask the city'+"'"+'s Housing Department about any current fee reduction for affordable units, since none is assumed here.');
  if(an.skyFt<20000)notes.push('The lot is about '+(an.skyFt/5280).toFixed(1)+' mi from Sky Harbor'+"'"+'s center, inside the 20,000 ft where the FAA wants notice (Form 7460-1, no fee) for anything above a 100:1 slope from the nearest runway: roughly '+Math.max(0,Math.round((an.skyFt-2000)/100/5)*5)+' ft here, less near the runway ends. Check with the FAA Notice Criteria Tool, including cranes.');
  return {rows,G,tot,all,open,z,val,per:all/u,notes}}
function permitsHTML(an,o){const P=entPermits(an,o),z=P.z,$0=an.money0;let ph='';
  const head='<h3>Permits to build and estimated fees</h3><div class="sub">For '+z.units+' units'+(z.unitsDefault?' (default, change under Project size above)':'')+', '+Math.round(z.sf).toLocaleString('en-US')+' sf'+(z.sfDefault?' (default)':'')+', '+z.stories+' stories, Type '+z.type+(z.garage?', '+Math.round(z.garage).toLocaleString('en-US')+' sf garage':'')+'. City valuation '+$0(P.val)+'.</div>';
  const tot='<div class="pf-tot">'+Object.keys(P.G).filter(k=>P.tot[k]).map(k=>'<span>'+esc(P.G[k])+'</span><span>'+$0(P.tot[k])+'</span>').join('')+'<span class="g">Estimated total</span><span class="g">'+$0(P.all)+'</span><span class="m" style="color:var(--mute)">Per unit</span><span style="color:var(--mute)">'+$0(P.per)+'</span></div>'+
    '<div class="sub">'+P.open+' more items depend on the design or the city'+"'"+'s review and are listed below without being added in. Excludes rezoning fees (above), design, bonds, utility company (APS/SRP, gas, telecom) charges, and school district fees.</div>';
  const list=P.rows.map(r=>{const h=r.ph!==ph?'<h4>'+esc(r.ph)+'</h4>':'';ph=r.ph;
    return h+'<div class="pf'+(r.cond||r.est==null?' if':'')+'"><div><b>'+esc(r.t)+'</b> <span class="m">· '+esc(r.ag)+'</span><div class="m">'+esc(r.how)+'</div>'+(r.cond?'<div class="m"><i>'+esc(r.cond)+'</i></div>':'')+(r.note?'<div class="m">'+esc(r.note)+'</div>':'')+'</div><div class="amt">'+(r.est==null?'—':(r.cond?'+ ':'')+$0(r.est))+'</div></div>'}).join('');
  return head+tot+list+(P.notes.length?'<div class="sub" style="margin-top:8px">'+P.notes.map(esc).join('<br><br>')+'</div>':'')+
    '<div class="sub" style="margin-top:8px">Fee sources: '+Object.values(PERMIT_SRC).map(s=>lk(s[1],esc(s[0]))).join(' · ')+'. Sheet counts, earthwork and meter size are assumptions; the city'+"'"+'s invoice controls.</div>'}
function permitsPDF(w,an,o){const P=entPermits(an,o),z=P.z,$0=an.money0;let ph='';
  w.head('Permits to build and estimated fees');
  w.text('For '+z.units+' units, '+Math.round(z.sf).toLocaleString('en-US')+' sf, '+z.stories+' stories, Type '+z.type+(z.garage?', '+Math.round(z.garage).toLocaleString('en-US')+' sf garage':'')+'. City valuation '+$0(P.val)+'.',{s:9,c:MUTE});w.y+=3;
  Object.keys(P.G).filter(k=>P.tot[k]).forEach(k=>w.kv(P.G[k],$0(P.tot[k]),200));w.kv('Estimated total',$0(P.all)+'  ('+$0(P.per)+' per unit)',200);
  w.text(P.open+' more items depend on the design or the city'+"'"+'s review and are listed without being added in. Excludes rezoning fees, design, bonds, utility company charges and school district fees.',{s:8,c:MUTE});w.y+=4;
  P.rows.forEach(r=>{if(r.ph!==ph){w.room(50);w.text(r.ph,{s:10,b:true,c:ACC});ph=r.ph;w.y+=1}w.room(30);
    w.text(r.t+'  ·  '+(r.est==null?'amount varies':(r.cond?'if needed: ':'')+$0(r.est)),{s:9,b:true});w.text(r.ag,{s:8,c:MUTE,x:w.M+10});w.text(r.how,{s:8.5,x:w.M+10});
    if(r.cond)w.text(r.cond,{s:8,c:MUTE,x:w.M+10});if(r.note)w.text(r.note,{s:8,c:MUTE,x:w.M+10});w.y+=3});
  P.notes.forEach(t=>{w.text(t,{s:8.5});w.y+=3});
  w.text('Fee sources',{s:9,b:true});Object.values(PERMIT_SRC).forEach(s=>{w.text(s[0],{s:8});w.text(s[1],{s:7,c:MUTE})});
  w.text('Sheet counts, earthwork and meter size are assumptions; the city'+"'"+'s invoice controls.',{s:8,c:MUTE})}

let entState=null;
const entOpts=()=>({path:$('entPath').value,proj:$('entProj').value,file:$('entFile').value?dOf($('entFile').value):addD(new Date(),75)});
function entHTML(){const s=entState;if(!s)return '';if(s.err)return '<div class="empty">'+esc(s.err)+'</div>';if(!s.an)return '<div class="empty">Looking up zoning, General Plan, overlays, neighbors and cases for this lot…</div>';
  const an=s.an,o=entOpts(),Pt=entPaths(an,o.proj),steps=entSteps(an,o.path,o.proj),sch=entSched(an,o.path,o.file),L=x=>lk(x[1],esc(x[0]));
  const site=entSite(an);
  return '<h3>The site today</h3><dl>'+site.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd style="text-align:left">'+esc(v)+'</dd>').join('')+'</dl>'+
    (an.failed.length?'<div class="sub">Didn'+"'"+'t answer: '+esc(an.failed.join(', '))+'. Reopen to retry.</div>':'')+
    '<h3>Which path</h3><div class="sub" style="color:var(--ink)"><b>Leans '+esc(Pt[Pt.lean].name)+'.</b> '+esc(Pt.why)+'</div>'+
    ['wu','pud','conv'].map(k=>{const p=Pt[k];return '<div class="ent-path'+(k===o.path?' on':'')+'"><b>'+esc(p.name)+'</b>'+(k===Pt.lean?' <span class="m">· leans this way</span>':'')+(k===o.path?' <span class="m">· steps below</span>':'')+
      '<div class="m">'+esc(p.sum)+'</div>'+p.pros.map(t=>'<div class="pro">'+esc(t)+'</div>').join('')+p.cons.map(t=>'<div class="con">'+esc(t)+'</div>').join('')+'<div class="m">Fee: '+esc(p.fee)+'</div></div>'}).join('')+
    '<h3>Calendar if filed '+esc(fmtD(o.file))+'</h3><div class="tl">'+sch.rows.map(r=>'<span class="d">'+esc(r.d?fmtD(r.d):'—')+'</span><span>'+esc(r.t)+(r.n?' <span class="m">· '+esc(r.n)+'</span>':'')+'</span>').join('')+'</div>'+
    '<div class="sub">'+(sch.months?'About '+sch.months+' months from filing to Council. ':'')+'Committee dates follow each village'+"'"+'s regular meeting day; Commission and Council dates are the published 2026 and 2027 schedules (there is no July Commission meeting). Continuances and appeals push these out.</div>'+
    '<h3>Steps: '+esc(Pt[o.path].name)+'</h3><ol class="ent">'+steps.map(st=>'<li><b>'+esc(st.t)+'</b> <span class="w">· '+esc(st.when)+'</span><div>'+esc(st.d)+'</div>'+st.notes.map(t=>'<div><b class="n">'+esc(t)+'</b></div>').join('')+(st.forms.length?'<div class="m">'+st.forms.map(L).join(' · ')+'</div>':'')+'</li>').join('')+'</ol>'+
    permitsHTML(an,o)+
    (an.prec.length?'<h3>WU and PUD zoning nearby</h3>'+an.prec.map(p=>'<div class="permit"><b>'+esc(p.label)+'</b> · '+esc(p.raw||p.k)+' · '+esc(an.mi(p.d))+(p.note?'<div class="m">'+esc(p.note)+'</div>':'')+'</div>').join(''):'')+
    (an.apps.length?'<h3>Applications on and near this lot</h3>'+an.apps.slice(0,10).map(p=>'<div class="permit">'+esc(an.appTxt(p))+'</div>').join(''):'')+
    '<h3>Sources</h3><div class="sub">'+['packet','pud','h27','h26','vpc','mail','wu','pudzo','apps'].map(k=>L(ENT_SRC[k])).join('<br>')+'</div>'+
    '<p class="sub">Live data from Phoenix'+"'"+'s zoning, General Plan, overlay, village and historic layers, SHAPE PHX applications and the Maricopa County Assessor. Process steps are condensed from the city documents above as posted in December 2026; they control, and staff set the actual dates. Not legal advice.</p>'}
function entSite(an){const a=an.a,t=[];
  const scale=an.dims?an.dims.w/4:10;
  t.push(['Zoning',(an.zs.length>1?'Split: ':'')+shareTxt(an.zs,scale)]);
  t.push(['General Plan',shareTxt(an.gps,scale)]);
  t.push(['Village',an.village?an.village+(an.rule?' · meets the '+NTH[an.rule[1]]+' '+DOW[an.rule[0]]+', '+an.rule[2]:''):'—']);
  t.push(['Overlays',an.ov.length?an.ov.map(o=>o.name+(o.yr?' ('+o.yr+')':'')+(o.reg?' · regulatory':' · policy')).join('; '):'None mapped']);
  t.push(['Lot',(an.acres?an.acres.toFixed(2)+' ac':'')+(an.dims?' · about '+Math.round(an.dims.w*FT/5)*5+' by '+Math.round(an.dims.l*FT/5)*5+' ft':'')+(a.CONST_YEAR?' · built '+a.CONST_YEAR:'')]);
  an.edges.forEach(([s,v])=>t.push([s+' edge',v||'—']));
  if(an.hist.length)t.push(['Historic survey',an.hist.join('; ')]);
  if(an.notice)t.push(['Notice area',an.notice.parcels+' parcels, '+an.notice.owners+' owners within 600 ft']);
  return t}
async function entPDF(){const s=entState;if(!s||!s.an){toast('Still loading');return}
  const an=s.an,a=an.a,o=entOpts(),Pt=entPaths(an,o.proj),steps=entSteps(an,o.path,o.proj),sch=entSched(an,o.path,o.file),w=pageWriter(612,792,true);
  w.text('Entitlement path: '+String(a.PHYSICAL_ADDRESS||'No site address').replace(/\s+/g,' '),{s:15,b:true});w.y+=2;
  w.text('APN '+(a.APN_DASH||a.APN)+' · City of Phoenix · '+(o.proj==='lihtc'?'affordable apartments (tax credits)':'apartments')+' · '+localISO(new Date()),{s:9,c:MUTE});
  w.head('The site today');entSite(an).forEach(([k,v])=>w.kv(k,v,110));
  w.head('Which path');w.text('Leans '+Pt[Pt.lean].name+'. '+Pt.why,{s:9,b:true});w.y+=4;
  ['wu','pud','conv'].forEach(k=>{const p=Pt[k];w.room(40);w.text(p.name+(k===o.path?' (steps below)':''),{s:10,b:true});w.text(p.sum,{s:9,c:MUTE});
    p.pros.forEach(t=>w.text('+ '+t,{s:9,x:w.M+8}));p.cons.forEach(t=>w.text('– '+t,{s:9,x:w.M+8}));w.text('Fee: '+p.fee,{s:8.5,c:MUTE,x:w.M+8});w.y+=5});
  w.head('Calendar if filed '+fmtD(o.file));sch.rows.forEach(r=>w.kv(r.d?fmtD(r.d):'—',r.t+(r.n?' · '+r.n:''),120));
  w.y+=3;w.text((sch.months?'About '+sch.months+' months from filing to Council. ':'')+'Committee dates follow the village'+"'"+'s regular meeting day; Commission and Council dates are the published 2026 and 2027 schedules. Continuances and appeals push these out.',{s:8,c:MUTE});
  w.head('Steps: '+Pt[o.path].name);steps.forEach((st,i)=>{w.room(36);w.text((i+1)+'. '+st.t+'  ·  '+st.when,{s:9.5,b:true});w.text(st.d,{s:9,x:w.M+12});
    st.notes.forEach(t=>w.text('• '+t,{s:9,b:true,c:ACC,x:w.M+12}));st.forms.forEach(f=>w.text(f[0]+': '+f[1],{s:7.5,c:MUTE,x:w.M+12}));w.y+=4});
  permitsPDF(w,an,o);
  if(an.prec.length){w.head('WU and PUD zoning nearby');an.prec.forEach(p=>{w.text(p.label+' · '+(p.raw||p.k)+' · '+an.mi(p.d),{s:9,b:true});if(p.note)w.text(p.note,{s:8.5,c:MUTE});w.y+=2})}
  if(an.apps.length){w.head('Applications on and near this lot');an.apps.slice(0,10).forEach(p=>w.text(an.appTxt(p),{s:8.5}))}
  w.head('Sources');['packet','pud','h27','h26','vpc','mail','wu','pudzo','apps'].forEach(k=>{w.text(ENT_SRC[k][0],{s:8.5,b:true});w.text(ENT_SRC[k][1],{s:7.5,c:MUTE})});
  w.y+=6;w.text('Live data from Phoenix zoning, General Plan, overlay, village and historic layers, SHAPE PHX applications and the Maricopa County Assessor. Process steps are condensed from the city documents above as posted in December 2026; they control, and staff set the actual dates. Not legal advice. Made with PersonalParcelPhoenix.',{s:8,c:MUTE});
  const out=$('entOut');out.textContent='';offerFile(await pdfFromPages(w.pages,612,792),'entitlement-'+String(a.APN||'parcel')+'.pdf',out)}
function entRender(){$('entBody').innerHTML=entHTML()}
async function openEnt(){const f=selFeature;if(!f)return;const a=f.attributes;
  $('entSub').textContent=String(a.PHYSICAL_ADDRESS||'No site address').replace(/\s+/g,' ')+' · APN '+(a.APN_DASH||a.APN)+(a.LAND_SIZE?' · '+(a.LAND_SIZE/43560).toFixed(2)+' ac':'');
  if(!$('entFile').value){const d=addD(new Date(),75);while(!(d.getDay()%6))d.setDate(d.getDate()+1);$('entFile').value=localISO(d)}
  $('entOut').textContent='';openSheet('ent');
  if(entState&&entState.f===f&&(entState.an||!entState.err)){entRender();return}
  entState={f};entRender();
  try{const F=await entFacts(f);if(entState.f!==f)return;
    if(F.failed.length===Object.keys(F.R).length)throw new Error('The city'+"'"+'s map services didn'+"'"+'t answer');
    entState.an=entAnalyze(F);$('entPath').value=entPaths(entState.an,$('entProj').value).lean}
  catch(e){if(entState.f===f)entState.err='Couldn'+"'"+'t build the entitlement path: '+e.message}
  if(entState.f===f)entRender()}
['entPath','entProj','entFile','entUnits','entSF','entStories','entType','entGarage','entMeter','entPool','entDist'].forEach(id=>$(id).addEventListener('change',entRender));
$('entPDF').addEventListener('click',()=>entPDF().catch(e=>{$('entOut').textContent='Couldn'+"'"+'t make the PDF: '+e.message}));
document.addEventListener('click',e=>{if(e.target.closest('[data-close="ent"]')&&selFeature)setTimeout(()=>openSheet('info'),0)});

