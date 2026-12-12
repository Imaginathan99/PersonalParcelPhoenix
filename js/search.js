/* Search by address, APN, owner, permit or case. */
/* ---------- search: address or APN; otherwise also owners and permit / case records by number, name or contractor ---------- */
const COUNTY=L.latLngBounds([[32.5,-113.4],[34.1,-111]]);
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
async function findRecords(raw){
  const T=raw.toUpperCase().replace(/['%_\\]/g,'').replace(/\s+/g,' ').trim();if(T.length<3)return {items:[],failed:[]};
  const where=s=>s.sf.map(f=>'UPPER('+f+") LIKE '%"+T+"%'").join(' OR ');
  const all=[...PERMIT_SOURCES.map(s=>[s,'permit']),...CASE_SOURCES.map(s=>[s,'case'])];
  const rs=await Promise.allSettled(all.map(([s])=>withTimeout(s.get(COUNTY,36500,25,{where:where(s)}),20000)));
  const items=[],failed=[];
  rs.forEach((r,i)=>{const [s,kind]=all[i];if(r.status==='fulfilled')r.value.forEach(x=>items.push({...x,kind}));else failed.push(s.city)});
  // Exact number matches first, then newest
  const exact=x=>String(x.num||'').toUpperCase().replace(/\s/g,'')===T.replace(/\s/g,'')?0:1,when=x=>x.date||0;
  items.sort((a,b)=>exact(a)-exact(b)||when(b)-when(a));
  return {items,failed:[...new Set(failed)]}}
const recDate=x=>x.date?(x.dateLabel||'')+' '+fmtDate(x.date):((x.dates||[]).filter(Boolean)[0]||[]).join(' ');
function showRecord(x){
  const html=x.kind==='case'?caseHTML(x):permitHTML(x);
  if(x.pt){map.flyTo(x.pt,Math.max(map.getZoom(),18),{duration:1.1});L.popup({maxWidth:280}).setLatLng(x.pt).setContent(html).openOn(map)}
  else L.popup({maxWidth:280}).setLatLng(map.getCenter()).setContent('<div class="sub" style="margin:0 0 6px">No map location for this record.</div>'+html).openOn(map)}
$('sform').addEventListener('submit',async e=>{e.preventDefault();$('q').blur();
  const raw=$('q').value.trim();if(!raw)return;const R=$('results');toast('Searching…',25000);
  const digits=raw.replace(/[\s-]/g,'').toUpperCase();
  const run=(where,n=12)=>arc(PARCELS+'/query',{where,outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6,resultRecordCount:n,...(n>12?{orderByFields:'PHYSICAL_ADDRESS'}:{})}).then(d=>d.features||[]);
  // Assessor addresses pad with extra spaces ("111 N 3RD ST   PHOENIX  85004"), so match words in order with % between them.
  const words=raw.toUpperCase().replace(/[,'%_]/g,' ').trim().split(/\s+/);
  const show=(groups,note)=>{$('toast').classList.remove('show');const list=[];
    R.innerHTML=groups.filter(g=>g.rows.length).map(g=>'<div class="rh">'+esc(g.title)+'</div>'+g.rows.map(r=>{list.push(r.go);return '<button data-i="'+(list.length-1)+'">'+r.html+'</button>'}).join('')).join('')+(note?'<div class="rh" style="font-weight:400">'+esc(note)+'</div>':'');
    R.style.display='block';R.scrollTop=0;
    R.onclick=ev=>{const b=ev.target.closest('button[data-i]');if(!b)return;R.style.display='none';list[+b.dataset.i]()}};
  const parcelRow=f=>({html:esc(f.attributes.PHYSICAL_ADDRESS||'No address')+'<br><small>APN '+esc(f.attributes.APN_DASH||f.attributes.APN)+' · '+esc(f.attributes.OWNER_NAME||'')+'</small>',go:()=>showParcel(f,true)});
  try{let fs;
    if(/^\d{8}[A-Z]?$/.test(digits))fs=await run("APN = '"+digits+"'");
    else if(/^\d+$/.test(words[0])&&words.length>1){
      // "1 N 1ST" should find 1 N 1st St, not 201 or 1721 N 1st St: match the house number exactly (indexed, so it's quick too).
      fs=await run("PHYSICAL_STREET_NUM = '"+words[0]+"' AND PHYSICAL_ADDRESS LIKE '"+words.join('%')+"%'")}
    if(fs){
      // Whole-word matches first: "1 N 1ST" lists 1 N 1ST ST before 1 N 31ST AVE.
      const phrase=' '+words.join(' ')+' ',score=f=>(' '+String(f.attributes.PHYSICAL_ADDRESS||'').replace(/\s+/g,' ')+' ').includes(phrase)?0:1;
      fs.sort((x,y)=>score(x)-score(y));
      if(fs.length===1){$('toast').classList.remove('show');R.style.display='none';showParcel(fs[0],true);return}
      if(fs.length){show([{title:'Parcels',rows:fs.map(parcelRow)}]);return}}
    // Not an address or APN (or nothing matched): street names, owners and permit / case records together.
    const term=words.join(' ');
    const [addr,own,rec]=await Promise.all([
      run("PHYSICAL_ADDRESS LIKE '%"+words.join('%')+"%'").catch(()=>[]),
      term.length>=3?run("OWNER_NAME LIKE '%"+words.join('%')+"%'",50).catch(()=>[]):[],
      findRecords(raw)]);
    if(!addr.length&&!own.length&&!rec.items.length){$('toast').classList.remove('show');R.style.display='none';
      toast('Nothing matched. Try an address (“1234 N 6TH ST”), an APN, an owner, or a permit or case number.',4500);return}
    show([{title:'Parcels',rows:addr.map(parcelRow)},{title:'Owner',rows:own.map(parcelRow)},
      {title:'Permits & cases'+(rec.items.length?' ('+rec.items.length+')':''),rows:rec.items.map(x=>({go:()=>showRecord(x),
        html:'<span style="color:'+CITY_COL[x.city]+'">'+esc(x.city)+'</span> '+esc(x.kind==='case'?'case':'permit')+' <b>'+esc(x.num||'')+'</b><br>'+esc([x.type,x.name||x.addr].filter(Boolean).join(' · '))+
          '<br><small>'+esc([x.status,recDate(x),x.who&&x.who!==x.name?x.who:''].filter(Boolean).join(' · '))+'</small>'}))}],
      rec.failed.length?rec.failed.join(', ')+' didn'+"'"+'t answer in time.':'')}
  catch(err){toast('Search failed: '+err.message,4000)}});

