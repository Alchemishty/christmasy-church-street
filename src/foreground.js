import * as T from 'three'
import {box,group} from './kit.js'
import {colliders} from './collision.js'

// Outdoor assemblies belong to the street on both sides of a turn. Author
// them in their shop's local coordinates, then transfer the whole assembly
// once, before batching. Never infer ownership from a mesh's height or x/z.
const exteriors=new WeakMap()
export function outdoor(parent){
  if(!exteriors.has(parent)){
    const assembly=group(parent)
    assembly.userData.dynamic=true
    exteriors.set(parent,assembly)
  }
  return exteriors.get(parent)
}

export function cutaway(row,north,ground){
  const shared=[]
  row.traverse(parent=>{
    const assembly=exteriors.get(parent)
    if(assembly)shared.push(assembly)
  })
  for(const assembly of shared)ground.attach(assembly)

  const low=new T.Group(),bins=new Map()
  function segment(x){
    const id=Math.floor(x/6)
    if(!bins.has(id)){
      const g=group(low)
      g.userData.dynamic=true
      bins.set(id,g)
    }
    return bins.get(id)
  }
  for(const b of colliders){
    if(b.hw<1||b.r||b.z< -1||b.z>22.6||/limit|lot line/i.test(b.name))continue
    const x=north?11.59-b.x:b.x,z=north?21.55-b.z:b.z
    if(z>5||z-b.hd>.01)continue
    const p=group(segment(x),x,0,z+b.hd)
    p.rotation.y=b.angle
    // The wall cap is snow-edged, with a row of shaded roof seams.
    box(p,0,.196,-8,2*b.hw,.39,16,'#19233b')
    box(p,0,.584,-.144,b.hw*2,.412,.314,'#29334c')
    box(p,0,.813,-.133,b.hw*2,.081,.405,'#50607b')
    box(p,0,.671,-.341,b.hw*2,.079,.12,'#141a2e')
    for(let u=-b.hw+.26;u<b.hw;u+=.63){
      box(p,u,.417,-5.265,.054,.056,9.82,'#27314c')
      if(Math.cos(u*73)>.36)box(p,u,.868,-.157,.443,.059,.371,'#6c7b95')
    }
  }
  return low
}
