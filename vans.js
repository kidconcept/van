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
function validateDB(db){if(!db||FOLDERS.some(f=>!Array.isArray(db[f])))throw Error('Invalid database');return db;}
async function getRemote(){
  const res=await fetch(DB_API+'?ref=main',{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
  if(!res.ok)throw Error('Could not read the database ('+res.status+').');
  const data=await res.json();
  return {db:validateDB(JSON.parse(decode64(data.content))),sha:data.sha};
}
if(typeof module!=='undefined')module.exports={groups,groupKey,moveGroup,qualifies,readLocalDispositions,saveLocalAction,LOCAL_ACTIONS_KEY};
