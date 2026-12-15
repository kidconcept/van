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
    if((item.category??"metals")!=="metals")continue;
    if(!products.has(item.supplier_id)) products.set(item.supplier_id,[]);
    products.get(item.supplier_id).push(item.product);
  }
  return data.suppliers.filter(s=>products.has(s.id)).map(s=>({
    id:s.id,url:s.categories?.metals?.url??s.url,shipping_url:s.shipping_url??s.url,shipping:s.delivery??'',last_checked:s.last_checked,
    ...s.storefront,name:s.name,products:products.get(s.id)
  }));
}

async function vanApi(data){
  const res=await fetch('/api/vans',{method:'POST',credentials:'same-origin',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if(!res.ok)throw Error(res.status===409?'Change rejected. Reload to check the latest version.':
    res.status===400?'Check the selected values and try again.':'Check your Ruth connection, then reload.');
  return res.json();
}
