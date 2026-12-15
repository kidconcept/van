'use strict';

// Keep the unit rates and order used by the shared findings table.
function filterFabrics(rows, filter, query) {
  const terms=query.trim().toLowerCase().split(/\s+/);
  return rows.filter(({finding,p,supplier,rate})=>{
    const s=p.specs??{};
    if(filter==='favorites' && finding.favorite!==true)return false;
    if(filter==='budget' || filter==='rated'){
      if(!['yd','yard'].includes(p.unit) || !(rate>0 && rate<10))return false;
      if(/\btaupe\b/i.test([p.description,s.pattern,s.color].join(' ')))return false;
      if(filter==='rated' && !(parseInt(String(s.double_rubs).replaceAll(',',''),10)>=30000))return false;
    }
    const text=[supplier.name,p.description,s.pattern,s.material,s.use,s.weight,s.coupon].join(' ').toLowerCase();
    return terms.every(word=>text.includes(word));
  });
}

function fabricCard({finding,p,rate,supplier},star) {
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
  item.append(product,star(finding));
  return item;
}

// The session returns the verified finding after the revision-checked write.
async function saveFabricFavorite(finding,favorite){
  const {id,revision}=finding;
  const change={id,expectedRevision:revision,requestId:crypto.randomUUID(),patch:{favorite}};
  const [saved]=await vanApi({action:'favorite',change});
  if(saved?.id!==id || saved.category!=='fabric' || saved.revision!==revision+1 || saved.favorite!==favorite)
    throw Error('Unconfirmed favorite');
  finding.favorite=saved.favorite;
  finding.revision=saved.revision;
}

function renderFabric(rows,drawTable){
  const cards=el('fabric-cards'),filter=el('fabric-filter'),query=el('fabric-query'),layout=el('fabric-layout');
  const note=el('fabric-note'),pending=new Set(),failed=new Set(),buttons=new Map();

  function updateStar(finding){
    const button=buttons.get(finding);
    if(!button)return;
    button.setAttribute('aria-pressed',String(finding.favorite===true));
    button.textContent=finding.favorite?'★':'☆';
    button.disabled=pending.has(finding);
  }

  async function save(finding,value){
    if(pending.has(finding))return;
    pending.add(finding);
    updateStar(finding);
    note.textContent='Saving…';
    try{
      await saveFabricFavorite(finding,value);
      failed.delete(finding);
    }catch{
      failed.add(finding);
    }finally{
      pending.delete(finding);
      note.textContent=failed.size?'Could not confirm all favorites. Refresh to check.':
        pending.size?'Saving…':'Favorites saved to Ruth.';
      if(filter.value==='favorites' && !el('fabric-view').hidden)draw();
      else updateStar(finding);
    }
  }
  function star(finding){
    const button=document.createElement('button');
    button.type='button';
    button.className='fabric-star';
    button.setAttribute('aria-label','Favorite '+finding.product.description);
    buttons.set(finding,button);
    updateStar(finding);
    button.onclick=()=>save(finding,!finding.favorite);
    return button;
  }
  function draw(){
    buttons.clear();
    const results=filterFabrics(rows,filter.value,query.value);
    const table=layout.value==='table';
    el('fabric-count').textContent=results.length?results.length+' of '+rows.length+' fabrics':'No matching fabrics';
    el('other-list').hidden=!table;
    cards.hidden=table;
    if(table)drawTable(results,star);
    else cards.replaceChildren(...results.map(row=>fabricCard(row,star)));
  }
  // Only untouched rows can inherit an old browser star. Never revive an explicit unstar.
  async function importStars(){
    let legacy;
    try{legacy=JSON.parse(localStorage.getItem('van.fabric.favorites.v1'));}catch{return;}
    if(!Array.isArray(legacy))return;
    const ids=new Set(legacy);
    for(const {finding} of rows){
      if(finding.favorite===null && ids.has(finding.id))await save(finding,true);
    }
  }
  query.oninput=filter.onchange=layout.onchange=draw;
  importStars();
  return draw;
}

if(typeof module!=='undefined')module.exports={filterFabrics,fabricCard,saveFabricFavorite};
