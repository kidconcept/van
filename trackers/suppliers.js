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

function findSuppliers(suppliers, {state, region, delivery, query = ''} = {}) {
  const terms = query.trim().toLowerCase().replaceAll('1/2', '½').replaceAll('3/4', '¾')
    .replaceAll('1/4', '¼').replaceAll('3/8', '⅜').split(/\s+/);
  const matches = [];
  for (const s of suppliers) {
    if (delivery && s.delivery !== delivery) continue;
    const cities = s.locations.filter(city => {
      const code = city.slice(-2);
      return (!state || code === state) && (!region || supplierRegions[region].includes(code));
    });
    if ((state || region) && !cities.length) continue;
    const locations = cities.map(c => c + ' ' + supplierStates[c.slice(-2)]);
    const text = [s.name, s.notes, ...locations].join(' ').toLowerCase();
    if (!terms.every(t => text.includes(t))) continue;
    matches.push({...s, locations:cities});
  }
  return matches;
}

function renderSuppliers(suppliers, priceSources = []) {
  const form = document.getElementById('supplier-filters');
  const {query, region, state, delivery} = form.elements;
  const count = document.getElementById('supplier-count');
  const body = document.querySelector('#suppliers-table tbody');
  const prices = new Map(priceSources.map(s => [s.name, s]));
  const best = new Map();
  for (const offer of materialOffers(priceSources)) {
    if (offer.rate != null && offer.rate < (best.get(offer.name)?.rate ?? Infinity)) {
      best.set(offer.name, offer);
    }
  }
  const covered = new Set(suppliers.flatMap(s => s.locations.map(c => c.slice(-2))));
  const ships = suppliers.filter(s => s.delivery === 'Ships').length;
  document.getElementById('source-count').textContent = '(' + suppliers.length + ')';
  document.getElementById('supplier-summary').textContent =
    covered.size + ' states · ' + ships + ' offer shipping. Filter by supplier location. ' +
    'Locations include offices and selected branches. Confirm stock, bar length and delivery to your ZIP.';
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
    const rows = findSuppliers(suppliers, {
      region:region.value, state:state.value, delivery:delivery.value, query:query.value
    });
    const priced = rows.filter(s => best.has(s.name)).length;
    count.textContent = rows.length + (rows.length === 1 ? ' supplier' : ' suppliers') +
      (prices.size ? ' · ' + priced + ' with prices per foot before shipping and tax' : '');
    body.replaceChildren();
    if (!rows.length) return message(body, 4, 'No matches. Clear filters or try another state.');
    for (const s of rows) {
      const row = body.insertRow();
      const vendor = cell(row, link(s.name, s.url), 'supplier-name');
      const checked = document.createElement('small');
      checked.textContent = (s.catalog_check === 'indexed' ? 'Search listing only · ' : 'Checked ') + s.last_checked;
      vendor.append(checked);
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
      const offer = best.get(s.name);
      if (offer) {
        const rate = document.createElement('strong');
        rate.textContent = 'From $' + offer.rate.toFixed(2) + '/ft · ' + offer.size + ' in' +
          (offer.item.unitOnly ? '' : ' · ' + (offer.pieces > 1 ? offer.pieces + ' × ' : '') + offer.feet + ' ft');
        notes.prepend(rate);
      }
      const source = prices.get(s.name);
      if (source) detail(notes, offer ? 'Order details' : 'Request a quote', source.shipping);
    }
  }

  function syncHash() {
    if (!location.hash.startsWith('#suppliers')) return;
    const code = location.hash.split('/')[1] || '';
    if (state.value !== code) {
      form.reset();
      setStates();
      state.value = code;
    }
    draw();
  }
  function update() {
    history.replaceState(null, '', '#' + supplierHash());
    draw();
  }
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => {
    if (e.target === region) setStates();
    if (e.target !== query) update();
  });
  form.addEventListener('input', e => { if (e.target === query) draw(); });
  form.addEventListener('reset', () => queueMicrotask(() => {
    setStates();
    update();
  }));
  window.addEventListener('hashchange', syncHash);
  form.hidden = false;
  setStates();
  if (location.hash.startsWith('#suppliers')) syncHash();
  else draw();
}

if (typeof module !== 'undefined') module.exports = {findSuppliers, supplierStates, supplierRegions};
