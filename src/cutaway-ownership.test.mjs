// Run with node src/cutaway-ownership.test.mjs. Bundle the same extensionless
// Three modules and JSON imports as Vite without creating a browser context.
import {buildSync} from 'esbuild'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import * as T from 'three'
const source=buildSync({
 stdin:{contents:`
 export {shops} from './shops'
 export {figures} from './figures'
 export {north} from './north'
 export {shells} from './blocks'
 export {cutaway,outdoor} from './foreground'
 export {group,box,batch} from './kit'
 `,resolveDir:import.meta.dirname},
 platform:'node',bundle:true,external:['three'],write:false
})
const app={}
new Function('module','require',source.outputFiles[0].text)(app,createRequire(import.meta.url))
const {shops,figures,north,shells,cutaway,outdoor,group,box,batch}=app.exports
for(const back of [false,true]){
 const row=new T.Group(),ground=new T.Group()
 if(back)north(row)
 else {shops(row);figures(row)}
 shells(row,back)
 // New building pieces at the exact coordinates of the former exception,
 // including a short detail low enough to fool a simple height cutoff.
 const wall=group(row,-3,0,.531)
 const fake=[.7,4.04].map(y=>box(wall,0,y,0,.018,1,.016,'#3d2629'))
 const lantern=group(outdoor(wall),0,4.44,2)
 box(lantern,0,0,0,.15,.24,.15,'#ffe3a9')
 const before=new Map(),ribs=[]
 row.updateMatrixWorld(true)
 row.traverse(obj=>{
   if(!obj.isMesh)return
   before.set(obj,obj.matrixWorld.clone())
   if(obj.position.y===4.04&&obj.position.z===.531&&obj.scale.x===.018)ribs.push(obj)
 })
 const low=cutaway(row,back,ground)
 assert.equal(ribs.length,back?0:85)
 const retained=new Set()
 for(const layer of [row,ground]){
  layer.updateMatrixWorld(true)
  layer.traverse(obj=>{
   if(!obj.isMesh)return
   assert(!retained.has(obj))
   retained.add(obj)
   const matrix=before.get(obj)
   assert(matrix,'exterior should share source objects')
   assert(matrix.elements.every((n,i)=>Math.abs(n-obj.matrixWorld.elements[i])<1e-10),'extraction changed world transform')
  })
 }
 assert.equal(retained.size,before.size)
 for(const obj of [...fake,...ribs])assert(row.getObjectById(obj.id))
 assert(ground.getObjectById(lantern.id))
 // The near-side substitute is just the architectural footprint and roof.
 // Every leg, rail, post, flower and pivot that survives is in ground.
 low.traverse(o=>{
   if(!o.isMesh)return
   assert(o.userData.kit&&o.position.y+o.scale.y*.5<.91,'orphan on roof')
   assert(['19233b','29334c','50607b','141a2e','27314c','6c7b95'].includes(o.material.color.getHexString()))
 })
 let outside=0,pivots=0
 ground.traverse(o=>{if(o.isMesh)outside++;if(o.userData.moving)pivots++})
 if(!back)assert.equal(pivots,5,'tree and lamp must retain live pivots')
 for(const layer of [row,ground,low])batch(layer)
 console.log(back?'north':'south',before.size,'source meshes accounted for including sentinels,',outside,'shared exterior meshes,',pivots,'live pivots')
}
