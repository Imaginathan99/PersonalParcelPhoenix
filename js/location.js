/* Live location. */
/* ---------- live location ---------- */
let watchId=null,meMarker=null,meCircle=null,follow=false,firstFix=true;
const locBtn=$('locBtn');
function setLocState(){locBtn.classList.toggle('on',watchId!==null);locBtn.classList.toggle('follow',follow)}
locBtn.addEventListener('click',()=>{
  if(!('geolocation' in navigator)){toast('This browser has no location access');return}
  if(watchId===null){firstFix=true;follow=true;
    watchId=navigator.geolocation.watchPosition(p=>{
      const ll=[p.coords.latitude,p.coords.longitude];
      if(!meMarker){meMarker=L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[18,18],iconAnchor:[9,9]}),interactive:false,zIndexOffset:1000}).addTo(map);
        meCircle=L.circle(ll,{radius:p.coords.accuracy,color:'#2f8cff',weight:1,fillOpacity:.12,interactive:false}).addTo(map)}
      else{meMarker.setLatLng(ll);meCircle.setLatLng(ll).setRadius(p.coords.accuracy)}
      if(firstFix){map.flyTo(ll,19,{duration:1.2});firstFix=false}else if(follow)map.panTo(ll);
      setLocState()},
     err=>{toast(err.code===1?'Location blocked. iPhone: Settings › Privacy › Location Services › Safari Websites › While Using.':'Location unavailable: '+err.message,6000);
       navigator.geolocation.clearWatch(watchId);watchId=null;follow=false;setLocState()},
     {enableHighAccuracy:true,maximumAge:5000,timeout:20000});
    toast('Finding you…')}
  else if(!follow){follow=true;if(meMarker)map.flyTo(meMarker.getLatLng(),Math.max(map.getZoom(),18),{duration:.9})}
  else{navigator.geolocation.clearWatch(watchId);watchId=null;follow=false;if(meMarker){map.removeLayer(meMarker);map.removeLayer(meCircle);meMarker=meCircle=null}}
  setLocState()});
map.on('dragstart',()=>{if(follow){follow=false;setLocState()}});

