import {group,ball,box,rod} from './kit'
import {joint,dress} from './tailor'

const {sin,cos,PI}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
function smooth(x){
  x=clamp(x)
  return x*x*(3-2*x)
}
function interval(t,a,b,fade){
  return smooth((t-a)/fade)*smooth((b-t)/fade)
}

// A half-seat is 1.11 m wide. The paws stay on it even on the turn.
// All pivots share one skinned draw per cat, including its seat shadow.
function companion(scene,x,z,tux){
  const root=group(scene),body=joint(root,x,.477,z)
  const base=tux?PI:0,scale=tux?1.17:.89
  body.scale.setScalar(scale)
  const coat=tux?'#202943':'#f07d2c',stripe=tux?'#0e1324':'#71302a'
  const cream=tux?'#e0edf4':'#fff0cd',ink='#12121f'
  const spine=joint(body),head=joint(body),tail=joint(body),eyes=joint(head,0,.022,0)
  const paws=[]
  ball(body,0,.017,0,.466,.034,.548,'#3a2229')
  ball(spine,0,0,-.04,tux?.425:.343,.429,.423,coat)
  ball(spine,0,tux?.012:.055,tux?.125:.091,tux?.311:.239,tux?.339:.308,tux?.236:.219,cream)
  if(!tux){
    // Saddle bands follow the two rear cross-sections, from flank to flank.
    for(const y of [-.018,.079]){
      let last
      for(let k=-4;k<=4;k++){
        const a=k*PI/8,r=Math.sqrt(1-(y/.215)**2)
        const pt=[.171*r*sin(a),y,-.04-.212*r*cos(a)]
        if(last)rod(spine,...last,...pt,.024,stripe)
        last=pt
      }
    }
    for(const x of [-.046,.046])ball(head,x,.096,-.119,.043,.139,.065,stripe)
  }
  for(const s of [-1,1]){
    ball(spine,.122*s,-.081,-.071,.174,.208,.318,coat)

    for(const front of [-1,1]){
      const p=joint(body)
      paws.push({p,s,front})
      box(p,0,.113,0,.088,.176,.096,coat)
      ball(p,0,.044,.029,.124,.086,.158,cream)
    }
  }
  ball(head,0,0,0,.43,.343,.353,coat)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      box(head,s*(.127+.013*i),.117+i*.033,0,.125-i*.029,.046,.097,coat)
      if(i<3)box(head,s*(.127+.013*i),.12+i*.032,.052,.064-i*.021,.034,.015,'#b46553')
    }
    ball(head,.055*s,-.055,.136,.14,.116,.109,cream)
    box(eyes,.093*s,0,.146,.048,.066,.034,tux?'#ffbd51':ink)
    box(eyes,.081*s,.015,.166,.019,.019,.012,cream)
    if(!tux)box(head,.061*s,.113,.111,.034,.067,.031,stripe)
  }
  box(head,0,-.031,.194,.049,.036,.023,'#773d35')
  if(tux){
    box(head,0,.052,.164,.048,.159,.04,cream)
    rod(spine,0,.127,.071,0,.199,.071,.185,'#dc1c2a')
    ball(spine,0,.115,.252,.075,.091,.046,'#ffc348')
  }else box(head,0,.127,.111,.035,.076,.035,stripe)
  const points=tux?[[0,0,0],[-.136,0,.036],[-.233,0,.133],[-.227,0,.299],[-.137,0,.394],[-.015,0,.451]]:
    [[0,0,0],[-.117,.016,-.074],[-.227,.119,-.091],[-.246,.247,-.104],[-.217,.362,-.108],[-.119,.377,-.118]]
  for(let i=1;i<points.length;i++){
    const c=i===5?cream:i%2?stripe:coat,r=tux?.064:i===3?.063:.05
    rod(tail,...points[i-1],...points[i],r,c)
    ball(tail,...points[i],r*2,r*2,r*2,c)
  }
  const light=dress(root)
  root.traverse(o=>o.layers.set(1))
  // Warm reflected wood below a ring lamp, with cool sky fill.
  light({x,z:tux?18:4})
  let interest=0
  return (t,dt,state,reduce,pose)=>{
    const dx=state.x-(pose?.x??x),dz=state.z-(pose?.z??z)
    root.visible=state.photo?pose!==null:Math.abs(dx)<23
    if(!root.visible)return
    if(state.photo){
      t=pose?.time??t
      interest=0
      body.position.y=pose?.y??.477
      body.position.z=pose?.z??z
      light(pose?.x!=null&&pose.z!=null?pose:{x,z:tux?18:4})
    }
    if(reduce)t=0
    interest+=((!reduce&&!tux&&Math.hypot(dx,dz)<2.8?1:0)-interest)*(1-Math.exp(-5*dt))
    const clock=t*(tux?.55:1),u=clock%17
    const nap=(tux?1-interval(u,1,10,1.1):interval(u,12,16.7,.62))*(1-interest)
    const groom=interval(u,2,4,.32)*(1-interest)
    const stride=interval(u,5,8.5,.38),travel=interval(u,5.3,8.2,1.2)
    const yaw=base+.86+stride*(.7-PI*smooth((u-6.48)/.53))
    body.position.x=pose?.x??x+(tux?-1:1)*.201*travel
    body.rotation.y=pose?.facing??yaw
    const a=(u-5.3)*PI*2/.62
    const bounce=stride*.02*cos(2*a)+.009*sin(3*clock)
    spine.position.y=.224+bounce-nap*.073
    spine.scale.set(1+.12*nap,1-.36*nap-.13*stride,1+.16*nap+.32*stride)
    head.position.set(-nap*.064,.467+bounce-.269*nap-.093*stride-.163*groom,.091+nap*.095+stride*.145+groom*.074)
    const look=Math.atan2(dx,dz)-yaw
    head.rotation.y=-.12+.18*sin(clock*1.5)+nap*.52+interest*Math.max(-1.15,Math.min(1.15,Math.atan2(sin(look),cos(look))))
    head.rotation.x=.06*sin(clock*2)-.35*interest+nap*.24+groom*(.48+.22*sin(12*clock))
    eyes.scale.y=1-.89*Math.max(nap,groom,Math.max(0,cos(clock*2.1))**94)
    tail.position.set(0,.081,-.186)
    tail.rotation.y=tux?.1*sin(clock*1.56):.26+.43*sin(3.4*clock)+nap*1.2
    tail.rotation.z=tux?.032*sin(clock*2):.19*sin(clock*3)+nap*.82
    for(const {p,s,front} of paws){
      const phase=a+(s*front>0?PI:0)
      const wash=front===1&&s===1?groom:0
      p.position.set(s*.087,stride*.047*Math.max(0,sin(phase))+wash*.158,
        front*(.14+.043*stride-.057*nap)+.059*stride*cos(phase)+.136*wash)
      p.rotation.x=wash*-.69
      p.scale.y=1-.39*nap
    }
  }
}
export function cats(scene,movie=false){
  const saffron=companion(scene,2.87,7.42,false)
  const pepper=companion(scene,movie?19.25:-11.28,13.68,true)
  return (t,dt,state,reduce)=>{
    saffron(t,dt,state,reduce,state.cats?.[0])
    pepper(t,dt,state,reduce,state.cats?.[1])
  }
}
