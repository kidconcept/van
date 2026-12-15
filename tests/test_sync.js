const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {materialOffers}=require('../trackers/materials.js');
const code=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {localPlan}=require('../scripts/plan-decisions.js');
const {metalCatalog,vehicleGroup}=vm.runInNewContext(code('vans.js')+'\n'+code('sync.js')+
  '\n;({metalCatalog,vehicleGroup})',{URL});
const v={id:'test',revision:1,status:'review',legacy_keys:['key','alias'],
  listings:[{url:'https://example.com'}],location:'City',mileage:10,price:55,title:'Van'};
const file={version:1,dispositions:{key:'pinned',alias:'pinned',missing:'trash'},
  details:{alias:{drivingMiles:10,finalPrice:1252.01}}};
const plan=localPlan(file,[v]);
assert.equal(plan.skipped.length,1);
assert.equal(plan.changes.length,1);
assert.equal(plan.changes[0].review,false);
assert.deepEqual({...plan.changes[0].patch},{status:'pinned',driving_miles:10,final_price:1252.01});
const saved={...v,...plan.changes[0].patch,revision:2};
assert.equal(localPlan(file,[saved]).same,1);
assert.equal(localPlan(file,[{...saved,status:'trash'}]).changes[0].review,true);
assert.equal(localPlan({...file,dispositions:{key:'deleted'}},[v]).changes[0].review,true);
assert.equal(localPlan({...file,dispositions:{key:'trash',alias:'pinned'}},[v]).changes.length,0);
assert.equal(localPlan({...file,details:{key:{drivingMiles:-8}}},[v]).changes.length,0);
assert.equal(localPlan(file,[v,{...v,id:'second'}]).changes.length,0);
assert.equal(localPlan(file,[{...v,merged_into:'a'}]).changes.length,0);
assert.equal(vehicleGroup(saved).folder,'pinned');
assert.throws(()=>localPlan({version:2},[v]));
const catalog=metalCatalog({suppliers:[{id:'x',name:'Test',storefront:{shipping:'Parcel'}}],
  findings:[{category:'foam',supplier_id:'x',position:1,product:{}},{category:'metals',supplier_id:'x',position:0,product:{inches:[1,1,0.125],prices:{6:12}}}]});
assert.equal(materialOffers(catalog).length,1);
assert.equal(materialOffers(catalog)[0].rate,2);
assert.equal(catalog[0].shipping,'Parcel');
console.log('Van decisions, duplicate aliases and catalog joins passed');
