const assert = require('node:assert/strict');
const suppliers = require('../trackers/suppliers.json');
const prices = require('../trackers/materials.json');
const {findSuppliers, supplierRegions, supplierStates} = require('../trackers/suppliers.js');
const {materialOffers} = require('../trackers/materials.js');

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
console.log(suppliers.length, 'suppliers,', states.length, 'states,', select({delivery:'Ships'}).length,
  'offer shipping,', new Set(rates.map(r => r.name)).size, 'priced suppliers,', rates.length, 'price entries');
