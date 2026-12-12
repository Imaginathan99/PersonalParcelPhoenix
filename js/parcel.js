/* Selecting a parcel and filling in its sheet. */
/* ---------- parcel selection ---------- */
let sel=null,selFeature=null,parcelRecs={};function clearSel(){if(sel){map.removeLayer(sel);sel=null}selFeature=null;sbGroup.clearLayers();sbPlan=null;clearSketch()}
function distRings(pt,rings){if(pip(pt,rings))return 0;const k=Math.cos(pt[0]*Math.PI/180),M=111320;let best=Infinity;
  for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const ax=(r[j][1]-pt[1])*M*k,ay=(r[j][0]-pt[0])*M,bx=(r[i][1]-pt[1])*M*k,by=(r[i][0]-pt[0])*M;
    const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,x=ax+t*dx,y=ay+t*dy;best=Math.min(best,Math.hypot(x,y))}return best}
const ON_M=8,NEAR_M=40;
function pip(pt,rings){let ins=false;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const [yi,xi]=r[i],[yj,xj]=r[j];if(((yi>pt[0])!==(yj>pt[0]))&&(pt[1]<(xj-xi)*(pt[0]-yi)/(yj-yi)+xi))ins=!ins}return ins}
const money=v=>{const n=parseFloat(String(v||'').replace(/[^0-9.]/g,''));return isFinite(n)&&n>0?'$'+n.toLocaleString('en-US',{maximumFractionDigits:0}):'—'};
/* Values: the Assessor's current and prior tax-year values, legal class (A.R.S. 42-12001 to 12009) and the Treasurer's tax bill */
const LC_NAME={1:'commercial / industrial',2:'agricultural or vacant',3:'owner-occupied home',4:'rental or second home',5:'railroad and airline',6:'special (historic, enterprise and others)',7:'historic commercial',8:'historic rental home',9:'improvements on government land'};
const numV=v=>{const n=parseFloat(String(v||'').replace(/[^0-9.-]/g,''));return isFinite(n)?n:null};
const lcTxt=v=>{v=String(v||'').trim();if(!v)return '—';const k=parseInt(v,10);return esc(v)+(LC_NAME[k]?' · '+LC_NAME[k]:'')};
const treasURL=a=>'https://treasurer.maricopa.gov/PropertyTaxInformation/?parcel='+encodeURIComponent(String(a.APN||a.APN_DASH||'').replace(/[^0-9A-Za-z]/g,''));
const svURL=c=>'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+c.lat.toFixed(6)+','+c.lng.toFixed(6);
function valuesHTML(a,asrURL){
  const ch=(cur,prev)=>{const x=numV(cur),y=numV(prev);if(x==null||y==null||!y)return '';const p=(x-y)/y*100;return Math.abs(p)<.05?'<span class="m">no change</span>':'<span class="'+(p>0?'up':'dn')+'">'+(p>0?'+':'')+p.toFixed(1)+'%</span>'};
  const yc=val(a.TAX_YR_CUR),yp=val(a.TAX_YR_PREV);
  return '<h3>Values &amp; taxes</h3><table class="vt"><tr><th></th><th>'+yp+'</th><th>'+yc+'</th><th></th></tr>'+
    '<tr><td>Full cash value</td><td>'+money(a.FCV_PREV)+'</td><td>'+money(a.FCV_CUR)+'</td><td>'+ch(a.FCV_CUR,a.FCV_PREV)+'</td></tr>'+
    '<tr><td>Limited value</td><td>'+money(a.LPV_PREV)+'</td><td>'+money(a.LPV_CUR)+'</td><td>'+ch(a.LPV_CUR,a.LPV_PREV)+'</td></tr>'+
    '<tr><td>Legal class</td><td colspan="2">'+(String(a.LC_CUR||'').trim()===String(a.LC_PREV||'').trim()?lcTxt(a.LC_CUR):lcTxt(a.LC_PREV)+' → '+lcTxt(a.LC_CUR))+'</td><td></td></tr></table>'+
    '<div class="sub"><b>Property tax estimate</b><br><span id="taxZ">Looking up the tax area…</span></div>'+
    '<div class="sub">Property tax is figured on the limited value, which can grow at most 5% a year (Ariz. Const. art. IX §19). '+lk(asrURL,'Assessor record')+' · '+lk(treasURL(a),'Treasurer: tax due and paid')+'. The Assessor'+"'"+'s map carries only these two years.</div>'}
// Share a link that opens this parcel (?apn=) through the iOS share sheet, or copy it.
async function shareParcel(a){
  const apn=String(a.APN||'').replace(/[^0-9A-Za-z]/g,''),url=location.origin+location.pathname+'?apn='+apn,title=(a.PHYSICAL_ADDRESS||'Parcel '+(a.APN_DASH||apn)).trim();
  if(navigator.share){try{await navigator.share({title,text:title+' · APN '+(a.APN_DASH||apn),url});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){toast(url)}}
const val=v=>(v==null||String(v).trim()==='')?'—':esc(String(v).trim());
// Maricopa County Recorder. The plat search lists every map recorded at a book and page.
// A deed has no stable public link of its own, so search the owner's name on the day it was recorded;
// the deed's number shows in the list and opens a free preview.
const REC='https://recorder.maricopa.gov/recording/';
const platURL=a=>{const b=parseInt(a.MCR_BOOK,10),p=parseInt(a.MCR_PAGE,10);return b>0&&p>0?REC+'map-results.html?book='+b+'&page='+p:''};
const recNum=n=>{n=String(n||'').trim();return /^\d{11}$/.test(n)?n.slice(0,4)+'-'+n.slice(4):''};
function deedURL(a){const n=recNum(a.DEED_NUMBER),d=+a.DEED_DATE,o=String(a.OWNER_NAME||'').split('/')[0].trim();
  if(!n||!(d>0)||!o)return '';const day=new Date(d).toISOString().slice(0,10);
  return REC+'document-search-results.html?'+new URLSearchParams({businessNames:o,beginDate:day,endDate:day})}

/* Parcel sheet layout: key-fact tiles, folding sections with a one-line summary, and icons for the action row */
const ICON={dir:'<svg viewBox="0 0 24 24"><path d="M21.7 11.3 12.7 2.3a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5z"/></svg>',
  share:'<svg viewBox="0 0 24 24"><path d="M12 2.6 7.3 7.3l1.4 1.4L11 6.4V15h2V6.4l2.3 2.3 1.4-1.4zM5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10h-3v2h1v8H7v-8h1v-2z"/></svg>',
  more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>'};
const shortMoney=n=>n==null||!isFinite(n)?'—':n>=1e6?'$'+(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e4?'$'+Math.round(n/1e3)+'K':'$'+Math.round(n).toLocaleString('en-US');
// Gray placeholder bars while a lookup runs, in place of "…" and "Loading…".
const SK='<span class="skel"></span>',SK_W='<span class="skel w"></span>',SK_LINES='<div class="skels"><span class="skel"></span><span class="skel"></span><span class="skel s"></span></div>';
const fact=(big,small,id)=>'<div class="fact"><b'+(id?' id="'+id+'" class="wait"':'')+'>'+big+'</b><span>'+small+'</span></div>';
// Which sections are open is remembered on this device, so the parts you read stay open from parcel to parcel.
const SEC_KEY='pm-sections',secOpen=(()=>{try{return JSON.parse(localStorage.getItem(SEC_KEY))||{prop:1}}catch(e){return {prop:1}}})();
const sec=(id,title,body,sum)=>'<details class="sec" id="sec-'+id+'" data-sec="'+id+'"'+(secOpen[id]?' open':'')+'><summary><span class="st">'+title+'</span><span class="ss" id="sum-'+id+'">'+(sum||'')+'</span></summary>'+body+'</details>';
const src=t=>'<div class="src">'+t+'</div>';
// Tap a plain value on the parcel sheet (a fact tile, a row without a link, the APN) to copy it.
document.addEventListener('click',async e=>{const el=e.target.closest('#infoBody .fact,#infoBody dd,#infoBody .cp');
  if(!el||e.target.closest('a,button,input,select,textarea,summary')||el.querySelector('.skel'))return;
  const t=(el.dataset.copy||(el.classList.contains('fact')?el.querySelector('b').textContent:el.textContent)).replace(/\s+/g,' ').trim();if(!t||t==='—')return;
  el.classList.add('copied');setTimeout(()=>el.classList.remove('copied'),600);
  try{await navigator.clipboard.writeText(t);toast('Copied: '+(t.length>40?t.slice(0,40)+'…':t))}catch(err){toast(t)}});
const setSum=(id,txt)=>{const el=$('sum-'+id);if(el)el.textContent=txt||''};
const setFact=(id,txt)=>{const el=$(id);if(el){el.textContent=txt;el.classList.remove('wait')}};
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.sec'))return;
  secOpen[d.dataset.sec]=d.open?1:0;try{localStorage.setItem(SEC_KEY,JSON.stringify(secOpen))}catch(err){}},true);
// Keep the summaries and the long-answer layout in step with whatever the lookups write into the sheet.
let sheetObs=null;
function watchSheet(){if(sheetObs)sheetObs.disconnect();const body=$('infoBody');
  const run=()=>{sheetObs.disconnect();
    body.querySelectorAll('dd').forEach(dd=>{const long=dd.textContent.length>60;dd.classList.toggle('long',long);const dt=dd.previousElementSibling;if(dt&&dt.tagName==='DT')dt.classList.toggle('long',long)});
    const count=(id,one,many,none)=>{const box=$(id);if(!box||box.querySelector('.skel'))return;
      const on=box.querySelectorAll(':scope>.permit,:scope>.sale').length,nr=box.querySelectorAll('.near .permit,.near .sale').length;
      setSum(id==='pSales'?'sales':id==='pCases'?'cases':'permits',on+nr?(on?on+' '+(on===1?one:many):none)+(nr?' · '+nr+' nearby':''):box.classList.contains('empty')?none:'')};
    count('pSales','sale','sales','None');count('pCases','case','cases','None here');count('pPermits','permit','permits','None here');
    const sb=$('saveBtn'),ph=body.querySelectorAll('#pNotes .thumb').length,note=($('noteTxt')||{}).value;
    setSum('notes',[sb&&sb.getAttribute('aria-pressed')==='true'?'Saved':'',note?'Note':'',ph?ph+' photo'+(ph>1?'s':''):''].filter(Boolean).join(' · ')||'Not saved');
    const bd=body.querySelector('#bHere dd');if(bd)setSum('build',bd.textContent.split(/\.\s|;|\(/)[0].trim());
    sheetObs.observe(body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']})};
  sheetObs=new MutationObserver(()=>{clearTimeout(watchSheet.t);watchSheet.t=setTimeout(run,60)});run()}

/* SHAPE PHX address page lookup, from data/shape/*.json (built by tools/build-shape-index.ps1 from the portal's sitemap) */
const shapeShards={};
const slugPart=v=>String(v||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function shapeAddressId(a){
  const num=slugPart(a.PHYSICAL_STREET_NUM),dir=slugPart(a.PHYSICAL_STREET_DIR),name=slugPart(a.PHYSICAL_STREET_NAME);
  if(!num||!name)return null;
  const street=[dir,name,slugPart(a.PHYSICAL_STREET_TYPE),slugPart(a.PHYSICAL_STREET_POSTDIR)].filter(Boolean).join('-');
  const key=(name.split('-')[0]+'__').slice(0,2);
  try{if(!shapeShards[key])shapeShards[key]=fetch('data/shape/'+key+'.json').then(r=>r.ok?r.json():{});
    const s=await shapeShards[key];
    // Exact street first; otherwise the same direction + name with a different street type (e.g. AVE vs AV).
    let v=s[street]&&s[street][num];
    if(!v){const stem=[dir,name].filter(Boolean).join('-')+'-';for(const k in s)if(k.startsWith(stem)&&s[k][num]){v=s[k][num];break}}
    return v?(v[0]==='!'?v.slice(1):'a4i8y000000'+v):null}
  catch(e){delete shapeShards[key];return null}}

async function showParcel(feature,fly){
  const a=feature.attributes,rings=ringsToLatLngs(feature.geometry);clearSel();selFeature=feature;
  sel=L.polygon(rings,{color:'#ff3d7f',weight:3,fillColor:'#ff3d7f',fillOpacity:.12,interactive:false}).addTo(map);
  if(fly)map.flyToBounds(sel.getBounds(),WIDE.matches?{maxZoom:19,paddingTopLeft:[430,70],paddingBottomRight:[80,20],duration:1.1}:{maxZoom:19,paddingBottomRight:[0,window.innerHeight*.6],duration:1.1});
  const apn=a.APN_DASH||a.APN||'';const c=sel.getBounds().getCenter(),c0=c;
  const acres=a.LAND_SIZE?(a.LAND_SIZE/43560):null;const asrURL='https://mcassessor.maricopa.gov/mcs/?q='+encodeURIComponent(a.APN||apn)+'&mod=pd';
  $('infoBody').innerHTML='<div class="sh"><h2>'+(a.PHYSICAL_ADDRESS?lk(mapsURL(a.PHYSICAL_ADDRESS),val(a.PHYSICAL_ADDRESS)):'No site address')+'</h2><button class="x" data-close="info" aria-label="Close">×</button></div>'+
   '<div class="sub"><span class="cp" data-copy="'+esc(apn)+'">APN '+esc(apn)+'</span>'+(a.JURISDICTION?' · '+esc(a.JURISDICTION):'')+'</div>'+
   // At a glance: the four facts people look for first. Zoning and tax fill in when their lookups return.
   '<div class="facts">'+fact(acres==null?'—':acres>=.1?acres.toFixed(2)+' ac':Math.round(a.LAND_SIZE).toLocaleString('en-US'),acres!=null&&acres>=.1?Math.round(a.LAND_SIZE).toLocaleString('en-US')+' sf lot':'Lot, sq ft',0)+
     fact(SK,'Zoning','tZone')+fact(shortMoney(numV(a.FCV_CUR)),'Value '+val(a.TAX_YR_CUR),0)+fact(SK,'Tax a year','tTax')+'</div>'+
   '<div class="acts"><button class="btn" id="saveBtn" aria-pressed="false"><i>☆</i>Save</button>'+
     '<a class="btn" href="https://maps.apple.com/?daddr='+c.lat.toFixed(6)+','+c.lng.toFixed(6)+'"><i>'+ICON.dir+'</i>Directions</a>'+
     '<button class="btn" id="shareBtn"><i>'+ICON.share+'</i>Share</button>'+
     '<button class="btn" id="moreBtn" aria-expanded="false" aria-controls="moreRow"><i>'+ICON.more+'</i>More</button></div>'+
   '<div id="moreRow" class="row" hidden>'+(/PHOENIX/i.test(a.JURISDICTION||'')?'<button class="btn" id="entBtn" style="border-color:var(--acc)">Entitlement path ›</button>':'')+
     '<a class="btn" href="'+asrURL+'" target="_blank" rel="noopener">Assessor record</a><a class="btn" href="'+treasURL(a)+'" target="_blank" rel="noopener">Tax bill</a>'+
     '<a class="btn" href="'+svURL(c)+'" target="_blank" rel="noopener">Street View</a><button class="btn" id="copyApn">Copy APN</button><button class="btn" id="chkBtn">Checklist</button></div>'+
   sec('prop','Property','<dl><dt>Owner</dt><dd>'+(a.OWNER_NAME?lk(assessorQ(a.OWNER_NAME),val(a.OWNER_NAME)):'—')+'</dd>'+
   '<dt>Zoning (Assessor)</dt><dd>'+val(a.CITY_ZONING)+'</dd>'+
   '<dt>Zoning (city)</dt><dd id="phxZ">'+SK_W+'</dd>'+
   '<dt>Middle housing</dt><dd id="mhZ">'+SK_W+'</dd>'+
   '<dt>Flood zone (FEMA)</dt><dd id="fldZ">'+SK_W+'</dd>'+
   '<dt>Overlays</dt><dd id="ovZ">'+SK_W+'</dd>'+
   '<dt>Fissures &amp; slope</dt><dd id="hzZ">'+SK_W+'</dd>'+
   '<dt>Lot size</dt><dd>'+(a.LAND_SIZE?Math.round(a.LAND_SIZE).toLocaleString()+' sf · '+acres.toFixed(2)+' ac':'—')+'</dd>'+
   '<dt>Year built</dt><dd>'+val(a.CONST_YEAR)+'</dd>'+
   '<dt>Living area</dt><dd>'+(a.LIVING_SPACE?esc(a.LIVING_SPACE)+' sf':'—')+'</dd>'+
   '<dt>Use code</dt><dd>'+val(a.PUC)+'</dd>'+
   '<dt>Subdivision</dt><dd>'+(a.SUBNAME?lk(assessorQ(a.SUBNAME),val(a.SUBNAME)+(a.LOT_NUM?' · Lot '+esc(a.LOT_NUM):'')):'—')+'</dd>'+
   (platURL(a)?'<dt>Recorded plat</dt><dd id="platLk">'+lk(platURL(a),'Book '+parseInt(a.MCR_BOOK,10)+', page '+parseInt(a.MCR_PAGE,10))+' <span class="m">· shows lot lines, easements and plat notes</span></dd>':'')+
   '<dt>Last sale</dt><dd>'+lk(asrURL,val(a.SALE_DATE)+(a.SALE_PRICE?' · '+money(a.SALE_PRICE):''))+'</dd>'+
   (deedURL(a)?'<dt>Deed</dt><dd id="deedLk">'+lk(deedURL(a),'Recording '+recNum(a.DEED_NUMBER))+' <span class="m">· at the County Recorder</span></dd>':'')+
   '<dt>Mailing address</dt><dd>'+(a.MAIL_ADDRESS?lk(mapsURL(a.MAIL_ADDRESS),val(a.MAIL_ADDRESS)):'—')+'</dd></dl>'+src('Maricopa County Assessor parcel records (tax year '+val(a.TAX_YR_CUR)+'); zoning from each city'+"'"+'s map; FEMA flood map; AZGS fissure maps; USGS elevation; plats and deeds at the Maricopa County Recorder. Tap a value to copy it.'),esc(String(a.OWNER_NAME||'').trim()))+
   sec('tax','Values &amp; taxes','<div>'+valuesHTML(a,asrURL)+'</div>'+src('Values and legal class: Maricopa County Assessor (tax years '+val(a.TAX_YR_PREV)+' and '+val(a.TAX_YR_CUR)+'). Tax rates: Maricopa County, '+TAX_RATE_YR+'.'),shortMoney(numV(a.FCV_CUR))+' value')+
   sec('build','What can I build?','<div id="bHere">'+SK_LINES+'</div>'+src('Homes, footprint and ADU rules worked out from the city'+"'"+'s zoning standards and state ADU law (A.R.S. 9-461.18). A first look, not a zoning review.'),SK)+
   sec('zone','Zoning standards','<div id="zStd">'+SK_LINES+'</div>'+src('Standards typed in from each city'+"'"+'s zoning code; the code links are the official text. Planned developments set their own.'),SK)+
   sec('notes','My notes','<div id="pNotes"></div>')+
   sec('sales','Recent sales nearby','<div id="pSales" class="empty">'+SK_LINES+'</div>'+src('Sales recorded by the Maricopa County Assessor, within about a quarter mile, last 2 years.'),SK)+
   sec('cases','Zoning &amp; planning cases','<div id="pCases" class="empty">'+SK_LINES+'</div>'+src('Each city'+"'"+'s public zoning-case map. Cities publish different things and some publish none.'),SK)+
   sec('permits','Permits','<div id="shapeLink"></div><div id="pPermits" class="empty">'+SK_LINES+'</div>'+src('Each city'+"'"+'s public permit map. Phoenix maps only issued permits from the last 2 years; SHAPE PHX has the rest.'),SK);
  openSheet('info');setDetent('half');watchSheet();
  $('moreBtn').addEventListener('click',e=>{const r=$('moreRow'),o=r.hidden;r.hidden=!o;e.currentTarget.setAttribute('aria-expanded',o)});
  // Phoenix's map feed leaves out many permits (finaled, older, sub-records). Link the address's own SHAPE PHX page, which lists them all.
  if(/PHOENIX/i.test(a.JURISDICTION||''))shapeAddressId(a).then(id=>{const el=$('shapeLink');if(!el||!id)return;
    el.innerHTML='<div class="row"><a class="btn" style="border-color:var(--acc)" href="https://shapephx.phoenix.gov/s/address/'+esc(id)+'" target="_blank" rel="noopener">All permits &amp; complaints in SHAPE PHX ›</a></div>'});
  initSaved(feature);
  $('copyApn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(apn);toast('APN copied')}catch(e){toast(apn)}});
  $('shareBtn').addEventListener('click',()=>shareParcel(a));$('chkBtn').addEventListener('click',openCheck);
  {const eb=$('entBtn');if(eb)eb.addEventListener('click',openEnt)}
  // City zoning, overlays and middle housing at parcel center, then the standards, setbacks and "what can I build"
  const mhP=withTimeout(mhAreas(),15000).then(areas=>areas.find(m=>pip([c.lat,c.lng],m.rings))||null).catch(()=>null);
  const ovP=overlaysAt(c).catch(()=>({list:[],failed:1}));
  ovP.then(o=>{if(selFeature!==feature)return;parcelRecs.ov=o;const el=$('ovZ');if(el)el.innerHTML=ovHTML(o)});
  withTimeout(zoningAt(a,c),15000).catch(()=>({none:'Unavailable'})).then(async z=>{const el=$('phxZ');if(!el||selFeature!==feature)return;parcelRecs.zone=z;
    const noStd=msg=>{const zb=$('zStd'),bb=$('bHere');if(zb)zb.innerHTML='<div class="empty">'+msg+'</div>';if(bb)bb.innerHTML='<div class="empty">Needs a zoning standard table, which this parcel doesn'+"'"+'t have.</div>';setSum('zone','No table');setSum('build','—')};
    const asr=String(a.CITY_ZONING||'').trim();
    if(z.none){el.textContent=z.none;setFact('tZone',asr&&asr.length<12?asr:'—');noStd('No city zoning map here.');return}
    setFact('tZone',z.key||z.raw||'—');setSum('zone',z.city+' '+(z.key||z.raw||''));
    const t=esc(z.city+' · '+(z.label||z.raw||'—'))+(z.src==='assessor'?' <span class="m">(from the Assessor)</span>':'');el.innerHTML=z.link?lk(z.link,t):t;
    const box=$('zStd');if(!box)return;const std=z.std;
    if(!std){noStd('No standard table');if(z.raw)box.innerHTML='<h3>Zoning standards</h3><div class="empty">No standard table here for '+esc(z.city+' '+z.raw)+'. Planned developments (PAD, PUD, PCD), form-based and special districts set their own standards; see the zoning link above.</div>';return}
    if(std.mh&&$('mhZ'))$('mhZ').dataset.set=1,$('mhZ').innerHTML='Permitted in '+esc(z.city)+' '+esc(z.key)+'<br><span class="m">Mesa allows duplex to fourplex and townhomes in its RS and RSL districts (§11-31-38), no overlay needed</span>';
    box.innerHTML=stdHTML(std,z.key,a,null,z);
    const plan=await showSetbacks(feature,std,z.key).catch(()=>null);
    if(selFeature!==feature)return;if($('zStd'))$('zStd').innerHTML=stdHTML(std,z.key,a,plan,z);
    const [ov,mh]=await Promise.all([ovP,mhP]);if(selFeature!==feature)return;
    const s={z,plan,a,ov:ov.list,mh:!!(mh&&std.sf)};parcelRecs.build=s;const bh=$('bHere');if(bh)bh.innerHTML=buildHTML(s)});
  // Property tax estimate from the parcel's tax area
  withTimeout(taxAreaAt(a,c),15000).then(t=>{const el=$('taxZ');if(!el||selFeature!==feature)return;el.innerHTML=taxHTML(a,t);
      const e=taxNow(a,t);setFact('tTax',e?e.tax==null?'$0?':shortMoney(e.tax):'—');if(e&&e.tax!=null)setSum('tax','about '+shortMoney(e.tax)+' a year ('+e.yr+')')})
    .catch(()=>{const el=$('taxZ');if(el&&selFeature===feature){el.innerHTML='<span class="m">School district map unavailable; see the Treasurer.</span>';setFact('tTax','—')}});
  // Earth fissures and slope
  Promise.allSettled([withTimeout(fissuresNear(c),15000),withTimeout(lotSlope(rings),15000)]).then(([fz,sl])=>{const el=$('hzZ');if(!el||selFeature!==feature)return;const out=[];
    if(fz.status==='fulfilled'){const {best,study}=fz.value,ft=best?best.d*FT:null;parcelRecs.fis={ft,study:!!study};
      out.push(best?(ft<500?'<b style="color:#ff8a65">':'')+'Earth fissure '+(ft<50?'on or next to this lot':'about '+Math.round(ft/10)*10+' ft away')+' ('+(FIS_TYPE[best.sym]||['mapped'])[0].toLowerCase()+')'+(ft<500?'</b>':''):'No mapped earth fissure within ½ mile');
      if(study)out.push('In the AZGS '+esc(study.attributes.Name)+' fissure study area')}
    else{parcelRecs.fis={ft:null};out.push('<span class="m">Fissure map unavailable</span>')}
    if(sl.status==='fulfilled'&&sl.value){const v=sl.value;out.push((v.pct<.3?'Nearly flat (about '+v.pct.toFixed(1)+'% overall grade)':'Overall grade about '+v.pct.toFixed(1)+'%, falling to the '+v.dir)+' · ground elevation '+Math.round(v.lo).toLocaleString('en-US')+'–'+Math.round(v.hi).toLocaleString('en-US')+' ft')}
    else out.push('<span class="m">Slope unavailable</span>');
    parcelRecs.haz=out.map(h=>h.replace(/<[^>]+>/g,''));
    el.innerHTML=out.join('<br>')+'<br><span class="m">'+lk('https://azgs.arizona.edu/geohazards/arizona-geohazards-resources/earth-fissures-subsidence','AZGS earth fissure maps')+' · '+lk('https://www.usgs.gov/3d-elevation-program','USGS 3DEP 1 m elevation')+'</span>'});
  // Middle housing overlay at parcel center
  mhAreas().then(areas=>{const el=$('mhZ');if(!el||el.dataset.set)return;const hit=areas.find(m=>pip([c.lat,c.lng],m.rings));
    if(hit){el.innerHTML=lk(hit.info,esc(hit.city+' '+hit.name)+'<br><span class="m">Duplex to fourplex &amp; townhomes allowed on single-family zoning</span>');return}
    const src=MH_SOURCES.find(s=>String(a.JURISDICTION||'').toUpperCase().includes(s.city.toUpperCase()));
    el.innerHTML=src?(src.failed?'Unavailable':'Not in '+esc(src.city)+'’s overlay'):'<span class="m">No overlay map published'+(a.JURISDICTION?' for '+esc(a.JURISDICTION):'')+'</span>'});
  // Recorded sales within about a quarter mile in the last two years
  nearbySales(feature,c).then(s=>{if(selFeature!==feature)return;parcelRecs.sales=s;const box=$('pSales');if(!box)return;
    if(!s.list.length){box.className='empty';box.textContent='No recorded sales within '+SALE_FT.toLocaleString('en-US')+' ft in the last 2 years.';return}
    box.className='';box.innerHTML=(s.median?'<div class="sub">'+esc(s.median)+'</div>':'')+s.list.slice(0,12).map((x,i)=>'<button class="sale" data-i="'+i+'">'+saleHTML(x)+'</button>').join('')+
      (s.list.length>12?'<details class="near"><summary>'+(s.list.length-12)+' more</summary>'+s.list.slice(12).map((x,i)=>'<button class="sale" data-i="'+(i+12)+'">'+saleHTML(x)+'</button>').join('')+'</details>':'');
    box.onclick=e=>{const b=e.target.closest('.sale');if(b)showParcel(s.list[+b.dataset.i].f,true)}})
   .catch(()=>{const box=$('pSales');if(box)box.textContent='Sales data didn'+"'"+'t load.'});
  // FEMA flood zones touching the parcel
  const nv=feature.geometry.rings.reduce((s,r)=>s+r.length,0),fg=nv<250?{geometry:JSON.stringify({rings:feature.geometry.rings,spatialReference:{wkid:4326}}),geometryType:'esriGeometryPolygon'}:{geometry:env(sel.getBounds()),geometryType:'esriGeometryEnvelope'};
  arc(FEMA+'/28/query',{...fg,inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'FLD_ZONE,ZONE_SUBTY,SFHA_TF,STATIC_BFE',returnGeometry:false})
   .then(d=>{const el=$('fldZ');if(!el)return;const fs=d.features||[],seen=new Set(),rows=[];
     fs.forEach(f=>{const t=floodTxt(f.attributes);if(!seen.has(t)){seen.add(t);rows.push([f.attributes.SFHA_TF==='T',t])}});
     rows.sort((x,y)=>y[0]-x[0]);if(selFeature===feature)parcelRecs.flood=rows;
     el.innerHTML=lk('https://msc.fema.gov/portal/search?AddressQuery='+encodeURIComponent(a.PHYSICAL_ADDRESS?addr1(a):c.lat.toFixed(6)+','+c.lng.toFixed(6)),
       rows.length?rows.map(([sf,t])=>sf?'<b style="color:#ff8a65">'+esc(t)+'</b>':esc(t)).join('<br>')+(rows.length>1?'<br><span class="m">The parcel crosses more than one zone</span>':''):'<span class="m">Not on a FEMA flood map here</span>')})
   .catch(()=>{if(selFeature===feature)parcelRecs.flood=[];const el=$('fldZ');if(el)el.textContent='Unavailable'});
  // Everything on record for this parcel (no date limit), from whichever cities cover it
  const sb=sel.getBounds(),pb=L.latLngBounds([sb.getSouth()-0.0005,sb.getWest()-0.0006],[sb.getNorth()+0.0005,sb.getEast()+0.0006]),juris=String(a.JURISDICTION||'').toUpperCase();
  const covered=list=>list.some(c=>juris.includes(c.toUpperCase()));
  const fill=(id,html,emptyMsg)=>{const box=$(id);if(!box)return;box.className=html?'':'empty';box.innerHTML=html||esc(emptyMsg)};
  const split=(items,html)=>{const on=[],near=[];items.forEach(r=>{let d=Infinity;
      if(r.pt)d=distRings(r.pt,rings);if(d>ON_M&&r.rings&&r.rings.length&&pip([c0.lat,c0.lng],r.rings))d=0;
      if(d<=ON_M)on.push(r);else if(d<=NEAR_M)near.push([d,r])});
    near.sort((x,y)=>x[0]-y[0]);
    return {onR:on,nearR:near,on:on.map(r=>'<div class="permit">'+html(r)+'</div>').join(''),
      near:near.length?'<details class="near"'+(on.length?'':' open')+'><summary>'+near.length+' nearby (within '+NEAR_M+' m / '+Math.round(NEAR_M*3.28)+' ft): the city may have placed them just outside the lot line</summary>'+
        near.map(([d,r])=>'<div class="permit"><div class="m">~'+Math.round(d)+' m ('+Math.round(d*3.28)+' ft) from this parcel</div>'+html(r)+'</div>').join('')+'</details>':''}};
  parcelRecs={};  // kept for exports
  gather(CASE_SOURCES,pb,36500,300).then(({items})=>{const r=split(items,caseHTML);if(selFeature===feature)parcelRecs.cases=r;
    fill('pCases',r.on||r.near?(r.on||'<div class="empty">None inside this parcel.</div>')+r.near:'',covered(['Phoenix','Mesa','Chandler','Scottsdale','Peoria','Gilbert'])?'No zoning or planning cases on record for this parcel.':'No public zoning-case data for '+(a.JURISDICTION||'this area')+' yet.')});
  try{const {items,failed}=await gather(PERMIT_SOURCES,pb,36500,400);
    items.sort((x,y)=>(y.date||0)-(x.date||0));const r=split(items,permitHTML);if(selFeature===feature)parcelRecs.permits=r;
    fill('pPermits',r.on||r.near?(r.on||'<div class="empty">None inside this parcel.</div>')+r.near:'',
      failed.length?'Permit data didn'+"'"+'t load for '+failed.join(', ')+'.':covered(['Scottsdale'])?'None on the map. Scottsdale only maps permits that belong to an active development case.':covered(['Phoenix','Tempe','Mesa','Chandler','Peoria','Gilbert','Scottsdale'])?'No permits on record for this parcel.':'No public permit data for '+(a.JURISDICTION||'this area')+' yet.')}
  catch(e){fill('pPermits','','Permit data unavailable here.')}}

map.on('click',async e=>{
  $('results').style.display='none';
  if(mode==='sketch'){if(sbPlan)addSketchPt(e.latlng);else toast('No setbacks for this parcel yet');return}
  if(mode==='measure'){if(mClosed)toast('Shape is closed. Tap Undo to reopen it, or Clear to start over.',3500);else addMeasurePt(e.latlng);return}
  if(map.getZoom()<15){toast('Zoom in closer to pick a parcel');return}
  const inMulti=mode==='multi';
  try{const d=await arc(PARCELS+'/query',{geometry:e.latlng.lng+','+e.latlng.lat,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6});
    const fs=(d.features||[]).sort((x,y)=>(x.attributes.FLOOR||0)-(y.attributes.FLOOR||0));
    if(!fs.length){toast('No parcel here');return}
    if(inMulti){if(mode==='multi')togglePick(fs[0]);return}
    if(mode)return;
    showParcel(fs[0],false);if(fs.length>1)toast(fs.length+' stacked parcels here (condos/floors). Showing the first.')}
  catch(err){toast('Assessor data didn'+"'"+'t load: '+err.message,4000)}});

