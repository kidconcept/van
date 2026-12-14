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
  const controls=[...document.querySelectorAll('#vans-table .actions button, #vans-table input, #apply-local, #import-local')];
  controls.forEach(c=>c.disabled=true);
  syncMessage.textContent='Saving…';
  try{
    const changes=edits.map(({key,revision,patch})=>({id:key,expectedRevision:revision,requestId:crypto.randomUUID(),patch}));
    const rows=await vanApi({action:'save',changes});
    const saved=new Map(rows.map(row=>[row.id,row]));
    if(!changes.every(c=>saved.has(c.id)))throw Error('Reload to confirm your changes.');
    vehicles=vehicles.map(v=>saved.get(v.id)??v);
    el('review-local').replaceChildren();
    el('import-local').value='';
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

async function previewLocal(){
  const box=el('review-local'), file=el('import-local').files[0];
  box.replaceChildren();
  if(!file)return;
  try{
    if(file.size>2*1024*1024)throw Error('File exceeds 2 MB.');
    const {changes,skipped,same}=localPlan(JSON.parse(await file.text()),vehicles);
    if(file!==el('import-local').files[0])return;
    const text=document.createElement('p');
    text.textContent=changes.length+' changes · '+same+' already match · '+skipped.length+' skipped. Check any unchecked changes you want to apply.';
    box.append(text);
    const fields={status:'Status',final_price:'Total $',driving_miles:'Miles'};
    const selected=[];
    for(const {v,patch,review} of changes){
      const line=document.createElement('label'), cb=document.createElement('input');
      cb.type='checkbox';cb.checked=!review;
      const note=Object.keys(patch).map(f=>fields[f]+' '+(v[f]??'—')+' → '+patch[f]).join(' · ');
      line.append(cb,' '+v.title+' · '+v.location+' · '+v.mileage+' mi · '+note);
      box.append(line);
      selected.push({cb,key:v.id,revision:v.revision,patch});
    }
    if(changes.length){
      const apply=document.createElement('button');apply.id='apply-local';apply.type='button';
      apply.textContent='Apply selected changes';
      apply.onclick=()=>{
        const edits=selected.filter(x=>x.cb.checked);
        if(!edits.length||edits.length>100){syncMessage.textContent='Select between 1 and 100 changes.';return;}
        saveToRuth(edits);
      };
      box.append(apply);
    }
    for(const msg of skipped){
      const p=document.createElement('p');p.textContent=msg;box.append(p);
    }
  }catch(e){box.textContent=e instanceof SyntaxError?'Choose a valid JSON export.':e.message;}
}

function exportDecisions(){
  try{
    const dispositions=JSON.parse(localStorage.getItem(LOCAL_ACTIONS_KEY)??'{}');
    const details=JSON.parse(localStorage.getItem(PINNED_DETAILS_KEY)??'{}');
    const count=new Set([...Object.keys(dispositions),...Object.keys(details)]).size;
    if(!count){syncMessage.textContent='No saved changes here. Use the browser and profile where you pinned or trashed vans.';return;}
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,dispositions,details})],{type:'application/json'}));
    a.download='van-decisions.json';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    syncMessage.textContent='Choose van-decisions.json under Import saved changes on the live site. This copy stays in your browser.';
  }catch{syncMessage.textContent='Could not read this browser’s saved changes. Keep the browser data intact.';}
}
async function startFinder(){
  if(!liveMode){
    el('archive').hidden=false;
    el('export-local').onclick=exportDecisions;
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
    el('import-local').onchange=previewLocal;
    el('import-local').disabled=false;
    syncMessage.textContent='';
  }catch{
    syncMessage.textContent='Could not load all the data. Check Ruth Connect, then refresh.';
    document.querySelectorAll('td.empty').forEach(td=>{if(td.textContent.startsWith('Loading'))td.textContent='Unable to load.';});
  }
}
startFinder();
