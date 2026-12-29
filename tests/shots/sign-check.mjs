// Node-only. Read the original groups before batch() merges the lettering.
// No markup, visibility pass or camera code in the shipping game.
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import * as THREE from 'three'
const src=fileURLToPath(new URL('../../src/',import.meta.url))
const {outputFiles}=await build({
  stdin:{resolveDir:src,contents:`
    import {shops} from './shops'
    import {figures} from './figures'
    import {north} from './north'
    import {shells} from './blocks'
    import {cutaway} from './foreground'
    const south=new T.Group(),other=new T.Group()
    shops(south)
    figures(south)
    north(other)
    for(const [root,side] of [[south,0],[other,1]]){
      shells(root,!!side)
      const ground=new T.Group()
      cutaway(root,!!side,ground)
      for(const layer of [root,ground]){
        if(side){layer.position.set(11.59,0,21.55);layer.rotation.y=Math.PI}
        layer.updateMatrixWorld(true)
        indexLayer(layer,layer===root?side:2)
      }
    }
  `},bundle:true,platform:'node',external:['three'],write:false,
  plugins:[{name:'tag-lettering',setup(b){
    b.onLoad({filter:/\/letters\.js$/},({path})=>({
      contents:readFileSync(path,'utf8').replace('export function lettering','function stamp')+`
      export function lettering(parent,label,x,y,z,...rest){
        const first=parent.children.length
        stamp(parent,label,x,y,z,...rest)
        const sign={label,meshes:parent.children.slice(first)}
        for(const part of sign.meshes)part.userData.sign=sign
      }`
    }))
  }}]
})
const signs=[],bins=new Map()
function indexLayer(layer,side){
  layer.traverse(mesh=>{
    if(!mesh.isMesh)return
    const sign=mesh.userData.sign
    if(sign&&sign.side===undefined){
      sign.side=side
      sign.centre=new THREE.Vector3()
      const group=mesh.parent
      const bounds=new THREE.Box3()
      for(const m of sign.meshes){
        bounds.union(new THREE.Box3().setFromCenterAndSize(m.position,m.scale))
      }
      const corners=(min,max)=>[[min.x,max.y,max.z],[max.x,max.y,max.z],[max.x,min.y,max.z],[min.x,min.y,max.z]]
        .map(v=>new THREE.Vector3(...v).applyMatrix4(group.matrixWorld))
      sign.centre=bounds.getCenter(sign.centre).applyMatrix4(group.matrixWorld)
      sign.corners=corners(bounds.min,bounds.max)
      sign.runs=sign.meshes.map(m=>{
        const b=new THREE.Box3().setFromCenterAndSize(m.position,m.scale)
        const front=corners(b.min,b.max)
        return {front,mid:front[0].clone().lerp(front[2],.5)}
      })
      signs.push(sign)
    }
    if(!sign){
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      const {min,max}=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
      for(let i=Math.floor(min.x/4);i<=Math.floor(max.x/4);i++){
        for(let j=Math.floor(min.z/4);j<=Math.floor(max.z/4);j++){
          const key=i*1024+j
          if(!bins.has(key))bins.set(key,[])
          bins.get(key).push({mesh,side})
        }
      }
    }
  })
}
new Function('require','T','indexLayer',outputFiles[0].text)(createRequire(import.meta.url),THREE,indexLayer)
export const signInventory=signs.map(({label,side,centre:{x,y,z},meshes})=>({label,side,x,y,z,runs:meshes.length}))

// Occlusion is conservative. Skip a partial sign only if every sampled ink
// ray inside the crop is blocked by opaque shop or exterior geometry.
function exposed(sign,direction,project,w,h){
  const ray=new THREE.Raycaster(undefined,direction,.0001,38)
  const hits=[]
  function clear(v){
    const [x,y]=project(v)
    if(x<0||x>=w||y<0||y>=h)return false
    ray.ray.origin.copy(v)
    // Walk all cells crossed by the ray. A cell boundary is visited by
    // both segments, avoiding gaps at corners of neighbouring shops.
    let prevI,prevJ
    for(let t=0;t<=38;t++){
      const i=Math.floor((v.x+direction.x*t)/4),j=Math.floor((v.z+direction.z*t)/4)
      const key=i*1024+j
      if(i===prevI&&j===prevJ)continue
      function covered(k){
        for(const ob of bins.get(k)??[]){
          if(ob.side!==2&&ob.side!==sign.side)continue
          ob.mesh.raycast(ray,hits)
          if(hits.length){hits.length=0;return true}
        }
        return false
      }
      if(covered(key))return false
      if(prevI!==undefined&&i!==prevI&&j!==prevJ){
        if(covered(i*1024+prevJ)||covered(prevI*1024+j))return false
      }
      prevI=i;prevJ=j
    }
    return true
  }
  for(const {mid,front} of sign.runs){
    if(clear(mid))return true
    for(const c of front)if(clear(c))return true
  }
  return false
}

// Coordinates in native pixels, origin at the upper left. Polygon is the
// projected relief face (TL, TR, BR, BL) before cropping. Width is fixed by
// the camera's height and output aspect exactly as in the photo tool.
export function signReport({x,y,z,yaw,tilt,zoom,width,height}){
  if(![x,y,z,yaw,tilt,zoom,width,height].every(Number.isFinite)||Math.min(zoom,width,height)<=0)throw Error('Missing or invalid photo camera')
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt),k=height*zoom/10
  const dir=new THREE.Vector3(s*a,b,c*a)
  function project(v){
    const dx=v.x-x,dz=v.z-z
    return [width/2+k*(dx*c-dz*s),height/2-k*((v.y-y)*a-(dx*s+dz*c)*b)]
  }
  const result=[]
  for(const sign of signs){
    const {label,side,centre}=sign
    if(side===1?c>=.24:c<=-.24)continue
    const normal=new THREE.Vector3(0,0,1).transformDirection(sign.meshes[0].matrixWorld)
    if(normal.dot(dir)<=0)continue
    const polygon=sign.corners.map(project)
    const u=polygon.map(p=>p[0]),v=polygon.map(p=>p[1])
    const left=Math.min(...u),right=Math.max(...u),top=Math.min(...v),bottom=Math.max(...v)
    if(right<=0||left>=width||bottom<=0||top>=height)continue
    const clipped=left<0||right>width||top<0||bottom>height
    if(clipped&&!exposed(sign,dir,project,width,height))continue
    result.push({label,side,...centre,polygon,left,right,top,bottom,clipped})
  }
  return result
}
export function checkSigns(def){return signReport(def).filter(s=>s.clipped).map(s=>s.label)}
