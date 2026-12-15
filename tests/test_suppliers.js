const assert = require('node:assert/strict');
const suppliers = require('../trackers/suppliers.json');
const prices = require('../trackers/materials.json');
const {findSuppliers, supplierRegions, supplierStates, pricingLabels} = require('../trackers/suppliers.js');
const {materialOffers, barLength} = require('../trackers/materials.js');

const states = Object.keys(supplierStates);
assert.equal(states.length, 50);
assert.deepEqual(Object.values(supplierRegions).flat().sort(), [...states].sort());
assert.equal(new Set(suppliers.map(s => s.name.toLowerCase())).size, suppliers.length);
assert.equal(new Set(suppliers.map(s => s.url)).size, suppliers.length);
for (const s of suppliers) {
  assert(s.name && s.notes && s.url);
  assert.match(s.last_checked, /^\d{4}-\d{2}-\d{2}$/);
  assert(['Ships', 'Regional', 'Pickup', 'Check store', 'Confirm'].includes(s.delivery));
  if (s.delivery === 'Ships') assert(s.shipping_url, s.name);
  for (const url of [s.url, s.location_url, s.shipping_url].filter(Boolean)) {
    assert.equal(new URL(url).protocol, 'https:', s.name);
  }
  assert.equal(new Set(s.locations).size, s.locations.length, s.name);
  for (const city of s.locations) {
    assert.match(city, /^.+, [A-Z]{2}$/);
    assert(states.includes(city.slice(-2)));
  }
}
for (const p of prices) assert(suppliers.some(s => s.name === p.name), p.name);
for (const state of states) {
  const local = findSuppliers(suppliers, {state});
  assert(local.length, state);
  assert(local.every(s => s.locations.length && s.locations.every(c => c.endsWith(', ' + state))));
}
const select = options => findSuppliers(suppliers, options).map(s => s.name);
assert.deepEqual(select({state:'CA', query:'WHITTIER', delivery:'Ships'}), ['Orange Aluminum']);
assert(select({state:'CA', query:'San Jose', region:'West'}).includes('Industrial Metal Supply'));
assert(select({query:'Gilroy', delivery:'Regional'}).includes('South Bay Metals'));
assert(!select({region:'South', query:'whittier'}).includes('Orange Aluminum'));
assert(!select({state:'CA', query:'Northwood'}).includes('Online Metals'));
assert(select({query:'1/2 1/16'}).includes('Industrial Metal Supply'));
assert(select({delivery:'Ships'}).includes('Direct Metal Supply'));
assert(!select({state:'CA'}).includes('Direct Metal Supply'));
assert.equal(select({query:'no supplier found here'}).length, 0);
const rates = materialOffers(prices).filter(o => o.rate !== null);
const pricedNames = new Set(rates.map(r => r.name));
for (const s of suppliers) {
  assert(Object.hasOwn(pricingLabels, s.pricing_status), s.name);
  assert.equal(s.pricing_status === 'priced', pricedNames.has(s.name), s.name);
  if (s.pricing_status === 'pending') {
    assert(!s.pricing_checked, s.name);
  } else {
    assert.match(s.pricing_checked, /^\d{4}-\d{2}-\d{2}$/, s.name);
    if (s.pricing_status !== 'priced') assert(s.pricing_note?.trim(), s.name);
  }
}
assert.deepEqual(new Set(select({progress:'priced'})), pricedNames);
assert.deepEqual(select({progress:'unpriced'}), suppliers.filter(s => !pricedNames.has(s.name)).map(s => s.name));
for (const key of Object.keys(pricingLabels)) {
  assert.deepEqual(select({progress:key}), suppliers.filter(s => s.pricing_status === key).map(s => s.name));
}
assert.deepEqual(select({state:'CA', progress:'priced', query:'Whittier'}), ['Orange Aluminum']);
assert.deepEqual(select({state:'CA', progress:'unpriced', query:'Whittier'}), []);
const sample = ['priced','pending','review','quote'].map(pricing_status => ({pricing_status, locations:[]}));
for (const order of [1, -1]) {
  const groups = findSuppliers(sample, {order}).map(s => s.pricing_status);
  const expected = ['pending','review','quote','priced'];
  assert.deepEqual(groups, order === 1 ? expected : expected.reverse());
}
assert.equal(barLength(47 / 12), '47 in');
assert.equal(barLength(12.5), '12.5 ft');
assert.equal(barLength(89.625 / 12), '89.625 in');
assert.equal(barLength(6), '6 ft');
console.log(suppliers.length, 'suppliers,', states.length, 'states,', select({delivery:'Ships'}).length,
  'offer shipping,', new Set(rates.map(r => r.name)).size, 'priced suppliers,', rates.length, 'price entries');

const multi=[{name:'Example',locations:[],categories:{metals:{pricing_status:'pending'},foam:{pricing_status:'priced'},plywood:{pricing_status:'catalog'}}}];
assert.equal(findSuppliers(multi,{category:'foam',progress:'priced'}).length,1);
assert.equal(findSuppliers(multi,{category:'metals',progress:'priced'}).length,0);
assert.equal(findSuppliers(multi,{query:'plywood'}).length,1);
assert.equal(findSuppliers(multi,{category:'fabric'}).length,0);
assert.equal(findSuppliers(multi,{}).length,1);
