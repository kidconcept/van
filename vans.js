// Repository-backed findings with browser-local review state. Listing records keep six required fields plus optional VIN.
const FOLDERS = ['review', 'pinned', 'trash'];
const DB_API = 'https://api.github.com/repos/kidconcept/van/contents/findings/database.json';
const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ');
const locationText = v => {
  const s = clean(v);
  return ['unknown','n/a','none','-','—'].includes(s.toLowerCase()) ? '' : s.replace(/\s*,\s*/g, ', ');
};
function number(v) {
  const s=clean(v).replace(/,/g,'').replace(/^\$/,'');
  if(!s || !/^\d+(?:\.\d+)?$/.test(s))return null;
  const n=Number(s);
  return Number.isFinite(n) && n>=0?n:null;
}
function validURL(v){try{return ['http:','https:'].includes(new URL(v).protocol);}catch{return false;}}
function groupKey(row) {
  const l=locationText(row.location).toLowerCase(), y=number(row.year), m=number(row.mileage), p=number(row.price);
  return l && p!==null ? JSON.stringify([l,y,m,p]) : JSON.stringify([row.url]);
}
// Reviewed aliases preserve each original listing and its reported price.
function groupIndex(db){
  const byURL=new Map(), byKey=new Map(), byGroup=new Map();
  for(const g of db.duplicate_groups??[]){
    byGroup.set(g.key,g);
    for(const url of g.urls)byURL.set(url,g.key);
    for(const key of g.keys)byKey.set(key,g.key);
  }
  return {byURL,byKey,byGroup,keyFor:r=>byURL.get(r.url)??byKey.get(groupKey(r))??groupKey(r)};
}
function qualifies(row) {
  const y=number(row.year),m=number(row.mileage);
  return [2010,2011,2012,2013].includes(y) && m!==null && Number.isInteger(m) && m<50000 && validURL(row.url);
}
function groups(db,folder,dispositions={}){
  const all=new Map(), index=groupIndex(db);
  // A group shares its disposition, even if newly imported duplicates are in review.
  for(const bucket of FOLDERS){
    const latest=new Map(db[bucket].map(r=>[r.url,r]));
    for(const row of latest.values()){
      if(!qualifies(row))continue;
      const key=index.keyFor(row), explicit=index.byGroup.get(key);
      if(!all.has(key))all.set(key,{key,folder:bucket,row,urls:[],keys:new Set([key,...(explicit?.keys??[])])});
      const g=all.get(key);
      g.keys.add(groupKey(row));
      if(explicit?.urls[0]===row.url)g.row=row;
      if(FOLDERS.indexOf(bucket)>FOLDERS.indexOf(g.folder))g.folder=bucket;
      if(!g.urls.includes(row.url))g.urls.push(row.url);
    }
  }
  return [...all.values()].map(g=>{
    const keys=[...g.keys], values=keys.map(k=>dispositions[k]).filter(Boolean);
    const rank=['review','pinned','trash','deleted'];
    const saved=values.sort((a,b)=>rank.indexOf(b)-rank.indexOf(a))[0];
    return {...g,keys,folder:saved??g.folder};
  }).filter(g=>g.folder===folder).sort((a,b)=>number(a.row.mileage)-number(b.row.mileage));
}
function moveGroup(db,group,action){
  const target={pin:'pinned',unpin:'review',trash:'trash',delete:null}[action];
  if(target===undefined)throw Error('Unknown action');
  const allowed={review:['pin','trash'],pinned:['unpin','trash'],trash:['delete']};
  if(!allowed[group.folder].includes(action))throw Error('Action is no longer available');
  const result={...db,...Object.fromEntries(FOLDERS.map(f=>[f,[]]))}, moved=[], index=groupIndex(db);
  for(const f of FOLDERS)for(const r of db[f]){
    if(qualifies(r)&&index.keyFor(r)===group.key)moved.push(r);
    else result[f].push(r);
  }
  if(!moved.length)throw Error('Listing no longer exists');
  if(target)result[target].push(...moved);
  return result;
}
function decode64(value){return new TextDecoder().decode(Uint8Array.from(atob(value.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
const LOCAL_ACTIONS_KEY='kidconcept/van:dispositions:v1';
const PINNED_DETAILS_KEY='kidconcept/van:pinned-details:v1';
const PINNED_FIELDS=['finalPrice','drivingMiles'];
const SANTA_CRUZ='Santa Cruz, CA, USA';
// Planning estimate, not a dealer quote or DMV invoice. Rates verified 2026-12-12.
const OTD_TAX_RATE=0.0975, OTD_VLF_RATE=0.0065, OTD_REGISTRATION_ALLOWANCE=250;
const OTD_CA_DEALER_ALLOWANCE=85, OTD_OTHER_DEALER_ALLOWANCE=500;
const LOCAL_TARGETS={pin:'pinned',unpin:'review',trash:'trash',delete:'deleted'};
function readLocalDispositions(storage){
  const raw=storage.getItem(LOCAL_ACTIONS_KEY);
  if(raw===null)return {};
  let data;
  try{data=JSON.parse(raw);}catch{throw Error('Saved local actions could not be read.');}
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid saved local actions.');
  return Object.fromEntries(Object.entries(data).filter(([key,value])=>key.startsWith('[')&&[...FOLDERS,'deleted'].includes(value)));
}
function saveLocalAction(storage,group,action,dispositions=readLocalDispositions(storage)){
  const target=LOCAL_TARGETS[action];
  const allowed={review:['pin','trash'],pinned:['unpin','trash'],trash:['delete']};
  if(!allowed[group.folder]?.includes(action))throw Error('Action is no longer available');
  const next={...dispositions};
  for(const key of group.keys??[group.key])next[key]=target;
  try{storage.setItem(LOCAL_ACTIONS_KEY,JSON.stringify(next));}
  catch{throw Error('Unable to save on this device. Check browser storage settings.');}
  return next;
}
// Pinned-only notes are local to this browser; never rewrite source asking prices.
function pinnedFieldValue(field,value){
  if(!PINNED_FIELDS.includes(field))throw Error('Unknown pinned field');
  if(clean(value)==='')return null;
  const n=number(value);
  if(n===null || (field==='drivingMiles'&&!Number.isSafeInteger(n)) ||
    (field==='finalPrice'&&(!Number.isSafeInteger(Math.round(n*100))||Math.abs(n*100-Math.round(n*100))>0.00001)))
    throw Error(field==='finalPrice'?'Enter a valid dollar amount with up to two decimal places.':'Enter a nonnegative whole number of miles.');
  return n;
}
function readPinnedDetails(storage){
  const raw=storage.getItem(PINNED_DETAILS_KEY);
  if(raw===null)return {};
  let data;
  try{data=JSON.parse(raw);}catch{throw Error('Saved pinned details could not be read.');}
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid saved pinned details.');
  const details={};
  for(const [key,record] of Object.entries(data)){
    if(!key.startsWith('[')||!record||typeof record!=='object'||Array.isArray(record))continue;
    const fields={};
    for(const field of PINNED_FIELDS)if(Object.hasOwn(record,field)){
      try{fields[field]=pinnedFieldValue(field,record[field]);}catch{}
    }
    if(Object.keys(fields).length)details[key]=fields;
  }
  return details;
}
function pinnedDetailsFor(group,details={}){
  const result={};
  for(const key of new Set([group.key,...(group.keys??[])])){
    for(const field of PINNED_FIELDS){
      if(!Object.hasOwn(result,field)&&Object.hasOwn(details[key]??{},field))result[field]=details[key][field];
    }
  }
  return result;
}
function savePinnedDetail(storage,group,field,value,details=readPinnedDetails(storage)){
  if(group.folder!=='pinned')throw Error('Only pinned vans have editable purchase details.');
  const record={...pinnedDetailsFor(group,details),[field]:pinnedFieldValue(field,value)};
  const next={...details};
  for(const key of new Set([group.key,...(group.keys??[])]))next[key]={...record};
  try{storage.setItem(PINNED_DETAILS_KEY,JSON.stringify(next));}
  catch{throw Error('Unable to save on this device. Check browser storage settings.');}
  return next;
}
function driveDistance(group,details={},estimates={}){
  const manual=pinnedDetailsFor(group,details).drivingMiles;
  if(manual!=null)return {miles:manual,estimated:false};
  const value=estimates[locationText(group.row.location).toLowerCase()];
  const miles=number(value);
  return {miles:miles!==null&&Number.isSafeInteger(miles)?miles:null,estimated:true};
}
function outTheDoorPrice(group,details={},feeRecords={}){
  const manual=pinnedDetailsFor(group,details).finalPrice;
  if(manual!=null)return {amount:manual,estimated:false};
  const price=number(group.row.price), title=clean(group.row.title);
  // A live auction bid is not a purchase price; unknown auction fees can be large.
  if(price===null||price<=0||/\b(?:current|opening|minimum|high)\s+bid\b/i.test(title))
    return {amount:null,estimated:true,reason:'No fixed purchase price is available.'};
  const state=locationText(group.row.location).match(/,\s*([A-Z]{2})$/i)?.[1]?.toUpperCase();
  // Only use a fee observation when its asking-price basis still matches the displayed vehicle.
  const evidence=[...new Set([group.key,...(group.keys??[])])]
    .map(k=>feeRecords[k]).find(r=>r&&number(r.asking_price)===price&&validURL(r.source));
  const auction=/\bauction\b/i.test(title);
  let subtotal,feeType,fee;
  if(evidence?.kind==='included'&&number(evidence.subtotal)!==null&&number(evidence.subtotal)>0){
    subtotal=number(evidence.subtotal);feeType='included';fee=null;
  }else if(evidence?.kind==='additional'&&number(evidence.fee)!==null){
    fee=number(evidence.fee);subtotal=price+fee;feeType='additional';
  }else if(evidence?.kind==='estimated'&&number(evidence.fee)!==null&&!auction){
    fee=number(evidence.fee);subtotal=price+fee;feeType='estimated';
  }else if(evidence?.kind==='private'){
    fee=0;subtotal=price;feeType='private';
  }else if(auction){
    return {amount:null,estimated:true,reason:'Auction buyer fees depend on buyer type and payment; no verified total.'};
  }else{
    fee=state==='CA'?OTD_CA_DEALER_ALLOWANCE:OTD_OTHER_DEALER_ALLOWANCE;
    subtotal=price+fee;feeType='allowance';
  }
  const tax=subtotal*OTD_TAX_RATE, vlf=price*OTD_VLF_RATE, registration=OTD_REGISTRATION_ALLOWANCE;
  return {amount:Math.round(subtotal+tax+vlf+registration),estimated:true,subtotal,fee,feeType,
    tax,vlf,registration,askingPrice:price,evidence:evidence??null};
}
function directionsURL(location){
  const origin=locationText(location);
  if(!origin)return null;
  const url=new URL('https://www.google.com/maps/dir/');
  url.search=new URLSearchParams({api:'1',origin,destination:SANTA_CRUZ,travelmode:'driving'}).toString();
  return url.href;
}
function sortVanGroups(vans,key,ascending,details={},estimates={},feeRecords={}){
  const numeric=['year','mileage','price','finalPrice','drivingMiles'].includes(key);
  const value=g=>key==='finalPrice'?outTheDoorPrice(g,details,feeRecords).amount:
    key==='drivingMiles'?driveDistance(g,details,estimates).miles:
    numeric?number(g.row[key]):key==='location'?locationText(g.row.location):clean(g.row[key]);
  return [...vans].sort((a,b)=>{
    const av=value(a),bv=value(b);
    const aMissing=av===null||av==='',bMissing=bv===null||bv==='';
    if(aMissing!==bMissing)return aMissing?1:-1;
    if(aMissing)return 0;
    const cmp=numeric?av-bv:av.localeCompare(bv,undefined,{sensitivity:'base',numeric:true});
    return (ascending?1:-1)*cmp;
  });
}
function validateDB(db){if(!db||FOLDERS.some(f=>!Array.isArray(db[f])))throw Error('Invalid database');return db;}
async function getRemote(){
  const res=await fetch(DB_API+'?ref=main',{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
  if(!res.ok)throw Error('Could not read the database ('+res.status+').');
  const data=await res.json();
  return {db:validateDB(JSON.parse(decode64(data.content))),sha:data.sha};
}
if(typeof module!=='undefined')module.exports={FOLDERS,pinnedFieldValue,groups,groupKey,moveGroup,qualifies,readLocalDispositions,saveLocalAction,LOCAL_ACTIONS_KEY,
  PINNED_DETAILS_KEY,readPinnedDetails,pinnedDetailsFor,savePinnedDetail,driveDistance,directionsURL,sortVanGroups,outTheDoorPrice};

