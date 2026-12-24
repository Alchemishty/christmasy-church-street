import * as T from 'three'
import {ball,box,rod,group,batch} from './kit.js'

const spruce='#1a3931',leaf='#395646',red='#c5232c',berry='#84142c',amber='#ffbd68',cream='#fff4d7'
const pi=Math.PI

// Keep the architectural anchors through batching. They inherit the
// exact local slope of the facade, including the bowed Pavilion glass.
export function string(p,x,y,z,w,drop,n,green=false){
  const anchor=group(p,x,y,z)
  anchor.userData={dynamic:true,string:{w,drop,n,green}}
}

// Coordinates are in metres in each building row. Everything here is
// fixed above head height, attached to glazing, or behind the shop line.
const south=[
  ['wreath',-57.02,3.10,4.84,.28],['wreath',-49.86,3.10,4.84,.28],
  ['ribbon',-50.43,1.58,4.527,2.12],
  ['gift',-39.44,.18,4.20,.43],['gift',-39.08,.17,4.22,.28],
  ['bow',-26.12,2.78,4.67,1.18],['bow',-21.26,2.78,4.61,1.18],
  ['wreath',-16.87,3.82,5.604,.31],
  ['bow',6.14,3.86,.734,1.47],['bow',9.84,3.86,.734,1.47],
  ['ribbon',11.008,2.158,.612,1.44],['ribbon',14.33,2.158,.612,1.44],
  ['wreath',33.76,2.083,1.79,.409],
  ['bow',46.14,3.25,2.48,1.44]
]
const northern=[
  ['lantern',-43.24,2.59,4.91,.358],['lantern',-42.45,2.50,4.91,.407],
  ['lantern',-41.62,2.39,4.91,.368],['lantern',-39.51,2.39,4.91,.368],
  ['lantern',-38.72,2.50,4.91,.407],['lantern',-37.91,2.59,4.91,.358],
  ['wreath',-34.79,5.58,4.94,.393],['wreath',-29.51,5.58,4.8,.393],
  ['wreath',-24.25,5.16,4.11,.514],
  ['bookmark',-25.922,5.14,4.409,2.018],['bookmark',-22.58,5.14,4.329,2.018],
  ['bow',-26.34,3.73,4.571,1.03],['bow',-22.13,3.73,4.432,1.03],
  ['tree',40.41,1.12,.865,1.64],
  ['gift',40.156,1.101,1.046,.37],['gift',39.805,1.096,1.023,.249],
  ['ribbon',41.795,3.447,1.695,1.923],['ribbon',49.682,3.447,1.735,1.923],
  ['bow',57.991,4.397,4.989,1.55],['bow',64.23,4.397,5.373,1.55],
  ['wreath',66.301,4.423,5.453,.295],['wreath',73.138,4.423,5.842,.295]
]

function bow(p,s=1){
  p.scale.setScalar(s)
  for(const d of [-1,1]){
    box(p,d*.096,-.146,0,.082,.306,.044,berry).rotation.z=.51*d
    ball(p,d*.116,.016,.019,.243,.154,.129,red).rotation.z=.39*d
    ball(p,d*.15,.011,.072,.114,.082,.052,berry)
  }
  box(p,0,0,.087,.114,.112,.078,'#ed4634')
}

function wreath(p,r,light){
  for(let j=0;j<24;j++){
    const a=pi*j/12,x=Math.sin(a)*r,y=Math.cos(a)*r
    box(p,x,y,0,.167,.221,.144,j%3?spruce:leaf).rotation.z=.43-a
    if(j%4===0)light(p,x,y,.09,.062)
    if(j%4===2)ball(p,x,y,.092,.087,.087,.074,red)
    if(y>0&&j%2)box(p,x,y+.093,.033,.125,.041,.109,'#8797ae').rotation.z=-a
  }
  bow(group(p,0,r,.095),1.16)
}
function ribbon(p,h){
  box(p,0,0,0,.124,h,.055,berry)
  box(p,.034,0,.038,.037,h,.021,red)
  bow(group(p,0,h*.317,.08),1.16)
}
// A folded bookmark at either end of the display shelf. A gilt band
// and split swallowtail keep the red strip distinct from the red piers.
function bookmark(p,h){
  box(p,0,0,0,.362,h,.036,'#7c142a')
  box(p,0,0,.02,.282,h,.036,'#db2833')
  box(p,0,-h*.34,.049,.298,.088,.025,amber)
  for(const side of [-1,1]){
    box(p,side*.091,-.5*h,.028,.132,.232,.044,red).rotation.z=-side*.473
    box(p,side*.143,0,.044,.026,h,.022,amber)
  }
  bow(group(p,0,h*.346,.087),1.66)
}
function gift(p,w){
  box(p,0,w*.44,0,w,w*.88,w*.72,w>.34?red:spruce)
  box(p,0,w*.79,0,w*1.046,.077,w*.766,berry)
  box(p,0,w*.453,0,w*.186,w*.92,w*.804,amber)
  bow(group(p,0,w*.886,w*.314),w*1.24)
}
function tree(p,h,light){
  box(p,0,.22,0,.422,.44,.412,'#7d4233')
  for(let k=0;k<4;k++){
    const y=h*(.29+.153*k),r=h*(.315-.051*k)
    for(let j=0;j<7;j++){
      const a=j*pi*2/7+.275*k,x=Math.cos(a)*r,z=Math.sin(a)*r
      rod(p,x,y,z,0,y+.455,0,.136,k%2?spruce:leaf)
      if(!(j%2))light(p,x,y+.026,z,.083)
      else ball(p,x,y,z,.128,.131,.118,red)
    }
  }
  light(p,0,h+.048,0,.186)
}
function lantern(p,s,light){
  rod(p,0,.022,0,0,.346,0,.013,spruce)
  rod(p,0,-s,0,0,-s-.098,0,.023,amber)
  for(const y of [-.029,-s])box(p,0,y,0,s*.78,.063,s*.78,berry)
  for(const x of [-1,1])box(p,x*s*.31,-s*.5,0,.036,s,.172,red)
  light(p,0,-s*.498,0,s*.77,2.3)
}
const elements={bow,wreath,ribbon,bookmark,gift,tree,lantern}

// All bulbs contribute flux at their physical XZ position. Accumulate
// nearby contributions before rendering to avoid excessive overdraw.
function spill(row,sources,clock){
  const coords=[],uv=[],indices=[],energy=[]
  for(const s of sources.values()){
    const x=s.x/s.w,z=s.z/s.w,y=.004
    const r=1.46+Math.min(.36,s.w*.046),h=r*1.327
    const flux=3.5*(1-Math.exp(-s.w/3.5))
    const start=coords.length/3
    for(const [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      coords.push(x+r*i,y,z+h*j)
      uv.push(i,j)
      energy.push(flux)
    }
    indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setAttribute('energy',new T.Float32BufferAttribute(energy,1))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const m=new T.ShaderMaterial({
    uniforms:{clock},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`attribute float energy;varying vec2 q,at;varying float power;
    void main(){
      q=uv;at=position.xz;power=energy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 q,at;varying float power;uniform float clock;
    void main(){
      float d=max(0.,1.-dot(q,q));
      float roll=1.+.093*sin(2.7*clock+at.x*3.);
      gl_FragColor=vec4(vec3(.019,.007,.0017)*power*d*d*d*roll*(1.-smoothstep(7.12,7.77,at.y)),1.);
    }`
  })
  const mesh=new T.Mesh(g,m)
  mesh.layers.set(1)
  mesh.renderOrder=-4
  row.add(mesh)
}

export function decor(row,north){
  const clock={value:0},parts=new Map(),sources=new Map(),anchors=[]
  function mount(x,y,z){
    const cell=Math.floor(x/7)
    if(!parts.has(cell))parts.set(cell,new T.Group())
    return group(parts.get(cell),x,y,z)
  }
  function light(p,x,y,z,r=.093,weight=1){
    ball(p,x,y,z,r,r*1.17,r,cream,1.27)
    const pos=p.localToWorld(new T.Vector3(x,y,z))
    const flux=weight*Math.min(1.28,3.33/pos.y)
    const key=Math.round(pos.x/.93)+'/'+Math.round(pos.z*1.4)
    const s=sources.get(key)||{x:0,z:0,w:0}
    s.w+=flux
    s.x+=pos.x*flux
    s.z+=Math.min(6.89,pos.z+.39+pos.y*.205)*flux
    sources.set(key,s)
  }
  row.updateMatrixWorld(true)
  const inverse=row.matrixWorld.clone().invert()
  row.traverse(o=>{if(o.userData.string)anchors.push(o)})
  for(const anchor of anchors){
    const {w,drop,n,green}=anchor.userData.string
    const mat=inverse.clone().multiply(anchor.matrixWorld)
    const p=mount(mat.elements[12],0,0)
    mat.decompose(p.position,p.quaternion,p.scale)
    let last=[0,0,0]
    for(let j=1;j<=n;j++){
      const f=j/n,u=w*f,v=-drop*4*f*(1-f)
      if(!green)rod(p,...last,u,v,0,.013,'#171e30')
      light(p,u,v-.054,green?.166:.02,green?.1:.086)
      last=[u,v,0]
    }
    if(green){
      const m=Math.ceil(w*9)
      for(let j=0;j<=m;j++){
        const f=j/m,x=f*w,y=-drop*4*f*(1-f)+.035
        box(p,x,y,.033,.219,.219+.061*Math.cos(j),.215,j%4?spruce:leaf).rotation.z=f-.47
        if(j%3)box(p,x,y+.12,.071,.199,.058,.132,'#8495a9').rotation.z=(f-.5)*.49
        if(j%5===0)ball(p,x,y-.133,.111,.103,.116,.101,red)
      }
      bow(group(p,0,.019,.179),1.23)
      bow(group(p,w,.019,.179),1.23)
    }
    anchor.removeFromParent()
  }
  for(const [kind,x,y,z,param] of north?northern: south)elements[kind](mount(x,y,z),param,light)
  for(const part of parts.values()){
    batch(part)
    const mesh=part.children[0]
    mesh.layers.set(1)
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.festiveTime=clock
      shader.vertexShader='uniform float festiveTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        vec3 transformed=position;
        float wind=sin(festiveTime*1.46+position.x*1.08+position.z);
        transformed.z+=.021*wind;
        transformed.y+=.016*wind;
        if(color.r>1.25){
          float phase=festiveTime*3.1+position.x*11.27+position.y*1.61;
          vColor.rgb*=.76+.37*sin(phase)+.19*sin(phase*.49);
        }
      `)
    }
    row.add(part)
  }
  spill(row,sources,clock)
  row.updateMatrixWorld(true)
  return t=>{clock.value=t}
}
