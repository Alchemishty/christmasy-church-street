import assert from 'node:assert/strict'
import {Scene} from 'three'
import {stroll} from '../src/stroll.js'
import {player} from '../src/player.js'
const {sin,cos,hypot,atan2,abs,max}=Math
for(const mode of ['reverse','tap','corner','repeat']){
 let cross=0,behind=0,angle=0,lag=0,worst,where,peak=0
 for(const sign of [-1,1])for(const hz of [30,60,90,120])for(let k=0;k<24;k++){
  const rig=player(new Scene()),dt=1/hz,s={x:-3,z:5.65,y:0,dx:0,dz:0,vx:0,vz:0}
  rig(0,0,s)
  const start=Math.round((.8+k/28)*hz)
  let last
  for(let i=0;i<start+hz;i++){
   const t=(i-start)/hz
   let x=1,z=0
   if(t>=0){
    x=-1
    if(mode==='tap'&&t<.10)x=0
    if(mode==='corner'){x=0;z=1}
    if(mode==='repeat'&&t>=.15){x=t<.34?0:1;z=t<.34?-1:0}
   }
   x*=sign;s.braking=!x&&!z
   const rate=s.braking?stroll.decel:stroll.accel
   for(const [a,d] of [['x',x],['z',z]]){
    const v=d*stroll.speed,dv=(v-s['v'+a])*(1-Math.exp(-rate*dt))
    s['v'+a]+=dv;s['d'+a]=v*dt-dv/rate;s[a]+=s['d'+a]
   }
   const legs=rig((i+1)*dt,dt,s)
   if(t>=0)for(const [j,l] of legs.entries()){
    const dx=l.sole.x-s.x,dz=l.sole.z-s.z
    const c=-l.side*(cos(s.yaw)*dx-sin(s.yaw)*dz)
    if(c>cross){cross=c;worst=[sign,hz,k,t]}
    behind=max(behind,hypot(dx,dz))
    let a=l.heading-s.yaw
    angle=max(angle,abs(atan2(sin(a),cos(a))))
    if(l.sole.distanceTo(last[j])*hz>peak){peak=l.sole.distanceTo(last[j])*hz;where=[sign,hz,k,t,j]}
    if(t>.2&&l.planted&&abs(sin(a))>.45)lag++
   }
   last=legs.map(l=>l.sole.clone())
  }
 }
 console.log(mode,{cross,behind,angle,lag,worst,peak,where})
 assert.equal(cross,0,mode+' boot across midline')
 assert.equal(lag,0,mode+' planted with obsolete heading')
 assert(angle<.75&&behind<.55&&peak<8*(stroll.cadence/2.4),mode+' excessive twist, reach or speed')
}
