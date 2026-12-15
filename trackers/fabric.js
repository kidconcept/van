'use strict';

// Keep the unit rates and order used by the shared findings table.
function filterFabrics(rows, filter, query, favorites) {
  const terms=query.trim().toLowerCase().split(/\s+/);
  return rows.filter(({id,p,supplier,rate})=>{
    const s=p.specs??{};
    if(filter==='favorites' && !favorites.has(id))return false;
    if(filter==='budget' || filter==='rated'){
      if(!['yd','yard'].includes(p.unit) || !(rate>0 && rate<10))return false;
      if(/\btaupe\b/i.test([p.description,s.pattern,s.color].join(' ')))return false;
      if(filter==='rated' && !(parseInt(String(s.double_rubs).replaceAll(',',''),10)>=30000))return false;
    }
    const text=[supplier.name,p.description,s.pattern,s.material,s.use,s.weight,s.coupon].join(' ').toLowerCase();
    return terms.every(word=>text.includes(word));
  });
}

function fabricCard({id,p,rate,supplier},star) {
  const item=document.createElement('li'),product=link('',p.url),s=p.specs??{};
  const photo=document.createElement('span');
  photo.className='fabric-photo';
  photo.textContent='View print at store';
  try{
    const url=new URL(s.image_url);
    if(url.protocol==='https:' && !url.username && !url.password){
      const img=document.createElement('img');
      img.alt=s.pattern||p.description;
      img.loading='lazy';
      img.referrerPolicy='no-referrer';
      img.onerror=()=>img.remove();
      img.src=url.href;
      photo.append(img);
    }
  }catch{}
  product.append(photo);
  function line(tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    product.append(node);
  }
  line('strong',Number.isFinite(rate)?priceFmt.format(rate)+'/'+p.unit:'Quote');
  if(s.coupon)line('b','With code '+s.coupon);
  line('span',p.description);
  line('small',supplier.name);
  const wear=s.double_rubs?s.double_rubs+' double rubs':s.weight||s.use;
  line('small',[s.width,wear].filter(Boolean).join(' · '));
  if(s.rating_source)line('small','Rating from another listing');
  item.append(product,star(id,p.description));
  return item;
}

function renderFabric(rows,drawTable){
  const cards=el('fabric-cards'),filter=el('fabric-filter'),query=el('fabric-query'),layout=el('fabric-layout');
  const key='van.fabric.favorites.v1';
  let favorites=new Set();
  try{favorites=new Set(JSON.parse(localStorage.getItem(key)??'[]'));}catch{}
  function star(id,name){
    const button=document.createElement('button');
    button.type='button';
    button.className='fabric-star';
    button.setAttribute('aria-label','Favorite '+name);
    function update(){
      button.setAttribute('aria-pressed',String(favorites.has(id)));
      button.textContent=favorites.has(id)?'★':'☆';
    }
    button.onclick=()=>{
      if(favorites.has(id))favorites.delete(id);else favorites.add(id);
      try{localStorage.setItem(key,JSON.stringify([...favorites]));}
      catch{el('fabric-note').textContent='Browser storage unavailable. Stars last until you leave this view.';}
      if(filter.value==='favorites')draw();else update();
    };
    update();
    return button;
  }
  function draw(){
    const results=filterFabrics(rows,filter.value,query.value,favorites);
    const table=layout.value==='table';
    el('fabric-count').textContent=results.length?results.length+' of '+rows.length+' fabrics':'No matching fabrics';
    el('other-list').hidden=!table;
    cards.hidden=table;
    if(table)drawTable(results,star);
    else cards.replaceChildren(...results.map(row=>fabricCard(row,star)));
  }
  query.oninput=filter.onchange=layout.onchange=draw;
  draw();
}

if(typeof module!=='undefined')module.exports={filterFabrics,fabricCard};
