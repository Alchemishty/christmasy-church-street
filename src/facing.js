import * as T from 'three'

// Stable subsets of a static index buffer. Orthographic rays have one
// direction across the entire street. Reject a triangle only if its normal
// faces away for the whole horizontal quadrant, at every supported tilt.
// Preserve the original triangle order for coplanar decorative details.
export function facing(mesh){
  const g=mesh.geometry
  if(!mesh.material.vertexColors||mesh.material.side!==T.FrontSide||!g.index||g.index.count<1200)return null
  for(let parent=mesh;parent;parent=parent.parent)if(parent.userData.flexible)return null
  const index=g.index.array,pos=g.attributes.position
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const bins=[[],[],[],[]]
  for(let k=0;k<index.length;k+=3){
    a.fromBufferAttribute(pos,index[k]).applyMatrix4(mesh.matrixWorld)
    b.fromBufferAttribute(pos,index[k+1]).applyMatrix4(mesh.matrixWorld)
    c.fromBufferAttribute(pos,index[k+2]).applyMatrix4(mesh.matrixWorld)
    const n=b.sub(a).cross(c.sub(a))
    for(let j=0;j<4;j++){
      const x=j&1?n.x:-n.x,z=j&2?n.z:-n.z
      // Near either axis the caller uses the complete mesh. Otherwise
      // both ray components have magnitude at least .0001.
      const upper=Math.max(x,.0001*x)+Math.max(z,.0001*z)
      if(upper+Math.max(.28*n.y,2.4*n.y)>=0)
        bins[j].push(index[k],index[k+1],index[k+2])
    }
  }
  const variants=bins.map(v=>new T.BufferAttribute(new index.constructor(v),1))
  const full=g.index
  return quadrant=>{g.index=variants[quadrant]??full}
}
