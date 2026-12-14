'use strict';
// The archive and private site share display helpers. Only the private build makes MCP calls.
function vehicleGroup(v) {
  const {title,year,mileage,price,location,vin}=v;
  return {key:v.id,keys:v.legacy_keys,folder:v.status,revision:v.revision,
    row:{...v.listings[0],title,year,mileage,price,location,vin},urls:v.listings.map(row=>row.url)};
}

function metalCatalog(data) {
  const products=new Map();
  for(const item of [...data.findings].sort((a,b)=>a.position-b.position)){
    if(!products.has(item.supplier_id)) products.set(item.supplier_id,[]);
    products.get(item.supplier_id).push(item.product);
  }
  return data.suppliers.filter(s=>products.has(s.id)).map(s=>({
    url:s.url,shipping_url:s.shipping_url??s.url,shipping:s.delivery??'',last_checked:s.last_checked,
    ...s.storefront,name:s.name,products:products.get(s.id)
  }));
}

function localPlan(file,vehicles) {
  const record=v=>v && typeof v==='object' && !Array.isArray(v);
  if(file?.version!==1 || !record(file.dispositions) || !record(file.details))
    throw Error('Choose the JSON file exported from Transit Connect Finder.');
  const aliases=new Map(), candidates=new Map(), skipped=[];
  for(const v of vehicles){
    if(v.merged_into) continue;
    for(const key of new Set([v.id,...v.legacy_keys,...v.listings.map(groupKey)]))
      aliases.set(key,aliases.has(key)?null:v);
  }
  const keys=new Set([...Object.keys(file.dispositions),...Object.keys(file.details)]);
  for(const key of keys){
    const v=aliases.get(key);
    if(!v){skipped.push('No unique match · '+key);continue;}
    if(!candidates.has(v)) candidates.set(v,{patch:{},invalid:false});
    const item=candidates.get(v);
    function propose(field,value){
      if(Object.hasOwn(item.patch,field) && item.patch[field]!==value) item.invalid=true;
      item.patch[field]=value;
    }
    if(Object.hasOwn(file.dispositions,key)){
      const status=file.dispositions[key];
      if([...FOLDERS,'deleted'].includes(status))propose('status',status);
      else item.invalid=true;
    }
    if(Object.hasOwn(file.details,key)){
      const saved=file.details[key];
      if(!record(saved)){item.invalid=true;continue;}
      for(const field of Object.keys(saved)){
        try{
          const n=pinnedFieldValue(field,saved[field]);
          if(n===null) continue;
          if(n>(field==='finalPrice'?9999999999.99:2147483647)){item.invalid=true;continue;}
          propose(field==='finalPrice'?'final_price':'driving_miles',n);
        }catch{item.invalid=true;}
      }
    }
  }
  const changes=[];
  let same=0;
  for(const [v,{patch,invalid}] of candidates){
    if(invalid){skipped.push('Check conflicting or invalid entries · '+v.title+' · '+v.location);continue;}
    for(const field of Object.keys(patch)) if(v[field]===patch[field]) delete patch[field];
    if(!Object.keys(patch).length){same++;continue;}
    const review=v.revision>1 || v.status==='deleted' || patch.status==='deleted' ||
      (v.status!=='review' && patch.status!=null) ||
      Object.keys(patch).some(f=>f!=='status' && v[f]!=null);
    changes.push({v,patch,review});
  }
  return {changes,skipped,same};
}

async function vanApi(data){
  const res=await fetch('/api/vans',{method:'POST',credentials:'same-origin',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if(!res.ok)throw Error(res.status===409?'Change rejected. Reload to check the latest version.':
    res.status===400?'Check the selected values and try again.':'Check your Ruth connection, then reload.');
  return res.json();
}
