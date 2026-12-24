import {Group,Vector3} from 'three'
import {shopper} from './duffle.js'
import {swingArms} from './player.js'
import assert from 'node:assert/strict'
const root=new Group()
const {arms,bag}=shopper(root)
const elbow=arms.find(arm=>arm.s===1).elbow
// Project every vertex onto candidate separating axes. A positive gap
// proves even the convex hulls of the cuff, thumb, glove and bag are apart.
function vertices(group){
 const result=[]
 group.traverse(m=>{
  if(!m.isMesh)return
  const pos=m.geometry.attributes.position
  for(let i=0;i<pos.count;i++)result.push(new Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld))
 })
 return result
}
const axes=Array.from({length:19},(_,i)=>new Vector3(Math.cos(i*Math.PI/36),0,-Math.sin(i*Math.PI/36)))
let min=Infinity,n=0
for(const walk of [0,.25,.5,.75,1])for(const breath of [-1,0,1])for(let i=0;i<120;i++){
 const a=i*Math.PI/60
 swingArms(bag,arms,walk*Math.cos(a),walk,breath,walk*Math.cos(a-Math.PI/4),a)
 root.updateMatrixWorld(true)
 const hand=vertices(elbow),leather=vertices(bag)
 const gap=Math.max(...axes.map(dir=>Math.min(...hand.map(p=>p.dot(dir)))-Math.max(...leather.map(p=>p.dot(dir)))))
 min=Math.min(min,gap)
 n++
}
console.log({poses:n,minimumSeparation:min})
assert(min>.01)
