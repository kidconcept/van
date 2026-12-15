'use strict';
const liveMode=Boolean(window.vanSession);
const el=id=>document.getElementById(id);
let vehicles=[], saving=false;
const syncMessage=el('sync-message');
function projectRows(){
  pinnedDetails={};distanceEstimates={};dealerFeeRecords={};vehicleReports={};vehicleGalleries={};
  for(const v of vehicles){
    if(v.merged_into)continue;
    const key=v.id,r=v.research;
    pinnedDetails[key]={finalPrice:v.final_price,drivingMiles:v.driving_miles};
    if(r.route && r.route.location===locationText(v.location).toLowerCase())distanceEstimates[r.route.location]=r.route.miles;
    if(r.fees)dealerFeeRecords[key]=r.fees;
    if(r.report)vehicleReports[key]=r.report;
    if(r.gallery)vehicleGalleries[key]=r.gallery;
  }
  loaded=true;
  renderVans();
}

async function saveToRuth(edits){
  if(saving) return;
  saving=true;
  const controls=[...document.querySelectorAll('#vans-table .actions button, #vans-table input')];
  controls.forEach(c=>c.disabled=true);
  syncMessage.textContent='Saving…';
  try{
    const changes=edits.map(({key,revision,patch})=>({id:key,expectedRevision:revision,requestId:crypto.randomUUID(),patch}));
    const rows=await vanApi({action:'save',changes});
    const saved=new Map(rows.map(row=>[row.id,row]));
    if(!changes.every(c=>saved.has(c.id)))throw Error('Reload to confirm your changes.');
    vehicles=vehicles.map(v=>saved.get(v.id)??v);
    syncMessage.textContent=rows.length===1?'Saved to Ruth.':rows.length+' vans updated in Ruth.';
    status.textContent='';
  }catch(e){
    syncMessage.textContent=e.message+' Reload before retrying.';
  }finally{
    controls.forEach(c=>c.disabled=false);
    saving=false;
    projectRows();
  }
}

function sourceLink(id){
  const a=document.createElement('a');
  a.href='#suppliers/id/'+id;
  a.textContent='Source details';
  return a;
}

function displayLabel(key){
  return key.charAt(0).toUpperCase()+key.slice(1).replaceAll(/[-_]/g,' ');
}

function renderCatalog(data){
  const map=new Map(data.suppliers.map(s=>[s.id,s]));
  const categories=[...new Set(['metals',...data.findings.map(f=>f.category || 'metals'),...data.suppliers.flatMap(s=>Object.keys(s.categories??{}))])].sort();
  const metals=metalCatalog(data),foam=foamCatalog(data);
  renderMaterials(metals);
  renderFoam(foam);
  renderSuppliers(data.suppliers);
  const category=el('material-category');
  let drawFabric;
  category.hidden=false;
  el('metal-heading').hidden=true;
  for(const key of categories)if(key!=='metals')category.add(new Option(displayLabel(key),key));
  function draw(){
    const key=category.value;
    el('metal-prices').hidden=key!=='metals';
    el('foam-prices').hidden=key!=='foam';
    const custom=key!=='metals'&&key!=='foam';
    el('other-prices').hidden=!custom;
    if(!custom)return;
    const fabric=key==='fabric';
    el('fabric-view').hidden=!fabric;
    el('other-note').hidden=fabric;
    el('other-list').hidden=fabric;
    if(fabric && drawFabric)return drawFabric();
    const rows=data.findings.filter(f=>f.category===key).map(f=>{
      const p=f.product;
      return {finding:f,supplier:map.get(f.supplier_id),p,rate:p.price==null?Infinity:p.price/p.quantity};
    }).sort((a,b)=>a.p.unit.localeCompare(b.p.unit)||a.rate-b.rate);
    if(fabric){
      drawFabric=renderFabric(rows,drawTable);
      return drawFabric();
    }
    drawTable(rows);
  }
  function drawTable(rows,star){
    const body=el('other-table').tBodies[0];
    body.replaceChildren();
    if(!rows.length)return message(body,3,'No findings yet.');
    for(const {finding,supplier,p,rate} of rows){
      const row=body.insertRow(),vendor=cell(row,link(supplier.name+' · '+p.description,p.url));
      if(star)vendor.prepend(star(finding));
      const details=document.createElement('small');
      details.textContent=Object.entries(p.specs??{}).filter(([key])=>!key.endsWith('_url')).map(([key,v])=>displayLabel(key)+' '+v).join(' · ');
      vendor.append(details);
      for(const [key,url] of Object.entries(p.specs??{}))if(key.endsWith('_url'))
        vendor.append(link(key==='image_url'?'Photo':displayLabel(key.slice(0,-4)),url),' · ');
      vendor.append(sourceLink(supplier.id));
      cell(row,Number.isFinite(rate)?priceFmt.format(rate)+'/'+p.unit:'Quote','number');
      cell(row,(p.price==null?'—':priceFmt.format(p.price))+' / '+p.quantity+' '+p.unit,'number');
    }
  }
  function route(){
    const key=location.hash==='#foam'?'foam':location.hash.startsWith('#materials/')?location.hash.slice(11):
      location.hash==='#materials'?'metals':null;
    if(key)category.value=categories.includes(key)?key:'metals';
    draw();
  }
  category.addEventListener('change',()=>{draw();history.replaceState(null,'','#'+priceHash());});
  window.addEventListener('hashchange',route);
  route();
}

async function startFinder(){
  el('refresh').onclick=()=>{if(!saving)location.reload();};
  if(!liveMode){
    syncMessage.textContent='Local data · Dec 14, 2026 · Changes stay on this device.';
    loadVans();
    load('trackers/sources.csv','csv',renderTrackers,'#trackers-table',3);
    load('trackers/materials.json','json',renderMaterials,'#materials-table',5);
    load('trackers/suppliers.json','json',renderSuppliers,'#suppliers-table',5);
    return;
  }
  syncMessage.textContent='Loading from Ruth…';
  try{
    const data=await vanApi({action:'load'});
    vehicles=data.vehicles;
    projectRows();
    renderTrackers(data.trackers);
    renderCatalog(data);
    syncMessage.textContent='';
  }catch{
    syncMessage.textContent='Could not load all the data. Refresh to retry.';
    document.querySelectorAll('td.empty').forEach(td=>{if(td.textContent.startsWith('Loading'))td.textContent='Unable to load.';});
  }
}
startFinder();
