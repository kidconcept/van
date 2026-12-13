const assert = require('node:assert/strict');
const {ouncesPerFoot, angleSize, materialOffers, compareOffers} = require('../trackers/materials.js');
const sources = require('../trackers/materials.json');

assert.equal(new Set(sources.map(s => s.name)).size, sources.length);
for (const source of sources) {
  assert.match(source.last_checked, /^\d{4}-\d{2}-\d{2}$/);
  assert(source.products.length && source.shipping);
  assert.equal(new URL(source.shipping_url).protocol, 'https:');
  assert.equal(new URL(source.url).protocol, 'https:');
  for (const item of source.products) {
    assert.equal(new URL(item.url || source.url).protocol, 'https:');
    assert.equal(item.inches.length, 3);
    assert(item.inches.every(x => Number.isFinite(x) && x > 0));
    assert(item.inches[2] < Math.min(...item.inches.slice(0, 2)));
    assert(item.description);
    assert(Number.isInteger(item.pieces ?? 1) && (item.pieces ?? 1) > 0);
    if (item.prices) {
      assert(!item.per_ft && !item.lengths_ft);
      assert(Object.keys(item.prices).length);
      assert(Object.values(item.prices).every(x => x === null || (Number.isFinite(x) && x > 0)));
    } else if (item.unitOnly) {
      assert(item.per_ft > 0 && !item.lengths_ft && item.fulfillment);
    } else {
      assert(item.per_ft > 0 && item.lengths_ft.length && !item.pieces);
    }
  }
}
const live = materialOffers(sources);
assert(live.length && live.every(r => r.item.unitOnly ? r.feet === null && r.price === null :
  Number.isFinite(r.feet) && r.feet > 0));
const yard = live.find(r => r.name === 'The Yard');
assert.equal(yard.rate, 0.73);
assert.equal(compareOffers([yard], {length:'6'}).length, 0);
assert(!compareOffers(live, {length:'all', parcel:true}).some(r => r.item.fulfillment));
assert.equal(live.find(r => r.name === 'Orange Aluminum' && r.feet === 6 &&
  r.size === '¼ × ¼ × 1/16').rate, 3.76 / 6);
assert.equal(ouncesPerFoot([0.5, 0.5, 0.0625]), 1.096875);
assert.equal(angleSize([0.5, 0.375, 0.0625]), '½ × ⅜ × 1/16');

assert.equal(angleSize([0.375, 0.375, 3/64]), '⅜ × ⅜ × 3/64');

const small = [0.25, 0.25, 0.0625], large = [1, 1, 0.05];
const rows = materialOffers([{name:'Sample', freight_from_ft:10, oversize_from_ft:8, products:[
  {inches:small, prices:{4:4, 6:5, 8:6, 12:7}},
  {inches:large, pieces:10, prices:{4:50}},
  {inches:large, per_ft:1.5, lengths_ft:[4,6]},
  {inches:small, prices:{12:null}}
]}]);
const select = opts => compareOffers(rows, {length:'best', ...opts});
assert.equal(select({}).length, 4);
assert.equal(select({})[0].feet, 12);
assert.equal(select({parcel:true})[0].feet, 6);
assert.equal(select({length:'4'})[1].rate, 1.25);
assert.equal(select({length:'6'})[1].price, 9);
assert.equal(select({sort:'weight',ascending:false})[0].size, angleSize(large));
assert.equal(select({ascending:false}).at(-1).rate, null);
assert.equal(select({length:'all',size:angleSize(small)}).length, 5);
assert.equal(select({length:'8',parcel:true}).length, 0);
assert.equal(select({length:'12',size:angleSize(large)}).length, 0);
console.log('Materials tests passed');
