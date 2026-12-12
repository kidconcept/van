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

const {PINNED_DETAILS_KEY,readPinnedDetails,pinnedDetailsFor,savePinnedDetail,driveDistance,directionsURL,sortVanGroups}=require('../vans.js');
const memory=new Map();
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
const pinned=groups(aliased,'pinned',local)[0];
assert.deepEqual(readPinnedDetails(storage),{});
let details=savePinnedDetail(storage,pinned,'finalPrice','12750.25');
assert.equal(pinnedDetailsFor(pinned,details).finalPrice,12750.25);
assert.equal(readPinnedDetails(storage)[groupKey(b)].finalPrice,12750.25);
assert.equal(pinned.row.price,12450); // seller price remains unchanged
assert.ok(memory.has(PINNED_DETAILS_KEY));
const estimates={'oakland, ca':75};
assert.deepEqual(driveDistance(pinned,details,estimates),{miles:75,estimated:true});
details=savePinnedDetail(storage,pinned,'drivingMiles','82');
assert.equal(pinnedDetailsFor(pinned,details).finalPrice,12750.25);
assert.deepEqual(driveDistance(pinned,details,estimates),{miles:82,estimated:false});
assert.deepEqual(driveDistance(pinned,details,{}),{miles:82,estimated:false});
details=savePinnedDetail(storage,pinned,'drivingMiles','');
assert.deepEqual(driveDistance(pinned,details,estimates),{miles:75,estimated:true});
assert.deepEqual(driveDistance(pinned,details,{}),{miles:null,estimated:true});
assert.throws(()=>savePinnedDetail(storage,pinned,'finalPrice','-1'),/valid dollar/);
assert.throws(()=>savePinnedDetail(storage,pinned,'finalPrice','1.111'),/valid dollar/);
assert.throws(()=>savePinnedDetail(storage,pinned,'drivingMiles','2.8'),/whole number/);
assert.throws(()=>savePinnedDetail(storage,single,'finalPrice','500'),/Only pinned/);
assert.equal(readPinnedDetails(storage)[groupKey(a)].finalPrice,12750.25);
let route=new URL(directionsURL('Oakland, CA'));
assert.equal(route.pathname,'/maps/dir/');
assert.equal(route.searchParams.get('origin'),'Oakland, CA');
assert.equal(route.searchParams.get('destination'),'Santa Cruz, CA, USA');
assert.equal(route.searchParams.get('travelmode'),'driving');
assert.equal(directionsURL('unknown'),null);
const other={key:'["other"]',keys:['["other"]'],folder:'pinned',row:record('https://example.com/c',{location:'Portland, OR'})};
const missing={key:'["missing"]',keys:['["missing"]'],folder:'pinned',row:record('https://example.com/d',{location:'Unknown'})};
assert.deepEqual(sortVanGroups([missing,other,pinned],'finalPrice',true,details).map(g=>g.key),[pinned.key,missing.key,other.key]);
assert.deepEqual(sortVanGroups([missing,other,pinned],'drivingMiles',true,details,{...estimates,'portland, or':703}).map(g=>g.key),[pinned.key,other.key,missing.key]);
assert.deepEqual(sortVanGroups([missing,other,pinned],'drivingMiles',false,details,{...estimates,'portland, or':703}).map(g=>g.key),[other.key,pinned.key,missing.key]);
details=savePinnedDetail(storage,pinned,'finalPrice','');
assert.equal(pinnedDetailsFor(pinned,readPinnedDetails(storage)).finalPrice,null);
console.log('Pinned price, driving distance, route-link and sorting tests passed.');


// OTD estimates use sourced dealer fees without double-counting, plus CA tax and DMV allowance.
const {outTheDoorPrice}=require('../vans.js');
const feeRecord=(g,changes)=>({[g.key]:{asking_price:g.row.price,source:'https://example.com/dealer',...changes}});
const ca={key:'ca',row:record('https://example.com/ca',{price:10000})};
const tx={key:'tx',row:record('https://example.com/tx',{price:10000,location:'Dallas, TX'})};
const expected=(price,subtotal)=>Math.round(subtotal*1.0975+price*.0065+250);
assert.equal(outTheDoorPrice(ca).amount,expected(10000,10085));
assert.equal(outTheDoorPrice(tx).amount,expected(10000,10500));
assert.equal(outTheDoorPrice(ca).feeType,'allowance');
const included=feeRecord(tx,{kind:'included',subtotal:10350});
assert.equal(outTheDoorPrice(tx,{},included).amount,expected(10000,10350));
assert.equal(outTheDoorPrice(tx,{},included).feeType,'included');
assert.equal(outTheDoorPrice(tx,{},feeRecord(tx,{kind:'additional',fee:1220})).amount,expected(10000,11220));
assert.equal(outTheDoorPrice(tx,{},feeRecord(tx,{kind:'estimated',fee:377.63})).amount,expected(10000,10377.63));
assert.equal(outTheDoorPrice(tx,{},feeRecord(tx,{kind:'estimated',fee:377.63})).feeType,'estimated');
assert.equal(outTheDoorPrice(tx,{},feeRecord(tx,{kind:'private'})).amount,expected(10000,10000));
assert.equal(outTheDoorPrice({...tx,row:{...tx.row,price:9000}}, {}, included).amount,expected(9000,9500));
assert.equal(outTheDoorPrice({...tx,row:{...tx.row,title:'2013 Ford Transit Connect (auction; current bid)'}}).amount,null);
assert.equal(outTheDoorPrice({...tx,row:{...tx.row,title:'2013 Ford Transit Connect (auction; Buy Now)'}}).amount,null);
assert.equal(outTheDoorPrice({...tx,row:{...tx.row,price:null}}).amount,null);
assert.deepEqual(outTheDoorPrice(tx,{tx:{finalPrice:9999}},included),{amount:9999,estimated:false});
assert.deepEqual(sortVanGroups([tx,ca],'finalPrice',true,{}, {}, included).map(g=>g.key),['ca','tx']);
// Validate the fee cache; stale observations must not be applied to changed prices.
const feeData=require('../config/dealer-fees.json').records;
const currentDB=require('../findings/database.json');
const currentGroups=['review','pinned','trash'].flatMap(f=>groups(currentDB,f));
for(const [key,evidence] of Object.entries(feeData)){
  const g=currentGroups.find(g=>g.key===key);
  assert.ok(Number.isFinite(evidence.asking_price)&&evidence.asking_price>0);
  assert.ok(['included','additional','private','undisclosed','estimated'].includes(evidence.kind));
  assert.ok(new URL(evidence.source).protocol==='https:');
  if(g&&g.row.price===evidence.asking_price&&evidence.kind!=='undisclosed')assert.equal(outTheDoorPrice(g,{},feeData).feeType,evidence.kind);
}
console.log('Dealer fee evidence and out-the-door calculation tests passed.');

// Purchase reports use reviewed stable groups without changing local pins.
const reportData=require('../config/vehicle-reports.json');
assert.equal(Object.keys(reportData.records).length,3);
for(const [key,report] of Object.entries(reportData.records)){
  const group=groups(currentDB,'review').find(g=>g.key===key);
  assert.ok(group,key);
  assert.ok(currentDB.review.some(row=>group.urls.includes(row.url)&&row.vin===report.vin));
  assert.ok(report.summary&&report.ask&&report.sources.length>0);
  assert.ok(report.sources.every(source=>new URL(source.url).protocol==='https:'));
  assert.equal(groups(currentDB,'pinned',{[key]:'pinned'}).find(g=>g.key===key).key,key);
}
