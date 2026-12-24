import * as T from 'three'
import {castShadow,lightField,reflect} from './street.js'
import {group,box,rod,ball,batch} from './kit'

// Beyond each map boundary local X runs away from the street. The lantern
// rail ends the carriageway while the outer walks continue to the last shops.
const ink='#12182a',iron='#222c48',white='#b3c7da',amber='#ffd083'
function lantern(g,x,z,y){
  box(g,x,y+.19,z,.33,.38,.33,'#364562')
  box(g,x,y+.41,z,.41,.08,.41,'#66758d')
  box(g,x,y+.49,z,.28,.11,.28,ink)
  box(g,x,y+.703,z,.247,.357,.247,'#ffe1a8',1.4)
  for(const a of [-.12,.12])for(const b of [-.12,.12])
    box(g,x+a,y+.7,z+b,.025,.36,.025,iron)
  box(g,x,y+.9,z,.39,.084,.39,ink)
  box(g,x,y+.966,z,.3,.053,.3,white)
  ball(g,x,y+1.01,z,.134,.087,.134,white)
}
function rail(g,x,z1,z2){
  const span=z2-z1,n=Math.ceil(span/.31)
  box(g,x,.055,(z1+z2)/2,.304,.44,span,iron)
  box(g,x,.294,(z1+z2)/2,.364,.065,span,'#92abc8')
  for(let k=1;k<n;k++)box(g,x,.536,z1+span*k/n,.036,.512,.036,ink)
  box(g,x,.785,(z1+z2)/2,.086,.066,span,iron)
  box(g,x,.826,(z1+z2)/2,.087,.028,span,'#96accd')
  for(let k=0;k<8;k++){
    const u=k/8,v=(k+1)/8
    const y=.77-.134*Math.sin(Math.PI*u)
    rod(g,x-.072,y,z1+u*span,x-.072,.77-.134*Math.sin(Math.PI*v),z1+v*span,.074,'#214038')
    if(k%2===1)box(g,x-.15,y,z1+u*span,.05,.063,.063,amber,.7)
  }
}

// Conical skirts with a broken hem. Each tier has a second, uneven band
// of powder lying over the upper branches. One batch per garden section.
function fir(g,x,z,h,rng,far=false){
  const green=far?'#364962':rng()<.42?'#295343':'#193b37',snow=far?'#6e85a1':'#adc3df'
  const levels=far?3:h<2.2?4:5
  const t=group(g,x,.1,z)
  t.scale.x=t.scale.z=.82+rng()*.51
  t.rotation.y=rng()*6.28
  box(t,0,.172*h,0,.068*h,.33*h,.068*h,'#3d303e')
  for(let k=0;k<levels;k++){
    const y=(.137+.69*k/levels)*h,r=h*(.276-.163*k/levels),dh=h*(1-y/h)/(levels-k)*1.64
    const base=group(t,0,y,0)
    base.rotation.y=k*1.473
    for(let band=0;band<2;band++){
      const w=band?r*(.79+.08*rng()):r,th=band?dh*.792:dh
      const geometry=new T.ConeGeometry(w,th,9)
      const pos=geometry.attributes.position
      for(let j=0;j<pos.count;j++){
        const a=Math.atan2(pos.getZ(j),pos.getX(j))
        if(pos.getY(j)<0)pos.setY(j,-th/2-w*(.104*Math.sin(4*a+k)+.128*Math.cos(3*a+k)))
      }
      geometry.computeVertexNormals()
      const cone=new T.Mesh(geometry,new T.MeshBasicMaterial({color:band?snow:green}))
      cone.userData.kit=true
      cone.position.y=band?dh*.28+th*.5:th*.5
      if(band&&k===levels-1)ball(base,0,dh*.947,0,.166,.22,.166,'#c8d4e3')
      base.add(cone)
    }
    if(!far){
      for(let j=0;j<7;j++){
        const a=j*.898,d=r*.817
        const b=box(base,Math.cos(a)*d,.014,Math.sin(a)*d,r*.405,r*.198,r*.262,j%2?'#224338':'#203830')
        b.rotation.order='YXZ'
        b.rotation.y=-a
        b.rotation.z=-.29
        if((j+k)%2)box(base,Math.cos(a)*d,.113,Math.sin(a)*d,r*.26,.079,r*.243,snow).rotation.y=-a
        if((j+k)%4===0)box(base,Math.cos(a)*r,.042,Math.sin(a)*r,.074,.079,.073,rng()<.24?'#ef9b56':amber,.72)
      }
    }
  }
}
// A low-frequency blue snow field with dithered wind ridges and shadows.
function gardenFloor(parent,trees,rng,sign){
  const c=document.createElement('canvas')
  const w=c.width=440,h=c.height=720
  const ctx=c.getContext('2d',{willReadFrequently:true})
  const data=ctx.createImageData(w,h)
  const field=lightField(w,h,parent.position.x+.64*sign,parent.position.z-36*sign,10*sign)
  for(let j=0,k=0;j<h;j++){
    const z=(j-h/2)/10
    for(let i=0;i<w;i++){
      const x=i/10
      const grain=rng()-.5
      const v=14*Math.sin(x*1.7+z+.4*Math.sin(z*3))+7*Math.sin(.7*x-4*z)+grain*25
      const a=Math.min(1,Math.abs(x-6.5)/17)
      data.data[k++]=137+v-69*a
      data.data[k++]=154+v-69*a
      data.data[k++]=182+v-71*a
      data.data[k++]=255
      reflect(data.data,k-4,field,grain,1,v)
    }
  }
  ctx.putImageData(data,0,0)
  ctx.setTransform(10*sign,0,0,10*sign,-10*sign*parent.position.x-6.4,h/2-10*sign*parent.position.z)
  for(const [x,z,size] of trees){
    castShadow(ctx,parent.position.x+sign*x,parent.position.z+sign*z,size*.23,size*.23,size,0,true)
  }
  // The pavement continues to Chai Point and Under Armour. A broken
  // contour wraps the verge instead of a straight cut across shop light.
  const surface=ctx.getImageData(0,0,w,h)
  for(let j=0;j<h;j++){
    const z=(j-h/2)/10
    for(let i=0;i<103;i++){
      const x=i/10,a=Math.abs(z)
      if(a>3.06+.29*Math.sin(x*3)+.24*rng()&&x<8.94+.72*Math.cos(z*1.7)+.61*rng())
        surface.data[(j*w+i)*4+3]=0
    }
  }
  ctx.putImageData(surface,0,0)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w/10,h/10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,alphaTest:.49}))
  mesh.position.set(w/20+.64,.094,0)
  parent.add(mesh)
}
function skyline(parent,rng){
  for(let j=-7;j<8;j++){
    const x=12.64+rng()*1.34,z=j*4.63,h=3.39+rng()*2.37
    const g=group(parent,x,0,z)
    g.userData.dynamic=true
    box(g,0,h*.5,0,4.1,h,4.66,j%2?'#364864':'#46567a')
    box(g,.5,h+.31,-.27,2,.68,2.3,'#44577b')
    box(g,5.7,h+1.4,.6,6.4,h*1.4,4.69,'#45567b')
    for(let k=0;k<6;k++)box(g,2.47,h+1.7-k%3*1.13,-1+Math.floor(k/3)*2,.091,.54,.71,rng()<.37?'#bf9074':'#394661',.34)
    box(g,0,h+.04,0,4.22,.14,4.79,'#63799a')
    for(let k=0;k<10;k++){
      const y=h-.82-k%5*1.07
      if(y<.4)continue
      const u=k<5?-1:1
      box(g,-2.067,y,u,.07,.64,1.14,rng()<.36?'#e8ac70':'#303e58',.4)
      box(g,u,y,2.349,.92,.64,.071,rng()<.16?'#a47760':'#25314d',.37)
    }
  }
}
export function ends(scene){
  const gardens=[]
  let seed=3429
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(const west of [false,true]){
    const root=group(scene,west?45.34:-50.66,0,10.55)
    if(!west)root.rotation.y=Math.PI
    const lamps=[-3.13,0,3.13]
    const near=group(root)
    near.userData.dynamic=true
    for(const z of lamps){
      lantern(near,.46,z,.328)
    }
    rail(near,.46,-3.13,0)
    rail(near,.46,0,3.13)
    const trees=west?[[2.34,-1.5,2.15],[3.51,-1.8,3.42],[3.78,-.54,1.69],[4.1,1.33,2.86],[4.87,2.23,1.85],[6.84,1.73,4.09],[7.78,.82,2.39],[8.07,-1.28,1.67]]:
      [[2.67,1.62,2.67],[2.65,.69,1.49],[4.53,-1.68,3.98],[3.8,-.79,1.93],[5.55,-1.25,2.52],[6.25,1.83,3.84],[7.27,.75,2.16],[8.52,-1.35,2.91]]
    for(let i=-10;i<=10;i++)if(i!==0)trees.push([8.79+rng()*1.34,i*3.2+rng()*.72,2+rng()*2.29])
    for(const z of [-2.73,2.68])for(let i=0;i<12;i++){
      const x=1.17+i*.59,y=.09+rng()*.12,dz=z+.36*(rng()-.5)
      ball(near,x,y,dz,.9+rng()*.63,y*1.92,.64+rng()*.46,'#7e93ac')
      ball(near,x+.06,y*1.64,dz+.04,.66+rng()*.53,y*1.35,.54+rng()*.27,'#b2c7da')
    }
    const grove=group(root),distant=group(root)
    grove.userData.dynamic=distant.userData.dynamic=true
    grove.userData.flexible=distant.userData.flexible=true
    gardens.push({sign:west?1:-1,grove,distant})
    for(const [x,z,h] of trees){
      const g=group(grove)
      g.userData.dynamic=true
      fir(g,x,z,h,rng,x>8&&Math.abs(z)>12)
    }
    gardenFloor(root,trees,rng,west?1:-1)
    skyline(distant,rng)
    batch(root)
    root.updateMatrixWorld(true)
  }
  // A backcloth seen from behind would cover the walker at shallow
  // pitches. Ease into a foreground cutaway, as with the shop roofs.
  return camera=>{
    for(const {sign,grove,distant} of gardens){
      const front=sign*camera.matrixWorld.elements[8]
      distant.scale.y=1-T.MathUtils.smoothstep(front,-.15,.39)
      distant.visible=distant.scale.y>.001
      grove.scale.y=1-.7*T.MathUtils.smoothstep(front,.58,.83)
    }
  }
}
