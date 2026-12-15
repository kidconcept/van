const assert=require('node:assert/strict');
const {foamCatalog,foamOffers,compareFoam}=require('../trackers/foam.js');
const a={id:'a',name:'A'}, b={id:'b',name:'B'};
const sample={description:'Example grade',url:'https://example.org',thickness_in:3,ild:50,density_pcf:2.5,
  sheets:[{width:24,length:72,price:36},{width:36,length:80,price:50,url:'https://example.org/large'}]};
const row=(supplier,product)=>({category:"foam",supplier_id:supplier.id,position:0,product});
const sources=foamCatalog({suppliers:[a,b],findings:[{category:"metals",supplier_id:a.id,position:0,product:{}},
  row(a,sample),row(a,{...sample,ild:55}),row(a,{...sample,thickness_in:2}),
  row(b,{...sample,density_pcf:1.8,sheets:[{width:24,length:72,price:null}]})
]});
const offers=foamOffers(sources);
assert.equal(offers.length,7);
const rows=compareFoam(offers,{grade:'3″ · 50 ILD',view:'all',sort:'width'});
rows.sort((a,b)=>a.rate==null?1:b.rate==null?-1:a.width-b.width);
assert.equal(rows.length,3);
assert.equal(rows[0].rate,3);
assert.equal(rows[1].rate,2.5);
assert.equal(rows[2].rate,null);
assert.equal(compareFoam(rows).length,2);
assert.equal(compareFoam(rows)[0].url,'https://example.org/large');
assert.equal(compareFoam(rows,{size:'24 × 72'})[0].rate,3);
assert.equal(compareFoam(rows,{view:'all',sort:'price'})[0].price,36);
assert.equal(compareFoam(rows,{view:'all',asc:false})[2].rate,null);
assert.equal(compareFoam(rows,{view:'all',density:'2.5'}).length,2);
assert.equal(foamOffers(foamCatalog({})).length,0);
