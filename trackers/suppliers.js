// State filters describe listed business locations, never a delivery radius.
const supplierStates = {
  AL: 'Alabama',   AK: 'Alaska',   AZ: 'Arizona',   AR: 'Arkansas',
  CA: 'California',   CO: 'Colorado',   CT: 'Connecticut',   DE: 'Delaware',
  FL: 'Florida',   GA: 'Georgia',   HI: 'Hawaii',   ID: 'Idaho',
  IL: 'Illinois',   IN: 'Indiana',   IA: 'Iowa',   KS: 'Kansas',
  KY: 'Kentucky',   LA: 'Louisiana',   ME: 'Maine',   MD: 'Maryland',
  MA: 'Massachusetts',   MI: 'Michigan',   MN: 'Minnesota',   MS: 'Mississippi',
  MO: 'Missouri',   MT: 'Montana',   NE: 'Nebraska',   NV: 'Nevada',
  NH: 'New Hampshire',   NJ: 'New Jersey',   NM: 'New Mexico',   NY: 'New York',
  NC: 'North Carolina',   ND: 'North Dakota',   OH: 'Ohio',   OK: 'Oklahoma',
  OR: 'Oregon',   PA: 'Pennsylvania',   RI: 'Rhode Island',   SC: 'South Carolina',
  SD: 'South Dakota',   TN: 'Tennessee',   TX: 'Texas',   UT: 'Utah',
  VT: 'Vermont',   VA: 'Virginia',   WA: 'Washington',   WV: 'West Virginia',
  WI: 'Wisconsin',   WY: 'Wyoming'
};
const supplierRegions = {
  Northeast: 'CT ME MA NH RI VT NJ NY PA'.split(' '),
  Midwest: 'IL IN MI OH WI IA KS MN MO NE ND SD'.split(' '),
  South: 'DE FL GA MD NC SC VA WV AL KY MS TN AR LA OK TX'.split(' '),
  West: 'AZ CO ID MT NV NM UT WY AK CA HI OR WA'.split(' ')
};

function supplierHash() {
  const state = document.getElementById('supplier-filters').elements.state.value;
  return 'suppliers' + (state ? '/' + state : '');
}

const pricingLabels = {
  pending: 'Not started', review: 'Needs review', catalog: 'Catalog only',
  quote: 'Quote needed', unavailable: 'Unavailable', priced: 'Priced'
};

function findSuppliers(suppliers, {state, region, delivery, progress, category, order = 0, query = ''} = {}) {
  const terms = query.trim().toLowerCase().replaceAll('1/2', '½').replaceAll('3/4', '¾')
    .replaceAll('1/4', '¼').replaceAll('3/8', '⅜').split(/\s+/);
  const matches = [];
  for (const s of suppliers) {
    if (delivery && s.delivery !== delivery) continue;
    const checks = s.categories || {metals:s};
    const keys = Object.keys(checks).filter(k=>!category || k===category);
    if (!keys.length || (progress && !keys.some(k=>progress==='unpriced' ?
      checks[k].pricing_status!=='priced' : checks[k].pricing_status===progress))) continue;
    const cities = s.locations.filter(city => {
      const code = city.slice(-2);
      return (!state || code === state) && (!region || supplierRegions[region].includes(code));
    });
    if ((state || region) && !cities.length) continue;
    const locations = cities.map(c => c + ' ' + supplierStates[c.slice(-2)]);
    const text = [s.name, s.notes, ...keys, ...keys.map(k=>checks[k].pricing_note), ...locations].join(' ').toLowerCase();
    if (!terms.every(t => text.includes(t))) continue;
    matches.push({...s, locations:cities, pricing_status:checks[keys[0]].pricing_status});
  }
  if (order) {
    const statuses = Object.keys(pricingLabels);
    matches.sort((a, b) => order * (statuses.indexOf(a.pricing_status) - statuses.indexOf(b.pricing_status))
      || a.name.localeCompare(b.name));
  }
  return matches;
}

function renderSuppliers(input, priceSources = [], sheets = []) {
  const suppliers=input.map(s=>({...s,categories:s.categories || {metals:s}}));
  const keys=[...new Set(suppliers.flatMap(s=>Object.keys(s.categories)))].sort((a,b)=>
    (a==='metals'?-1:b==='metals'?1:a.localeCompare(b)));
  const form=document.getElementById('supplier-filters');
  const {query,region,state,delivery,progress,category}=form.elements;
  const mobileSort=document.getElementById('progress-mobile');
  const count=document.getElementById('supplier-count');
  const table=document.getElementById('suppliers-table'),body=table.tBodies[0];
  const header=table.tHead.rows[0];
  const prices=new Map([...priceSources,...sheets].map(s=>[s.name,s]));
  const best=new Map();
  for(const [key,offers] of [['metals',materialOffers(priceSources)],['foam',foamOffers(sheets)]]){
    for(const offer of offers){
      const id=key+'/'+offer.name;
      if(offer.rate!=null && offer.rate<(best.get(id)?.rate??Infinity)) best.set(id,offer);
    }
  }
  let order=0,sorted='',focusId='';
  const sorts=new Map();
  const label=k=>k.charAt(0).toUpperCase()+k.slice(1).replaceAll(/[-_]/g,' ');
  header.cells[1].remove();
  for(const [index,key] of keys.entries()){
    const th=document.createElement('th'),btn=document.createElement('button');
    th.scope='col';btn.type='button';
    btn.addEventListener('click',()=>{order=sorted===key&&order===1?-1:1;sorted=key;draw();});
    sorts.set(key,btn);
    th.append(btn);
    header.insertBefore(th,header.cells[index+1]);
    category.add(new Option(label(key),key));
  }
  category.hidden=keys.length<=1;
  document.getElementById('source-count').textContent='('+suppliers.length+')';
  progress.add(new Option('Without price','unpriced'));
  for(const [key,title] of Object.entries(pricingLabels))progress.add(new Option(title,key));
  const pricedTotal=suppliers.filter(s=>Object.values(s.categories).some(c=>c.pricing_status==='priced')).length;
  document.getElementById('supplier-summary').textContent=pricedTotal+' of '+suppliers.length+
    ' sources have prices. Each material has its own check status. Rates exclude shipping and tax.';
  for (const name of Object.keys(supplierRegions)) region.add(new Option(name, name));

  function setStates() {
    const current = state.value;
    state.length = 1;
    for (const [code, name] of Object.entries(supplierStates)) {
      if (region.value && !supplierRegions[region.value].includes(code)) continue;
      const total = suppliers.filter(s => s.locations.some(c => c.endsWith(', ' + code))).length;
      state.add(new Option(name + ' (' + total + ')', code, false, code === current));
    }
  }

  function detail(parent, label, text) {
    const block = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = label;
    block.append(summary, text);
    parent.append(block);
  }

  function draw() {
    const rows = findSuppliers(focusId ? suppliers.filter(s=>s.id===focusId) : suppliers, {
      region:region.value, state:state.value, delivery:delivery.value, query:query.value,
      progress:progress.value, category:category.value
    });
    const statuses=Object.keys(pricingLabels);
    if(order && sorted)rows.sort((a,b)=>{
      const left=a.categories[sorted],right=b.categories[sorted];
      if(!left || !right)return Number(!left)-Number(!right);
      return order*(statuses.indexOf(left.pricing_status)-statuses.indexOf(right.pricing_status)) ||
        a.name.localeCompare(b.name);
    });
    for(const [key,btn] of sorts){
      const dir=sorted===key?order:0;
      btn.parentElement.setAttribute('aria-sort',dir===0?'none':dir===1?'ascending':'descending');
      btn.textContent=label(key)+(dir===0?' ↕':dir===1?' ↑':' ↓');
    }
    mobileSort.querySelector('span').textContent=order===0?'↕':order===1?'↑':'↓';
    const priced=rows.filter(s=>Object.entries(s.categories).some(([key,c])=>
      (!category.value||category.value===key) && c.pricing_status==='priced')).length;
    count.textContent=rows.length+(rows.length===1?' source':' sources')+' · '+priced+' priced';
    if(focusId){
      const back=document.createElement('a');
      back.href='#suppliers';back.textContent='Show all sources';
      count.append(' · ',back);
    }
    body.replaceChildren();
    if (!rows.length) return message(body, 4+keys.length, 'No matches. Clear filters or try another state.');
    for (const s of rows) {
      const row = body.insertRow();
      cell(row, link(s.name, s.url), 'supplier-name');
      for (const key of keys) {
        const check=s.categories[key],td=cell(row,'','supplier-progress');
        if(!check){td.textContent='—';td.classList.add('no-check');continue;}
        const badge=document.createElement('span');
        badge.dataset.status=check.pricing_status;
        badge.textContent=pricingLabels[check.pricing_status];
        const title=document.createElement('b');
        title.textContent=label(key)+' ';
        td.append(title,badge);
        const checked=check.pricing_checked || check.last_checked;
        if(checked){
          const date=document.createElement('small');
          date.textContent=(check.pricing_checked?'':check.catalog_check==='indexed'?'Indexed ':'Checked ')+checked;
          td.append(date);
        }
      }
      const locations = cell(row, '', 'supplier-cities');
      if (s.locations.length > 3) {
        detail(locations, s.locations.length + ' locations', s.locations.join(' · '));
      } else {
        locations.textContent = s.locations.join(' · ') || (s.location_url ? '' : 'Location unlisted');
      }
      if (s.location_url && s.location_url !== s.url && s.location_url !== s.shipping_url) {
        locations.append(link('Locations', s.location_url));
      }
      const service = s.delivery === 'Regional' ? 'Regional delivery' :
        s.delivery === 'Confirm' ? 'Confirm delivery' : s.delivery;
      cell(row, s.shipping_url ? link(service, s.shipping_url) : service, 'supplier-service');
      const notes = cell(row, s.notes, 'supplier-notes');
      let offer;
      for(const [key,check] of Object.entries(s.categories)){
        if(category.value && category.value!==key)continue;
        if(check.pricing_note){
          const note=document.createElement('div');
          note.className='pricing-note';
          note.textContent=label(key)+' · '+check.pricing_note;
          notes.append(note);
        }
        const current=best.get(key+'/'+s.name);
        if(current){
          offer=current;
          const rate=document.createElement('strong');
          const text='From $'+offer.rate.toFixed(2)+(key==='foam'?'/ft² · ':'/ft · ')+offer.size+' in'+
            (key==='foam'||offer.item.unitOnly?'':' · '+(offer.pieces>1?offer.pieces+' × ':'')+barLength(offer.feet));
          rate.append(link(text,offer.url||offer.item.url||offer.source.url));
          notes.prepend(rate);
        }
        if(check.url && check.url!==s.url)notes.append(link(label(key)+' catalog',check.url));
      }
      const source = prices.get(s.name);
      if (source?.shipping) detail(notes, offer ? 'Order details' : 'Request a quote', source.shipping);
    }
  }

  function syncHash() {
    if (!location.hash.startsWith('#suppliers')) return;
    const [,part,uuid]=location.hash.split('/');
    const code=part==='id'?'':part||'';
    const selected=part==='id'?uuid:'';
    if(state.value!==code || focusId!==selected){
      form.reset();
      order=0;
      focusId=selected;
      setStates();
      state.value=code;
    }
    draw();
  }
  function update(){
    focusId='';
    history.replaceState(null,'','#'+supplierHash());
    draw();
  }
  mobileSort.addEventListener('click',()=>{
    sorted=category.value||keys[0];
    order=order===1?-1:1;
    draw();
  });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => {
    if (e.target === region) setStates();
    if (e.target !== query) update();
  });
  form.addEventListener('input', e => { if (e.target === query) update(); });
  // The native reset event fires before the controls change. Redraw only after reset() returns.
  form.querySelector('button[type="reset"]').addEventListener('click', event => {
    event.preventDefault();
    form.reset();
    order = 0;
    setStates();
    update();
  });
  window.addEventListener('hashchange', syncHash);
  form.hidden = false;
  setStates();
  if (location.hash.startsWith('#suppliers')) syncHash();
  else draw();
}

if (typeof module !== 'undefined') module.exports = {findSuppliers, supplierStates, supplierRegions, pricingLabels};
