/* Open a shared parcel link (?apn=). Runs last. */
/* ---------- open a shared parcel link (?apn=) ---------- */
{const q=new URLSearchParams(location.search).get('apn');if(q){const apn=q.replace(/[^0-9A-Za-z]/g,'').toUpperCase();
  arc(PARCELS+'/query',{where:"APN = '"+apn+"'",outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6})
    .then(d=>{if(d.features&&d.features.length)showParcel(d.features[0],true);else toast('Parcel '+q+' not found')}).catch(()=>toast('Couldn'+"'"+'t open parcel '+q))}}
/* ---------- first visit: one hint card, shown once on this device ---------- */
{const KEY='pm-hinted',q=new URLSearchParams(location.search).get('apn');let seen=true;try{seen=!!localStorage.getItem(KEY)}catch(e){}
  if(!seen&&!q){const h=document.createElement('div');h.id='hint';h.setAttribute('role','status');
    h.innerHTML='<b>Look up any lot</b>Search an address or APN above, or zoom in and tap a lot. The buttons on the right find lots, list your saved parcels and open more tools.<div class="row"><button class="btn" id="hintOk">Got it</button></div>';
    document.body.appendChild(h);
    const done=()=>{try{localStorage.setItem(KEY,1)}catch(e){}h.remove();obs.disconnect()};
    $('hintOk').addEventListener('click',done);
    // Opening anything (a parcel, a sheet, a tool) also counts as having got it.
    const obs=new MutationObserver(()=>{if(document.querySelector('.sheet.open')||!$('tool').hidden)done()});
    document.querySelectorAll('.sheet,#tool').forEach(el=>obs.observe(el,{attributes:true,attributeFilter:['class','hidden']}))}}
