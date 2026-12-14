const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const code=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {LOCAL_ACTIONS_KEY,PINNED_DETAILS_KEY}=require('../vans.js');

async function copy(values,allow=true){
  const elements={copy:{addEventListener:(_,action)=>elements.click=action},status:{},manual:{},fallback:{focus(){},select(){this.selected=true;}}};
  let copied;
  const ctx=vm.createContext({
    document:{getElementById:id=>elements[id]},
    localStorage:{getItem:key=>{
      assert([LOCAL_ACTIONS_KEY,PINNED_DETAILS_KEY].includes(key));
      return values[key]??null;
    }},
    navigator:{clipboard:{writeText:async text=>{if(!allow)throw Error();copied=text;}}}
  });
  const script=code('copy.html').split('<script>')[1].split('</script>')[0];
  vm.runInContext(code('vans.js')+'\n'+script,ctx);
  assert.equal(copied,undefined);
  await elements.click();
  return {copied,manual:elements.manual,fallback:elements.fallback,message:elements.status.textContent};
}
(async()=>{
  const dispositions={'["example"]':'pinned','["second"]':'trash'};
  const details={'["example"]':{drivingMiles:245,finalPrice:13192.50}};
  const values={[LOCAL_ACTIONS_KEY]:JSON.stringify(dispositions),[PINNED_DETAILS_KEY]:JSON.stringify(details),other:'unrelated'};
  const success=await copy(values);
  assert.deepEqual(JSON.parse(success.copied),{version:1,dispositions,details});
  assert.equal(success.manual.hidden,false);
  assert.equal(success.manual.open,false);
  assert.equal(success.fallback.value,success.copied);
  const denied=await copy(values,false);
  assert.equal(denied.fallback.value,success.copied);
  assert.equal(denied.fallback.selected,true);
  assert.equal(denied.manual.open,true);
  assert.equal((await copy({})).manual.hidden,true);
  assert.equal((await copy({})).copied,undefined);
  assert.equal((await copy({[LOCAL_ACTIONS_KEY]:'bad'})).copied,undefined);
  assert.doesNotMatch(code('index.html')+code('finder.js'),/import-local|export-local|review-local|type="file"|Import saved changes|Export saved changes/);
  console.log('Copy, fallback, storage boundaries and finder controls passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
