'use strict';
// The detector clock is the monotonic SensorEvent clock, converted to ms.
// Positions 0 pocket, 1 hand, 2 upper arm. No dependence on display refresh.
const PROFILES = [
  {floor:0.52, min:260, max:1140, needed:5, spread:1.60},
  {floor:0.58, min:310, max:1050, needed:4, spread:1.36},
  {floor:0.46, min:275, max:1150, needed:3, spread:1.55}
];
function norm(v) { return Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]); }
function median(a) {
  const b=a.slice().sort((x,y)=>x-y), i=b.length>>1;
  return b.length%2 ? b[i] : (b[i-1]+b[i])/2;
}
function gain(dt,tau) { return 1-Math.exp(-dt/tau); }
class GaitEngine {
  constructor(position=1,strict=true) {
    this.steps=0; this.elapsed=[0,0,0,0,0]; this.reconfigure(position,strict);
  }
  reconfigure(position,strict) {
    this.pos=position; this.strict=!!strict;
    this.hand=position===1; this.guard=this.hand&&this.strict;
    this.cfg=this.hand&&!strict ? {floor:.42,min:275,max:1130,needed:3,spread:1.55} : PROFILES[position];
    this.pause();
  }
  pause() {
    this.at=this.gt=-Infinity;
    this.av=this.gv=null; this.spin=0; this.hz=0; this.omega=0;
    this.clearSignal();
  }
  clearSignal() {
    this.blocked=-Infinity; this.baseline=null; this.dyn=0; this.amp=0;
    this.energy=0; this.cross=0; this.peak=null; this.armed=true;
    this.lastPeak=-Infinity; this.shortGap=false; this.state=0;
    this.next=0; this.since=0; this.clearRun();
  }
  clearRun() {
    this.pending=[]; this.intervals=[]; this.last=-Infinity; this.spm=0;
  }
  block(t,delay) {
    this.blocked=Math.max(this.blocked,t+delay);
    this.peak=null; this.armed=false; this.clearRun();
  }
  updateCadence() {
    const p=this.intervals;
    // The pocket alternates short and long gaps. Smooth over pairs of feet.
    const period=this.pos===0 && p.length>=2 ?
      median(p.slice(1).map((v,j)=>(v+p[j])/2)) : median(p);
    this.spm=Math.round(60000/period);
  }
  accept(t) {
    const c=this.cfg;
    if(this.spm) {
      const dt=t-this.last, period=median(this.intervals);
      const pocket=this.pos===0;
      if(dt<Math.max(c.min,period*(this.guard ? .71 : pocket ? .51 : .60))) return;
      if(dt<=Math.min(c.max,period*(this.guard?1.40:pocket?1.96:1.60))) {
        this.steps++; this.last=t;
        this.intervals.push(dt);
        if(this.intervals.length>5) this.intervals.shift();
        this.updateCadence(); return;
      }
      this.clearRun();
    }
    const q=this.pending;
    if(q.length&&t-q[q.length-1]<c.min) return;
    q.push(t);
    while(q.length>1) {
      const periods=q.slice(1).map((p,j)=>p-q[j]);
      const mx=Math.max.apply(null,periods), mn=Math.min.apply(null,periods);
      if(this.pos===0 && mx<2.30*mn && mx<=c.max) {
        if(q.length<c.needed) break;
        const sums=periods.slice(1).map((v,j)=>v+periods[j]);
        if(Math.max.apply(null,sums)<=1.40*Math.min.apply(null,sums)) {
          this.intervals=periods; this.last=t; this.updateCadence(); this.steps+=q.length;
          this.pending=[]; break;
        }
      }
      if(mx<=c.max&&mx<=c.spread*mn) {
        if(q.length>=c.needed) {
          this.intervals=periods; this.last=t;
          this.updateCadence(); this.steps+=q.length;
          this.pending=[];
        }
        break;
      }
      q.shift();
    }
  }
  feed(kind,v,t) {
    if((kind!==1&&kind!==4)||!v||v.length<3||!Number.isFinite(t)||t<=0||
      ![v[0],v[1],v[2]].every(Number.isFinite)) return false;
    if(kind===4) {
      if(t<=this.gt) return false;
      const dt=t-this.gt;
      this.gt=t; this.gv=v; this.spin=norm(v);
      this.omega+=(this.spin-this.omega)*gain(dt,220);
      if(dt>250) this.hz=0;
      else this.hz=this.hz?this.hz+(1000/dt-this.hz)*gain(dt,700):1000/dt;
      // Veto rapid wrist rotations even between two acceleration samples.
      if(this.hand&&(this.spin>(this.guard?3.8:5.8)||this.omega>(this.guard?1.80:2.8)))
        this.block(t,420);
      return true;
    }
    if(t<=this.at) return false;
    let dt=t-this.at;
    this.at=t; this.av=v; const a=norm(v);
    if(dt>350||Math.abs(t-this.gt)>260) {
      this.clearSignal(); dt=0;
      if(Math.abs(t-this.gt)>260) return true;
    }
    if(this.baseline===null) {
      this.baseline=Math.max(9.3,Math.min(10.3,a)); this.gravity=v.slice();
      return true;
    }
    const c=this.cfg;
    this.baseline+=(a-this.baseline)*gain(dt,550);
    this.dyn+=(a-this.baseline-this.dyn)*gain(dt,39);
    this.amp+=(Math.abs(this.dyn)-this.amp)*gain(dt,480);
    if(this.hand) {
      // A short estimate of gravity direction distinguishes mainly lateral shaking.
      for(let j=0;j<3;j++) this.gravity[j]+=(v[j]-this.gravity[j])*gain(dt,310);
      const g=this.gravity, g2=norm(g)||1;
      const vertical=(v[0]*g[0]+v[1]*g[1]+v[2]*g[2])/g2;
      const k=gain(dt,360);
      this.cross+=(Math.max(0,a*a-vertical*vertical)-this.cross)*k;
      this.energy+=((vertical-this.baseline)**2-this.energy)*k;
      if(this.spin>(this.guard?3.8:5.8)||a>(this.guard?19:25)||a<2||
          (this.guard && this.cross>3.5 && this.cross>4.3*this.energy))
        this.block(t,390);
    }
    const reference=this.spm?60000/this.spm:0;
    if(this.spm&&t-this.last>Math.min(c.max+180,Math.max(880,reference*1.65+100))) this.clearRun();
    if(this.pending.length&&t-this.pending[this.pending.length-1]>c.max+170) this.pending=[];
    const floor=Math.max(c.floor,Math.min(2.4,this.amp*.70));
    if(t>this.blocked) {
      // One positive lobe per step. Detect the top, then wait for a downward
      // crossing before re-arming, so an impact and its rebound aren't two steps.
      if(this.dyn<-.065) this.armed=true;
      if(this.armed&&!this.peak&&this.dyn>floor)
        this.peak={value:this.dyn,time:t,begin:t};
      if(this.peak) {
        const peak=this.peak;
        if(this.dyn>peak.value){peak.time=t;peak.value=this.dyn;}
        if(this.dyn<peak.value*.74||t-peak.begin>270) {
          this.peak=null; this.armed=this.dyn<-.065;
          const gap=peak.time-this.lastPeak;
          this.lastPeak=peak.time;
          // Reject high-rate clusters before enforcing the step refractory period.
          // Otherwise every second short shake can look like an ordinary step.
          const cluster=gap<305 && this.shortGap;
          this.shortGap=gap<305;
          if(this.guard && (cluster||gap<240)) this.block(t,390);
          else if(t-peak.begin<=270) this.accept(peak.time);
        }
      }
    }
    let state=0;
    if(t<=this.blocked) state=4;
    else if(this.spm) state=this.spm>=155&&this.amp>=1.1?3:(this.spm>=121?2:1);
    else if(this.amp>.23||this.omega>.23||this.pending.length) state=4;
    if(state!==this.next) { this.next=state; this.since=t; }
    if(t-this.since>=(state===0?240:100)) this.state=state;
    this.elapsed[this.state]+=dt;
    return true;
  }
}
if(typeof module!=='undefined') module.exports={GaitEngine,norm};
