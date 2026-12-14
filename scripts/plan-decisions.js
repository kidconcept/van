'use strict';
// Offline comparison only. Read current vehicles from Ruth MCP, match legacy
// aliases, then review the minimal patches before sending edits through Ruth.
const {groupKey,pinnedFieldValue,FOLDERS}=require('../vans.js');

function localPlan(file,vehicles) {
  const record=v=>v && typeof v==='object' && !Array.isArray(v);
  if(file?.version!==1 || !record(file.dispositions) || !record(file.details))
    throw Error('Choose the JSON file exported from Transit Connect Finder.');
  const aliases=new Map(), candidates=new Map(), skipped=[];
  for(const v of vehicles){
    if(v.merged_into) continue;
    for(const key of new Set([v.id,...v.legacy_keys,...v.listings.map(groupKey)]))
      aliases.set(key,aliases.has(key)?null:v);
  }
  const keys=new Set([...Object.keys(file.dispositions),...Object.keys(file.details)]);
  for(const key of keys){
    const v=aliases.get(key);
    if(!v){skipped.push('No unique match · '+key);continue;}
    if(!candidates.has(v)) candidates.set(v,{patch:{},invalid:false});
    const item=candidates.get(v);
    function propose(field,value){
      if(Object.hasOwn(item.patch,field) && item.patch[field]!==value) item.invalid=true;
      item.patch[field]=value;
    }
    if(Object.hasOwn(file.dispositions,key)){
      const status=file.dispositions[key];
      if([...FOLDERS,'deleted'].includes(status))propose('status',status);
      else item.invalid=true;
    }
    if(Object.hasOwn(file.details,key)){
      const saved=file.details[key];
      if(!record(saved)){item.invalid=true;continue;}
      for(const field of Object.keys(saved)){
        try{
          const n=pinnedFieldValue(field,saved[field]);
          if(n===null) continue;
          if(n>(field==='finalPrice'?9999999999.99:2147483647)){item.invalid=true;continue;}
          propose(field==='finalPrice'?'final_price':'driving_miles',n);
        }catch{item.invalid=true;}
      }
    }
  }
  const changes=[];
  let same=0;
  for(const [v,{patch,invalid}] of candidates){
    if(invalid){skipped.push('Check conflicting or invalid entries · '+v.title+' · '+v.location);continue;}
    for(const field of Object.keys(patch)) if(v[field]===patch[field]) delete patch[field];
    if(!Object.keys(patch).length){same++;continue;}
    const review=v.revision>1 || v.status==='deleted' || patch.status==='deleted' ||
      (v.status!=='review' && patch.status!=null) ||
      Object.keys(patch).some(f=>f!=='status' && v[f]!=null);
    changes.push({v,patch,review});
  }
  return {changes,skipped,same};
}

module.exports={localPlan};
if(require.main===module){
  const fs=require('node:fs');
  const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
  const vehicles=read(process.argv[3]);
  const {changes,same,skipped}=localPlan(read(process.argv[2]),vehicles.vehicles??vehicles);
  console.log(JSON.stringify({changes:changes.map(({v,patch,review})=>({
    id:v.id,expectedRevision:v.revision,patch,review
  })),same,skipped}));
}
