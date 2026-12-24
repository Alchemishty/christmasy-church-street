import * as T from 'three'

const bead=new T.IcosahedronGeometry(.5,0)
const cube=new T.BoxGeometry(), sphere=new T.IcosahedronGeometry(.5,1), stick=new T.CylinderGeometry(1,1,1,7)
const materials=new Map()
function mesh(parent,geom,x,y,z,w,h,d,color,glow=0){
  const key=color+'_'+glow
  if(!materials.has(key)){
    const m=new T.MeshBasicMaterial({color})
    m.userData.glow=glow
    materials.set(key,m)
  }
  const obj=new T.Mesh(geom,materials.get(key))
  obj.userData.kit=true
  obj.position.set(x,y,z)
  obj.scale.set(w,h,d)
  parent.add(obj)
  return obj
}
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group()
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
export const box=(p,...a)=>mesh(p,cube,...a)
export const ball=(p,...a)=>mesh(p,Math.max(a[3],a[4],a[5])<.175?bead:sphere,...a)
export function rod(p,x,y,z,X,Y,Z,r,c,g){
  const v=new T.Vector3(X-x,Y-y,Z-z)
  const obj=mesh(p,stick,(X+x)/2,(Y+y)/2,(Z+z)/2,r,v.length(),r,c,g)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  return obj
}

// During a crossing the camera sweeps through every horizontal normal.
// Only discard faces that stay hidden even at the lowest elevation.
function hidden({x,y,z}){
  return y<0 && x*x+z*z < y*y*.11
}

// Merge vertices only at exactly matching local positions. Three duplicates
// vertices for UV seams and normals. We keep distinct baked shading bands.
const welds=new WeakMap()
function vertexIds(geometry){
  if(welds.has(geometry))return welds.get(geometry)
  const {position}=geometry.attributes
  const map=new Map(),ids=new Uint32Array(position.count)
  for(let i=0;i<position.count;i++){
    const key=position.getX(i)+','+position.getY(i)+','+position.getZ(i)
    if(!map.has(key))map.set(key,map.size)
    ids[i]=map.get(key)
  }
  welds.set(geometry,ids)
  return ids
}

// Emit indexed positions and linear RGB only. The normal and UV attributes
// have no shader consumers once the directional shading is baked.
export function rigidBatch(moving=false){
  const positions=[],colors=[],indices=[]
  const p=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3()
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const remap=[],original=[],bands=[]
  const levels=[1.24,.32,.84,.49]
  function append(geometry,matrix,color,glow=0){
    const {position,normal}=geometry.attributes
    const ids=vertexIds(geometry),index=geometry.index?.array
    const end=index?index.length:position.count
    const emissive=1+Math.max(0,glow-.5)*.55
    normalMatrix.getNormalMatrix(matrix)
    remap.length=0
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(matrix)
      original[3*i]=Math.fround(p.x)
      original[3*i+1]=Math.fround(p.y)
      original[3*i+2]=Math.fround(p.z)
      if(!glow){
        n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix)
        const y=Math.fround(n.y)
        bands[i]=y>.55?0:y<-.5?1:Math.fround(n.z)>.6?2:3
      }
    }
    for(let j=0;j<end;j+=3){
      if(!moving){
        a.fromArray(original,3*(index?index[j]:j))
        b.fromArray(original,3*(index?index[j+1]:j+1))
        c.fromArray(original,3*(index?index[j+2]:j+2))
        if(hidden(b.sub(a).cross(c.sub(a))))continue
      }
      for(let k=j;k<j+3;k++){
        const i=index?index[k]:k
        const band=glow?0:bands[i],key=ids[i]*4+band
        if(remap[key]===undefined){
          remap[key]=positions.length/3
          positions.push(original[3*i],original[3*i+1],original[3*i+2])
          const light=glow?emissive:levels[band]
          colors.push(Math.fround(color.r)*light,Math.fround(color.g)*light,Math.fround(color.b)*light)
        }
        indices.push(remap[key])
      }
    }
  }
  function mesh(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    return new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
  }
  return {append,mesh}
}

// Preserve moving pivots as well as the independent shop culling groups.
export function batch(root){
  root.updateMatrixWorld(true)
  function pack(pivot){
    const inverse=pivot.matrixWorld.clone().invert(),matrix=new T.Matrix4()
    const parts=rigidBatch(!!pivot.userData.moving)
    let count=0
    function visit(obj){
      for(const child of [...obj.children]){
        if(child.userData.dynamic){pack(child);continue}
        if(child.userData.kit){
          matrix.multiplyMatrices(inverse,child.matrixWorld)
          parts.append(child.geometry,matrix,child.material.color,child.material.userData.glow)
          count++
          child.removeFromParent()
        }else if(child.isGroup){
          visit(child)
          if(!child.children.length)child.removeFromParent()
        }
      }
    }
    visit(pivot)
    if(count)pivot.add(parts.mesh())
  }
  pack(root)
}
