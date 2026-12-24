const {rotation}=require('./spatial.js');
const assert=require('node:assert/strict');
function close(a,b){assert(Math.abs(a-b)<.0001,a+' vs '+b)}
for(let hz of [20,50,80,100,200]){
 for(let k of [0,1,2])for(let rate of [-90,0,45,90,180,270,360]){
   let data=[];
   for(let i=0;i<=hz*2;i++){
     const v=[0,0,0];v[k]=rate*Math.PI/180;
     data.push([i*1000/hz,v]);
   }
   const {duration,angle,q}=rotation(data);
   close(duration,1000);close(angle,Math.min(Math.abs(rate),360-Math.abs(rate)));
   close(q[k+1],Math.sin(rate*Math.PI/360));
 }
}
let pts=[];
for(let t=0;t<2000;t+=23)pts.push([t,[0,Math.PI/2,0]]);
close(rotation(pts).angle,90);
close(rotation([[10,[1,0,0]],[1200,[0,5,0]]]).angle,0);
close(rotation([]).duration,0);
console.log('PASS 105 rate/axis trials, partial interval, signal gap and empty stream');
