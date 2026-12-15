'use strict';
// View models for authenticated Supabase data.
function vehicleGroup(v) {
  const {title,year,mileage,price,location,vin}=v;
  return {key:v.id,keys:v.legacy_keys,folder:v.status,revision:v.revision,
    row:{...v.listings[0],title,year,mileage,price,location,vin},urls:v.listings.map(row=>row.url)};
}

function metalCatalog(data) {
  const products=new Map();
  for(const item of [...data.findings].sort((a,b)=>a.position-b.position)){
    if((item.category??"metals")!=="metals")continue;
    if(!products.has(item.supplier_id)) products.set(item.supplier_id,[]);
    products.get(item.supplier_id).push(item.product);
  }
  return data.suppliers.filter(s=>products.has(s.id)).map(s=>({
    id:s.id,url:s.categories?.metals?.url??s.url,shipping_url:s.shipping_url??s.url,shipping:s.delivery??'',last_checked:s.last_checked,
    ...s.storefront,name:s.name,products:products.get(s.id)
  }));
}

// A session must be explicitly established before reading private records.
async function vanApi(data){
  if(!window.vanSession)throw Error('Sign in to load private data.');
  const read=section=>window.vanSession.workspace(section,null);
  if(data.action==='load'){
    const [vehicles,trackers,suppliers,findings]=await Promise.all(
      ['vehicles','trackers','suppliers','findings'].map(read));
    return {vehicles,trackers,suppliers,findings};
  }
  if(data.action==='gallery')return (await read('vehicles')).find(v=>v.id===data.id)?.research?.gallery;
  if(data.action==='save')return window.vanSession.workspace('vehicles',data.changes);
  if(data.action==='favorite')return window.vanSession.workspace('findings',[data.change]);
  throw Error('Unknown finder action.');
}
