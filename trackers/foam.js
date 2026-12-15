'use strict';

function foamCatalog({suppliers=[],findings=[]}) {
  const groups=new Map();
  for(const s of suppliers) groups.set(s.id,{
    ...s,...s.categories?.foam,shipping:s.storefront?.shipping || '',products:[]
  });
  for(const f of [...findings].sort((a,b)=>a.position-b.position)){
    if(f.category==='foam')
      groups.get(f.supplier_id)?.products.push(f.product);
  }
  return [...groups.values()].filter(s=>s.products.length);
}

function foamOffers(sources) {
  const offers=[];
  for(const source of sources) for(const item of source.products) {
    for(const sheet of item.sheets){
      const {width,length,price}=sheet;
      if(!(width>0 && length>0)) continue;
      offers.push({source,item,name:source.name,price,width,length,density:item.density_pcf,
        grade:item.thickness_in+'″ · '+item.ild+' ILD',size:width+' × '+length,url:sheet.url || item.url,
        rate:price>0 ? price*144/(width*length) : null});
    }
  }
  return offers;
}

function compareFoam(offers,{size,density,grade,view='best',sort='rate',asc=true}={}) {
  const rows=offers.filter(o=>(!grade || grade===o.grade) && (!size || o.size===size) && (!density || o.density===Number(density)));
  const best=new Map();
  for(const row of rows){
    const old=best.get(row.item);
    if(!old || (row.rate??Infinity)<(old.rate??Infinity)) best.set(row.item,row);
  }
  return (view==='best'?[...best.values()]:rows).sort((a,b)=>{
    if((a.rate==null)!==(b.rate==null)) return a.rate==null?1:-1;
    if((a[sort]==null)!==(b[sort]==null)) return a[sort]==null?1:-1;
    const diff=sort==='name'?a.name.localeCompare(b.name):a[sort]-b[sort];
    return (asc?diff:-diff) || a.rate-b.rate || a.price-b.price || a.name.localeCompare(b.name);
  });
}

function renderFoam(sources) {
  const offers=foamOffers(sources);
  const size=document.getElementById('foam-size'),density=document.getElementById('foam-density');
  const filters=document.getElementById('foam-filters'),view=document.getElementById('foam-view');
  const buttons=document.querySelectorAll('[data-foam-sort]');
  const body=document.querySelector('#foam-table tbody');
  const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  const grade=document.getElementById('foam-grade');
  for(const label of new Set(offers.map(o=>o.grade)))grade.add(new Option(label,label));
  if(offers.some(o=>o.grade==='3″ · 50 ILD'))grade.value='3″ · 50 ILD';
  const bySize=[...offers].sort((a,b)=>a.width-b.width || a.length-b.length);
  for(const pair of new Set(bySize.map(o=>o.size))) size.add(new Option(pair+' in',pair));
  for(const n of [...new Set(offers.map(o=>o.density).filter(Boolean))].sort((a,b)=>a-b))
    density.add(new Option(n+' lb/ft³',n));
  let sort='rate',asc=true;
  function detail(parent,value,cls=''){
    const small=document.createElement('small');
    small.className=cls;
    small.append(value);
    parent.append(small);
  }
  function draw(){
    const rows=compareFoam(offers,{size:size.value,grade:grade.value,density:density.value,view:view.value,sort,asc});
    for(const btn of buttons){
      const active=btn.dataset.foamSort===sort;
      btn.closest('th').setAttribute('aria-sort',active?(asc?'ascending':'descending'):'none');
      btn.querySelector('[aria-hidden]').textContent=active?(asc?'↑':'↓'):'↕';
    }
    document.getElementById('foam-count').textContent=rows.length+' shown · '+offers.length+
      ' sheet sizes and grades · '+sources.length+' suppliers with findings';
    body.replaceChildren();
    if(!rows.length) return message(body,6,offers.length?'No matches. Try a different size or density.':'No matching sheets recorded.');
    for(const r of rows){
      const row=body.insertRow();
      const supplier=cell(row,link(r.name,r.url));
      const d=r.density==null?'—':r.density+' lb/ft³';
      detail(supplier,r.item.description+' · '+r.grade);
      detail(supplier,sourceLink(r.source.id));
      detail(supplier,r.size+' in · '+d,'compact profile');
      if(r.item.spec_url && r.item.spec_url!==r.url) detail(supplier,link('Specs',r.item.spec_url));
      cell(row,r.size+' in','wide profile');
      cell(row,r.density??'—','wide number');
      cell(row,r.rate==null?'—':money.format(r.rate),'number rate');
      const price=cell(row,r.price==null?'Unpriced':money.format(r.price),'number');
      const shipping=link(r.source.delivery||'Details',r.source.shipping_url||r.source.url);
      detail(price,shipping.cloneNode(true),'compact');
      const delivery=cell(row,shipping,'wide');
      if(r.source.shipping)detail(delivery,r.source.shipping);
      if(r.source.pricing_checked)detail(supplier,'Checked '+r.source.pricing_checked);
    }
  }
  filters.hidden=false;
  filters.addEventListener('change',draw);
  for(const btn of buttons)btn.addEventListener('click',()=>{
    asc=sort!==btn.dataset.foamSort || !asc;
    sort=btn.dataset.foamSort;
    draw();
  });
  draw();
}

if(typeof module!=='undefined') module.exports={foamCatalog,foamOffers,compareFoam};
