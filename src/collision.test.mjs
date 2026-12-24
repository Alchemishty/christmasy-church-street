// Run from the project root with node src/collision.test.mjs
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {blocked,colliders,groundHeight,move,radius} from './collision.js'

const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} expected ${b}`)
const player={x:0,z:.72,y:0}
assert(!blocked(player.x,player.z))
move(player,0,15)
close(player.x,0);close(player.z,15.72)
move(player,0,-15)
close(player.z,.72)
move(player,0,-70)
close(player.z,.19+radius)
move(player,1,-1)
close(player.x,1);close(player.z,.19+radius)
for(const z of [6.55,10.55,14.5]){
  const p=move({x:0,z},-130,0)
  close(p.x,11.59-62.25+radius)
  move(p,160,0)
  close(p.x,11.59+33.75-radius)
  close(p.z,z)
}
for(const [x,z,d] of [[-3,5,0],[.52,9,0],[11.07,12,Math.PI]]){
  const p=move({x,z},0,-Math.cos(d)*10)
  const expected=z===5?3.6+.152+radius:z===9?7.48+.134+radius:13.62-.134-radius
  close(p.z,expected)
}
for(const [x,z] of [[-2.344,1.789],[3.861,2.745],[-3,3.6],[-5.91,3.36],[3.6,1.3],[12.659,1.35],[-13.35,6.025],[7.42,7.48],[2.33,7.43]])assert(blocked(x,z))
for(const b of colliders)assert(blocked(b.x,b.z),b.name)

// The centreline stays level and the six rounded returns preserve the
// sidewalk height outside the two nominal kerb lines.
for(const x of [-50,-21.1,0,15.57,35.75,45]){
  close(groundHeight(x,10.55),-.155)
  close(groundHeight(x,6.55),0)
  close(groundHeight(x,14.5),0)
  let last=0
  for(let i=0;i<=1600;i++){
    const y=groundHeight(x,6.55+.005*i)
    assert(y>=-.155&&y<=0&&Math.abs(last-y)<.004)
    last=y
  }
}
for(const x of [-21.1,15.57,35.75]){
  close(groundHeight(x,8),0)
  close(groundHeight(11.59-x,13.1),0)
}
close(groundHeight(0,7.8),-.0775)
close(groundHeight(0,13.3),-.0775)

// Independent all-pairs point-to-rectangle test exercises every spatial
// index bin, including exact transitions and rounded corners.
const full=(x,z)=>colliders.some(b=>{
  const dx=x-b.x,dz=z-b.z
  if(Math.abs(dx)>b.ex+radius||Math.abs(dz)>b.ez+radius)return false
  const u=dx*Math.cos(b.angle)-dz*Math.sin(b.angle)
  const v=dx*Math.sin(b.angle)+dz*Math.cos(b.angle)
  const du=u-Math.min(b.hw,Math.max(-b.hw,u))
  const dv=v-Math.min(b.hd,Math.max(-b.hd,v))
  return Math.hypot(du,dv)<radius+b.r-1e-10
})
let grid=0
for(let i=0;i<=960;i++)for(let j=0;j<=215;j++){
  const x=-50.66+i*.1,z=j*.1
  if(blocked(x,z)!==full(x,z)){
    // Contact exactly at the radius may round inward by one ULP.
    assert([1,-1].some(s=>!blocked(x+1e-8*s,z)||!blocked(x,z+1e-8*s)))
  }
  grid++
}
let trials=0,seed=735
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let n=0;n<8000;n++){
  const p={x:-50.66+96*random(),z:21.55*random()}
  if(blocked(p.x,p.z))continue
  for(let i=0;i<8;i++){
    const angle=random()*Math.PI*2,len=i===0?12:.22
    const {x,z}=p
    move(p,len*Math.cos(angle),len*Math.sin(angle))
    assert(!blocked(p.x,p.z)&&!full(p.x,p.z))
    assert(Math.hypot(x-p.x,z-p.z)<=len+1e-7)
    close(p.y,groundHeight(p.x,p.z))
    trials++
  }
}

// Assemble the model in memory using Vite's esbuild dependency. The ground
// map needs a 2D context but only the generated mesh positions are read.
const {outputFiles}=await build({stdin:{resolveDir:process.cwd()+'/src',contents:`
  import * as T from 'three'
  import {street} from './street'
  import {shops} from './shops'
  import {figures} from './figures'
  import {north} from './north'
  const context=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(obj,key)=>obj[key]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  const root=new T.Group(),opposite=new T.Group()
  street(root);street(opposite,true);shops(root);figures(root);north(opposite)
  opposite.position.set(11.59,0,21.55)
  opposite.rotation.y=Math.PI
  root.add(opposite)
  root.updateMatrixWorld()
  export function audit(blocked){
    const failures=[],v=new T.Vector3()
    let count=0
    root.traverse(o=>{
      // Kit meshes include solid furniture. The flat ground is walkable.
      if(!o.isMesh||!o.userData.kit)return
      const a=o.geometry.attributes.position
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
        if(v.y<=.1||v.y>=1.8||v.x< -50.66||v.x>45.34||v.z<0||v.z>21.55)continue
        if(!blocked(v.x,v.z)&&failures.length<8)failures.push(v.toArray())
        count++
      }
    })
    return {failures,count}
  }
`},bundle:true,write:false,format:'esm'})
const {audit}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const {failures,count}=audit(blocked)
assert(count>100000)
assert.deepEqual(failures,[])
console.log({colliders:colliders.length,grid,trials,modelVertices:count})
