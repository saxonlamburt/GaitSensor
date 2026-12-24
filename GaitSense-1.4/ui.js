'use strict';
const $=id=>document.getElementById(id);
const put=(id,v)=>{if($(id).textContent!==String(v)) $(id).textContent=v;};
const bind=(id,f)=>$(id).onclick=f;
function pad(n){return (n<10?'0':'')+n}
function clock(ms){const s=Math.floor(ms/1000);return (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
function read(key,fallback){
  try { const v=localStorage.getItem('gs12.'+key);return v===null?fallback:JSON.parse(v); }
  catch(e){return fallback}
}
function store(key,v){try{localStorage.setItem('gs12.'+key,JSON.stringify(v))}catch(e){}}
let toastTimer,returnTo,onDismiss;
function tell(text){
  put('toast',text);$('toast').hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,2900);
}
function dismiss(){
  $('shade').hidden=true;document.body.classList.remove('lock');
  if(onDismiss) onDismiss();onDismiss=null;refreshDemo();
  if(returnTo) returnTo.focus({preventScroll:true});
}
function sheet(title,content){
 $('toast').hidden=true;clearTimeout(toastTimer);
  if($('shade').hidden)returnTo=document.activeElement;
  put('sheetTitle',title);$('sheet').innerHTML=content;$('shade').hidden=false;
  document.body.classList.add('lock');$('panel').scrollTop=0;refreshDemo();
  $('close').focus({preventScroll:true});
}
function ask(title,info,label,action){
  sheet(title,'<p>'+info+'</p><button class="primary" id="yes">'+label+'</button>');
  bind('yes',()=>{dismiss();action()});
}
function choices(title,desc,opts,current,fn){
  sheet(title,'<p>'+desc+'</p>'+opts.map((entry,i)=>'<button class="option '+(i===current?'selected':'')+'" id="opt'+i+'">'+(i===current?'✓　':'')+entry[0]+'<small>'+entry[1]+'</small></button>').join(''));
  opts.forEach((o,i)=>bind('opt'+i,()=>{dismiss();fn(i)}));
}
bind('close',dismiss);
$('shade').onclick=e=>{if(e.target===$('shade'))dismiss()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('shade').hidden)dismiss()});
const positions=['裤兜','手持','臂包'],states=['静止','步行','快走','跑步','其他移动'];
const colors=['#9cb5cf','#72efc6','#ffd188','#fe9289','#baa6fc'];
const axes=['#ff959d','#76efc8','#85beff'];
let pos=read('position',1),strict=!!read('strict',true);
if(![0,1,2].includes(pos))pos=1;
let engine=new GaitEngine(pos,strict),page=0,seenA=0,seenG=0,started=Date.now(),anchor=null;
let history4=[],frozen=null,scale=0,visible=[true,true,true];
let rows=[],recording=false,saving=false,pending=false,recMs=0,lastRecorded=null,test=null;
let cueEvery=read('cue',30),cueIndex=0,walkTime=0,wasActive=false;
if(![0,15,30,60].includes(cueEvery))cueEvery=30;
const alive=()=>Date.now()-Math.min(seenA,seenG)<1300;
function tabs(n){
  if(n!==0&&big){big=false;resizeChart()}
  page=n;
  for(let i=0;i<3;i++) {
    $('page'+i).hidden=i!==n;$('tab'+i).classList.toggle('active',i===n);
    $('tab'+i).setAttribute('aria-pressed',i===n);
  }
  window.scrollTo(0,0);refreshDemo();paint();if(page===0&&frozen)draw();
}
[0,1,2].forEach(i=>{bind('tab'+i,()=>tabs(i));bind('loc'+i,()=>{if(pos!==i)configure(i,strict)})});
function configure(p,guard){
  pos=p;strict=guard;
  store('position',pos);store('strict',strict);
  engine.reconfigure(pos,strict);resetStream();
  for(let j=0;j<3;j++){
    $('loc'+j).classList.toggle('active',j===pos);
    $('loc'+j).setAttribute('aria-pressed',j===pos);
  }
  put('mode',pos===1?(strict?'防误计':'均衡'):'计步说明');
  put('profile',positions[pos]+(pos===1?' · '+(strict?'防误计':'均衡'):''));
}
function resetStream(){
  history4=[];frozen=null;seenA=seenG=0;anchor=null;started=Date.now();
  walkTime=0;wasActive=false;lastRecorded=null;freezeIcon();
}
bind('guard',()=>{
  if(pos!==1){about();return}
  choices('手持计步模式','确认连续步态后，会补记起步的几步。切换模式保留本次统计。',[
   ['防误计','连续 4 步确认，过滤快速转腕和明显横向晃动。建议日常手持使用。'],
   ['均衡','连续 3 步确认。轻步容易漏记时可选，对手部动作更敏感。']
  ],strict?0:1,i=>{if((i===0)!==strict)configure(pos,i===0)});
});
function about(){
 sheet('计步与训练说明','<h2>传感器估计</h2><p>使用加速度计和陀螺仪，按时间间隔和连续波峰判断步数。手持防误计需 4 步，均衡和臂包需 3 步，裤兜需 5 步。短距离挪步可能不计，持续有节奏的晃动仍可能误计。步频取近期步间隔的稳健估计。</p><h2>步态提醒</h2><p>仅在应用前台显示。手机不能直接评估关节角度、身体左右受力或脊柱姿势。训练仅供一般活动自查，不用于诊断或康复处方。</p><h2>训练依据</h2><p>参考 Mayo Clinic 的 Walking: Trim your waistline, improve your health，以及英国 NHS 的 Strength exercises、Balance exercises。顺序和计时为练习参考，可随时休息或跳过。</p><h2>数据</h2><p>本地运行，无网络权限。仅记住模式、提醒偏好和本轮训练进度。计步和未保存的记录在进程结束时丢失，切到后台时停止采集。</p>');
}
bind('about',about);
bind('cueSetting',()=>{
 const list=[15,30,60,0];
 choices('步态提醒','仅在监测页显示。连续步行期间轮换自查提示，停稳后再查看。',[
 ['每 15 秒','更频繁地切换动作要领'],['每 30 秒','依次检查视线、肩颈、落脚和节奏'],['每 60 秒','留出更长练习时间'],['关闭提醒','保留训练入口，不再自动轮换提示']
 ],list.indexOf(cueEvery),i=>{cueEvery=list[i];walkTime=0;store('cue',cueEvery);paint()});
});
function activeCue(){
 if(!cueEvery)return ['查看功能训练','按自己的节奏练习，随时可以暂停。',-1];
 if(alive()&&engine.at<=engine.blocked&&engine.hand)return ['手机晃动较大','先停稳再调整握姿，避免大幅甩动手机。',-2];
 if(alive()&&engine.spm>=155)return ['留意路面和呼吸','如果感觉吃力，放慢速度，先停稳再查看。',6];
 return cues[cueIndex];
}
function paintCue(){
 const c=activeCue();put('cueMode',cueEvery?cueEvery+' 秒':'已关闭');
 put('cueTitle',c[0]);put('cueText',c[1]);
}
bind('cue',()=>{
 const item=activeCue(),j=item[2];
 if(j===-1){tabs(1);return}
 if(j===-2){ask('手持防误计','先停稳再查看屏幕。拿起或转动手机时，手机的动作不一定是脚步。可在“数据”页进行 15 秒自测。','前往自测',()=>tabs(2));return}
 ask(item[0],lessons[j].tips.join('<br><br>')+'<br><br>这是姿势自查提示，手机无法判断你的实际姿势。','查看对应训练',()=>{goLesson(j);tabs(1)});
});
// Session movement and recording
const header='\ufefftimestamp_ms,time_str,location,motion_state,gx,gy,gz,ax,ay,az,steps,cadence_spm,acc_age_ms,mode\r\n';
function sample(t){
 if(!engine.av||Math.abs(t-engine.at)>130)return;
 const stamp=Math.round(anchor+t),d=new Date(stamp);
 const time=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+'.'+('00'+d.getMilliseconds()).slice(-3);
 const values=engine.gv.concat(engine.av).map(x=>x.toFixed(4));
 rows.push([stamp,time,positions[pos],states[engine.state]].concat(values,[engine.steps,engine.spm,Math.round(t-engine.at),pos===1?(strict?'防误计':'均衡'):'标准']).join(',')+'\r\n');
 if(lastRecorded!==null&&t-lastRecorded<300)recMs+=t-lastRecorded;
 lastRecorded=t;
 if(rows.length>=30000) {
   recording=false;pending=true;put('message','已达到单段上限，请导出本次记录。');tell('录制已满，请到数据页导出');
 }
}
window.g=function(kind,v,ns){
 const t=ns/1e6, now=Date.now();
 const target=test&&test.running?test.sensor:engine,previous=target.at;
 if(target===engine && kind===1 && previous!==-Infinity && t-previous>350) {
   history4=[];wasActive=false;walkTime=0;
 }
 if(!target.feed(kind,v,t))return;
 if(anchor===null)anchor=now-t;
 if(kind===4)seenG=now;else seenA=now;
 if(target!==engine) {
   if(kind===1&&((previous!==-Infinity&&t-previous>350)||(test.good&&Math.abs(t-target.gt)>260)))test.gap=true;
   if(kind===1&&Math.abs(t-target.gt)<220) test.good++;
   return;
 }
 if(kind===4){
   history4.push([t,v]);while(history4.length>2&&history4[0][0]<t-4000)history4.shift();
   if(recording)sample(t);
 }else if(engine.spm && engine.state!==3){
   if(wasActive&&t-previous<300)walkTime+=t-previous;
   wasActive=true;
   if(cueEvery&&walkTime>=cueEvery*1000){
     walkTime=0;cueIndex=(cueIndex+1)%cues.length;
     if(page===0&&$('shade').hidden){
       $('coach').classList.remove('fresh');void $('coach').offsetWidth;$('coach').classList.add('fresh');
     }
   }
 }else{wasActive=false;walkTime=0}
};
window.pauseFeed=function(){
 engine.pause();resetStream();pauseLesson();
 if(test){dismiss();tell('自测中断，请重新开始')}
 if(recording)put('message','后台期间暂停采集，回到前台后继续。');
};
function exportCsv(){
 if(!rows.length){pending=false;put('message','没有有效样本，请重新录制。');paint();return}
 saving=true;pending=true;paint();
 setTimeout(()=>{
  try{
    const send=(cmd,data)=>{if(window.prompt('gait:'+cmd,data)!=='ok')throw Error('save')};
    send('begin','start');send('chunk',header);
    for(let i=0;i<rows.length;i+=120)send('chunk',rows.slice(i,i+120).join(''));
    send('save','gait_data_'+Date.now()+'.csv');
  }catch(e){window.exported(-1)}
 },40);
}
window.exported=function(ok){
 saving=false;
 if(ok===1){put('message','已成功保存 '+rows.length+' 条记录。');rows=[];pending=false;recMs=0;tell('CSV 已保存')}
 else put('message',ok===0?'已取消保存，记录仍在，请重新导出。':'保存失败，记录仍在，请重试。');
 paint();
};
function record(){
 if(saving||test)return;
 if(recording||pending){recording=false;exportCsv()}
 else if(alive()){rows=[];recMs=0;lastRecorded=null;recording=true;put('message','正在录制，请保持亮屏并留在应用内。');paint()}
}
bind('record',record);
bind('quickRec',()=>{tabs(2);if(!recording&&!pending)record()});
bind('quickData',()=>{tabs(2);$('stillTest').scrollIntoView({block:'center'})});
bind('discard',()=>ask('放弃未保存的记录？','放弃后无法恢复这 '+rows.length+' 条传感器数据。','确认放弃',()=>{
 rows=[];recMs=0;pending=false;put('message','待保存记录已清除。');paint()
}));
bind('reset',()=>ask('重置本次统计？','将清零步数、活动时长和波形。训练进度与已导出的文件不受影响。','确认重置',()=>{
 engine=new GaitEngine(pos,strict);resetStream();paint();tell('本次统计已重置')
}));
function paintData(){
 const total=engine.elapsed.reduce((a,b)=>a+b,0);
 put('session',clock(total));put('total',clock(total));
 const shares=engine.elapsed.map(v=>v*100/(total||1)),pcts=shares.map(Math.floor);
 let order=[0,1,2,3,4].sort((a,b)=>(shares[b]-pcts[b])-(shares[a]-pcts[a]));
 if(total)order.slice(0,100-pcts.reduce((a,b)=>a+b,0)).forEach(i=>pcts[i]++);
 for(let j=0;j<5;j++){
   $('b'+j).style.width=shares[j]+'%';put('time'+j,clock(engine.elapsed[j]));put('pct'+j,pcts[j]+'%');
 }
 put('recTime',clock(recMs));put('samples',rows.length);
 put('record',saving?'等待保存…':recording?'停止并导出 CSV':pending?'重新导出 CSV':'开始录制 CSV');
 $('record').classList.toggle('on',recording);$('quickRec').classList.toggle('on',recording);
 put('quickLabel',recording?'录制中 '+clock(recMs):pending?'待导出':'录制数据');
 $('recDot').hidden=!recording&&!pending;$('discard').hidden=!pending||saving;
 $('reset').disabled=recording||saving;
 $('record').disabled=$('quickRec').disabled=saving||(!recording&&!pending&&!alive());
 $('walkTest').disabled=$('stillTest').disabled=recording||saving||!alive();
}
for(let j=0;j<5;j++){
 $('bar').innerHTML+='<div id="b'+j+'" style="background:'+colors[j]+'"></div>';
 $('times').innerHTML+='<div class="row"><span><i style="color:'+colors[j]+'"></i>'+states[j]+'</span><span id="time'+j+'"></span><span id="pct'+j+'"></span></div>';
}
// A frozen image belongs to the same sample as its numeric readout.
function snapshot(){return {points:history4,gyro:engine.gv,acc:engine.av}}
function freezeIcon(){
 $('freeze').innerHTML=icon(frozen?'resume':'pause');
 $('freeze').setAttribute('aria-label',frozen?'继续显示':'暂停显示');$('paused').hidden=!frozen;
}
bind('freeze',()=>{
 if(frozen)frozen=null;else{frozen=snapshot();frozen.points=history4.slice()}
 freezeIcon();draw();paint();
});
bind('scale',()=>{scale=({0:3,3:6,6:12,12:0})[scale];draw()});
axes.forEach((color,i)=>{
 const b=document.createElement('button');b.style.color=color;b.style.backgroundColor=color+'13';
 b.innerHTML='XYZ'[i]+'<b id="axis'+i+'">—</b>';
 b.setAttribute('aria-label','切换 '+'XYZ'[i]+' 轴显示');b.setAttribute('aria-pressed','true');
 b.onclick=()=>{
   if(visible[i]&&visible.filter(Boolean).length===1){tell('请至少显示一条曲线');return}
   visible[i]=!visible[i];b.classList.toggle('off',!visible[i]);b.setAttribute('aria-pressed',visible[i]);draw();
 };$('axes').appendChild(b);
});
let view=read('view',0),big=false,pointer=null;
if(![0,1,2].includes(view))view=0;
const defaults=[[.25,.71],[.65,.38]],cameras=defaults.map(a=>a.slice());
function updateView(n){
 view=n;store('view',view);
 for(let i=0;i<3;i++){
   $('view'+i).setAttribute('aria-pressed',n===i);
 }
 $('scale').hidden=n===1;$('center').hidden=n===2;
 $('signal').dataset.view=n;
 $('chart').setAttribute('aria-label',['三轴角速度立体趋势，可拖动视角','手机近一秒的相对转动，可拖动视角','三轴角速度平面波形'][n]);
 put('windowText',n===1?'近 1 秒 · 相对转动':'最近 4 秒');
 draw();
}
for(let i=0;i<3;i++)bind('view'+i,()=>updateView(i));
function resizeChart(){
 $('enlarge').innerHTML=icon(big?'collapse':'expand');
 $('enlarge').setAttribute('aria-label',big?'缩小图表':'放大图表');
 $('signal').classList.toggle('big',big);
 document.body.classList.toggle('chartBig',big);
 draw();
}
bind('enlarge',()=>{big=!big;resizeChart()});
bind('center',()=>{if(view!==2)cameras[view]=defaults[view].slice();draw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&big&&$('shade').hidden){big=false;resizeChart()}});
bind('explain',()=>{
 sheet('怎么看这张图','<h2>3D 趋势</h2><p>时间从左到右，越靠右越新。每条彩线有自己的零线，上下起伏表示绕对应轴转动的方向和快慢。三轴共用同一量程。主轴提示按最近一秒内可见轴的角速度均方根比较。红色 X 轴对应上下翻转，绿色 Y 轴对应左右转动，蓝色 Z 轴对应屏幕内旋转。点下方 X、Y、Z 可隐藏或恢复曲线。</p><h2>手机转动</h2><p>模型显示从一秒前到现在的相对转动。X 指向手机右侧，Y 指向机顶，Z 垂直屏幕向外。角度是起止两帧之间的净转角，来回转动后可能接近零。隐藏坐标轴只影响标注。</p><h2>操作</h2><p>在三维图上拖动可换视角，复位只重置视角。暂停可定格数据，录制和计步继续。切到平面波形可逐轴对比。角速度单位为弧度每秒。手机转动不能反映关节角度或实际步行路线。</p>');
});
const plot=$('chart');
plot.addEventListener('pointerdown',e=>{
 if(view===2||pointer)return;
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start:cameras[view].slice(),mode:view};
 if(plot.setPointerCapture)plot.setPointerCapture(e.pointerId);
});
plot.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId||pointer.mode!==view)return;
 const [a,b]=pointer.start,u=(e.clientX-pointer.x)/plot.clientWidth,v=(e.clientY-pointer.y)/plot.clientHeight;
 cameras[view]=view===0?[Math.max(-.65,Math.min(.65,a+u*1.6)),Math.max(.36,Math.min(1.16,b+v))]:
  [a-u*Math.PI*1.85,Math.max(-1.36,Math.min(1.36,b+v*2.6))];
 draw();
});
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 plot.addEventListener(name,e=>{if(pointer&&pointer.id===e.pointerId)pointer=null});
}
function draw(){
 const snap=frozen||snapshot(),pts=snap.points;
 for(let i=0;i<3;i++){const val=snap.gyro?snap.gyro[i]:null;put('axis'+i,val===null?'—':(val>0?'+':'')+val.toFixed(2))}
 put('angular',snap.gyro?norm(snap.gyro).toFixed(2)+' rad/s':'rad/s');
 put('intens',snap.acc?'合加速度 '+norm(snap.acc).toFixed(2)+' m/s²':'等待采样');
 const canvas=$('chart'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 let max=0;pts.forEach(row=>row[1].forEach((val,k)=>{if(visible[k])max=Math.max(max,Math.abs(val))}));
 const limit=scale||([.5,1,2,3,6,12,24,48].find(a=>a>=max)||Math.ceil(max));
 const c=canvas.getContext('2d'),x0=w-31,top=9;
 put('scale',scale?'±'+scale:'自动 ±'+limit);
 $('scale').classList.toggle('clipped',max>limit&&scale!==0);
 $('scale').setAttribute('aria-label','量程正负 '+limit+'，点击切换');
 const ready=pts.length&&(frozen||Date.now()-seenG<1300);
 const data=ready?pts:[];
 $('freeze').disabled=!ready&&!frozen;
 if(!ready&&!frozen){
   put('angular','rad/s');for(let i=0;i<3;i++)put('axis'+i,'—');
 }
 c.textAlign='left';c.textBaseline='alphabetic';
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineWidth=1;
 let message;
 if(view===1){
   const model=Spatial.phone(c,w,h,data,axes,visible,cameras[1]);
   message=model.duration<970?'正在建立转动参考':'净转角 '+model.angle.toFixed(1)+'° · 拖动查看';
 }else{
   const best=[0,0,0];let count=0;
   for(const [time,v] of data){
     if(time<data[data.length-1][0]-1000)continue;
     count++;for(let k=0;k<3;k++)if(visible[k])best[k]+=v[k]*v[k];
   }
   const peak=Math.max(...best),k=best.indexOf(peak);
   message=peak<.0025*count?'转动轻微 · 拖动看视角':'近 1 秒 · '+['X 上下翻转','Y 左右转动','Z 屏内旋转'][k]+'为主';
   if(view===2&&peak<.0025*count)message='转动轻微';
   if(scale&&max>limit)message='超出量程 · 请调整右上角量程';
   if(view===0)Spatial.lanes(c,w,h,data,limit,axes,visible,cameras[0]);
 }
 put('interpret',ready?message:'等待陀螺仪数据');
 if(view!==2||!ready)return;
 for(let j=0;j<5;j++){
   const y=top+(h-top*2)*j/4;
   c.beginPath();c.strokeStyle=j===2?'#3d5568':'#223242';c.moveTo(0,y);c.lineTo(x0,y);c.stroke();
   c.strokeStyle='#223242';c.beginPath();c.moveTo(x0*j/4,top);c.lineTo(x0*j/4,h-top);c.stroke();
   if(j%2===0){
     c.fillStyle='#9fb4c5';c.font='11px sans-serif';c.fillText(['+'+limit,'0','−'+limit][j/2],x0+5,y+4);
   }
 }
 if(!pts.length)return;
 c.lineWidth=1.65;c.lineJoin='round';c.lineCap='round';
 const latest=pts[pts.length-1][0];
 visible.forEach((on,k)=>{
   if(!on)return;
   c.beginPath();c.strokeStyle=c.fillStyle=axes[k];let x,y;
   pts.forEach((s,j)=>{
     x=x0*(1+(s[0]-latest)/4000);y=h/2-Math.max(-1,Math.min(1,s[1][k]/limit))*(h/2-top);
     if(j&&s[0]-pts[j-1][0]<160)c.lineTo(x,y);else c.moveTo(x,y);
   });
   c.stroke();c.beginPath();c.arc(x,y,2.6,0,Math.PI*2);c.fill();
 });
}
// Guided practice: a timer signals a checkpoint. Only an explicit tap marks completion.
let done=read('done',[]),index=read('lesson',0),runningAt=null,remaining=0,hasStarted=false;
if(!Number.isInteger(index)||!lessons[index])index=0;
if(!Array.isArray(done)||done.length!==lessons.length)done=lessons.map(()=>false);
done=done.map(Boolean);
function pauseLesson(){
 if(runningAt===null)return;
 remaining=Math.max(0,remaining-(performance.now()-runningAt));runningAt=null;
}
function selectLesson(n){
 pauseLesson();index=n;store('lesson',index);
 const lesson=lessons[n];remaining=(lesson.seconds||0)*1000;hasStarted=false;
 put('lessonNo','动作 '+pad(n+1)+' / '+pad(lessons.length));
 put('lessonName',lesson.name);put('goal',lesson.goal);put('focus',lesson.focus);
 $('tips').innerHTML=lesson.tips.map(s=>'<li>'+s+'</li>').join('');
 resetDemo(n);
 $('prev').disabled=n===0;$('next').disabled=n===lessons.length-1;
 put('doneCount','已完成 '+done.filter(Boolean).length+' 项');
 $('progress').innerHTML=lessons.map((l,i)=>'<span class="'+(i===index?'current':done[i]?'done':'')+'"></span>').join('');
 $('playlist').innerHTML=lessons.map((l,i)=>'<button id="lesson'+i+'" class="listRow '+(i===index?'selected':'')+'"><span class="'+(done[i]?'finished':'')+'">'+(done[i]?'✓':pad(i+1))+'</span><b>'+l.name+'</b><small>'+(l.dose||clock(l.seconds*1000))+'</small>'+icon('right')+'</button>').join('');
 lessons.forEach((l,i)=>bind('lesson'+i,()=>goLesson(i)));
 paintLesson();
}
function goLesson(i){if(index!==i){if(runningAt!==null){ask('切换练习？','当前计时将结束，已确认的练习进度保留。','切换练习',()=>{selectLesson(i);window.scrollTo(0,0)});return}selectLesson(i)}window.scrollTo(0,0)}
function paintLesson(){
 const l=lessons[index];let ms=remaining;
 if(runningAt!==null){
   ms=Math.max(0,remaining-(performance.now()-runningAt));
   if(ms===0){
     pauseLesson();remaining=0;tell(l.name+'计时结束，停稳后确认');
   }
 }
 const ended=l.seconds&&hasStarted&&!ms;
 put('duration',l.dose||clock(Math.ceil(ms/1000)*1000));
 put('play',!l.seconds?'已完成本项':runningAt!==null?'暂停计时':ended?'确认完成本项':hasStarted?'继续计时':'开始计时');
 $('courseNote').hidden=page===1||(!ended&&runningAt===null);
 if(!$('courseNote').hidden)put('courseNote',l.name+'　'+(ended?'计时结束，停稳后确认':clock(Math.ceil(ms/1000)*1000))+'　›');
}
function markDone(){
 done[index]=true;store('done',done);
 if(done.every(Boolean)){
   selectLesson(index);ask('本轮练习完成','已确认完成全部 7 项。停稳休息，回想哪一个动作最舒服。下一轮可从“新一轮”开始。','查看本轮',()=>window.scrollTo(0,0));
 }else{
   let j=done.findIndex((v,i)=>i>index&&!v);if(j===-1)j=done.indexOf(false);
   selectLesson(j);window.scrollTo(0,0);tell('已记录完成，准备好后再开始下一项');
 }
}
bind('play',()=>{
 if(runningAt!==null)pauseLesson();
 else if(remaining>0){runningAt=performance.now();hasStarted=true}
 else markDone();
 paintLesson();
});
bind('prev',()=>goLesson(index-1));bind('next',()=>goLesson(index+1));
bind('restart',()=>selectLesson(index));bind('courseNote',()=>tabs(1));
bind('clearCourse',()=>ask('开始新一轮？','将重置本轮训练进度，保留监测数据。','开始新一轮',()=>{
 done.fill(false);store('done',done);selectLesson(0);window.scrollTo(0,0)
}));
bind('guide',()=>sheet('训练须知','<h2>先准备，再移动</h2><p>适合能独立行走的成年人进行一般活动练习。穿合脚的鞋，使用平坦空地和稳固无轮的椅子或台面。走路时请勿盯屏，双手扶稳时请放好手机。</p><h2>按自己的节奏</h2><p>从轻松慢走开始，熟悉后一次只练一个要领。计时和次数仅作参考，随时可跳过或休息。动画独立循环。点暂停或拖动进度条看分解动作，点倍速可切换半速。训练计时和练习次数需单独操作。切换到后台会暂停计时。</p><h2>出现不适立即停止</h2><p>如果出现疼痛、眩晕或站立不稳，请停止练习。胸痛、晕厥或严重气短时立即寻求紧急帮助。如近期受伤、术后、反复跌倒或有明显步态异常，请先咨询医生或康复治疗师。</p>'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseLesson()});
// Self-check uses a separate engine, with no writes to the session totals or CSV.
function openTest(walk){
 if(recording||saving||!alive())return;
 pauseLesson();
 const title=walk?'手数 20 步':'静止与拿起';
 const guide=walk?'选择平坦空地，按平常习惯拿好手机。倒数结束再走，自己数 20 步，停稳约 2 秒后点“结束核对”。':'双脚保持不动。倒数结束后，先静止约 5 秒，再像平时一样拿起、放下手机，轻轻转动手腕。全程 15 秒。';
 sheet(title,'<p>'+guide+'</p><p>准备时间 3 秒。测试期间主计数暂停，关闭即退出。</p><button id="startTest" class="primary">准备开始</button>');
 bind('startTest',()=>{
   test={walk,sensor:new GaitEngine(pos,strict),running:false,begin:performance.now()+3000,good:0,gap:false};
   onDismiss=()=>{if(test&&test.running){engine.pause();resetStream()}test=null};
   $('sheet').innerHTML='<p id="testDesc"></p><div id="testClock" class="metric"></div><p>'+guide+'</p><button id="endTest" class="primary" hidden>结束核对</button>';
   bind('endTest',()=>finishTest());paintTest();
 });
}
function finishTest(){
 const t=test;if(!t)return;
 const duration=(performance.now()-t.begin)/1000;
 const invalid=t.gap||!alive()||t.good<Math.max(25,duration*8)||duration<(t.walk?5:14.9);
 const num=t.sensor.steps,err=num-20;
 const result=invalid?'有效采样不足':t.walk?'计得 '+num+' 步':'误计 '+num+' 步';
 const tips=invalid?'保持应用在前台，确认传感器正常后再试。':t.walk?
  (err===0?'与手数 20 步一致。':'与手数 20 步相差 '+Math.abs(err)+' 步。'+(err<0&&pos===1&&strict?'可在监测页切换到“均衡”再对比。':'请确认放置位置后重复核对。')):
  (num?'脚未移动时仍有计数。请检查放置模式，尽量减少重复甩动。':'本次没有记录到脚步。');
 engine.pause();resetStream();test=null;onDismiss=null;
 $('sheet').innerHTML='<p>本轮结果</p><div class="metric">'+result+'</div><p>'+tips+' 仅反映本轮测试，未计入本次统计。</p><button id="endResult" class="primary">完成</button>';
 bind('endResult',dismiss);
}
function paintTest(){
 if(!test)return;
 const t=performance.now()-test.begin;
 if(t<0){put('testDesc','准备开始');put('testClock',Math.ceil(-t/1000)+' 秒');return}
 if(!test.running){test.running=true;engine.pause();history4=[];frozen=null;freezeIcon()}
 if(!alive())test.gap=true;
 if((!test.walk&&t>=15000)||t>=120000){if(t>=120000)test.gap=true;finishTest();return}
 put('testDesc',test.walk?'手数 20 步，停稳后结束':t<5000?'双脚不动，先保持静止':'双脚不动，拿起并轻转手机');
 put('testClock',test.walk?clock(t):Math.ceil((15000-t)/1000)+' 秒');
 $('endTest').hidden=!test.walk;
}
bind('stillTest',()=>openTest(false));bind('walkTest',()=>openTest(true));
function paint(){
 const healthy=alive(),e=engine;
 const missing=[];if(Date.now()-seenA>=1300)missing.push('加速度计');if(Date.now()-seenG>=1300)missing.push('陀螺仪');
 put('warning',!healthy&&Date.now()-started>2400?'未收到'+missing.join('和')+'数据，计步与录制可能中断。':'');
 put('live',healthy?(e.hz?'实时 · '+Math.round(e.hz)+' Hz':'实时采样'):'等待信号');
 $('live').classList.toggle('ok',healthy);
 const blocked=e.at!==-Infinity&&e.at<=e.blocked;
 const waiting=e.pending.length;
 put('state',!healthy?'等待采样':blocked?'晃动过滤中':waiting?'确认步态中':e.spm?(e.state>=1&&e.state<=3?states[e.state]:'步行'):e.state===4?'移动中':e.state===0?'静止':'停步中');
 $('activity').style.color=!healthy?colors[0]:blocked||waiting?colors[2]:e.spm?colors[1]:colors[e.state];
 put('steps',e.steps);$('steps').style.fontSize=e.steps>=100000?'26px':e.steps>=10000?'31px':'';
 put('rate',healthy?e.spm:0);
 put('hint',!healthy?'请保持应用在前台':blocked?'检测到明显晃动，暂不计步':waiting?'候选 '+waiting+' / '+e.cfg.needed+' · 确认后补记':e.spm?'已确认连续步态':'连续 '+e.cfg.needed+' 步后计入起步');
 paintData();paintLesson();paintTest();
 if(page===0&&!test){paintCue();if(!frozen)draw()}
}
// Animation is independent of training timers and of sensor collection.
const movie=$('movie'),ctx=movie.getContext('2d');
let inView=true,phase=0, demoPlaying=true, speed=1, lastFrame=null,frameId=null;
function showFrame(){
 const w=Math.max(1,movie.clientWidth),ratio=Math.min(3,window.devicePixelRatio||1);
 const pixelW=Math.max(360,Math.round(w*ratio));
 if(movie.width!==pixelW){movie.width=pixelW;movie.height=Math.round(pixelW*244/360)}
 ctx.setTransform(movie.width/360,0,0,movie.height/244,0,0);
 Coach.render(ctx,index,phase);
 put('motionCue',Coach.label(index,phase));
 $('seek').value=Math.round(phase*1000);
 $('seek').style.setProperty('--pct',phase*100+'%');
}
function animate(now){
 frameId=null;
 if(page!==1||document.hidden||!$('shade').hidden||!demoPlaying||!inView){lastFrame=null;return}
 if(lastFrame===null||now-lastFrame>=32){
   if(lastFrame!==null)phase=(phase+Math.min(now-lastFrame,120)*speed/(1000*Coach.length[index]))%1;
   lastFrame=now;showFrame();
 }
 frameId=requestAnimationFrame(animate);
}
function refreshDemo(){
 if(frameId!==null)cancelAnimationFrame(frameId);
 frameId=null;lastFrame=null;
 $('motionToggle').innerHTML=icon(demoPlaying?'pause':'resume');
 $('motionToggle').setAttribute('aria-label',demoPlaying?'暂停示范':'继续示范');
 if(page===1&&!document.hidden&&$('shade').hidden){
   showFrame();if(demoPlaying)frameId=requestAnimationFrame(animate);
 }
}
function resetDemo(n){
 phase=0;demoPlaying=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 put('viewName',n===5?'正面示范':n===2?'侧面 · 足部放大':'侧面示范');
 movie.setAttribute('aria-label',lessons[n].name+'动画。'+lessons[n].tips.join(''));
 refreshDemo();
}
bind('motionToggle',()=>{demoPlaying=!demoPlaying;refreshDemo()});
bind('motionSpeed',()=>{speed=speed===1 ? .5 : 1;put('motionSpeed',speed===1?'1×':'0.5×');refreshDemo()});
bind('replay',()=>{phase=0;demoPlaying=true;refreshDemo()});
$('seek').oninput=()=>{phase=Math.min(.99999,Number($('seek').value)/1000);demoPlaying=false;refreshDemo()};
document.addEventListener('visibilitychange',refreshDemo);
window.addEventListener('resize',refreshDemo);
if('IntersectionObserver' in window){
 const watcher=new IntersectionObserver(entries=>{
   inView=entries[entries.length-1].isIntersecting;
   refreshDemo();
 });
 watcher.observe(movie);
}
configure(pos,strict);selectLesson(index);tabs(0);updateView(view);resizeChart();setInterval(paint,100);
window.addEventListener('resize',()=>{if(page===0)draw()});
