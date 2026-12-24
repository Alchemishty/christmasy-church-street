import {stroll} from './stroll.js'
import * as T from 'three'
import {box,rod,group} from './kit.js'
import {cut,joint} from './tailor.js'
import {groundHeight} from './collision.js'

const {sin,cos,PI}=Math
const mix=T.MathUtils.lerp
export const stride=stroll.stride
const upper=.372,lower=.35,maxFlex=stroll.kneeLimit*PI/180
const minReach=Math.sqrt(upper**2+lower**2+2*upper*lower*cos(maxFlex))

function hiker(boot,s){
  const shoe=group(boot,0,-.17,0)
  const welt='#efbc80',leather='#926148',shade='#55343a'
  cut(shoe,'#151324',[[0,.105,.182,-.064],[.04,.12,.199,-.064],[.054,.117,.194,-.064]])
  cut(shoe,welt,[[.048,.118,.195,-.064],[.069,.119,.193,-.064]])
  cut(shoe,leather,[[.067,.117,.193,-.064],[.117,.118,.182,-.064],[.147,.108,.163,-.051],[.181,.102,.112,-.004],[.25,.11,.107,.006]])
  cut(shoe,shade,[[.159,.11,.113],[.217,.119,.117],[.229,.116,.114]])
  cut(shoe,'#efb978',[[.217,.12,.12],[.262,.123,.12],[.273,.11,.11]])
  // Leather stays, tongue, crossed laces and a heel tab.
  box(shoe,0,.167,-.127,.106,.04,.133,shade).rotation.x=-.55
  for(const i of [-1,1]){
    rod(shoe,i*.066,.156,-.18,-i*.066,.2,-.117,.012,'#ffe1a8')
    rod(shoe,i*.061,.182,-.137,-i*.063,.223,-.111,.011,'#ffce87')
  }
  box(shoe,.105*s,.127,.006,.026,.118,.055,shade)
  box(shoe,0,.236,.119,.052,.096,.032,shade)
}

export function leg(body,side){
  const thigh=joint(body),shin=joint(body),boot=joint(body)
  for(const part of [thigh,shin,boot])part.userData.underCoat=true
  cut(thigh,'#82543d',[[-.42,.093,.098],[-.376,.111,.126,-.014],[-.309,.104,.114],[-.19,.127,.129],[.029,.133,.142]])
  cut(shin,'#714639',[[-.35,.079,.085],[-.262,.104,.111,.011],[-.205,.093,.099,.008],[-.139,.108,.111,.014],[-.071,.095,.102],[.012,.104,.113]])
  cut(shin,'#a5714e',[[-.284,.108,.11],[-.241,.11,.114],[-.224,.106,.109]])
  hiker(boot,side)
  const foot=new T.Vector3(),hip=new T.Vector3(),knee=new T.Vector3(),axis=new T.Vector3()
  const down=new T.Vector3(0,-1,0)
  function bone(joint,start,end,length){
    joint.position.copy(start)
    axis.subVectors(end,start)
    joint.scale.y=axis.length()/length
    joint.quaternion.setFromUnitVectors(down,axis.normalize())
  }
  const sole=new T.Vector3()
  return {sole,side,pose(phase,walk,bob,yaw,x,y,z,sway,pivot,transfer){
    this.phase=phase
    // A smoothstep travels one stride in world space. Subtracting the
    // body's travel leaves zero ground velocity at both swing boundaries.
    const u=Math.max(0,(phase-stroll.stance)/(1-stroll.stance))
    const arc=sin(PI*u)**1.5
    const travel=u*u*(3-2*u+1.55*(1-u)**2*(1-2*u))
    const offset=phase-stroll.stance/2-travel
    let fx=side*(mix(.158,.127,walk)+stroll.swingWidth*walk*arc)
    let fz=mix(-.024*side,stride*offset,walk)
    const flight=walk*(1+.62*(1-walk))*stroll.lift*arc
    let lift=flight+.043*pivot*(1-flight/stroll.lift)
    let wx=x+cos(yaw)*fx+sin(yaw)*fz,wz=z+cos(yaw)*fz-sin(yaw)*fx
    this.heading=yaw-side*(.14-.11*walk)
    if(transfer.foot&&transfer.age<transfer.duration){
      if(transfer.foot===this){
        const u=Math.max(0,(transfer.age-transfer.hold)/(transfer.duration-transfer.hold))
        const release=1-transfer.weight*(1-u*u*(3-2*u))
        wx=mix(transfer.x,wx,release)
        wz=mix(transfer.z,wz,release)
        fx=cos(yaw)*(wx-x)-sin(yaw)*(wz-z)
        fz=sin(yaw)*(wx-x)+cos(yaw)*(wz-z)
        this.heading=mix(transfer.heading,this.heading,release)
        lift=release*lift+.12*transfer.weight*sin(PI*u)**1.5
      }else{
        lift+=transfer.weight*.078*sin(PI*Math.min(1,transfer.age/.19))**2
      }
    }
    if(transfer.second&&transfer.foot!==this&&transfer.age<.56){
      const t=transfer.age-transfer.start
      const take=T.MathUtils.smoothstep(t,0,transfer.stop ? .205 : stroll.pivot.land)
      const release=T.MathUtils.smoothstep(t,transfer.stop ? .34 : stroll.pivot.push,
        transfer.stop ? .46 : stroll.pivot.release)
      const lock=take*(1-release)*transfer.weight
      wx=mix(wx,transfer.nextX,lock)
      wz=mix(wz,transfer.nextZ,lock)
      fx=cos(yaw)*(wx-x)-sin(yaw)*(wz-z)
      fz=sin(yaw)*(wx-x)+cos(yaw)*(wz-z)
      this.heading=mix(this.heading,transfer.nextHeading,lock)
      lift*=Math.sqrt(1-lock)
    }
    sole.set(wx,groundHeight(wx,wz),wz)
    // In flight blend the local ground with an eleven-point average.
    // Shrink the sample span to zero at both ends of the step, keeping
    // the toe-off and landing exactly on their respective surfaces.
    const span=Math.min(.54,3.5*lift)
    if(span>0&&wz>7&&wz<14.1){
      const dx=sin(yaw)*span/5,dz=cos(yaw)*span/5
      let rise=0
      for(let i=1;i<=5;i++)rise+=groundHeight(wx+i*dx,wz+i*dz)+groundHeight(wx-i*dx,wz-i*dz)-2*sole.y
      lift+=.5*rise/11
    }
    this.planted=lift<.00001
    // Heel first, roll flat, then peel up from the toe. Compensate
    // for pitching about the ankle so lift measures outsole clearance.
    const heel=phase<.11?cos(PI*.5*phase/.11)**2:T.MathUtils.smoothstep(phase,.84,1)
    const toe=T.MathUtils.smoothstep(phase,.49,.655)*(1-T.MathUtils.smoothstep(phase,.655,.86))
    const pitch=this.pitch=walk*(.19*heel-.39*toe)-.025*pivot
    const edge=pitch>0?.118:-.246
    const ankle=.17*cos(pitch)+edge*sin(pitch)
    const roll=.17*sin(pitch)+edge*(1-cos(pitch))
    foot.set(fx+sin(this.heading-yaw)*roll,ankle+sole.y-y+lift,fz+cos(this.heading-yaw)*roll)
    boot.position.copy(foot)
    boot.rotation.set(pitch,this.heading-yaw,0,'YXZ')
    const pelvis=stroll.pelvis*walk*cos(2*PI*(phase-.05))
    hip.set(.119*side+sway,.861+bob,-.061*side*(1-walk)-pelvis)
    // Limit flexion on a high step or pivot by shortening both bones
    // proportionally, leaving the ankle target on its actual path.
    const dy=hip.y-foot.y,dz=hip.z-foot.z,plane=Math.max(1e-6,Math.hypot(dy,dz))
    const distance=hip.distanceTo(foot),d=Math.max(minReach,distance)
    const along=.5*(d+(upper**2-lower**2)/d)
    // A soft lower limit keeps a little flex at full extension. The
    // trailing knee folds sooner as the heel comes off the snow.
    const limit=stroll.kneeFlex+.062*walk*toe
    const excess=upper**2-along**2-limit**2
    const soft=excess>.01?excess:Math.max(0,excess+.01)**2/.04
    const bend=Math.sqrt(limit**2+soft)*distance/d
    knee.lerpVectors(hip,foot,along/d)
    knee.y+=bend*dz/plane
    knee.z-=bend*dy/plane
    bone(thigh,hip,knee,.39)
    bone(shin,knee,foot,.35)
    return lift
  }}
}
