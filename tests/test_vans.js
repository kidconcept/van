const assert = require('node:assert/strict');
const {groups, moveGroup} = require('../vans.js');
const record = (url, changes={}) => ({title:'Ford Transit Connect', url, year:2012, mileage:32000,
  location:'Oakland, CA', price:12500, ...changes});
let db = {review:[record('https://example.com/a'), record('https://example.com/b'),
  record('https://example.com/c',{price:12501})], pinned:[], trash:[]};
let g=groups(db,'review');
assert.equal(g.length,2);
assert.equal(g[0].urls.length,2);
db=moveGroup(db,g[0],'pin');
assert.equal(groups(db,'review').length,1);
assert.equal(groups(db,'pinned').length,1);
db=moveGroup(db,groups(db,'pinned')[0],'unpin');
assert.equal(groups(db,'review').length,2);
db=moveGroup(db,groups(db,'review').find(x=>x.urls.length===2),'trash');
assert.equal(groups(db,'trash').length,1);
db=moveGroup(db,groups(db,'trash')[0],'delete');
assert.equal(db.trash.length,0);
assert.equal(db.review.length,1);
assert.equal(groups({review:[record('https://example.com/a',{mileage:50000})],pinned:[],trash:[]},'review').length,0);
console.log('All van review state tests passed.');

const {groupKey,saveLocalAction}=require('../vans.js');
const a=record('https://example.com/alias-a'), b=record('https://example.com/alias-b',{price:12450});
const aliases={key:groupKey(a),urls:[b.url,a.url],keys:[groupKey(a),groupKey(b)]};
const aliased={review:[a,b],pinned:[],trash:[],duplicate_groups:[aliases]};
const single=groups(aliased,'review')[0];
assert.equal(groups(aliased,'review').length,1);
assert.equal(single.row.url,b.url);
assert.equal(single.urls.length,2);
assert.equal(a.price,12500);
assert.equal(b.price,12450);
assert.equal(groups(aliased,'trash',{[groupKey(b)]:'trash'}).length,1);
assert.equal(groups(aliased,'review',{[groupKey(b)]:'deleted'}).length,0);
const local=saveLocalAction({setItem(){}},single,'pin',{});
assert.equal(local[groupKey(a)],'pinned');
assert.equal(local[groupKey(b)],'pinned');
assert.equal(moveGroup(aliased,single,'trash').trash.length,2);
assert.deepEqual(moveGroup(aliased,single,'trash').duplicate_groups,[aliases]);
