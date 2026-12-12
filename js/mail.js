/* Owner mailing list. */
/* ---------- owner mailing list: the selected parcels, plus every parcel within a distance of them ---------- */
const MAIL_F='APN,APN_DASH,OWNER_NAME,INCAREOF,MAIL_ADDR1,MAIL_ADDR2,MAIL_CITY,MAIL_STATE,MAIL_ZIP,MAIL_CNTRY,PHYSICAL_ADDRESS';
let mailRows=null,mailBusy=false;
function openMail(){mailRows=null;$('mailOut').textContent='';
  $('mailWhat').textContent=picked.length+' selected parcel'+(picked.length>1?'s':'')+'. Owners come from the Maricopa County Assessor.';openSheet('mail')}
async function mailList(){
  const R=+$('mailR').value,byApn=new Map();picked.forEach(p=>byApn.set(p.f.attributes.APN,p.f.attributes));
  // The tool's parcel records may lack owner fields, so fetch every row fresh.
  const apns=[...byApn.keys()],got=new Map();
  for(let i=0;i<apns.length;i+=100){const d=await arc(PARCELS+'/query',{where:"APN IN ('"+apns.slice(i,i+100).map(x=>String(x).replace(/'/g,'')).join("','")+"')",outFields:MAIL_F,returnGeometry:false});(d.features||[]).forEach(f=>got.set(f.attributes.APN,f.attributes))}
  if(R>0){if(picked.length>40)throw new Error('Pick 40 parcels or fewer for a radius search');
    for(const p of picked){const g=p.f.geometry;if(!g||!g.rings)continue;
      const fs=await arcAll(PARCELS+'/query',{geometry:JSON.stringify({rings:g.rings,spatialReference:{wkid:4326}}),geometryType:'esriGeometryPolygon',inSR:4326,spatialRel:'esriSpatialRelIntersects',
          distance:R,units:'esriSRUnit_Foot',outFields:MAIL_F,returnGeometry:false,orderByFields:'APN'},20001);
      if(fs.length>20000)throw new Error('Too many parcels in that radius');
      fs.forEach(f=>got.set(f.attributes.APN,f.attributes))}}
  const T=v=>String(v??'').replace(/\s+/g,' ').trim(),rows=[];
  for(const a of got.values()){if(!T(a.OWNER_NAME)&&!T(a.MAIL_ADDR1))continue;
    rows.push({owner:T(a.OWNER_NAME),co:T(a.INCAREOF),m1:T(a.MAIL_ADDR1),m2:T(a.MAIL_ADDR2),city:T(a.MAIL_CITY),st:T(a.MAIL_STATE),zip:T(a.MAIL_ZIP),cn:T(a.MAIL_CNTRY),site:T(a.PHYSICAL_ADDRESS),apn:T(a.APN_DASH||a.APN),n:1,sel:byApn.has(a.APN)})}
  let list=rows;
  if($('mailDed').checked){const m=new Map();rows.forEach(r=>{const k=[r.owner,r.m1,r.city,r.zip].join('|').toUpperCase(),h=m.get(k);if(h){h.n++;h.apn+='; '+r.apn;h.site+=r.site?'; '+r.site:'';h.sel=h.sel||r.sel}else m.set(k,{...r})});list=[...m.values()]}
  return list.sort((x,y)=>x.zip.localeCompare(y.zip)||x.owner.localeCompare(y.owner))}
// The second address line often just repeats the suite already on line 1.
const mailLines=r=>{const tail=r.m2.split(' ').pop();const L2=r.m2&&!(tail&&(' '+r.m1+' ').includes(' '+tail+' '))?r.m2:'';
  return [r.owner,r.co?'C/O '+r.co:'',r.m1,L2,[r.city,r.st].filter(Boolean).join(' ')+(r.zip?'  '+r.zip:''),r.cn&&r.cn!=='USA'?r.cn:''].filter(Boolean)};
async function mailGo(kind){if(mailBusy)return;mailBusy=true;const out=$('mailOut');out.textContent='Looking up owners…';
  try{const list=mailRows&&mailRows.R===$('mailR').value&&mailRows.d===$('mailDed').checked?mailRows.list:await mailList();
    mailRows={R:$('mailR').value,d:$('mailDed').checked,list};
    if(!list.length){out.textContent='No owner addresses found.';return}
    const R=+$('mailR').value,name='owners-'+(R?R+'ft-':'')+localISO(new Date());
    if(kind==='csv'){const csv=[['Owner','In care of','Mail address 1','Mail address 2','City','State','ZIP','Country','Site address','APN','Parcels','Selected'].join(',')]
        .concat(list.map(r=>[r.owner,r.co,r.m1,r.m2,r.city,r.st,r.zip,r.cn,r.site,r.apn,r.n,r.sel?'yes':''].map(csvQ).join(','))).join('\r\n')+'\r\n';
      offerFile(new Blob(['﻿'+csv],{type:'text/csv'}),name+'.csv',out)}
    else{// Avery 5160 / 8160: letter, 3 × 10 labels of 2⅝ × 1 in, ½ in top margin, 3/16 in side margin, ⅛ in gutter.
      const pages=[];list.forEach((r,i)=>{const k=i%30;if(!k)pages.push([]);const col=k%3,row=Math.floor(k/3),x=13.5+col*198+10,y=36+row*72;
        let ls=mailLines(r);if(ls.length>5)ls=ls.filter((s,j)=>j!==1).slice(0,5);
        const s=ls.length>4?8:9,top=y+(72-ls.length*s*1.2)/2+s*.85;
        ls.forEach((str,j)=>{// Shrink a long line to fit the 169 pt text width (Helvetica widths, measured with Arial), down to 6 pt, then shorten it.
          const b=j===0,wd=v=>{mctx.font=(b?'bold ':'')+'100px Helvetica, Arial, sans-serif';return mctx.measureText(v).width/100};
          let sz=Math.max(6,Math.min(s,169/wd(str)));while(wd(str)*sz>169&&str.length>4)str=str.slice(0,-2)+'…';
          pages[pages.length-1].push({k:'t',x,y:top+j*s*1.2,s:sz,b,c:[0,0,0],str})})});
      offerFile(await pdfFromPages(pages,612,792),name+'-labels.pdf',out)}
    out.insertAdjacentHTML('afterbegin','<div class="sub">'+list.length+' '+($('mailDed').checked?'mailing addresses':'parcels')+(R?' within '+R.toLocaleString('en-US')+' ft':'')+'. Print labels at 100% (Actual size) on Avery 5160 / 8160.</div>')}
  catch(e){out.textContent='Couldn'+"'"+'t build the list: '+e.message}
  finally{mailBusy=false}}
$('mailCSV').addEventListener('click',()=>mailGo('csv'));
$('mailLbl').addEventListener('click',()=>mailGo('labels'));
['mailR','mailDed'].forEach(id=>$(id).addEventListener('change',()=>{$('mailOut').textContent=''}));

