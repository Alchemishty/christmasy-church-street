import * as T from 'three'
import {box,ball,group,rod} from './kit'
import blocks from './blocks.json'

// Coordinates follow the reference plan. South-local x points west,
// north-local x points east. Both façades project toward positive local z.
export function shells(root,north){
  for(const {levels,poly} of blocks){
    if((poly[0][1]>0)!==north)continue
    const front=Math.min(...poly.map(([,n])=>Math.abs(n)))
    const h=levels*3.4+.5
    const roofline=group(root)
    roofline.userData.dynamic=true
    const pts=poly.map(([s,n])=>[north?s:11.59-s,(north?11:10.55)-Math.abs(n)])
    for(let i=0;i<pts.length;i++){
      const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
      const length=Math.hypot(u-x,v-z)
      if(length<.01)continue
      box(roofline,(x+u)/2,h+.29,(z+v)/2,length,.391,.187,'#586681').rotation.y=-Math.atan2(v-z,u-x)
    }
    const base=Math.min(...pts.map(v=>v[0])),width=Math.max(...pts.map(v=>v[0]))-base
    for(let i=0;i<Math.ceil(width/10);i++){
      const x=base+2.41+3.52*i,z=(north?11:10.55)-front-6.2-2.83*Math.sin(i+front)**2
      box(roofline,x-.41,h+.145,z-.5,2.97,.034,3.42,'#24304b')
      box(roofline,x,h+.84,z,2.27,1.42,2.54,'#283451')
      box(roofline,x,h+1.58,z,2.51,.12,2.76,'#64708b')
      for(const a of [-.58,.58]){
        rod(roofline,x,h+1.64,z+a,x,h+1.69,z+a,.52,'#202942')
        for(let k=0;k<3;k++)box(roofline,x,h+1.722,z+a,.8,.044,.072,'#485979').rotation.y=k*1.047
      }
    }
    const lip=(north?11:10.55)-front
    for(let i=1;i<width-1;i+=.53){
      const x=base+i
      const z=lip-(north&&width>40?Math.min(1.31,.013*(x-4)**2):0)
      box(roofline,x,h+.497,z,.106,.066,.171,i%2>1.5?'#c5302b':'#fcd587',.68)
    }
    for(let i=0;i<width*2;i++){
      const dx=(Math.sin(14.35*i+width)*.5+.5)*(width-3)
      const dz=(Math.sin(i*5.46)+1)*4.25
      box(roofline,base+1.59+dx,h+.151,lip-2.1-dz,.32+.29*Math.cos(i),.016,.14,i%3?'#485678':'#53607f')
    }
    for(const roof of [false,true]){
      const shape=new T.Shape(poly.map(([s,n])=>{
        const v=Math.abs(n)
        const inset=(!roof&&v<front+1.6)?2.5:0
        return new T.Vector2(north?s:11.59-s,v+inset-(north?11:10.55))
      }))
      const geometry=new T.ExtrudeGeometry(shape,{depth:roof?.125:h,bevelEnabled:false})
      geometry.rotateX(-Math.PI/2)
      const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:roof?'#445171':'#1d2236'}))
      mesh.position.y=roof?h:0
      root.add(mesh)
    }
  }
  // Recessed service courts, kept clear of the surveyed building edges.
  const alleys=north?[[-20.01,3.16,-1.68],[29.05,5.15,-4.13],[53.47,6.72,-1.9]]:[[18.77,8.09,-4.44],[-19.94,1.79,1.4]]
  for(const [x,w,z] of alleys){
    const p=group(root,x,0,z)
    p.userData.dynamic=true
    box(p,0,1.39,-.4,w,2.77,.711,'#293249')
    box(p,0,2.82,-.287,w,.104,.941,'#485979')
    for(let i=0;i<Math.floor(w/.242);i++)box(p,i*.242-w/2+.12,1.364,.003,.156,2.708,.09,'#171e30')
    box(p,0,1.04,.037,1.37,2.079,.19,'#47313a')
    for(let k=0;k<3;k++)box(p,(k-1)*.33,1.58,.147,.265,.651,.045,'#ac7149')
    box(p,0,2.306,.237,.602,.105,.28,'#ffc47c',.74)
    for(const a of [-1,1]){
      box(p,a*(w/2-.138),1.499,.178,.233,3,.43,'#424456')
      for(let j=0;j<4;j++)box(p,a*(w/2-.128),.42+j*.783,.388,.302,.081,.141,'#8d7061')
    }
    for(let j=0;j<9;j++){
      const t=j/8
      ball(p,(t-.5)*w,2.895-1.24*t*(1-t),.418,.079,.114,.083,'#ffbf65',.81)
    }
  }
}
