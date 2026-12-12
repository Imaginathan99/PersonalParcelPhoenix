/* Saved parcels with notes and photos. */
/* ---------- saved parcels: star, notes and photos, kept on this device (IndexedDB) ---------- */
const savedDB=(()=>{let dbp;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('parcelmap',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('saved',{keyPath:'apn'});r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)}}));
  const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('saved',mode),q=fn(t.objectStore('saved'));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)})};
  return {get:k=>tx('readonly',s=>s.get(k)),all:()=>tx('readonly',s=>s.getAll()),put:v=>tx('readwrite',s=>s.put(v)),del:k=>tx('readwrite',s=>s.delete(k))}})();

const starIcon=L.divIcon({className:'',html:'<div class="star">★</div>',iconSize:[22,22],iconAnchor:[11,11]});
async function drawSaved(){savedGroup.clearLayers();let all=[];try{all=await savedDB.all()}catch(e){return []}
  all.forEach(s=>{if(s.lat!=null)L.marker([s.lat,s.lng],{icon:starIcon,keyboard:false,title:s.addr||s.apn}).on('click',()=>openSaved(s)).addTo(savedGroup)});return all}
async function openSaved(s){try{const d=await arc(PARCELS+'/query',{where:"APN = '"+String(s.apn).replace(/'/g,'')+"'",outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6});
    if(d.features&&d.features.length){showParcel(d.features[0],true);return}}catch(e){}
  map.flyTo([s.lat,s.lng],19,{duration:1.1});toast('Couldn'+"'"+'t load the parcel record; showing where it was saved.')}
const recOf=f=>{const a=f.attributes,b=L.polygon(ringsToLatLngs(f.geometry)).getBounds().getCenter();
  return {apn:a.APN,apnDash:a.APN_DASH||a.APN,addr:addr1(a),lat:+b.lat.toFixed(6),lng:+b.lng.toFixed(6),juris:a.JURISDICTION||'',owner:a.OWNER_NAME||'',lot:a.LAND_SIZE||null}};
// Shrink a photo to 1600 px on its long side before keeping it.
const shrink=file=>new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),cv=document.createElement('canvas');
  cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(b=>b?res(b):rej(new Error('photo')),'image/jpeg',.85)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('That photo couldn'+"'"+'t be read'))};im.src=u});
async function initSaved(feature){
  const apn=feature.attributes.APN,box=$('pNotes'),btn=$('saveBtn');if(!box||!btn)return;
  let rec=null;try{rec=await savedDB.get(apn)}catch(e){btn.disabled=true;btn.title='Saving isn'+"'"+'t available in this browser';return}
  if(selFeature!==feature)return;
  const paint=()=>{btn.innerHTML=rec?'<i>★</i>Saved':'<i>☆</i>Save';btn.setAttribute('aria-pressed',!!rec);btn.style.borderColor=rec?'var(--acc)':'';
    const ph=(rec&&rec.photos)||[];
    box.innerHTML='<h3>My notes</h3><textarea id="noteTxt" rows="3" placeholder="Notes about this parcel. Saved on this device as you type.">'+esc(rec&&rec.note||'')+'</textarea>'+
      '<div class="row"><label class="btn" for="photoIn">Add photo</label><input type="file" id="photoIn" accept="image/*" hidden multiple>'+(rec?'<span class="sub" style="align-self:center;margin:0">Saved '+new Date(rec.saved).toLocaleDateString('en-US')+'</span>':'')+'</div>'+
      (ph.length?'<div class="thumbs">'+ph.map((p,i)=>'<button class="thumb" data-i="'+i+'" aria-label="Photo '+(i+1)+'"><img alt="" src="'+URL.createObjectURL(p.blob)+'"></button>').join('')+'</div>':'');
    $('noteTxt').addEventListener('input',e=>{clearTimeout(noteT);noteT=setTimeout(()=>save({note:e.target.value}),500)});
    $('photoIn').addEventListener('change',async e=>{const fs=[...e.target.files];if(!fs.length)return;toast('Adding photo…');
      try{const add=[];for(const f of fs)add.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),t:Date.now(),blob:await shrink(f)});
        await save({photos:((rec&&rec.photos)||[]).concat(add)});paint();toast(add.length>1?add.length+' photos added':'Photo added')}catch(err){toast(err.message||'Photo failed',4000)}});
    box.querySelectorAll('.thumb').forEach(b=>b.addEventListener('click',()=>viewPhoto(rec,+b.dataset.i,paint)))};
  let noteT;
  const save=async patch=>{rec={...recOf(feature),saved:Date.now(),photos:[],note:'',...(rec||{}),...patch,updated:Date.now()};await savedDB.put(rec);
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});drawSaved()};
  btn.onclick=async()=>{try{if(rec){if((rec.note||rec.photos.length)&&!confirm('Remove this parcel from Saved? Its notes and photos will be deleted.'))return;
      await savedDB.del(apn);rec=null;drawSaved();toast('Removed from Saved')}else{await save({});toast('Saved. Find it under the star button.')}paint()}catch(e){toast('Couldn'+"'"+'t save: '+(e.message||e),4000)}};
  paint()}
function viewPhoto(rec,i,after){const p=rec.photos[i];if(!p)return;const url=URL.createObjectURL(p.blob),d=document.createElement('div');d.className='pview';
  d.innerHTML='<img alt="Parcel photo" src="'+url+'"><div class="row"><a class="btn" href="'+url+'" download="'+esc((rec.apnDash||rec.apn)+'-'+(i+1))+'.jpg">Save</a><button class="btn" data-a="del">Delete</button><button class="btn" data-a="x" style="border-color:var(--acc)">Close</button></div>';
  d.addEventListener('click',async e=>{const a=e.target.closest('[data-a]');if(!a)return;
    if(a.dataset.a==='del'){if(!confirm('Delete this photo?'))return;rec.photos.splice(i,1);rec.updated=Date.now();await savedDB.put(rec);after()}
    d.remove();URL.revokeObjectURL(url)});
  document.body.appendChild(d)}
// The Saved sheet: list, open, and export as CSV or a ZIP with the photos.
async function showSavedList(){const all=(await drawSaved()).sort((x,y)=>(y.updated||0)-(x.updated||0)),L0=$('savedList');
  $('savedCount').textContent=all.length?all.length+' saved on this device':'';
  L0.innerHTML=all.length?all.map((s,i)=>'<button class="sale" data-i="'+i+'"><b>'+esc(s.addr||'No address')+'</b><br><span class="m">APN '+esc(s.apnDash||s.apn)+(s.photos&&s.photos.length?' · '+s.photos.length+' photo'+(s.photos.length>1?'s':''):'')+'</span>'+(s.note?'<br>'+esc(s.note.length>120?s.note.slice(0,120)+'…':s.note):'')+'</button>').join(''):
    '<div class="empty">Nothing saved yet. Open a parcel and tap ☆ Save, or start typing a note.</div>';
  L0.onclick=e=>{const b=e.target.closest('.sale');if(b){closeSheets();openSaved(all[+b.dataset.i])}};
  $('savedCSV').onclick=()=>offerSaved(new Blob(['\ufeff'+savedCSV(all)],{type:'text/csv'}),'saved-parcels-'+localISO(new Date())+'.csv');
  $('savedZIP').onclick=async()=>{const files=[{name:'saved-parcels.csv',data:'\ufeff'+savedCSV(all)}];
    for(const s of all)for(const [i,p] of (s.photos||[]).entries())files.push({name:'photos/'+(s.apnDash||s.apn)+'-'+(i+1)+'.jpg',data:new Uint8Array(await p.blob.arrayBuffer())});
    offerSaved(zipBlob(files),'saved-parcels-'+localISO(new Date())+'.zip')};
  openSheet('saved')}
const csvQ=v=>{const s=String(v??'');return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const savedCSV=all=>[['Address','APN','Jurisdiction','Owner','Lot sf','Latitude','Longitude','Note','Photos','Saved','Updated'].join(',')]
  .concat(all.map(s=>[s.addr,s.apnDash||s.apn,s.juris,s.owner,s.lot,s.lat,s.lng,s.note,(s.photos||[]).length,new Date(s.saved).toISOString().slice(0,10),new Date(s.updated||s.saved).toISOString().slice(0,10)].map(csvQ).join(','))).join('\r\n')+'\r\n';
const offerSaved=(blob,name)=>offerFile(blob,name,$('savedOut'));
$('savedBtn').addEventListener('click',()=>{if($('saved').classList.contains('open')){closeSheets();if(selFeature)openSheet('info')}else{$('savedOut').textContent='';showSavedList()}});
drawSaved();


