'use strict';
const liveMode=document.body.hasAttribute('data-ruth');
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

async function startFinder(){
  if(!liveMode){
    el('archive').hidden=false;
    el('open-live').onclick=e=>{e.currentTarget.hash=location.hash;};
    loadVans();
    load('trackers/sources.csv','csv',renderTrackers,'#trackers-table',3);
    const prices=load('trackers/materials.json','json',renderMaterials,'#materials-table',5);
    load('trackers/suppliers.json','json',async rows=>renderSuppliers(rows,await prices),'#suppliers-table',5);
    return;
  }
  el('workspace').hidden=false;
  el('refresh').onclick=()=>{if(!saving)location.reload();};
  syncMessage.textContent='Loading from Ruth…';
  try{
    const data=await vanApi({action:'load'});
    vehicles=data.vehicles;
    projectRows();
    renderTrackers(data.trackers);
    const sources=metalCatalog(data);
    renderMaterials(sources);
    renderSuppliers(data.suppliers,sources);
    syncMessage.textContent='';
  }catch{
    syncMessage.textContent='Could not load all the data. Check Ruth Connect, then refresh.';
    document.querySelectorAll('td.empty').forEach(td=>{if(td.textContent.startsWith('Loading'))td.textContent='Unable to load.';});
  }
}
startFinder();
