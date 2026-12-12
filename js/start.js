/* Open a shared parcel link (?apn=). Runs last. */
/* ---------- open a shared parcel link (?apn=) ---------- */
{const q=new URLSearchParams(location.search).get('apn');if(q){const apn=q.replace(/[^0-9A-Za-z]/g,'').toUpperCase();
  arc(PARCELS+'/query',{where:"APN = '"+apn+"'",outFields:'*',returnGeometry:true,outSR:4326,geometryPrecision:6})
    .then(d=>{if(d.features&&d.features.length)showParcel(d.features[0],true);else toast('Parcel '+q+' not found')}).catch(()=>toast('Couldn'+"'"+'t open parcel '+q))}}
