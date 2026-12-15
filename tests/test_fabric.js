const assert=require('node:assert/strict');
const {filterFabrics}=require('../trackers/fabric.js');
const print=(id,rate,pattern,double_rubs,unit='yd')=>({
  id,rate,supplier:{name:'Example Fabrics'},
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
const match=(filter,query='')=>filterFabrics(rows,filter,query,new Set(['macaw','turtle'])).map(r=>r.id);
assert.deepEqual(match('budget'),['fern','macaw','shell']);
assert.deepEqual(match('budget','EXAMPLE birds'),['macaw']);
assert.deepEqual(match('rated'),['fern','macaw']);
assert.deepEqual(match('favorites'),['macaw','turtle']);
assert.deepEqual(match('favorites','blue'),['macaw']);
assert.equal(match('all').length,rows.length);
assert.equal(rows.length,7);
console.log('Fabric prices, wear, variants and favorites passed');
