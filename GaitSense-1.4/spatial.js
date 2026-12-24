'use strict';
// Same coordinates as SensorEvent (rad/s). Display transformations do not
// modify the numerical samples, the detector or the CSV writer.
const Spatial=(()=>{
 const sin=Math.sin,cos=Math.cos,pi=Math.PI;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const mult=(a,b)=>[
  a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],
  a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],
  a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],
  a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
 function rotation(samples){
   let q=[1,0,0,0],duration=0;
   const end=samples.length?samples[samples.length-1][0]:0;
   // Moving one-second reference. Stop at missing data. Trapezoidal
   // integration in body coordinates, including the partial first interval.
   for(let i=1;i<samples.length;i++){
     const [t,v]=samples[i], [s,u]=samples[i-1];
     if(t<=end-1000||t<=s)continue;
     if(t-s>160){q=[1,0,0,0];duration=0;continue}
     const ms=t-Math.max(s,end-1000);
     duration+=ms;
     const k=.5*ms/(t-s),x=v[0]+k*(u[0]-v[0]),y=v[1]+k*(u[1]-v[1]),z=v[2]+k*(u[2]-v[2]);
     const rate=Math.hypot(x,y,z);
     if(rate<1e-9)continue;
     const a=rate*ms/2000,scale=sin(a)/rate;
     q=mult(q,[cos(a),x*scale,y*scale,z*scale]);
   }
   const n=Math.hypot(...q);
   q=q.map(x=>x/n);
   const angle=2*Math.acos(clamp(Math.abs(q[0]),0,1))*180/pi;
   return {q,angle,duration};
 }
 function tools(c){
   c.lineJoin='round';c.lineCap='round';
   function path(ps,fill,line,width=1){
     if(!ps.length)return;
     c.beginPath();c.moveTo(ps[0][0],ps[0][1]);
     for(let j=1;j<ps.length;j++)c.lineTo(ps[j][0],ps[j][1]);
     if(fill){c.closePath();c.fillStyle=fill;c.fill()}
     if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
   }
   function dot(p,r,color){
     c.fillStyle=color;c.beginPath();c.arc(p[0],p[1],r,0,pi*2);c.fill();
   }
   function label(p,s,color,size=12,bold=false){
     c.textAlign='center';c.textBaseline='middle';
     c.font=(bold?'bold ':'')+size+'px sans-serif';c.fillStyle=color;c.fillText(s,p[0],p[1]);
   }
   return {path,dot,label};
 }
 function lanes(c,w,h,pts,limit,colors,show,camera){
   const {path,dot,label}=tools(c);
   const yaw=camera[0],pitch=camera[1],Z=.41,top=.32;
   // Orthographic camera keeps all three amplitude scales exactly equal.
   const extentX=cos(yaw)+Z*Math.abs(sin(yaw));
   const extentY=sin(pitch)*(Math.abs(sin(yaw))+Z*cos(yaw))+top*cos(pitch);
   function p(x,y,z){
     return [w/2+(w/2-23)*(x*cos(yaw)-z*sin(yaw))/extentX,
      (h-12)/2+(h/2-21)*((x*sin(yaw)+z*cos(yaw))*sin(pitch)-y*top*cos(pitch))/extentY];
   }
   const z=k=>(1-k)*Z,front=z(0),back=z(2);
   const start=pts.length?pts[pts.length-1][0]-4000:0;
   const grid='#324a60',dim='#243a4d';
   path([p(-1,0,back),p(1,0,back),p(1,0,front),p(-1,0,front)],'#192d3e',grid);
   for(let j=0;j<=8;j++){
     const x=-1+j/4;
     path([p(x,0,back),p(x,0,front)],null,j%2?dim:grid);
     if(j%2===0){
       const a=p(x,-1,front);
       label([a[0],a[1]+13],j===8?'此刻':'−'+(4-j/2)+'s','#a7bbce',11);
     }
   }
   for(let k=2;k>=0;k--){
     const d=z(k),color=colors[k],base=p(-1,0,d);
     path([base,p(1,0,d)],null,show[k]?color+'88':grid,1);
     label([base[0]-11,base[1]],'XYZ'[k],show[k]?color:'#657787',12,true);
     if(!show[k])continue;
     c.setLineDash([3,4]);
     for(const side of [-1,1])path([p(-1,side,d),p(1,side,d)],null,'#63839b44');
     c.setLineDash([]);
     let run=[],first=0,last=0,prev=null;
     function segment(){
       if(!run.length)return;
       path(run.concat([p(last,0,d),p(first,0,d)]),color+'36');
       path(run,null,'#0b1a24b0',3.9);path(run,null,color,1.9);
       run=[];
     }
     for(const [t,v] of pts){
       if(prev!==null&&t-prev>160)segment();
       prev=t;last=(t-start)/2000-1;
       if(!run.length)first=last;
       run.push(p(last,clamp(v[k]/limit,-1,1),d));
     }
     if(run.length){
       const tip=run[run.length-1];segment();
       dot(tip,6,color+'33');dot(tip,3.3,color);dot(tip,1.45,'#fff');
     }
   }
 }
 function phone(c,w,h,pts,colors,show,camera){
   const {path,dot,label}=tools(c);
   const {q,angle,duration}=rotation(pts);
   const yaw=camera[0],pitch=camera[1];
   const look=mult([cos(pitch/2),sin(pitch/2),0,0],[cos(yaw/2),0,-sin(yaw/2),0]);
   const view=mult(look,q);
   const proj=(v,rot=view)=>{
     const u=mult(mult(rot,[0,...v]),[rot[0],-rot[1],-rot[2],-rot[3]]);
     const k=Math.min(h*.408,w*.294)*5/(5-u[3]);
     return [w*.5+u[1]*k,h*.5-u[2]*k,u[3]];
   };
   const bg=c.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.7);
   bg.addColorStop(0,'#204459');bg.addColorStop(1,'#0e1a26');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(let i=-5;i<=5;i++){
     const a=i*.235;
     path([proj([a,-.84,-1.2],look),proj([a,-.84,1.2],look)],null,'#4a839642');
     path([proj([-1.2,-.84,a],look),proj([1.2,-.84,a],look)],null,'#4a839642');
   }
   const ring=(r,z,count=60)=>Array.from({length:count+1},(_,j)=>[r*cos(2*pi*j/count),r*sin(2*pi*j/count),z]);
   const plane=ring(.96,0).map(([x,y])=>proj([x,-.84,y],look));
   path(plane,'#6fdac407','#69a6b166',1);
   const unit=(k,d)=>[0,1,2].map(j=>k===j?d:0);
   const axes=[0,1,2].filter(k=>show[k]);
   function arrow(k){
     const col=colors[k],o=proj([0,0,0]),b=proj(unit(k,1.02)),theta=Math.atan2(b[1]-o[1],b[0]-o[0]);
     const len=Math.hypot(b[0]-o[0],b[1]-o[1]);
     if(len<12)return;
     c.setLineDash([3,3]);path([proj(unit(k,-.96)),o],null,col+'7b',1.1);c.setLineDash([]);
     path([o,b],null,col,2);
     const v=a=>[b[0]-8*cos(theta+a),b[1]-8*sin(theta+a)];
     path([v(-.5),b,v(.5)],col);
     const anchor=[clamp(b[0]+13*cos(theta),12,w-12),clamp(b[1]+13*sin(theta),12,h-12)];
     dot(anchor,10,'#091521e0');label(anchor,'XYZ'[k],col,12,true);
   }
   const behind=k=>proj(unit(k,1))[2]<0;
   axes.filter(behind).forEach(arrow);
   function rect(rx,ry,r,zz){
     let pts=[];
     for(let j=0;j<4;j++){
       const x=(j===0||j===3?1:-1)*(rx-r),y=(j<2?1:-1)*(ry-r);
       for(let k=0;k<=5;k++){
         const a=(j+k/5)*pi/2;pts.push(proj([x+r*cos(a),y+r*sin(a),zz]));
       }
     }return pts;
   }
   const a=rect(.378,.745,.10,.052),b=rect(.378,.745,.10,-.052);
   const front=proj([0,0,1])[2]>.2;
   path(front?b:a,'#597893','#aac6d2',1);
   for(let j=0;j<a.length;j++){
     const k=(j+1)%a.length;
     const face=[a[j],a[k],b[k],b[j]];
     const hue=clamp(Math.floor(116+(a[j][1]-a[k][1])*3),80,170);
     path(face,'rgb('+(hue-34)+','+hue+','+(hue+17)+')','#60819c',.55);
   }
   path(front?a:b,front?'#071323':'#284961','#bacedc',1.4);
   if(front){
     const panel=rect(.342,.706,.073,.054);
     const g=c.createLinearGradient(...panel[0].slice(0,2),...panel[12].slice(0,2));
     g.addColorStop(0,'#207a85');g.addColorStop(.56,'#10435c');g.addColorStop(1,'#0d2439');
     path(panel,g,'#52dacaaa');
     path([[-.22,0],[-.12,0],[-.055,.17],[.046,-.18],[.118,0],[.226,0]].map(([x,y])=>proj([x,y,.06])),null,'#92ffdb',2.6);
     path([proj([-.07,.62,.06]),proj([.07,.62,.06])],null,'#081525',3);
     path([proj([-.11,-.65,.06]),proj([.11,-.65,.06])],null,'#a2e6e0',1.7);
   }else{
     for(let y of [.54,.33])path(ring(.08,-.06).map(([x,v,z])=>proj([x+.19,y+v,z])),'#101f3c','#7aa9bc',1);
   }
   for(const k of axes.filter(k=>!behind(k)))arrow(k);
   return {angle,duration};
 }
 return {rotation,lanes,phone};
})();
if(typeof module!=='undefined')module.exports=Spatial;
