'use strict';
const {GaitEngine}=require('./engine.js');
const fs=require('fs'), vm=require('vm');
function baseline(pos) {
  if(!process.env.OLD_JS) return null;
  const nodes={}, dom=id=>nodes[id]||(nodes[id]={style:{},innerHTML:'',clientWidth:0});
  const ctx={document:{getElementById:dom},setInterval:()=>{},Date};
  ctx.window=ctx;vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(process.env.OLD_JS,'utf8'),ctx); ctx.changePosition(pos); return ctx;
}
function replay(pos,samples,strict=true) {
  const eng=new GaitEngine(pos,strict), old=baseline(pos); let moving=0,total=0;
  for (const row of samples) {
    const t=10000+Math.round(row[0]*1000), acc=row.slice(1,4), gyro=row.slice(4,7);
    eng.feed(1,acc,t); eng.feed(4,gyro,t+.5);
    if(old) {old.g(1,acc,t*1e6); old.g(4,gyro,(t+.5)*1e6);}
    if(eng.spm) moving++;
    total++;
  }
  return {old:old?old.steps:null,steps:eng.steps,moving,total};
}
if(require.main===module){
 const dir=process.argv[2];
 if(dir==='-'){
   const readline=require('readline');
   const lines=readline.createInterface({input:process.stdin});
   lines.on('line',str=>{const record=JSON.parse(str);
     console.log(JSON.stringify([record[0],record[1],replay(0,record[2])]));});
 }else{
  for(const row of fs.readFileSync(dir+'/ground_truth.csv','utf8').trim().split(/\r?\n/).slice(1)){
    const [name,n,,pos]=row.split(',');
    const samples=fs.readFileSync(dir+'/'+name+'.csv','utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split(',').map(Number));
    const report=replay(['pocket','hand','arm'].indexOf(pos),samples);
    console.log(name,'reference',n,'1.1',report.old,'1.2',report.steps);
  }
 }
}
module.exports={replay};
