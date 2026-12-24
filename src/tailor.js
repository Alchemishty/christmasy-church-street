import {nearLights} from './lights.js'
import * as T from 'three'
import {group} from './kit.js'

export function joint(parent,...xyz){
  const part=group(parent,...xyz)
  part.userData.joint=true
  return part
}

// Elliptical horizontal sections [height, half width, half depth, centre Z,
// centre X]. Stacking them allows shaping at the waist, knee, instep and toe.
export function cut(parent,color,rows,n=12){
  const v=[],ii=[]
  rows.forEach(([y,w,d,z=0,x=0],i)=>{
    for(let k=0;k<n;k++){
      const a=k*Math.PI*2/n,p=i*n+k,q=i*n+(k+1)%n
      v.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
      if(i)ii.push(p-n,q-n,p,p,q-n,q)
    }
  })
  const top=(rows.length-1)*n
  for(let k=1;k<n-1;k++)ii.push(0,k+1,k,top,top+k,top+k+1)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geometry.setIndex(ii)
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
  m.userData.kit=true
  parent.add(m)
  return m
}

// One indexed, rigid-skinned draw. Geometry never changes during a walk.
// Independent joint matrices keep the postpass depth, occlusion and lighting
// identical to the rest of the scene without another render target.
export function dress(root,cast=new T.Vector4()){
  root.updateMatrixWorld(true)
  const joints=[],positions=[],colors=[],bones=[],indices=[],parts=[]
  const p=new T.Vector3(),local=new T.Matrix4()
  root.traverse(o=>{
    if(!o.userData.kit)return
    let j=o.parent
    while(!j.userData.joint)j=j.parent
    if(!joints.includes(j))joints.push(j)
    const bone=joints.indexOf(j),g=o.geometry,n=positions.length/3
    local.copy(j.matrixWorld).invert().multiply(o.matrixWorld)
    for(let k=0;k<g.attributes.position.count;k++){
      p.fromBufferAttribute(g.attributes.position,k).applyMatrix4(local)
      positions.push(p.x,p.y,p.z)
      colors.push(...o.material.color.toArray())
      bones.push(bone)
    }
    if(g.index)for(const i of g.index.array)indices.push(i+n)
    else for(let i=0;i<g.attributes.position.count;i++)indices.push(n+i)
    parts.push(o)
  })
  for(const part of parts)part.removeFromParent()
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  for(const [name,data,size] of [['position',positions,3],['cloth',colors,3],['jointId',bones,1]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  const legs=joints.findIndex(j=>j.userData.underCoat)
  const key=new T.Vector3(),tint=new T.Vector3()
  const uniforms={pose:{value:joints.map(j=>j.matrixWorld)},key:{value:key},tint:{value:tint}}
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:`
      attribute float jointId;
      attribute vec3 cloth;
      varying vec3 dye,world;
      uniform mat4 pose[${joints.length}];
      void main(){
        vec4 point=pose[int(jointId)]*vec4(position,1.);
        world=point.xyz;
        dye=cloth;
        vec4 eye=viewMatrix*point;
        ${legs<0?'':`
        // In our elevated orthographic views, height increases along
        // each sight line. Compress only the upper leg depth range
        // below the satchel and hem. The mapping is monotone so the
        // two legs still cross naturally, with unchanged foot contact.
        if(jointId>=${legs}.0){
          float h=max(0.,world.y-pose[${legs}][3].y+0.44);
          eye.z-=.91*h/max(.15,viewMatrix[1].z);
        }`}
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 dye,world;
      uniform vec3 key,tint;
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        // Cool skylight defines the unlit folds. Concentrate the warm
        // reflection on facets turned toward the local light.
        float sky=dot(n,vec3(.41,.84,-.35));
        vec3 fill=sky>.53?vec3(.82,.87,1.08):sky>-.19?vec3(.58,.64,.84):vec3(.36,.39,.58);
        float facing=max(dot(n,key),0.);
        vec3 light=tint*tint*facing;
        vec3 glint=vec3(.13,.105,.076)*facing*facing;
        gl_FragColor=vec4(dye*fill+light*(.86*dye+glint),1.);
      }`
  })
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false
  root.add(mesh)
  return illumination(key,tint,cast)
}

// Integrate the lights once at chest height. Squared weights favour the
// strongest nearby source without switching abruptly between shop windows.
function illumination(key,tint,cast){
  const studio=[{x:.34,y:1.48,z:-.28,r:5,power:1,color:[1,.69,.38]}]
  return ({x,y=0,z,preview})=>{
    let total=0
    key.set(0,0,0)
    tint.set(0,0,0)
    const lights=preview?studio:nearLights(x,z)
    for(const lamp of lights){
      const dx=lamp.x-x,dy=lamp.y-y-1.12,dz=lamp.z-z
      const d2=dx*dx+dy*dy+dz*dz
      const q=1-d2/(lamp.r*lamp.r)
      if(q<=0)continue
      const power=preview?.warm===false?0:lamp.power*q*q
      const w=power*power,scale=w/Math.sqrt(.08+d2)
      key.x+=dx*scale
      key.y+=dy*scale
      key.z+=dz*scale
      tint.x+=w*lamp.color[0]
      tint.y+=w*lamp.color[1]
      tint.z+=w*lamp.color[2]
      total+=w
    }
    const strength=Math.min(1,Math.sqrt(total))
    tint.multiplyScalar(Math.sqrt(strength)/(.001+total))
    key.multiplyScalar(1/(.001+total))

    // A high or opposing pair of lights contracts the cast into the
    // contact pool. Keep the penumbra within the existing curb bounds.
    const u=-key.x,v=-key.z,h=Math.sqrt(u*u+v*v)
    const amount=Math.sqrt(h*strength)
    cast.set(h?u/h:1,h?v/h:0,.25+.8*amount,.87*amount)
  }
}
