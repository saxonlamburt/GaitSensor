'use strict';
// Original articulated coach in a 360 x 244 stage. Pose is a pure function of
// lesson and cycle phase, so pausing, jumping and half-speed use the same rig.
const Coach=(()=>{
 const PI=Math.PI,tau=PI*2, C=Math.cos,S=Math.sin;
 const length=[1.78,1.94,2.85,6.4,4.8,6.8,2.25];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mix=(a,b,k)=>a+(b-a)*k;
 const ease=(t,a,b)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const between=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
 function joint(a,b,r,s,sign){
   const x=b[0]-a[0],y=b[1]-a[1],d=Math.max(.001,Math.hypot(x,y));
   let l=Math.min(d,(r*r-s*s+d*d)/(2*d)),w=sign*Math.sqrt(Math.max(0,r*r-l*l));
   return [a[0]+(x*l+y*w)/d,a[1]+(y*l-x*w)/d];
 }
 function label(i,t){
   const entries=[
    ['轻松迈步','双臂自然摆动'],
    ['看向前方','对侧手臂前摆'],
    ['自然落脚','重心向前','脚跟抬起','向前摆腿'],
    ['身体微前倾','双脚踩稳起身','站稳','屈髋缓慢坐下','坐稳'],
    ['缓慢提踵','保持支撑','控制下落','脚掌放平'],
    ['右脚向侧迈','左脚跟上','左脚向侧迈','右脚跟上'],
    ['放慢脚步','放松肩颈']
   ];
   const cuts=[[.5],[.5],[.16,.43,.64],[.16,.42,.56,.90],[.32,.48,.84],[.25,.50,.75],[.5]];
   return entries[i][cuts[i].filter(v=>t>=v).length];
 }
 function render(c,i,t){
   t=t%1;
   const walking=i<3||i===6,front=i===5;
   const skin='#ffba83',shade='#d48260',hair='#1b253b',aqua='#23c5ab',ink='#243755';
   function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function oval(x,y,w,h,color,a=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
   function path(d,color,pen=0){const p=new Path2D(d);if(pen){c.lineWidth=pen;c.strokeStyle=color;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}}
   function line(a,b,w,clr){c.strokeStyle=clr;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
   function limb(a,b,r,s,color){
     const u=Math.atan2(b[1]-a[1],b[0]-a[0]),x=S(u),y=-C(u);
     c.fillStyle=color;c.beginPath();c.moveTo(a[0]+r*x,a[1]+r*y);c.lineTo(b[0]+s*x,b[1]+s*y);
     c.lineTo(b[0]-s*x,b[1]-s*y);c.lineTo(a[0]-r*x,a[1]-r*y);c.fill();
     oval(...a,r,r,color);oval(...b,s,s,color);
   }
   function at(p,a,fn){c.save();c.translate(...p);c.rotate(a);fn();c.restore()}
   function arrow(a,b,color='#bf571c'){
     line(a,b,2.3,color);
     at(b,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>path('M-5 -4 L0 0 -5 4',color,2.3));
   }
   function marker(p,r){
     c.strokeStyle='#bd551d';c.lineWidth=1.6;c.beginPath();c.arc(...p,r,0,tau);c.stroke();
     c.strokeStyle='#fff5d9';c.lineWidth=1;c.beginPath();c.arc(...p,r+1.5,0,tau);c.stroke();
   }
   c.save();c.lineCap='round';c.lineJoin='round';
   const sky=c.createLinearGradient(0,0,0,225);sky.addColorStop(0,'#b6e3e9');sky.addColorStop(.93,'#eff5de');c.fillStyle=sky;c.fillRect(0,0,360,244);
   if(walking){
     oval(294,44,24,24,'#fff7c4');oval(294,44,32,32,'#fffad738');
     for(const p of [[46,66],[258,87],[328,98]])at(p,0,()=>path('M-29 0 Q-27 -9 -16 -7 C-13 -23 8 -21 11 -9 Q27 -12 31 0Z','#fafffbcc'));
     path('M0 121 Q46 87 95 126 T202 119 T360 105 V202 H0Z','#a6d4d0');
     path('M0 158 Q60 142 131 155 T269 145 T360 137 V195H0Z','#91c9be');
     box(0,163,360,34,'#8ed0d4');
     for(let j=0;j<16;j++){let x=(j*83+35+S(tau*t)*3)%360;line([x,168+j%5*5],[x+16,168+j%5*5],1.3,'#dffff79c')}
     for(let x of [7,34,328,356]){
       let k=x%3;
       oval(x,142+k*9,15+k*2,38-k*4,['#5da9a3','#66afa7','#79b9a6'][k]);
       line([x,145+k*9],[x,193],2,'#498c88');
     }
     path('M0 180Q30 169 76 187T225 182T360 173V204H0Z','#78b8a3');
     box(0,194,360,50,'#d3e5da');box(0,197,360,2,'#f8f5de');
     box(0,233,360,2,'#fffdf2');
     const dist=i===6?82:i===0?92:106;
     for(let j=-1;j<12;j++)box((j-2*t)*dist/2,228,18,1.7,'#9bbdb6');
   } else {
     box(0,0,360,244,'#e1efea');
     box(224,0,136,155,'#f8fcfa');box(230,0,130,148,'#bae4ef');
     oval(319,32,18,18,'#fff6c9');
     path('M230 103Q271 63 322 89L360 65V148H230Z','#99cec4');
     for(const p of [[243,131],[324,116],[353,125]])oval(...p,13,23,'#70b4a7');
     box(230,138,130,10,'#9acbbe');box(294,0,5,148,'#f8fcfa');box(230,70,130,5,'#f8fcfa');
     box(220,148,140,7,'#fffdf1');box(220,155,140,4,'#bdd6cb');
     box(0,184,360,6,'#fffef5');box(0,190,360,55,'#ded6be');
     for(let j=-2;j<6;j++)line([50*j+40,190],[75*j-30,244],1,'#cfc8b4');
     for(let y of [196,211,236])box(0,y,360,1,'#cfc8b4');
     oval(39,202,30,4,'#48635323');
     for(const [x,y,a] of [[22,145,-.61],[50,143,.55],[35,135,-.17],[17,161,-1],[56,158,.88]]){
       line([39,182],[x,y],2,'#488f76');oval(x,y,8,21,x<36?'#499e88':'#6cb39b',a);
     }
     path('M21 171H56L52 197Q40 203 26 197Z','#cd7755');box(20,168,37,7,'#ea9566');
   }
   function chair(x,flip){
     at([x,0],0,()=>{
       if(flip)c.scale(-1,1);
       for(const j of [0,7]){
         const clr=j?'#51667a':'#788da0';
         line([j,112],[j-1,219],5,clr);line([j+42,176],[j+46,219],5,clr);
         line([j,178],[j+42,178],6,clr);
       }
       path('M-5 106Q3 103 12 106L13 147H-3Z','#42758a');line([-3,105],[11,105],6,'#406278');
       line([0,174],[52,174],10,'#47778a');line([1,172],[52,172],5,'#6795a1');
     });
   }
   const phase=t*tau,step=i===6?20.5:i===0?23:26.5;
   // Foot rolls around the heel after contact and around the toe at push-off.
   function foot(p){
     const reach=step*2,heel=-.24*(1-ease(p,0,.11)),toe=.55*(ease(p,.43,.63)-ease(p,.64,.86));
     const angle=heel+toe-.24*ease(p,.86,1);
     const pivot=angle<0?-6:17;
     const dx=pivot*(1-C(angle))+10*S(angle);
     const x=p<=.61?step-reach*p/.50:mix(step-reach*.61/.50,step,ease(p,.61,1));
     const lift=p<.6?0:13*S(PI*(p-.6)/.4)**2;
     return {p:[176+x+dx,220-pivot*S(angle)-10*C(angle)-lift],a:angle};
   }
   let hip=[176,130+3.5*C(phase*2)],lean=.045,feet=[foot(t),foot((t+.5)%1)],arms=[],legs=[];
   if(i===3){
     const up=ease(t,.13,.42)-ease(t,.56,.91);
     const bend=ease(t,0,.16)-ease(t,.18,.41)+ease(t,.56,.84)-ease(t,.90,1);
     hip=[145+48*up+9*bend,159-33*up];lean=.055+.53*bend;
     feet=[{p:[195,210],a:0},{p:[201,210],a:0}];chair(115,false);
     if(t>.12&&t<.42) arrow([100,164],[100,128]);else if(t>.56&&t<.9)arrow([100,128],[100,164]);
   }
   if(i===4){
     const rise=ease(t,0,.32)-ease(t,.48,.84),a=rise*.60;
     let x=162+17*(1-C(a))+10*S(a),y=220-17*S(a)-10*C(a);
     hip=[x+2,y-84];lean=.04;
     feet=[{p:[x,y],a},{p:[x+5,y],a}];chair(228,true);
     if(t<.48)arrow([134,216],[134,192]);else arrow([134,192],[134,216]);
   }
   if(front){
     const right=ease(t,.04,.22)-ease(t,.76,.96),left=ease(t,.26,.46)-ease(t,.54,.72);
     const shift=ease(t,0,.055)-ease(t,.15,.28)-ease(t,.49,.56)+ease(t,.66,.81)-ease(t,.93,1);
     const lift=(a,b)=>7*S(PI*clamp((t-a)/(b-a)))**2;
     hip=[198-19*(right+left)+7*shift,129+1.7*C(phase*4)];lean=0;
     feet=[{p:[184-38*right,210-lift(.04,.22)-lift(.76,.96)],a:0},{p:[212-38*left,210-lift(.26,.46)-lift(.54,.72)],a:0}];
     if(t<.5)arrow([127,207],[103,207]);else arrow([233,207],[257,207]);
   }
   const point=(x,y)=>[hip[0]+C(lean)*x-S(lean)*y,hip[1]+S(lean)*x+C(lean)*y];
   const head=point(1,-77);
   oval(hip[0],221,walking?53:45,4.1,'#25415125');
   for(let j=0;j<2;j++){
     let root=point(front?j*17-8.5:0,0),ankle=feet[j].p;
     let knee=front?between(root,ankle,.52):joint(root,ankle,42,43,1);
     legs.push([root,knee,ankle]);
     const shoulder=point(front?j*36-18:0,-53);
     let elbow,hand;
     if(walking){
       const swing=(j?-1:1)*C(phase)*(i===1?.59:i===6?.28:.43)-.14;
       elbow=[shoulder[0]+S(-swing-.27)*30,shoulder[1]+C(swing+.27)*30];
       hand=[elbow[0]+S(-swing+.41)*29,elbow[1]+C(swing-.41)*29];
     }else if(i===3){
       const a=.85*(ease(t,.27,.45)-ease(t,.55,.71));
       elbow=[shoulder[0]+27*C(a),shoulder[1]+10+25*S(a)];
       hand=[elbow[0]+29*C(a),elbow[1]-4+5*j+29*S(a)];
     }else{
       hand=front?[139+82*j,111]:[224+4*j,102];
       elbow=front?between(shoulder,hand,.51):joint(shoulder,hand,30,30,-1);
       if(front)elbow[0]+=j?6:-6;
     }
     arms.push([shoulder,elbow,hand]);
   }
   function shoe(p,a,far){
     at(p,a,()=>{
       const clr=far?'#be5342':'#fb7344';
       if(front){
         path('M-6 -3Q0 -7 6 -3L8 6Q6 11 -8 8Z',clr);
         line([-7,8],[7,8],3,'#fffcee');line([-3,1],[3,1],1.6,'#fff2c5');return;
       }
       path('M-6 -3 Q0 1 5 -4 L13 1 Q23 2 21 8 L-7 8Z',clr);
       path('M-6 8Q7 10 21 7','#fff8dd',3.2);
       path('M3 3L8 0 M7 4L11 1','#ffefc7',1.4);
       path('M-4 0L-3 4','#9e4038',2);
     })
   }
   function leg(j){
     let [r,k,a]=legs[j],far=!front&&j===1,clr=far?'#233451':'#354f76';
     limb(r,k,11.6,8,clr);limb(k,a,7.8,4.5,clr);
     limb(between(k,a,.81),a,5.2,4.7,far?'#c5cbcf':'#f1ede6');
     if(!far){
       line(between(r,k,.20),between(r,k,.82),1.75,'#6784ac');
       line(between(k,a,.12),between(k,a,.62),1.6,'#58769d');
     }
     shoe(a,feet[j].a,far);
   }
   function arm(j){
     const [s,e,h]=arms[j],far=!front&&j===1,clr=far?shade:skin;
     limb(s,e,6.8,5.1,clr);limb(e,h,5.1,3.5,clr);
     limb(s,between(s,e,.48),8,7,far?'#167d77':'#37d2b8');
     line(between(s,e,.44),between(s,e,.48),13,far?'#146d6b':'#0ea897');
     if(!j)limb(between(e,h,.79),between(e,h,.87),4.7,4.5,ink);
     oval(...h,4.6,6,clr,front?0:Math.atan2(e[0]-h[0],h[1]-e[1]));
     oval(h[0]+3,h[1]-1,2.1,3,clr);
   }
   if(!front)arm(1);
   leg(1);leg(0);
   at(hip,lean,()=>{
     c.scale(front?1.34:1,1);
     oval(0,0,16,12,ink);
     path('M-14 0 Q-12 -15 -17 -41 Q-21 -58 -6 -61 L7 -61 Q20 -57 17 -36 L14 -10 16 0 Q0 5 -14 0Z',aqua);
     path('M-14 0 Q-12 -15 -17 -41 L-10 -50 Q-2 -16 -9 -10 L5 -8 -9 -5 9 2 Q-5 4 -14 0Z','#149b8c');
     path('M-13 -3Q0 0 15 -3','#0a827c',2);
     path('M-9 -58 Q0 -47 10 -58','#0c827b',4);
     path('M6 -43L9 -46 12 -44','#fff7c5',1.6);
   });
   limb(point(0,-58),point(0,-71),6.2,6.4,shade);
   at(head,lean*.32,()=>{
     if(front){
       oval(0,-1,18,18,hair);
       for(let x of [-16,16])oval(x,2,3.2,4,shade);
       oval(0,1,15.5,17,skin);
       path('M-16 -1Q-23 -18 -8 -19L-11 -23Q15 -24 17 -10L15 1 10 -9 Q0 -3 -10 -6Z',hair);
       for(const x of [-6.5,6.5]){
         oval(x,1,1.7,2.5,hair);oval(x+.4,0,.54,.72,'white');
         line([x-2,-3],[x+2,-3.5],1.4,hair);oval(x*1.5,6,3,1.8,'#f2956c');
       }
       path('M-4 9Q0 13 4 9','#95452f',1.5);
     }else{
       path('M-13 -9 Q8 -24 15 -8 L16 0 19 4 16 6 Q16 17 7 17 Q-6 17 -12 7Z',skin);
       path('M-13 9 Q-25 0 -17 -13 L-21 -14 Q-15 -20 -9 -19 L-10 -23 Q4 -19 12 -20 Q22 -19 17 -10 Q13 -4 1 -8 L-3 4 -9 4 -9 11Z',hair);
       path('M-12 -12 Q-8 -17 4 -15','#34455e',3);
       oval(-5,4,4.6,5,skin);oval(-5,4,2.3,2.6,'#e89770');
       path('M7 -3 L12 -3.5',hair,1.7);oval(10,1,1.95,2.8,hair);oval(10.6,.1,.62,.8,'white');
       oval(7,6,3.4,2,'#f39669');path('M10 10Q13 12 15 9','#9c4532',1.35);
     }
   });
   if(front){
     for(let x of [94,266])line([x,114],[x,217],6,'#587686');
     line([88,115],[272,115],9,'#527689');line([88,112],[272,112],4,'#8db2bb');arm(1);
   }
   arm(0);
   if(i===1){
     const eye=[head[0]+24,head[1]+2];
     c.setLineDash([4,4]);line(eye,[265,eye[1]],1.7,'#2b7778');c.setLineDash([]);
     arrow([264,eye[1]],[277,eye[1]],'#2b7778');
     marker(arms[0][2],10);
   }
   if(i===2){
     const a=feet[0].p;marker(a,15);
     c.save();c.beginPath();c.arc(288,132,44,0,tau);c.clip();box(240,84,96,98,'#f8fbef');
     c.translate(279,128);c.scale(2.25,2.25);
     box(-25,220-a[1],64,24,'#bcd4cd');
     line([-2,-30],[0,-6],10,'#354f76');line([0,-8],[0,0],9.5,'#f1ede6');
     shoe([0,0],feet[0].a,false);
     if(t<.48){
       const end=mix(-1,16,clamp(t/.43));
       line([-6,14],[end,14],1.5,'#c25a21');
       path('M'+(end-3)+' 11.8L'+end+' 14L'+(end-3)+' 16.2','#c25a21',1.5);
     }
     c.restore();c.beginPath();c.arc(288,132,44,0,tau);c.strokeStyle='#438584';c.lineWidth=2;c.stroke();
   }
   if(i===4)marker(feet[0].p,15);
   c.restore();
 }
 return {render,label,length};
})();
