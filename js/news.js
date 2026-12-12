/* New since your last visit: permits, zoning cases and sales near your saved parcels. */
/* ---------- what's new near saved parcels ---------- */
// "New" means not shown before: each saved parcel keeps the ids of the items already seen around it, so a sale the Assessor
// records weeks late still counts as new. The first check of a parcel counts only items dated in the last 30 days.
const NEWS_KEY='pm-news',NEWS_M=250,NEWS_MAX=30,NEWS_EVERY=36e5,NEWS_FIRST=30*864e5;
const newsStore={get(){try{return JSON.parse(localStorage.getItem(NEWS_KEY))||{seen:{}}}catch(e){return {seen:{}}}},
  set(v){try{localStorage.setItem(NEWS_KEY,JSON.stringify(v))}catch(e){}}};
let newsLast=null;   // the latest check: {at, groups:[{s, items:[{kind,id,html,dist,date,f}]}], failed, checked}
const ftOf=m=>Math.round(m*FT/10)*10;

// Everything around one saved parcel: permits and cases within NEWS_M meters, sales within the sheet's sale radius.
async function newsAround(s){const c=L.latLng(s.lat,s.lng),b=c.toBounds(NEWS_M*2),out=[],failed=[];
  const distOf=r=>{if(r.pt)return map.distance(c,L.latLng(r.pt[0],r.pt[1]));if(r.rings&&r.rings.length&&pip([c.lat,c.lng],r.rings))return 0;return Infinity};
  const [pr,cr,sr]=await Promise.allSettled([gather(PERMIT_SOURCES,b,90,200),gather(CASE_SOURCES,b,365,200),nearbySales({attributes:{APN:s.apn,PUC:''}},c)]);
  if(pr.status==='fulfilled'){failed.push(...pr.value.failed);pr.value.items.forEach(p=>{const d=distOf(p);if(d<=NEWS_M&&p.num)out.push({kind:'permit',id:'p|'+p.city+'|'+p.num,date:p.date,dist:d,html:permitHTML(p)})})}
  if(cr.status==='fulfilled'){failed.push(...cr.value.failed);cr.value.items.forEach(k=>{const d=distOf(k);if(d<=NEWS_M&&k.num)out.push({kind:'case',id:'c|'+k.city+'|'+k.num,date:null,dist:d,html:caseHTML(k)})})}
  if(sr.status==='fulfilled')sr.value.list.forEach(x=>{if(!x.self)out.push({kind:'sale',id:'s|'+x.a.APN+'|'+x.deed,date:x.deed,dist:x.dist/FT,html:saleHTML(x),f:x.f})});
  else failed.push('Assessor sales');
  return {items:out,failed}}

// Check every saved parcel (the most recently saved first, up to NEWS_MAX). Returns the new items and records them as pending.
async function checkNews(){let all=[];try{all=await savedDB.all()}catch(e){return null}
  all=all.filter(s=>s.lat!=null).sort((x,y)=>(y.saved||0)-(x.saved||0)).slice(0,NEWS_MAX);
  const st=newsStore.get(),now=Date.now(),groups=[],failed=new Set();
  for(const s of all){let r;try{r=await newsAround(s)}catch(e){failed.add(s.addr||s.apn);continue}
    r.failed.forEach(f=>failed.add(f));
    const seen=st.seen[s.apn],first=!seen,known=new Set(seen||[]);
    const fresh=r.items.filter(x=>!known.has(x.id)&&(!first||(x.date&&now-x.date<NEWS_FIRST)));
    // Remember every id now around the parcel; new ones stay "new" until the What's new sheet has shown them.
    st.seen[s.apn]=[...new Set([...(seen||[]),...r.items.filter(x=>!fresh.includes(x)).map(x=>x.id)])].slice(-600);
    if(fresh.length)groups.push({s,items:fresh.sort((x,y)=>(y.date||0)-(x.date||0))})}
  st.checked=now;st.pending=groups.map(g=>({apn:g.s.apn,ids:g.items.map(x=>x.id)}));newsStore.set(st);
  newsLast={at:now,groups,failed:[...failed],checked:all.length};return newsLast}

// Once the sheet has shown them, the new items join the parcel's seen list.
function markNewsSeen(){const st=newsStore.get();(st.pending||[]).forEach(p=>{st.seen[p.apn]=[...new Set([...(st.seen[p.apn]||[]),...p.ids])].slice(-600)});
  st.pending=[];st.viewed=Date.now();newsStore.set(st)}

const newsCount=r=>r?r.groups.reduce((n,g)=>n+g.items.length,0):0;
const KIND={permit:'Permit',case:'Zoning case',sale:'Sale'};
function newsHTML(r){const since=newsStore.get().viewed;
  if(!r)return '<div class="empty">Saved parcels aren'+"'"+'t available in this browser.</div>';
  if(!r.checked)return '<div class="empty">Save a parcel with ☆ Save, and new permits, zoning cases and sales near it will show up here.</div>';
  const n=newsCount(r);
  return '<div class="sub">'+(n?n+' new':'Nothing new')+' near '+r.checked+' saved parcel'+(r.checked>1?'s':'')+(since?' since '+new Date(since).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'')+
    '. Permits and zoning cases within about '+ftOf(NEWS_M)+' ft, sales within '+SALE_FT.toLocaleString('en-US')+' ft.</div>'+
    r.groups.map((g,gi)=>'<details class="sec" open><summary><span class="st">'+esc(g.s.addr||'APN '+(g.s.apnDash||g.s.apn))+'</span><span class="ss">'+g.items.length+' new</span></summary>'+
      '<div class="row"><button class="btn" data-open="'+gi+'">Open this parcel ›</button></div>'+
      g.items.map((x,i)=>x.kind==='sale'?'<button class="sale" data-g="'+gi+'" data-i="'+i+'"><span class="tag">'+KIND.sale+'</span> '+x.html+'</button>':
        '<div class="permit"><div class="m"><span class="tag">'+KIND[x.kind]+'</span> '+(x.dist<15?'on or next to the lot':'about '+ftOf(x.dist)+' ft away')+'</div>'+x.html+'</div>').join('')+'</details>').join('')+
    (r.failed.length?'<div class="src">Didn'+"'"+'t load: '+esc(r.failed.join(', '))+'. Those may have news too.</div>':'')+
    '<div class="src">Checked '+new Date(r.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'. Each city publishes permits and cases on its own schedule; the Assessor records sales weeks after closing.</div>'}

async function openNews(fresh){openSheet('news');const box=$('newsBody');
  if(fresh||!newsLast){box.innerHTML='<div class="skels"><span class="skel"></span><span class="skel"></span><span class="skel s"></span></div><div class="sub">Checking around your saved parcels…</div>';
    try{await checkNews()}catch(e){}}
  if(!$('news').classList.contains('open'))return;
  box.innerHTML=newsHTML(newsLast);markNewsSeen();hideNewsCard()}
$('newsBody').addEventListener('click',e=>{const o=e.target.closest('[data-open]'),sb=e.target.closest('.sale[data-g]');if(!newsLast)return;
  if(o)openSaved(newsLast.groups[+o.dataset.open].s);
  else if(sb){const x=newsLast.groups[+sb.dataset.g].items[+sb.dataset.i];if(x&&x.f)showParcel(x.f,true)}});
$('newsRefresh').addEventListener('click',()=>openNews(true));
$('newsBtn').addEventListener('click',()=>openNews(false));

// On opening the app: check quietly (at most once an hour), then offer what's new in a small card.
function hideNewsCard(){const c=$('newsCard');if(c)c.remove()}
function showNewsCard(n){if($('newsCard')||$('hint')||document.querySelector('.sheet.open'))return;const c=document.createElement('div');c.id='newsCard';c.className='card';c.setAttribute('role','status');
  c.innerHTML='<b>'+n+' new near your saved parcels</b>Permits, zoning cases or sales since you last looked.<div class="row"><button class="btn" id="newsSee" style="border-color:var(--acc)">See what'+"'"+'s new</button><button class="btn" id="newsLater">Later</button></div>';
  document.body.appendChild(c);$('newsSee').addEventListener('click',()=>{hideNewsCard();openNews(false)});$('newsLater').addEventListener('click',hideNewsCard)}
setTimeout(async()=>{const st=newsStore.get();if(Date.now()-(st.checked||0)<NEWS_EVERY)return;
  let any=[];try{any=await savedDB.all()}catch(e){return}if(!any.length)return;
  const r=await checkNews().catch(()=>null),n=newsCount(r);if(n)showNewsCard(n)},4000);
