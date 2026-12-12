/* Submittal checklists. */
/* ---------- submittal checklist: each city's own posted checklist for a new house or ADU, plus what this lot adds ---------- */
// Items are condensed from the city documents named in each entry (read December 2026). Links go to the originals; they control.
const CHECK={
 Phoenix:{docs:[['Residential Plan Submittal Checklist (TRT/DOC/00082, Rev. 3/19)','https://www.phoenix.gov/pddsite/documents/TRT/dsd_trt_pdf_00082.pdf'],
   ['Custom residences: how to submit','https://www.phoenix.gov/administration/departments/pdd/residential-building/resident-plan-reviews/custom-residences.html'],
   ['Construction Permit / Plan Review Application','https://www.phoenix.gov/pddsite/Documents/TRT/dsd_trt_pdf_00030.pdf'],
   ['Grading & Drainage: Residential Single Lot Checklist','https://www.phoenix.gov/pddsite/Documents/TRT/dsd_trt_pdf_00494.pdf'],
   ['Hillside Checklist, Single Family','https://www.phoenix.gov/pddsite/Documents/TRT/dsd_trt_pdf_00050r.pdf']],
  how:'Residential permit counter, or electronically through the city'+"'"+'s plan review systems (SHAPE PHX). Phoenix PDD: 602-262-7811.',
  groups:[['Application',['Construction Permit / Plan Review Application, completed','Project description (new building, addition, remodel, repair) with the market value: estimated construction cost of all labor and materials','Street address or legal description (subdivision name and lot/block, or metes and bounds)','Owner/contact name, address and phone','Arizona licensed contractors listed on the application, unless the owner who will occupy the building is acting as general contractor']],
   ['Plans',['Two complete sets of plans and calculations (24 × 36 in suggested); one set when submitted electronically','Plot plan: property lines with dimensions and bearings, existing and proposed construction, easements, streets, alleys and north arrow; setback dimensions to property lines and between buildings; allowable and actual lot coverage; required setback lines and the zoning district','Scales: ¼ in = 1 ft for foundation, floor and framing plans and front elevations; details ½ in = 1 ft or larger; plot plan 1 in = 20 ft or larger','Square footage listed separately for livable area per floor, garage, porch, patio and bays','Standard plans: show each elevation option'+"'"+'s changes to the foundation, floor and framing plans','Sheets and details sealed by the Arizona-registered engineers and architects who designed them']],
   ['Before the permit is issued',['Grading and drainage or hillside permits, if required, must be obtained before the building permit is issued']]]},
 Tempe:{docs:[['Administrative Completeness Review Checklist, Residential Building Permit (V3, 3/19/2013; the city still links it, marked archived)','https://www.tempe.gov/home/showpublisheddocument/15701/639119482922800000'],
   ['Residential plan review and E-Plan submittal guidelines','https://www.tempe.gov/government/community-development/building-safety/plan-review/residential'],
   ['Preapproved ADU and single-family plans','https://www.tempe.gov/government/community-development/building-safety/standard-plans']],
  how:'Electronically through Tempe'+"'"+'s Citizen Access Portal. ADU questions: permitcenter@tempe.gov.',
  groups:[['Application',['Application and fees','Project description (new building, addition/alteration, demolition, miscellaneous); special inspections form','Project address and legal description','Owner and applicant name, mailing address, contact, phone and email','Contractor information (needed for permit issuance, not plan review): City form "Contractor Affidavit"']],
   ['Site plan (sealed by an Arizona-registered design professional)',['Address, lot size and shape, property lines with dimensions','All existing and proposed buildings, with distances to property lines','Building setbacks per Zoning & Development Code Table 4-202A','Vicinity map, streets and alleys, north arrow','Parking spaces per ZDC Section 4-602','Electric service entrance and gas meter location']],
   ['Architectural plans (sealed)',['Code data: codes, occupancy, construction type, fire sprinklers, square footage, height, stories, lot coverage per ZDC Table 4-202A, deferred submittals','Floor plans with room uses, demolition plan, wall schedule, dimensions','Energy code envelope requirements; fire-rated assemblies; opening protection','Elevations of all four sides, building cross-sections, wall section details','Window, door and hardware schedule (U-factor and SHGC); finish schedule; attic ventilation']],
   ['Mechanical, plumbing and electrical',['Mechanical plan sealed by a mechanical engineer or other registered design professional: equipment layout, energy code (IRC Ch. 11 / IECC Ch. 4, Manual J), duct layout per Manual D, equipment schedule, outside air and air balance, exhaust and combustion air','Plumbing and electrical plans as listed in the full checklist']]]},
 Mesa:{docs:[['Residential Construction: steps and required documents','https://www.mesaaz.gov/business/development-services/residential-construction'],
   ['2024 IRC Residential Construction Checklist','https://www.mesaaz.gov/files/assets/public/v/4/business-development/devsvcs/checklists/residential-construction-checklist.pdf'],
   ['Single Family Homes Zoning Requirements Checklist','https://www.mesaaz.gov/files/assets/public/v/4/business-development/devsvcs/checklists/zoning-requirements-for-single-family.pdf'],
   ['Contractor Licensure Verification Form','https://www.mesaaz.gov/files/assets/public/v/3/business-development/devsvcs/forms/contractor-licensure-verification.pdf']],
  how:'Online through Mesa'+"'"+'s DIMES system; all documents as PDF. Permit Services: 480-644-4273.',
  groups:[['Required documents (new home)',['Contractor Licensure Verification Form','Fully dimensioned site plan','Code data sheet with scope of work','Architectural, structural and engineer-sealed drawings','Grading, drainage and utilities plan (if applicable)','Electrical, plumbing and mechanical plans']],
   ['From the 2024 IRC checklist',['Detailed project narrative, site address and vicinity map','Sheets with Arizona registrant seals: legible seal, signature, license number and signature date','Livable and non-livable areas in square feet; house footprint including garage and patios; areas by story','Location of a septic system, if any']]]},
 Chandler:{docs:[['Home construction: permits and plans','https://www.chandleraz.gov/node/18407'],
   ['Applications, fees and checklists','https://www.chandleraz.gov/government/departments/development-services/unified-development-manual/applications-fees-and-checklists'],
   ['Development Permits portal','https://developmentpermits.chandleraz.gov/clics']],
  how:'Online at Development Permits (developmentpermits.chandleraz.gov). Building plan review: 480-782-3078 · Planning: 480-782-3050.',
  note:'Chandler'+"'"+'s posted list is written for homeowner and miscellaneous residential permits. Ask Building Plan Review for the custom-home requirements.',
  groups:[['Plans (two sets)',['Legal description and parcel number','Plot (site) plan: property lines, all buildings on the lot, dimensions from new structures to property lines, total square footage of the lot, existing buildings and proposed work, and the required setbacks','Floor plan and building elevations','Structural details (footings, connections, truss calculations and the like)','Mechanical, plumbing and electrical plans (if applicable)','Property address and owner'+"'"+'s name on the plans']],
   ['Application',['Plan review fees are due when the plans are submitted','Licensed contractor, unless the owner-applicant does the work','Check the subdivision'+"'"+'s zoning requirements with a Planner before submitting']]]},
 Gilbert:{docs:[['New Residential Project Checklist (revised 1/2020)','https://www.gilbertaz.gov/home/showpublisheddocument/19297/638212323502800000'],
   ['Residential Project Plan Requirements','https://www.gilbertaz.gov/home/showpublisheddocument/23399/637471881399870000'],
   ['Soil Investigation & Reports (single-family)','https://www.gilbertaz.gov/home/showpublisheddocument/14504/637207556653200000'],
   ['Permits, applications & checklists','https://www.gilbertaz.gov/departments/development-services/plan-review-inspection/permits-applications']],
  how:'Through the Town'+"'"+'s permit portal; see the permits page. Development Services: 480-503-6700.',
  note:'The 2020 checklist cites the 2018 IRC; the Town may have adopted newer codes since.',
  groups:[['Required with the construction permit application',['Construction plans: site or typical plot plan, floor plan, elevations, electrical plan, gas piping diagram, braced or shear wall plan, foundation plan, framing plan, plumbing fixture schedule, sections and details','Site plans for lots outside a platted subdivision sealed by a civil engineer or surveyor','Plans show how braced walls meet code (unless a lateral analysis is provided)','Structural calculations and cut-sheets','Soil report (if not already on file with Gilbert) or engineer analysis/acceptance','Site grading and drainage plan for lots that need on-lot retention (check the subdivision list or with Gilbert Engineering)','Design Review Board approval number for builder standard plans','Fire sprinklers required in the Agritopia and Cascade subdivisions']]]},
 Scottsdale:{docs:[['Minimum Submittal Requirements and Checklist: Single-Family Custom Houses, Guest Houses, and Major Additions/Remodels','https://ww2.scottsdaleaz.gov/Assets/ScottsdaleAZ/Building/SFR+Minimum+Submittals+Requirements+Checklist.pdf'],
   ['Residential plan review','https://www.scottsdaleaz.gov/planning-development/plan-review-services/residential-plan-review'],
   ['Plan submittal requirements (Owner Builder Form)','https://www.scottsdaleaz.gov/planning-development/plan-review-services/plan-submittal-requirements']],
  how:'Electronically in the Scottsdale SPUR portal (the checklist still describes paper sets). One Stop Shop: 480-312-2500.',
  groups:[['Building set',['Completed permit application (Single Family Residential Application for Permitting)','Complete sealed set of plans, including civil site plan, mechanical, electrical and plumbing','Water meter calculations','Soils waiver or soils report','Structural calculations','REScheck energy code compliance','Truss calculations or a deferred submittal form','Manual S and J HVAC equipment design calculations']],
   ['Planning, engineering and drainage set',['Request for site visit, signed','Civil site plan (grading and drainage plan)','Native plant inventory and plan (may be on the civil site plan)','Revegetation plan (ESL areas only)','Floor, foundation and building elevation plans','Roof plan analysis (ESL areas only)','404 certification','Drainage report (lots in flood zone A, AE, AO or AH)','Application for releases and dedications (signed by the staff contact)','Owner Builder Form, if the owner is applying for new construction']]]}};
const cityOfZone=(a,z)=>{const n=z&&!z.none?z.city:'',J=String(a.JURISDICTION||'').toUpperCase();return Object.keys(CHECK).find(k=>k===n||J.includes(k.toUpperCase()))||null};
// What this lot adds, from the parcel sheet's own lookups. Each note says where it comes from.
function lotNotes(city,r){const out=[],ov=(r.ov&&r.ov.list)||[],z=r.zone||{},sf=(r.flood||[]).some(x=>x[0]);
  if(sf){const t={Mesa:'In a FEMA flood zone: Mesa says you must get approval from the Flood Control District of Maricopa County before applying for a Mesa construction permit.',
      Scottsdale:'In a FEMA flood zone: Scottsdale'+"'"+'s checklist requires a drainage report for lots in zones A, AE, AO and AH.',
      Gilbert:'In a FEMA floodplain: Gilbert'+"'"+'s checklist requires the site or grading and drainage plan to be sealed by a registrant.'}[city];
    out.push(t||'In a FEMA Special Flood Hazard Area: ask the city'+"'"+'s floodplain office what it needs before you submit.')}
  ov.filter(o=>o.kind==='historic').forEach(o=>out.push(o.name+': exterior work may need historic preservation review. Ask the city'+"'"+'s historic preservation office first.'));
  ov.filter(o=>o.adu==='no'||o.adu==='check').forEach(o=>out.push(o.name+(o.adu==='no'?': the state ADU law doesn'+"'"+'t apply here (A.R.S. 28-8461); the city'+"'"+'s own ADU rules decide.':': the state ADU law doesn'+"'"+'t apply where airport noise is over 65 dB (A.R.S. 9-461.18 G).')));
  if(city==='Scottsdale'&&/ESL/i.test(z.raw||''))out.push('Zoned '+z.raw+': the ESL items on Scottsdale'+"'"+'s checklist apply (revegetation plan, roof plan analysis).');
  if(z.warn&&z.warn.length&&/planned development/.test(z.warn[0]))out.push('Planned development zoning ('+z.raw+'): get the approved development standards for the plot plan.');
  if(r.fis&&r.fis.ft!=null&&r.fis.ft<2640)out.push('Earth fissure mapped about '+Math.round(r.fis.ft/10)*10+' ft away (AZGS). Make sure the soils report addresses it.');
  return out}
function checkData(){const f=selFeature;if(!f)return null;const a=f.attributes,r=parcelRecs||{},city=cityOfZone(a,r.zone),C=city&&CHECK[city];
  const z=r.zone&&!r.zone.none?r.zone:null,std=z&&z.std,plan=sbPlan;
  const site=[];if(z)site.push('Zoning: '+z.city+' '+(z.raw||z.label));
  if(std&&!std.comm){const s=stdSetbacks(std),ft=v=>v==null?'—':v+' ft';site.push('Setbacks (base district): front '+ft(s.front)+' · rear '+ft(s.rear)+' · interior side '+(std.isTot?std.is+' ft min, '+std.isTot+' ft both sides':ft(s.interior))+' · street side '+ft(s.street))}
  const sk=sketchRings();if(sk.length&&plan){const area=sk.reduce((s,r0)=>{const P=planar(r0[0][0],r0[0][1]);return s+Math.abs(ringArea(r0.map(p=>P.fwd(p))))},0);site.push('Your sketch: '+Math.round(area*FT*FT).toLocaleString('en-US')+' sf footprint')}
  return {a,city,C,notes:city?lotNotes(city,r):[],site}}
function checkHTML(){const d=checkData();if(!d)return '<div class="empty">Open a parcel first.</div>';const {a,city,C,notes}=d;
  if(!C)return '<div class="empty">No checklist here for '+esc(a.JURISDICTION||'this area')+'. Checklists cover Phoenix, Tempe, Mesa, Chandler, Gilbert and Scottsdale.</div>';
  const r=parcelRecs||{},wait=!r.zone||!r.ov||!r.flood||!r.fis;
  return '<div class="sub">'+esc(city)+' · new house or ADU · '+esc(String(a.PHYSICAL_ADDRESS||a.APN_DASH||'').replace(/\s+/g,' '))+'</div>'+
    (wait?'<div class="sub">Still looking up this lot'+"'"+'s zoning, flood zone and overlays. Close and reopen the checklist in a moment for the notes that depend on them.</div>':'')+
    (notes.length?'<h3>For this lot</h3><ul class="ck">'+notes.map(t=>'<li><b>'+esc(t)+'</b></li>').join('')+'</ul>':'')+
    C.groups.map(([h,items])=>'<h3>'+esc(h)+'</h3><ul class="ck">'+items.map(t=>'<li><label><input type="checkbox"> '+esc(t)+'</label></li>').join('')+'</ul>').join('')+
    '<h3>Submit</h3><div class="sub" style="color:var(--ink)">'+esc(C.how)+'</div>'+(C.note?'<div class="sub">'+esc(C.note)+'</div>':'')+
    '<h3>The city'+"'"+'s documents</h3><div class="sub">'+C.docs.map(([t,u])=>lk(u,esc(t))).join('<br>')+'</div>'+
    '<p class="sub">Condensed from the documents above, as posted in December 2026. The city'+"'"+'s current documents control, and plan reviewers can ask for more.</p>'}
async function checkPDF(){const d=checkData();if(!d||!d.C){toast('No checklist for this parcel');return}
  const {a,city,C,notes,site}=d,w=pageWriter(612,792,true),box=()=>{const o=w.ops(),x=w.M,y=w.y+2;[[x,y,x+7,y],[x+7,y,x+7,y+7],[x+7,y+7,x,y+7],[x,y+7,x,y]].forEach(([x1,y1,x2,y2])=>o.push({k:'l',x1,y1,x2,y2,c:INK,w:.6}))};
  w.text(city+' submittal checklist: new house or ADU',{s:15,b:true});w.y+=2;
  w.text(String(a.PHYSICAL_ADDRESS||'No site address').replace(/\s+/g,' ')+' · APN '+(a.APN_DASH||a.APN)+' · '+localISO(new Date()),{s:9,c:MUTE});
  if(site.length){w.head('Site');site.forEach(t=>w.text(t,{s:9}))}
  if(notes.length){w.head('For this lot');notes.forEach(t=>{w.text('• '+t,{s:9,b:true});w.y+=2})}
  C.groups.forEach(([h,items])=>{w.head(h);items.forEach(t=>{w.room(14);box();w.text(t,{s:9,x:w.M+14});w.y+=3})});
  w.head('Submit');w.text(C.how,{s:9});if(C.note){w.y+=3;w.text(C.note,{s:9,c:MUTE})}
  w.head('Source documents');C.docs.forEach(([t,u])=>{w.text(t,{s:9,b:true});w.text(u,{s:8,c:MUTE});w.y+=3});
  w.y+=6;w.text('Condensed from the city documents above as posted in December 2026. The city'+"'"+'s current documents control, and plan reviewers can ask for more. Made with PersonalParcelPhoenix.',{s:8,c:MUTE});
  const out=$('chkOut');out.textContent='';offerFile(await pdfFromPages(w.pages,612,792),'checklist-'+String(a.APN||'parcel')+'.pdf',out)}
function openCheck(){$('chkBody').innerHTML=checkHTML();$('chkOut').textContent='';openSheet('chk')}
$('chkPDF').addEventListener('click',()=>checkPDF().catch(e=>{$('chkOut').textContent='Couldn'+"'"+'t make the PDF: '+e.message}));
document.addEventListener('click',e=>{if(e.target.closest('[data-close="chk"]')&&selFeature)setTimeout(()=>openSheet('info'),0)});

