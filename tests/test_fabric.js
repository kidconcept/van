const assert=require('node:assert/strict');
const {filterFabrics}=require('../trackers/fabric.js');
const print=(id,rate,pattern,double_rubs,unit='yd')=>({
  id,rate,finding:{id,favorite:['macaw','turtle'].includes(id)},supplier:{name:'Example Fabrics'},
  p:{url:'https://example.org/prints',description:id,unit,specs:{pattern,double_rubs}}
});
const rows=[
  print('fern',5,'Green fronds','30,000+'),
  print('macaw',6,'Birds on blue',51000),
  print('taupe',7,'Taupe birds','50,000'),
  print('shell',9.99,'Green shells'),
  print('turtle',10,'Sea turtles','33,000'),
  print('sample',1,'Birds',30000,'swatch'),
  print('quote',Infinity,'Leaf','30,000')
];
const match=(filter,query='')=>filterFabrics(rows,filter,query).map(r=>r.id);
assert.deepEqual(match('budget'),['fern','macaw','shell']);
assert.deepEqual(match('budget','EXAMPLE birds'),['macaw']);
assert.deepEqual(match('rated'),['fern','macaw']);
assert.deepEqual(match('favorites'),['macaw','turtle']);
assert.deepEqual(match('favorites','blue'),['macaw']);
assert.equal(match('all').length,rows.length);
assert.equal(rows.length,7);
console.log('Fabric prices, wear, variants and favorites passed');

// Run the same write path as the finder against a fixture session.
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const finding={id:'print',category:'fabric',product:{description:'Fern'},revision:4,favorite:null};
let confirmed={...finding},duplicate=false;
const session={async workspace(section,changes){
  assert.equal(section,'findings');
  assert.equal(changes.length,1);
  const [change]=changes;
  assert.equal(change.id,confirmed.id);
  assert.equal(change.expectedRevision,confirmed.revision);
  assert.ok(change.requestId);
  assert.deepEqual(Object.keys(change.patch),['favorite']);
  if(duplicate)return [];
  confirmed={...confirmed,...change.patch,revision:confirmed.revision+1};
  return [confirmed];
}};
const save=vm.runInNewContext(source('sync.js')+'\n'+source('trackers/fabric.js')+'\nsaveFabricFavorite',
  {window:{vanSession:session},crypto:{randomUUID}});
(async()=>{
  await save(finding,true);
  assert.equal(finding.favorite,true);
  assert.equal(finding.revision,5);
  duplicate=true;
  await assert.rejects(save(finding,false),/Unconfirmed/);
  assert.equal(finding.favorite,true);
  assert.equal(finding.revision,5);
  duplicate=false;
  await save(finding,false);
  assert.equal(finding.favorite,false);
  assert.equal(finding.revision,6);
  console.log('Cloud stars and unconfirmed changes passed');
})().catch(err=>{console.error(err);process.exitCode=1;});
