
var OPTIONS = [["裤兜", 1.9, 0.5, 320.0, 0.15, 0.25, 1.3, 1.6, 2.6, 3.2, 5.0, 6.5], ["手持(看手机)", 1.3, 0.2, 350.0, 0.15, 0.2, 0.65, 1.1, 1.2, 2.0, 2.5, 4.2], ["臂包", 1.45, 0.45, 300.0, 0.15, 0.2, 1.1, 1.25, 2.3, 2.4, 4.8, 5.0]];

'use strict';
var states=['静止 / 站立','慢走 / 步行','快走','跑步','剧烈运动 / 晃动'],labels=['静止','慢走','快走','跑步','剧烈'];
var colors=['#92aabd','#5de7b5','#ffbc54','#ff7977','#bc9dfb'],axis=['#ff8789','#78eabc','#61b9fc'];
function $(id){return document.getElementById(id)}
function put(id,v){var el=$(id);if(el.textContent!==String(v))el.textContent=v}
function cap(a,n,v){if(a.length>=n)a.shift();a.push(v)}
function mean(v){return v.reduce(function(a,b){return a+b},0)/v.length}
function mag(v){return Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])}
function pad(n){return (n<10?'0':'')+n}
function duration(t){t=Math.floor(t/1000);return pad(Math.floor(t/60))+':'+pad(t%60)}
var pos=0,steps=0,elapsed=[0,0,0,0,0],history3=[],scale=6,frozen=false,gyro,acc,filtered,ag,aa,stable,guess,hits,previous,lastStep,periods,ga,ac,nowMs;
var seen=[0,0],rows=[],recording=false,pending=false,saving=false,started=Date.now(),lastPaint=0;
var header='\ufefftimestamp_ms,time_str,location,motion_state,gx,gy,gz,ax,ay,az\r\n';
function restart(){
 gyro=[0,0,0];acc=[0,0,0];ag=[];aa=[];ga=ac=0;filtered=9.81;
 stable=guess=-1;hits=previous=lastStep=nowMs=0;periods=[];seen=[0,0];started=Date.now()
}
function changePosition(j){
 pos=j;restart();history3=[];var p=OPTIONS[pos];
 for(var i=0;i<3;i++)$('loc'+i).className=i===j?'active':'';
 put('thresholds','加速度 > '+p[1].toFixed(2)+' m/s²　角速度 > '+p[2].toFixed(2)+' rad/s　间隔 '+p[3]+' ms');
 paint()
}
function motion(t,cfg){
 if(ag.length<10||aa.length<10)return;
 var a=mean(ag),b=mean(aa),s=0;
 while(s<4&&!(a<cfg[4+s*2]&&b<cfg[5+s*2]))s++;
 if(s===stable){guess=-1;hits=0}
 else {if(guess===s)hits++;else {guess=s;hits=1}if(hits>=8){stable=s;guess=-1;hits=0}}
 if(previous&&t>previous&&t-previous<=1000&&stable>=0)elapsed[stable]+=t-previous;
 previous=Math.max(previous,t)
}
function cadence(){return periods.length&&nowMs-lastStep<=2500?Math.floor(60000/mean(periods)):0}
function g(kind,v,ns){
 if(!v||v.length<3||!isFinite(v[0]+v[1]+v[2])||!(ns>0))return;
 var t=Math.floor(ns/1e6),c=OPTIONS[pos];nowMs=Math.max(nowMs,t);
 if(kind===4){
  gyro=v.slice(0,3);ga=mag(gyro);cap(ag,40,ga);seen[0]=Date.now();if(!frozen)cap(history3,120,gyro)
 }else if(kind===1){
  acc=v.slice(0,3);ac=mag(acc);seen[1]=Date.now();filtered=.85*filtered+.15*ac;
  var dyn=Math.abs(ac-filtered);cap(aa,40,dyn);
  if(t-lastStep>2500)periods=[];
  if(dyn>c[1]&&ga>c[2]&&t-lastStep>c[3]&&seen[0]&&seen[1]-seen[0]<500){
   if(lastStep&&t-lastStep<=2500)cap(periods,6,t-lastStep);
   lastStep=t;steps++
  }
 }else return;
 motion(t,c);
 if(kind===4&&recording&&seen[1]){
  var stamp=Date.now(),d=new Date(stamp);
  var time=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+'.'+('00'+d.getMilliseconds()).slice(-3);
  rows.push([stamp,time,c[0],states[stable]||'检测中'].concat(gyro,acc).map(function(x,i){return i>=4?x.toFixed(4):x}).join(',')+'\r\n');
  if(rows.length>=30000){recording=false;pending=true;put('message','已达到单段上限，请导出这 30,000 条记录。')}
 }
}
function pauseFeed(){restart();history3=[]}
function draw(){
 var canvas=$('chart'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1);
 if(w<1||h<1)return;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 var c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineWidth=1;
 for(var i=0;i<5;i++){var y=9+(h-18)*i/4;c.strokeStyle=i===2?'#465660':'#283643';c.beginPath();c.moveTo(0,y);c.lineTo(w-24,y);c.stroke();if(i%2===0){c.fillStyle='#9aaaba';c.font='11px sans-serif';c.fillText(['+'+scale,'0','−'+scale][i/2],w-21,y+4)}}
 c.lineWidth=1.7;c.lineJoin='round';
 for(var k=0;k<3;k++){c.beginPath();c.strokeStyle=axis[k];for(var j=0;j<history3.length;j++){
  var x=(120-history3.length+j)*(w-24)/119,yy=h/2-Math.max(-1,Math.min(1,history3[j][k]/scale))*(h-18)/2;
  if(j)c.lineTo(x,yy);else c.moveTo(x,yy)
 }c.stroke()}
}
function paint(){
 var healthy=seen[0]&&seen[1]&&Date.now()-Math.min(seen[0],seen[1])<1700,rate=healthy?cadence():0;
 var missed=[];if(!seen[0]||Date.now()-seen[0]>1700)missed.push('陀螺仪');if(!seen[1]||Date.now()-seen[1]>1700)missed.push('加速度计');
 put('warning',!healthy&&Date.now()-started>2300?'未收到'+missed.join('和')+'数据，步态估计暂不可用。':'');
 put('live',healthy?'实时采样':'等待信号');$('live').style.color=healthy?'#65e7bc':'#a6b5c6';
 put('status',healthy?(states[stable]||'检测中…'):'等待采样');$('status').style.color=healthy&&stable!==-1?colors[stable]:'#dce9f3';
 put('steps',steps);put('rate',rate);put('hint',!healthy?'请保持应用在前台':!rate?'当前无连续步态':rate<=90?'节奏舒缓':rate<=130?'常规步行节奏':rate<=165?'快走或慢跑节奏':'高频跑步节奏');
 var total=elapsed.reduce(function(a,b){return a+b},0);put('total',duration(total));
 for(var j=0;j<5;j++){var pct=elapsed[j]*100/(total||1);$('bar'+j).style.width=pct+'%';put('time'+j,labels[j]+' '+duration(elapsed[j])+' · '+Math.floor(pct)+'%')}
 for(var k=0;k<3;k++)put('axis'+k,'XYZ'[k]+'  '+(gyro[k]>=0?'+':'')+gyro[k].toFixed(2));
 put('intens','角速度 '+ga.toFixed(2)+' rad/s　　加速度 '+ac.toFixed(2)+' m/s²');
 $('record').disabled=!!saving||(!recording&&!pending&&!healthy);$('record').className=recording?'on':'';
 put('record',saving?'等待保存…':recording?'■　停止并导出 · '+rows.length+' 条':pending?'导出 CSV · '+rows.length+' 条':'●　开始录制 CSV');
 $('clear').style.display=pending&&!saving?'block':'none';$('reset').disabled=recording||saving;
 draw()
}
function exported(ok){saving=false;if(ok===1){put('message','已导出 '+rows.length+' 条传感器记录');rows=[];pending=false}
 else put('message',ok===0?'已取消保存，仍可重新导出':'保存失败，记录已保留，请重试');paint()}
function save(){
 if(!rows.length){pending=false;put('message','未采集到有效样本');paint();return}
 saving=true;pending=true;paint();
 setTimeout(function(){
 try{
  function send(key,data){if(window.prompt('gait:'+key,data)!=='ok')throw Error('save')}
  send('begin','start');send('chunk',header);
  for(var k=0;k<rows.length;k+=120)send('chunk',rows.slice(k,k+120).join(''));
  send('save','gait_data_'+Date.now()+'.csv')
 }catch(e){exported(-1)}
 },40)
}
for(var k=0;k<3;k++){
 $('axes').innerHTML+='<span id="axis'+k+'" style="color:'+axis[k]+'"></span>';
 $('loc'+k).onclick=(function(j){return function(){changePosition(j)}})(k)
}
for(var j=0;j<5;j++){
 $('bar').innerHTML+='<div id="bar'+j+'" style="background:'+colors[j]+'"></div>';
 $('times').innerHTML+='<div><i style="color:'+colors[j]+'"></i><span id="time'+j+'"></span></div>'
}
$('freeze').onclick=function(){frozen=!frozen;put('freeze',frozen?'继续波形':'暂停波形')};
$('scale').onclick=function(){scale=scale===3?6:scale===6?12:3;put('scale','量程 ±'+scale);paint()};
$('record').onclick=function(){
 if(saving)return;
 if(recording||pending){recording=false;save()}
 else{rows=[];recording=true;put('message','正在录制，请保持亮屏并留在此页面');paint()}
};
$('clear').onclick=function(){if(window.confirm('放弃这次未保存的记录？')){rows=[];pending=false;put('message','本次记录已清除');paint()}};
$('reset').onclick=function(){if(recording||saving)return;steps=0;elapsed=[0,0,0,0,0];frozen=false;put('freeze','暂停波形');changePosition(pos)};
changePosition(0);setInterval(paint,100);
