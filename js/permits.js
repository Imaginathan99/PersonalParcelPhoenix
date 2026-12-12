/* Permits and zoning cases from each city. */
/* ---------- permits & cases: sources by city ---------- */
const CATS=[['Fire','#ff5c5c',/^FP|FIRE/],['Demolition','#90a4ae',/DEMO/],['Civil / site / right-of-way','#ffb74d',/CIVIL|DRIVEWAY|GRADING|DRAINAGE|PAVING|R\/W|ROW|RIGHT OF WAY|ENCROACH|LANDSCAPE|UTILIT/],['Electrical / solar','#fff176',/ELEC|SOLAR|PV/],['Mechanical / plumbing','#4fc3f7',/MECH|PLUMB|HVAC|GAS|WATER HEATER/],['Pools','#4dd0e1',/POOL|SPA/],['Signs','#ce93d8',/SIGN/],['Residential building','#81c784',/RES|SINGLE|SFR|DWELLING|ADU|ADDITION|PATIO|GARAGE/],['Commercial building','#f06292',/COMM|TENANT|BLDG|BUILDING|SHELL|INTERIOR/]];
const catOf=p=>{const t=((p.type||'')+' '+(p.cat||'')+' '+(p.scope||'')).toUpperCase();for(const c of CATS)if(c[2].test(t))return c;return ['Other','#bdbdbd']};
const fmtDate=ms=>ms?new Date(ms).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',...(ms%86400000===0?{timeZone:'UTC'}:{})}):'—';
const localISO=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const realDate=ms=>ms&&new Date(ms).getFullYear()>1950;
const cutoffOf=days=>{const d=new Date();d.setDate(d.getDate()-days);return d};
const toMs=v=>{if(v==null||v==='')return null;if(typeof v==='number')return v;const t=Date.parse(v);return isNaN(t)?null:t};
const isLink=u=>/^https?:\/\//i.test(String(u||'').trim());
const ptOf=g=>{if(!g)return null;if(g.x!=null)return [g.y,g.x];if(g.rings&&g.rings[0]){let la=0,lo=0;const r=g.rings[0];r.forEach(p=>{la+=p[1];lo+=p[0]});return [la/r.length,lo/r.length]}return null};
const money0=n=>n>0?'$'+Math.round(n).toLocaleString('en-US'):'';

const CITY_COL={Phoenix:'#ff8a3d',Tempe:'#b388ff',Mesa:'#4dd0e1',Chandler:'#ffd23f',Scottsdale:'#f5f5f5',Gilbert:'#ff5c8a',Peoria:'#9ccc65'};
// Generous bounding boxes so a city's servers are only asked when the map is near it.
const BOX={Phoenix:[-112.36,33.27,-111.90,33.94],Tempe:[-112.01,33.31,-111.86,33.48],Mesa:[-111.92,33.26,-111.55,33.53],Chandler:[-112.00,33.19,-111.66,33.37],
  Scottsdale:[-111.98,33.44,-111.74,33.92],Gilbert:[-111.86,33.20,-111.62,33.41],Peoria:[-112.47,33.55,-112.13,34.02]};
const near=(city,b)=>{const x=BOX[city];return !(b.getWest()>x[2]||b.getEast()<x[0]||b.getSouth()>x[3]||b.getNorth()<x[1])};

async function queryDated(url,dateField,fields,geomEnv,days,limit,q){
  const cutoff=cutoffOf(days);
  if(q)return (await arc(url+'/query',{where:q.where,outFields:fields,returnGeometry:true,outSR:4326,geometryPrecision:6,orderByFields:dateField+' DESC',resultRecordCount:limit})).features||[];
  const base={geometry:geomEnv,geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:fields,returnGeometry:true,outSR:4326,geometryPrecision:6,orderByFields:dateField+' DESC',resultRecordCount:limit};
  try{return (await arc(url+'/query',{...base,where:dateField+" >= DATE '"+localISO(cutoff)+"'"})).features||[]}
  catch(e){const f=(await arc(url+'/query',{...base,where:dateField+' IS NOT NULL'})).features||[];return f.filter(x=>x.attributes[dateField]>=cutoff.getTime())}}
const arcArea=(url,fields,b,where,limit,q)=>arc(url+'/query',{where:q?q.where:(where||'1=1'),...(q?{}:{geometry:env(b),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects'}),outFields:fields,returnGeometry:true,outSR:4326,geometryPrecision:6,maxAllowableOffset:0.00001,resultRecordCount:limit}).then(d=>d.features||[]);

const SCOT_CDS='https://maps.scottsdaleaz.gov/arcgis/rest/services/Active_CDS_Cases/MapServer';
const SCOT_TYPES={DR:'Development Review',UP:'Use Permit',ZN:'Rezoning',PP:'Preliminary Plat',GP:'General Plan Amendment',TA:'Text Amendment',BA:'Board of Adjustment',AB:'Abandonment',HP:'Historic Preservation',IP:'In-Lieu Parking',PA:'Pre-Application',MD:'Minor Development Review',SA:'Staff Approval',WM:'Wash Modification'};
// Gilbert's case notes are "Label: value" lines; pull out the ones we show.
const gilbertField=(desc,label)=>{const m=new RegExp('^'+label+':[ \\t]*(.+)$','mi').exec(desc||'');return m?m[1].trim():''};
const PERMIT_SOURCES=[
 {city:'Phoenix',sf:['PERMIT_NUMBER','PERMIT_NAME','CONTACT','ADDRESS','PROJECT'],get:async(b,days,lim,q)=>(await queryDated('https://maps.phoenix.gov/pds/rest/services/ShapePHX/ShapePHXPermitsPoints_DL/MapServer/0','PERMIT_ISSUE_DATE','PERMIT_NUMBER,PERMIT_TYPE,PERMIT_TYPE_DESC,PERMIT_NAME,PROJECT,STATUS,PERMIT_ISSUE_DATE,SCOPE,ADDRESS,CONTACT,RECORD_ID',env(b),days,lim,q))
   .map(f=>{const a=f.attributes,seg=String(a.PERMIT_TYPE||'').split(';').map(x=>x.trim()).filter(Boolean);
     return {city:'Phoenix',pt:ptOf(f.geometry),num:a.PERMIT_NUMBER,type:a.PERMIT_TYPE_DESC||(seg.length?seg[seg.length-1]+(seg[1]?' · '+seg[1]:''):''),cat:a.PERMIT_TYPE,status:a.STATUS,date:a.PERMIT_ISSUE_DATE,dateLabel:'Issued',addr:a.ADDRESS,name:a.PERMIT_NAME,scope:a.SCOPE,who:a.CONTACT,extra:a.PROJECT?'Project '+a.PROJECT:'',sfid:a.RECORD_ID}})},
 {city:'Phoenix',sf:['PER_NUM','PERMIT_NAME','PROFESS_NAME','STREET_FULL_NAME','PROJECT'],get:async(b,days,lim,q)=>(await queryDated(PHX_PLAN+'/1','PER_ISSUE_DATE','PER_NUM,PER_TYPE,PER_TYPE_DESC,PERMIT_NAME,PROJECT,PERMIT_STAT,PER_ISSUE_DATE,PER_EXPIRE_DATE,SCOPE_DESC,STREET_FULL_NAME,PROFESS_NAME',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Phoenix',pt:ptOf(f.geometry),num:a.PER_NUM,type:a.PER_TYPE_DESC||a.PER_TYPE,status:a.PERMIT_STAT,date:a.PER_ISSUE_DATE,dateLabel:'Issued',expires:a.PER_EXPIRE_DATE,addr:a.STREET_FULL_NAME,name:a.PERMIT_NAME,scope:a.SCOPE_DESC,who:a.PROFESS_NAME,extra:a.PROJECT?'Project '+a.PROJECT:'',legacy:true}})},
 {city:'Tempe',sf:['PermitNum','ProjectName','ContractorCompanyName','OriginalAddress1'],get:async(b,days,lim,q)=>(await queryDated('https://services.arcgis.com/lQySeXwbBg53XWDi/arcgis/rest/services/building_permits/FeatureServer/0','IssuedDateDtm','PermitNum,Description,IssuedDateDtm,ExpiresDateDtm,PermitType,PermitTypeDesc,StatusCurrent,OriginalAddress1,ProjectName,ContractorCompanyName,EstProjectCost,HousingUnits',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Tempe',pt:ptOf(f.geometry),num:a.PermitNum,type:a.PermitTypeDesc||a.PermitType,status:a.StatusCurrent,date:a.IssuedDateDtm,dateLabel:'Issued',expires:a.ExpiresDateDtm,addr:a.OriginalAddress1,name:a.ProjectName,scope:a.Description,who:a.ContractorCompanyName,extra:[money0(a.EstProjectCost)&&'Est. cost '+money0(a.EstProjectCost),a.HousingUnits>0&&a.HousingUnits+' units'].filter(Boolean).join(' · ')}})},
 {city:'Chandler',sf:['PERMIT_NBR','PROJECT_NM','PRI_CNTRCT_BUS_NM','FULL_ADDR'],get:async(b,days,lim,q)=>(await queryDated('https://gis.chandleraz.gov/appsanonymous/rest/services/Tolemi/Building_Blocks/MapServer/0','CREATE_DT','PERMIT_NBR,CREATE_DT,PROJECT_NM,PERMIT_TYPE,B1_PER_TYPE,B1_PER_SUB_TYPE,PERMIT_STATUS,DETAIL_DESC,FULL_ADDR,FULL_ADDRESS,PRI_CNTRCT_BUS_NM,JOB_VALUE',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Chandler',pt:ptOf(f.geometry),num:a.PERMIT_NBR,type:a.PERMIT_TYPE||[a.B1_PER_TYPE,a.B1_PER_SUB_TYPE].filter(Boolean).join(' '),status:a.PERMIT_STATUS,date:a.CREATE_DT,dateLabel:'Opened',addr:a.FULL_ADDR||a.FULL_ADDRESS,name:a.PROJECT_NM,scope:a.DETAIL_DESC,who:a.PRI_CNTRCT_BUS_NM,extra:+a.JOB_VALUE>0?'Job value '+money0(+a.JOB_VALUE):''}})},
 {city:'Mesa',sf:['permit_number','contractor_name','property_address'],get:async(b,days,lim,q)=>{
   const where="issued_date >= '"+localISO(cutoffOf(days))+"T00:00:00' AND latitude between "+b.getSouth().toFixed(6)+' and '+b.getNorth().toFixed(6)+' AND longitude between '+b.getWest().toFixed(6)+' and '+b.getEast().toFixed(6);
   const qs=new URLSearchParams({'$where':q?q.where:where,'$order':'issued_date DESC','$limit':lim,'$select':'permit_number,property_address,issued_date,status,description_of_work,permit_type,type_of_work,job_value,contractor_name,latitude,longitude'});
   const rows=await getJSON('https://data.mesaaz.gov/resource/m2kk-w2hz.json?'+qs,'$jsonp');
   if(!Array.isArray(rows))throw new Error((rows&&rows.message)||'Mesa query error');
   return rows.map(r=>({city:'Mesa',pt:r.latitude&&r.longitude?[+r.latitude,+r.longitude]:null,num:r.permit_number,type:[r.type_of_work,r.permit_type].filter(Boolean).join(' · '),status:r.status,date:toMs(r.issued_date),dateLabel:'Issued',addr:r.property_address,scope:r.description_of_work,who:r.contractor_name,extra:+r.job_value>0?'Job value '+money0(+r.job_value):''}))}},
 // Peoria publishes a rolling year of permits (applications too; only issued ones have a date).
 {city:'Peoria',sf:['Permit_Number','Project_Name','Applicant_Contact_Organization','Project_Address'],get:async(b,days,lim,q)=>(await queryDated('https://gis.peoriaaz.gov/arcgis/rest/services/Accela/Peoria_Building_Permit_All/FeatureServer/3','IssDate','Permit_Number,Permit_Type,B1_PER_SUB_TYPE,Project_Status,IssDate,ExpDate,Project_Address,Project_Name,Project_Description,Applicant_Contact_Organization',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Peoria',pt:ptOf(f.geometry),num:a.Permit_Number,type:[a.Permit_Type,a.B1_PER_SUB_TYPE].filter(Boolean).join(' · '),status:a.Project_Status,date:a.IssDate,dateLabel:'Issued',expires:a.ExpDate,addr:a.Project_Address,name:a.Project_Name,scope:a.Project_Description,who:a.Applicant_Contact_Organization}})},
 // Gilbert's permits are a table with latitude/longitude columns; about half have no location and can't be mapped.
 {city:'Gilbert',sf:['PermitNumber','ProjectName','AddressFull'],get:async(b,days,lim,q)=>{
   const where="IssuedDate >= DATE '"+localISO(cutoffOf(days))+"' AND Latitude BETWEEN "+b.getSouth().toFixed(6)+' AND '+b.getNorth().toFixed(6)+' AND Longitude BETWEEN '+b.getWest().toFixed(6)+' AND '+b.getEast().toFixed(6);
   const d=await arc('https://maps.gilbertaz.gov/arcgis/rest/services/OD/Growth_Development_Tables_1/MapServer/3/query',{where:q?q.where:where,outFields:'PermitNumber,PermitType,WorkClass,PermitStatus,IssuedDate,FinalDate,AddressFull,ProjectName,PermitValuation,Latitude,Longitude',orderByFields:'IssuedDate DESC',resultRecordCount:lim,returnGeometry:false});
   return (d.features||[]).map(f=>{const a=f.attributes;return {city:'Gilbert',pt:[a.Latitude,a.Longitude],num:a.PermitNumber,type:a.PermitType+(a.WorkClass&&a.WorkClass!=='New'?' · '+a.WorkClass:''),status:a.PermitStatus,date:a.IssuedDate,dateLabel:'Issued',addr:a.AddressFull,name:a.ProjectName,extra:[a.FinalDate&&'Finaled '+fmtDate(a.FinalDate),a.PermitValuation>0&&'Valuation '+money0(a.PermitValuation)].filter(Boolean).join(' · ')}})}},
 // Scottsdale only maps building permits that belong to an active development case (mostly new construction).
 {city:'Scottsdale',sf:['permit_number','case_name','full_case_num'],get:async(b,days,lim,q)=>(await queryDated(SCOT_CDS+'/1','issuance_date','permit_number,type_desc,status_desc,issuance_date,full_case_num,case_name',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Scottsdale',pt:ptOf(f.geometry),num:a.permit_number,type:a.type_desc,status:a.status_desc,date:a.issuance_date,dateLabel:'Issued',name:a.case_name,extra:a.full_case_num?'Case '+a.full_case_num:''}})}
];

const CASE_SOURCES=[
 {city:'Phoenix',sf:['NAME','APARCEL_NAME','ADDRESS'],get:async(b,days,lim,q)=>{const fs=await queryDated('https://maps.phoenix.gov/pds/rest/services/ShapePHX/ShapePHX_Application_Points/MapServer/0','CREATED_DATE','ID,NAME,APPLICATION_TYPE,SUBTYPE,STATUS,CREATED_DATE,HEARING_DATE,ADDRESS,EXISTING_ZONING,PROPOSED_ZONING,APARCEL_NAME',env(b),days,lim,q);
   const seen=new Set();return fs.filter(f=>{const k=f.attributes.NAME+'|'+f.attributes.APPLICATION_TYPE+'|'+(f.geometry?f.geometry.x.toFixed(5):'');if(seen.has(k))return false;seen.add(k);return true})
   .map(f=>{const a=f.attributes;return {city:'Phoenix',pt:ptOf(f.geometry),num:a.NAME,type:(a.APPLICATION_TYPE||'Case')+(a.SUBTYPE?' ('+a.SUBTYPE+')':''),status:a.STATUS,dates:[['Filed',fmtDate(a.CREATED_DATE)],realDate(a.HEARING_DATE)&&['Hearing',fmtDate(a.HEARING_DATE)]],zoning:(a.EXISTING_ZONING||a.PROPOSED_ZONING)?(a.EXISTING_ZONING||'?')+' → '+(a.PROPOSED_ZONING||'?'):'',addr:a.ADDRESS,name:a.APARCEL_NAME,sfid:a.ID}})}},
 {city:'Mesa',sf:['Case','Site','Description'],get:async(b,days,lim,q)=>{const cy=cutoffOf(days).getFullYear();
   const fs=await arcArea('https://gis.mesaaz.gov/mesaaz/rest/services/Planning/PlanningCaseHistory/MapServer/0','Year,Case,Status,Site,Existing_Zoning,Request,Description,PZ_MeetingDate,CC_MeetingDate,CC_Decision,Hyperlink',b,'Year >= '+cy,lim,q);
   return fs.map(f=>{const a=f.attributes;return {city:'Mesa',pt:ptOf(f.geometry),rings:ringsToLatLngs(f.geometry),num:a.Case,type:a.Request||'Case',status:a.Status,dates:[a.PZ_MeetingDate&&['P&Z hearing',fmtDate(a.PZ_MeetingDate)],a.CC_MeetingDate&&['Council',fmtDate(a.CC_MeetingDate)+(a.CC_Decision?' · '+a.CC_Decision:'')]],zoning:a.Existing_Zoning?'Existing '+a.Existing_Zoning:'',addr:a.Site,name:a.Description,link:isLink(a.Hyperlink)?a.Hyperlink.trim():''}})}},
 {city:'Chandler',sf:['CASE','PROJECT_NAME','PROJECT_LOCATION'],get:async(b,days,lim,q)=>{const cy=cutoffOf(days).getFullYear();
   const fs=await arcArea('https://gis.chandleraz.gov/appsanonymous/rest/services/planning/interactive_planning_map/MapServer/2','CASE,PROJECT_NAME,PROJECT_LOCATION,REQUEST,STATUS,APPLICATION_TYPE,P_Z_DATE,CC_DATE,PROJECT_PDF_INFO',b,'1=1',lim,q);
   const seen=new Set();
   return fs.filter(f=>{const m=/(\d{2})-\d/.exec(f.attributes.CASE||'');const ok=m&&2000+(+m[1])>=cy;const k=f.attributes.CASE;if(!ok||seen.has(k))return false;seen.add(k);return true})
   .map(f=>{const a=f.attributes;return {city:'Chandler',pt:ptOf(f.geometry),rings:ringsToLatLngs(f.geometry),num:a.CASE,type:a.APPLICATION_TYPE||'Case',status:a.STATUS,dates:[a.P_Z_DATE&&['P&Z',a.P_Z_DATE],a.CC_DATE&&['Council',a.CC_DATE]],addr:a.PROJECT_LOCATION,name:a.PROJECT_NAME,scope:a.REQUEST,link:isLink(a.PROJECT_PDF_INFO)?a.PROJECT_PDF_INFO.trim():''}})}},
 // Scottsdale maps only its currently active cases.
 {city:'Scottsdale',sf:['case_number','case_name','applicant_name','location'],get:async(b,days,lim,q)=>(await queryDated(SCOT_CDS+'/0','submittal_date','case_number,case_name,case_type,status_description,case_description,location,submittal_date,applicant_name',env(b),days,lim,q))
   .map(f=>{const a=f.attributes;return {city:'Scottsdale',pt:ptOf(f.geometry),num:a.case_number,type:SCOT_TYPES[a.case_type]||a.case_type||'Case',status:a.status_description,dates:[['Submitted',fmtDate(a.submittal_date)]],addr:String(a.location||'').trim(),name:a.case_name,scope:a.case_description,who:a.applicant_name}})},
 {city:'Peoria',sf:['Case_Number','Case_Name','Project_Address'],get:async(b,days,lim,q)=>(await queryDated('https://gis.peoriaaz.gov/arcgis/rest/services/Accela/Peoria_Case_History/FeatureServer/1','StatusDate','Case_Number,Case_Type,Case_Name,Case_Description,Project_Address,Project_Location,CaseStatus,StatusDate,Next_Step_in_Process',env(b),days,lim,q))
   .map(f=>{const a=f.attributes,ad=/NOT VALID/i.test(a.Project_Address||'')?'':a.Project_Address;
     return {city:'Peoria',pt:ptOf(f.geometry),num:a.Case_Number,type:a.Case_Type||'Case',status:a.CaseStatus,dates:[['Status as of',fmtDate(a.StatusDate)]],addr:ad||a.Project_Location,name:a.Case_Name,scope:[a.Case_Description,a.Next_Step_in_Process&&'Next: '+a.Next_Step_in_Process].filter(Boolean).join(' ')}})},
 // Gilbert's "What's developing nearby" layer: current cases only, with no dates, so the time range doesn't apply.
 {city:'Gilbert',sf:['RefNum','Title'],get:async(b,days,lim,q)=>(await arcArea('https://maps.gilbertaz.gov/arcgis/rest/services/PZCasesPublic/FeatureServer/0','Title,Description,FeaCategory,RefNum',b,'1=1',lim,q))
   .map(f=>{const a=f.attributes,d=a.Description||'';
     return {city:'Gilbert',pt:ptOf(f.geometry),num:String(a.RefNum||'').trim()||a.Title,noPortal:!String(a.RefNum||'').trim(),type:gilbertField(d,'Project Type')||(a.FeaCategory==='Neighborhood Meeting'?'Neighborhood meeting':'Case'),status:a.FeaCategory,
       dates:[gilbertField(d,'Meeting Date and Time')&&['Meeting',gilbertField(d,'Meeting Date and Time')]],addr:gilbertField(d,'Site Location'),name:a.RefNum?a.Title:'',scope:gilbertField(d,'Description')}})}
];

const cityTag=c=>'<span style="color:'+CITY_COL[c]+'">'+esc(c)+'</span>';
// Each city's public records portal. Tapping a record number opens a search for it there
// and copies the number, so it can be pasted if the portal asks you to search again.
const ACA=base=>n=>base+'/Cap/GlobalSearchResults.aspx?QueryText='+encodeURIComponent(n);
// SHAPE PHX has no public search-by-URL, so open its home page; the number is copied for its search box.
const PORTAL={Phoenix:n=>'https://shapephx.phoenix.gov/s/',
  Tempe:ACA('https://epermits.tempe.gov/CitizenAccess'),Mesa:ACA('https://aca-prod.accela.com/MESA'),Chandler:ACA('https://aca-prod.accela.com/CHANDLER'),
  Peoria:ACA('https://devservices.peoriaaz.gov/devservices'),
  Gilbert:n=>'https://onestopshop.gilbertaz.gov/apps/selfservice#/search?m=1&fm=1&ps=10&pn=1&em=true&st='+encodeURIComponent(n),
  // Scottsdale has no search-by-URL; its Projects in Process page has a case-number search.
  Scottsdale:n=>'https://www.scottsdaleaz.gov/planning-development/projects-in-process'};
const PORTAL_NAME={Phoenix:'SHAPE PHX',Tempe:'Tempe Citizen Access',Mesa:'Mesa DIMES',Chandler:'Chandler Citizen Access',Peoria:'Peoria Citizen Access',Gilbert:'Gilbert One Stop Shop',Scottsdale:'Scottsdale Projects in Process'};
const lk=(href,html,copy)=>'<a class="lk" href="'+esc(href)+'" target="_blank" rel="noopener"'+(copy?' data-copy="'+esc(copy)+'"':'')+'>'+html+'</a>';
const mapsURL=(addr,city)=>'https://maps.apple.com/?q='+encodeURIComponent(addr+(city?', '+city+', AZ':''));
const assessorQ=q=>'https://mcassessor.maricopa.gov/mcs/?q='+encodeURIComponent(q);
const isSfid=id=>/^[A-Za-z0-9]{15,18}$/.test(String(id||''));
const recLink=(city,num,html,r)=>{if(!num||(r&&r.noPortal))return html;const n=String(num).trim();
  if(r&&r.legacy)return lk('https://apps-secure.phoenix.gov/PDD/Search/Permits',html,n);
  if(city==='Phoenix'&&r&&isSfid(r.sfid))return lk('https://shapephx.phoenix.gov/s/detail/'+r.sfid,html,n);
  return PORTAL[city]?lk(PORTAL[city](n),html,n):html};
const portalName=r=>r.legacy?'PDD Online':(PORTAL_NAME[r.city]||'city portal');
function permitHTML(p){
  return recLink(p.city,p.num,'<b>'+cityTag(p.city)+' · Permit '+esc(p.num)+'</b><div class="m">Open in '+esc(portalName(p))+'</div>',p)+
  '<div>'+esc(p.type||'')+'</div>'+
  '<div class="m">'+(p.status&&p.status!==(p.dateLabel||'Issued')?esc(p.status)+' · ':'')+esc(p.dateLabel||'Issued')+' '+fmtDate(p.date)+(p.expires?' · Expires '+fmtDate(p.expires):'')+'</div>'+
  (p.addr?lk(mapsURL(p.addr,p.city),esc(p.addr)):'')+(p.name?'<div>'+esc(String(p.name).trim())+'</div>':'')+
  (p.scope?'<div class="m">'+esc(p.scope)+'</div>':'')+(p.who?'<div class="m">'+esc(p.who)+'</div>':'')+(p.extra?'<div class="m">'+esc(p.extra)+'</div>':'')}
function caseHTML(c){
  return recLink(c.city,c.num,'<b>'+cityTag(c.city)+' · '+esc(c.num)+'</b>'+(c.noPortal?'':'<div class="m">Open in '+esc(portalName(c))+'</div>'),c)+
  '<div>'+esc(c.type||'Case')+'</div>'+
  '<div class="m">'+esc(c.status||'')+'</div>'+(c.who?'<div class="m">'+esc(c.who)+'</div>':'')+
  (c.dates||[]).filter(Boolean).map(d=>'<div class="m">'+esc(d[0])+': '+esc(d[1])+'</div>').join('')+
  (c.zoning?'<div>Zoning '+esc(c.zoning)+'</div>':'')+(c.addr?lk(mapsURL(c.addr,c.city),esc(c.addr)):'')+
  (c.name?(/^AP-\d+$/.test(String(c.name).trim())?recLink(c.city,c.name,'<span class="m">Address record '+esc(c.name)+'</span>'):'<div>'+esc(c.name)+'</div>'):'')+
  (c.scope?'<div class="m">'+esc(c.scope)+'</div>':'')+
  (c.link?lk(c.link,'<span style="color:var(--acc)">Case documents</span>'):'')}

// Ask every nearby city at once; collect results and the names of cities that failed.
async function gather(sources,b,days,lim){
  const use=sources.filter(s=>near(s.city,b));
  const rs=await Promise.allSettled(use.map(s=>s.get(b,days,lim)));
  const items=[],failed=[];rs.forEach((r,i)=>{if(r.status==='fulfilled')items.push(...r.value);else failed.push(use[i].city)});
  return {items,failed:[...new Set(failed)],asked:[...new Set(use.map(s=>s.city))]}}

const permitGroup=L.layerGroup();let permitReq=0;
// quiet: a pan or zoom. Then only say something new (a city whose data failed), not "nothing here" on every move;
// the legend already shows the count.
const permitWarned=new Set();
async function loadPermits(quiet){
  if(!map.hasLayer(permitGroup))return;const id=++permitReq;
  if(map.getZoom()<15){permitGroup.clearLayers();renderLegend();return}
  const b=map.getBounds();
  const {items,failed,asked}=await gather(PERMIT_SOURCES,b,+$('days').value,500);if(id!==permitReq)return;
  permitGroup.clearLayers();
  items.forEach(p=>{if(!p.pt)return;
    L.circleMarker(p.pt,{radius:7,color:'#111',weight:1.5,fillColor:catOf(p)[1],fillOpacity:.95}).bindPopup(permitHTML(p),{maxWidth:280}).addTo(permitGroup)});
  renderLegend(items,asked);
  const newFail=failed.filter(c=>!permitWarned.has(c));failed.forEach(c=>permitWarned.add(c));
  if(newFail.length||(failed.length&&!quiet))toast('Permit data didn'+"'"+'t load for '+failed.join(', '),4000);
  else if(quiet)return;
  else if(!asked.length)toast('No city permit data published for this area yet.',3500);
  else if(!items.length)toast('No permits in this view for that time range.')}
function renderLegend(items,asked){const L2=$('legend');
  if(!items){L2.innerHTML=map.getZoom()<15?'<span>Zoom in to load permits.</span>':'';return}
  const cats=new Map();items.forEach(p=>{const c=catOf(p);cats.set(c[0],c[1])});
  L2.innerHTML='<span>Permits'+(asked&&asked.length?' ('+esc(asked.join(', '))+')':'')+':</span>'+[...cats].map(([n,c])=>'<span><i style="background:'+c+'"></i>'+esc(n)+'</span>').join('')}

const caseGroup=L.layerGroup();let caseReq=0;
const proposedZoning=new ExportLayer(PHX_PLAN,'2',{opacity:.6,minZoom:12,z:4});
const caseIcon=col=>L.divIcon({className:'',html:'<div class="case" style="background:'+col+'"></div>',iconSize:[13,13],iconAnchor:[7,7]});
const caseWarned=new Set();
async function loadCases(quiet){
  if(!map.hasLayer(caseGroup))return;const id=++caseReq;
  if(map.getZoom()<14){caseGroup.clearLayers();$('legend2').innerHTML='<span>Zoom in to load zoning cases.</span>';return}
  const b=map.getBounds();
  const {items,failed,asked}=await gather(CASE_SOURCES,b,+$('days').value,500);if(id!==caseReq)return;
  caseGroup.clearLayers();
  items.forEach(c=>{const col=CITY_COL[c.city];
    if(c.rings&&c.rings.length)L.polygon(c.rings,{color:col,weight:2,dashArray:'6 4',fillColor:col,fillOpacity:.08,interactive:false}).addTo(caseGroup);
    if(c.pt)L.marker(c.pt,{icon:caseIcon(col)}).bindPopup(caseHTML(c),{maxWidth:280}).addTo(caseGroup)});
  const cities=[...new Set(items.map(c=>c.city))];
  $('legend2').innerHTML=asked.length?'<span>Cases:</span>'+(cities.length?cities.map(t=>'<span><i class="case" style="background:'+CITY_COL[t]+';width:9px;height:9px;border-width:1px"></i>'+esc(t)+'</span>').join(''):'<span>none in this view</span>'):'<span>No zoning case data published for this area yet.</span>';
  const newFail=failed.filter(c=>!caseWarned.has(c));failed.forEach(c=>caseWarned.add(c));
  if(newFail.length||(failed.length&&!quiet))toast('Zoning case data didn'+"'"+'t load for '+failed.join(', '),4000)}

