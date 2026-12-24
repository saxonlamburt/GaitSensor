'use strict';
const {GaitEngine}=require('./engine.js');
const {replay}=require('./replay.cjs');
const assert=require('node:assert/strict');
const tau=Math.PI*2;
const still=()=>[0,0,9.81,0,0,0];
function build(parts,fps=50){
 const rows=[];
 for(const [duration,fn] of parts){
   for(let j=0;j<Math.round(duration*fps);j++) rows.push([rows.length/fps,...fn(j/fps)]);
 }
 return rows;
}
const shake=[
 ['stationary noise',30,t=>[.016*Math.sin(t*3),0,9.81+.035*Math.cos(t*17),.025,0,0]],
 ['pick up and put down',20,t=>{
   const s=t%4,x=s<.6?s/.6:s<1.8?1:s<2.4?1-(s-1.8)/.6:0;
   const angle=x*1.3,spin=(s<.6||s>1.8&&s<2.4)?2.17:0;
   const a=9.81+(spin?3.6*Math.sin(tau*s/.6):0);
   return [0,a*Math.sin(angle),a*Math.cos(angle),spin,0,0]
 }],
 ['turn wrist',12,t=>[0,0,9.81+3*Math.sin(t*tau*2),4.7*Math.cos(t*tau),1,0]],
 ['lateral shake',12,t=>[8.0*Math.sin(t*tau*2),0,9.81,.5,.12,0]],
 ['rapid shake',12,t=>[0,0,9.81+3.7*Math.sin(t*tau*5),.45,.31,0]],
 ['brief double taps',15,t=>[0,0,9.81+(t%3<.95?3*Math.sin(t*tau*2):0),.50,0,0]]
];
for(const [label,seconds,f] of shake){
  const result=replay(1,build([[1,still],[seconds,f],[1,still]]));
  console.log(label,'old:',result.old,'new:',result.steps);
  assert.equal(result.steps,0,label);
}
for(const f of [3.5,3.75,4,4.2,4.5,5,5.5,6]){
  for(const a of [1,1.6,3,6]) {
    const r=replay(1,build([[1,still],[15,t=>[0,0,9.81+a*Math.sin(tau*f*t),.75,.6,.3]],[2,still]]));
    assert.equal(r.steps,0,'quick shaking '+f+' Hz amplitude '+a);
  }
}
function gait(hz,amp=1.85){return t=>{
 const a=tau*t*hz;
 return [.23*Math.cos(a),.2*Math.sin(a),9.81+amp*Math.sin(a),.13*Math.cos(a/2),.17*Math.sin(a),.12];
}}
for(const rate of [25,50,100]){
 for(const freq of [1.25,1.8,2.3,2.65]){
   const e=new GaitEngine();let first=0;
   const run=build([[1,still],[20/freq,gait(freq)]],rate);
   for(const sample of run){
     const [s,x,y,z,i,j,k]=sample,t=s*1000+1000;
     e.feed(1,[x,y,z],t);e.feed(4,[i,j,k],t+.3);
     if(!first&&e.steps)first=e.steps;
   }
   assert.equal(first,4);assert.equal(e.steps,20,'walking '+freq+' Hz @'+rate);
   assert.ok(Math.abs(e.spm-60*freq)<=9,'frequency '+e.spm);
   const end=e.at;
   for(let j=1;j<=rate*2;j++){
    const t=end+j*1000/rate;e.feed(1,[0,0,9.81],t);e.feed(4,[0,0,0],t+.3);
   }
   assert.equal(e.steps,20);assert.equal(e.spm,0);assert.equal(e.state,0);
   const elapsed=e.elapsed.reduce((a,b)=>a+b);
   e.pause();assert.equal(e.steps,20);assert.equal(e.elapsed.reduce((a,b)=>a+b),elapsed);
   assert.equal(e.feed(4,[NaN,0,0],1000),false);
   assert.equal(e.feed(4,[0,0,0],1000),true);
   assert.equal(e.feed(4,[0,0,0],1000),false);
   assert.equal(e.feed(4,[0,0,0],999),false);
 }
}
assert.equal(replay(1,build([[1,still],[1.5,gait(2)],[2,still]])).steps,0);
assert.equal(replay(1,build([[1,still],[1.5,gait(2)],[2,still]]),false).steps,3);
assert.equal(replay(1,build([[1,still],[6,gait(2)],[2,still],[8,gait(1.5)],[3,still]])).steps,24);
console.log('PASS 6 negative scenarios, 32 quick-shake trials, 12 regular walk and stop trials, restart, mode, clock and pause checks.');
