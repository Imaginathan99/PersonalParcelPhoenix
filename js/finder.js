/* Lot finder. */
/* ---------- lot finder: filter the parcels on screen by use, size, zoning, owner, mailing address and time since the last deed ---------- */
// Vacant = Assessor use code 00xx (the first two digits are the property type, per the Assessor's glossary; 99.7% of 00xx parcels are legal class 2.R and none has living space).
const F_FIELDS='APN,APN_DASH,OWNER_NAME,MAIL_ADDR1,MAIL_CITY,MAIL_STATE,MAIL_ZIP,MAIL_CNTRY,PHYSICAL_ADDRESS,PHYSICAL_STREET_NUM,PHYSICAL_STREET_NAME,PHYSICAL_ZIP,LAND_SIZE,LIVING_SPACE,PUC,DEED_DATE,CITY_ZONING,JURISDICTION,LATITUDE,LONGITUDE,FLOOR';
const F_MAX=3000,F_PAGE=1000;
const OWN_GOV=/\b(CITY OF|TOWN OF|STATE OF|COUNTY|UNITED STATES|USA|U S A|SCHOOL DIST(RICT)?|FLOOD CONTROL|SALT RIVER (PROJECT|VALLEY)|HOUSING AUTHORITY|BOARD OF REGENTS|STATE LAND|DEPT|DEPARTMENT|INDIAN COMMUNITY|BUREAU)\b/;
const OWN_CO=/\b(LLC|L L C|INC|CORP|CORPORATION|COMPANY|CO|LP|LLP|LTD|LLLP|PARTNERSHIP|PARTNERS|HOLDINGS?|PROPERTIES|INVESTMENTS?|VENTURES|GROUP|ENTERPRISES|ASSOCIATION|ASSN|HOA|BANK|FUND|REIT|CHURCH|BISHOP|LDS|DIOCESE|PARISH|TEMPLE|CONGREGATION|MINISTRIES|FOUNDATION|SCHOOL|ACADEMY|UNIVERSITY|COLLEGE|HOSPITAL|CLUB|HUMANITY|MISSION|IGLESIA|CENTRO|CRISTIAN[OA]|HOSPITALITY|DBA|MOTEL|HOTEL|BK|NATL|AUTHORITY|DISTRICT|SERVICES?|SOCIETY|COUNCIL|CENTER|INSTITUTE|PROJECT|PARTNERSHIP|ESTATES|LAND|FARMS?|RANCH|ACQUISITIONS?|MANAGEMENT|RESIDENTIAL|COMMERCIAL|PLAZA|APARTMENTS|DEVELOPMENT|HOMES|BUILDERS|REALTY|CAPITAL|EQUITIES)\b/;
const OWN_TR=/\b(TRUST|TR|TRS|TRUSTEE|TRUSTEES|REVOCABLE|LIVING TR)\b/;
const ownType=n=>{n=String(n||'').toUpperCase().replace(/[.,]/g,' ');return OWN_GOV.test(n)?'gov':OWN_TR.test(n)?'trust':OWN_CO.test(n)?'co':n.trim()?'person':''};
const OWN_LBL={gov:'Government',trust:'Trust',co:'Company or organization',person:'Person'};
const outOfState=a=>{const st=String(a.MAIL_STATE||'').trim().toUpperCase(),cn=String(a.MAIL_CNTRY||'').trim().toUpperCase();return st?st!=='AZ':!!cn&&!/^(US|USA|UNITED STATES)$/.test(cn)};
// The owner's mail goes somewhere other than the lot: different street number or street name, or no site address at all.
const absentee=a=>{const m=String(a.MAIL_ADDR1||'').toUpperCase().replace(/\s+/g,' ').trim(),num=String(a.PHYSICAL_STREET_NUM||'').trim(),nm=String(a.PHYSICAL_STREET_NAME||'').toUpperCase().trim();
  if(!num||!nm)return true;return !(m.startsWith(num+' ')&&m.includes(nm))||(a.PHYSICAL_ZIP&&a.MAIL_ZIP&&String(a.MAIL_ZIP).slice(0,5)!==String(a.PHYSICAL_ZIP).slice(0,5))};
const zNorm=s=>String(s||'').toUpperCase().replace(/\s+/g,'');
const fLayer=L.layerGroup().addTo(map);let fRes=null,fBusy=false;
function centerOf(f){const a=f.attributes;if(+a.LATITUDE&&+a.LONGITUDE)return [+a.LATITUDE,+a.LONGITUDE];
  const r=ringsToLatLngs(f.geometry)[0]||[];if(!r.length)return null;let y=0,x=0;r.forEach(p=>{y+=p[0];x+=p[1]});return [y/r.length,x/r.length]}
// City zoning polygons covering the view, from each city's own zoning map (Phoenix layer 9 and the five cities in CITY_ZONE).
async function zonesInView(b){
  const srcs=[{city:'Phoenix',url:PHX_PLAN+'/9',field:'ZONING'},...Object.values(CITY_ZONE).map(C=>({city:C.city,url:C.url,field:C.field}))];
  const rs=await Promise.allSettled(srcs.map(s=>withTimeout(arc(s.url+'/query',{geometry:env(b),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',
      outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6,maxAllowableOffset:0.000005}),20000)
    .then(d=>(d.features||[]).map(f=>{const at={};for(const k in f.attributes)at[k.split('.').pop()]=f.attributes[k];
      return {city:s.city,raw:String(at[s.field]||at.LABEL1||'').trim(),rings:ringsToLatLngs(f.geometry)}}))));
  const out=[];let failed=[];rs.forEach((r,i)=>{if(r.status==='fulfilled')out.push(...r.value);else failed.push(srcs[i].city)});return {zones:out,failed}}
function fWhere(){const w=[];const use=$('fUse').value,mn=numV($('fMin').value),mx=numV($('fMax').value),yrs=+$('fYrs').value;
  if(use==='vacant')w.push("PUC LIKE '00%'");else if(use==='notvacant')w.push("PUC NOT LIKE '00%'");
  if(mn)w.push('LAND_SIZE>='+mn);if(mx)w.push('LAND_SIZE<='+mx);
  if(yrs){const d=new Date();d.setFullYear(d.getFullYear()-yrs);w.push("DEED_DATE<=DATE '"+localISO(d)+"'")}
  return w.length?w.join(' AND '):'1=1'}
async function findLots(){if(fBusy)return;
  const out=$('fOut');if(map.getZoom()<14){out.innerHTML='<b>Zoom in closer</b> (a few square miles at most), then search again.';return}
  fBusy=true;fLayer.clearLayers();$('fList').innerHTML='';fRes=null;out.textContent='Searching the parcels on screen…';
  try{const b=map.getBounds(),where=fWhere();
    const feats=await arcAll(PARCELS+'/query',{where,geometry:env(b),geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:F_FIELDS,
        returnGeometry:true,outSR:4326,geometryPrecision:6,orderByFields:'OBJECTID'},F_MAX,F_PAGE);
    const capped=feats.length>=F_MAX;
    const own=$('fOwn').value,mail=$('fMail').value,under=$('fUnder').value,zq=$('fZone').value.split(/[,;]/).map(zNorm).filter(Boolean);
    let list=feats.filter(f=>{const a=f.attributes;
      if(own&&ownType(a.OWNER_NAME)!==own)return false;
      if(mail==='out'&&!outOfState(a))return false;if(mail==='away'&&!absentee(a))return false;return true});
    // Zoning: look it up from the city maps when asked for, or when the list is short enough to show it.
    let zfail=[];
    // A small house only needs the Assessor's numbers, so drop the rest before the zoning lookup.
    if(under==='small')list=list.filter(f=>{const s=houseShare(f.attributes);return s!=null&&s<SMALL_HOUSE});
    if(zq.length||list.length<=400||under==='split'||under==='either'){out.textContent='Matching zoning from the city maps…';
      const {zones,failed}=await zonesInView(b);zfail=failed;
      list.forEach(f=>{const a=f.attributes,c=centerOf(f),z=c&&zones.find(z=>pip(c,z.rings));
        const asr=String(a.CITY_ZONING||'').trim();f.zone=z?{city:z.city,raw:z.raw}:asr&&!/CONTACT/i.test(asr)?{city:'Assessor',raw:asr}:null;
        // Lots the area allows, for single-family districts with a table (planned developments have their own rules).
        const std=stdFor(f.zone,a);f.lots=std&&std.sf&&!/\b(PAD|PCD|PUD|PD)\b/i.test(f.zone.raw)&&+a.LAND_SIZE?lotsByArea(std,+a.LAND_SIZE):null;if(!isFinite(f.lots))f.lots=null});
      if(zq.length)list=list.filter(f=>f.zone&&zq.some(q=>zNorm(f.zone.raw).startsWith(q)))}
    if(under==='split')list=list.filter(f=>f.lots>=2);
    if(under==='either')list=list.filter(f=>{const s=houseShare(f.attributes);return f.lots>=2||(s!=null&&s<SMALL_HOUSE)});
    // One row per parcel; stacked condo floors share a footprint, so keep the ground floor.
    const seen=new Set();list=list.filter(f=>{const k=f.attributes.APN;if(seen.has(k))return false;seen.add(k);return true});
    list.sort((x,y)=>(+y.attributes.LAND_SIZE||0)-(+x.attributes.LAND_SIZE||0));
    fRes={list,where,at:new Date()};
    list.forEach((f,i)=>L.polygon(ringsToLatLngs(f.geometry),{color:'#ff9f0a',weight:2,fillColor:'#ff9f0a',fillOpacity:.28}).on('click',e=>{L.DomEvent.stop(e);fOpen(i)}).addTo(fLayer));
    const tot=list.reduce((s,f)=>s+(+f.attributes.LAND_SIZE||0),0);
    out.innerHTML='<b>'+list.length.toLocaleString('en-US')+' lot'+(list.length===1?'':'s')+'</b> match'+(list.length===1?'es':'')+(list.length?' · '+Math.round(tot).toLocaleString('en-US')+' sf in all':'')+
      (capped?'<br><b style="color:#ff8a65">Only the first '+F_MAX.toLocaleString('en-US')+' parcels on screen were checked. Zoom in for a complete search.</b>':'')+
      (zfail.length?'<br><span class="m">Zoning map didn'+"'"+'t answer for '+esc(zfail.join(', '))+'; those lots use the Assessor'+"'"+'s zoning field.</span>':'')+
      (list.length?'<br><span class="m">Orange on the map. Tap a lot to open it.</span>':'');
    $('fList').innerHTML=list.slice(0,150).map((f,i)=>'<button class="sale" data-i="'+i+'">'+fRow(f)+'</button>').join('')+(list.length>150?'<div class="empty" style="padding:10px 0">'+(list.length-150)+' more on the map and in the CSV.</div>':'')}
  catch(e){out.textContent='Search failed: '+e.message}
  finally{fBusy=false}}
const yrsSince=t=>t?((Date.now()-t)/31557600000):null;
function fRow(f){const a=f.attributes,y=yrsSince(a.DEED_DATE),ot=ownType(a.OWNER_NAME);
  return '<b>'+esc(String(a.PHYSICAL_ADDRESS||'No site address').replace(/\s+/g,' '))+'</b> <span class="m">· '+esc(a.APN_DASH||a.APN)+'</span><br>'+
    (a.LAND_SIZE?Math.round(a.LAND_SIZE).toLocaleString('en-US')+' sf · '+(a.LAND_SIZE/43560).toFixed(2)+' ac':'Size not listed')+
    (f.zone?' · '+esc(f.zone.raw)+(f.zone.city==='Assessor'?' (Assessor)':''):'')+(String(a.PUC||'').startsWith('00')?' · vacant':'')+
    (houseShare(a)!=null?' · house '+Math.round(livingSf(a)).toLocaleString('en-US')+' sf ('+Math.round(houseShare(a)*100)+'% of lot)':'')+(f.lots>=2?' · '+f.lots+' lots by area':'')+
    '<br><span class="m">'+esc(a.OWNER_NAME||'Owner not listed')+(ot?' · '+OWN_LBL[ot].toLowerCase():'')+(outOfState(a)?' · mails to '+esc(a.MAIL_STATE||a.MAIL_CNTRY):'')+(y!=null?' · deed '+(y<1?'this year':Math.floor(y)+' yr ago'):'')+'</span>'}
async function fOpen(i){const f=fRes&&fRes.list[i];if(!f)return;
  try{const d=await arc(PARCELS+'/query',{where:"APN = '"+String(f.attributes.APN).replace(/'/g,"''")+"'",outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6});
    const g=(d.features||[])[0];if(g)showParcel(g,true);else toast('Parcel not found')}catch(e){toast('Couldn'+"'"+'t open the parcel: '+e.message)}}
$('findBtn').addEventListener('click',()=>{if($('find').classList.contains('open')){closeSheets();return}if(mode)setMode(mode);openSheet('find')});
$('fGo').addEventListener('click',findLots);
$('fList').addEventListener('click',e=>{const b=e.target.closest('.sale');if(b)fOpen(+b.dataset.i)});
$('fClear').addEventListener('click',()=>{fLayer.clearLayers();fRes=null;$('fList').innerHTML='';$('fOut').textContent=''});
$('fSel').addEventListener('click',()=>{if(!fRes||!fRes.list.length){toast('Search first');return}
  const L0=fRes.list.slice(0,400);closeSheets();clearSel();if(mode!=='multi')setMode('multi');picked=[];
  L0.forEach(f=>picked.push({key:f.attributes.APN,f,rings:ringsToLatLngs(f.geometry)}));drawPicked();
  toast((fRes.list.length>400?'First 400 of '+fRes.list.length+' lots':L0.length+' lots')+' selected. Tap Owners for a mailing list.',4500)});
$('fCSV').addEventListener('click',()=>{if(!fRes||!fRes.list.length){toast('Search first');return}
  const head=['APN','Site address','Lot size (sf)','Acres','Zoning','Zoning source','Use code','Vacant','Living area (sf)','Living area / lot','Lots by area','Owner','Owner type','Mail address','Mail city','Mail state','Mail ZIP','Out of state','Mail differs from site','Last deed','Latitude','Longitude'];
  const rows=fRes.list.map(f=>{const a=f.attributes,c=centerOf(f);return [a.APN_DASH||a.APN,String(a.PHYSICAL_ADDRESS||'').replace(/\s+/g,' ').trim(),a.LAND_SIZE?Math.round(a.LAND_SIZE):'',a.LAND_SIZE?(a.LAND_SIZE/43560).toFixed(3):'',
    f.zone?f.zone.raw:'',f.zone?f.zone.city:'',a.PUC,String(a.PUC||'').startsWith('00')?'yes':'',livingSf(a)||'',houseShare(a)!=null?houseShare(a).toFixed(3):'',f.lots!=null?f.lots:'',a.OWNER_NAME,OWN_LBL[ownType(a.OWNER_NAME)]||'',a.MAIL_ADDR1,a.MAIL_CITY,a.MAIL_STATE,a.MAIL_ZIP,
    outOfState(a)?'yes':'',absentee(a)?'yes':'',a.DEED_DATE?localISO(new Date(a.DEED_DATE)):'',c?c[0].toFixed(6):'',c?c[1].toFixed(6):'']});
  const csv=[head,...rows].map(r=>r.map(csvQ).join(',')).join('\r\n')+'\r\n';
  offerFile(new Blob(['﻿'+csv],{type:'text/csv'}),'lots-'+localISO(new Date())+'.csv',$('fOut'))});

