import {Vector3,MathUtils} from 'three'
import {groundHeight} from './collision'

const {clamp}=MathUtils
const initial={x:1,y:1.8,z:3.5,yaw:-.52,tilt:.53,zoom:1,seed:1225,time:4,
  width:384,height:216,actor:{x:2,z:4.5,facing:-1.2,walk:true,phase:.12}}
const ranges={x:[-50.66,45.34],z:[0,21.55],y:[-1,12],zoom:[.58,2.35],tilt:[.18,1.48]}
function normalize(input){
  const d=structuredClone({...initial,...input})
  for(const key in initial){
    if(key==='actor')continue
    if(!Number.isFinite(d[key]))throw new TypeError(key)
    if(ranges[key])d[key]=clamp(d[key],...ranges[key])
  }
  for(const key of ['width','height']){
    if(!Number.isInteger(d[key])||d[key]<1||d[key]>2048)throw new RangeError(key)
  }
  if(d.actor)d.actor={...initial.actor,...d.actor}
  return d
}

export function studio({canvas,camera,scene,pipe,actors,render,randomStream}){
  const player=scene.getObjectByName('Player')
  let current
  function expose(input){
    const d=normalize(input)
    const {actor,cats,x,y,z,yaw,tilt,zoom,seed,time,width,height}=d
    if(width!==canvas.width||height!==canvas.height)pipe.size(width,height)
    const scale=Math.min(innerWidth/width,innerHeight/height)
    const display=scale<1?scale:Math.floor(scale)
    Object.assign(canvas.style,{position:'fixed',inset:'0',margin:'auto',
      width:width*display+'px',height:height*display+'px'})
    const h=10/zoom,w=h*width/height
    const target=new Vector3(x,y,z)
    Object.assign(camera,{top:h/2,bottom:-h/2,left:-w/2,right:w/2})
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(38,Math.PI/2-tilt,yaw).add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    // This character's local forward is -Z, the cats' is +Z.
    const ax=actor?.x??x,az=actor?.z??z
    const state={photo:true,cats,random:randomStream(seed),cx:x,cy:y,cz:z,
      azimuth:yaw,tilt,zoom,viewSide:Math.cos(yaw)<0?1:0,
      x:ax,y:actor?.y??groundHeight(ax,az),z:az,dx:0,dz:0,vx:0,vz:0,
      preview:{yaw:(actor?.facing??0)+Math.PI,phase:actor?.phase??0,walk:actor?.walk?1:0}}
    player.visible=!!actor
    actors(time,0,state)
    render(time,state)
    current=d
    return d
  }

  function capture(definition=current,scale=1){
    if(!Number.isInteger(scale)||scale<1||Math.max(definition.width??384,definition.height??216)*scale>8192)throw new RangeError('scale')
    const d=expose(definition)
    let out=canvas
    if(scale>1){
      out=document.createElement('canvas')
      out.width=canvas.width*scale
      out.height=canvas.height*scale
      const ctx=out.getContext('2d')
      ctx.imageSmoothingEnabled=false
      ctx.drawImage(canvas,0,0,out.width,out.height)
    }
    return {definition:d,png:out.toDataURL(),width:out.width,height:out.height}
  }
  function save(scale=1){
    const a=document.createElement('a')
    a.href=capture(current,scale).png
    a.download='church-street-'+scale+'x.png'
    a.click()
  }
  window.addEventListener('resize',()=>expose(current))
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const k=e.key.toLowerCase()
    if(['1','2','4'].includes(k))return save(+k)
    const s=e.shiftKey?.1:1
    const dx=(k==='arrowright')-(k==='arrowleft'),dz=(k==='arrowdown')-(k==='arrowup')
    const d={...current},c=Math.cos(d.yaw),r=Math.sin(d.yaw)
    if(dx||dz){
      d.x+=(dx*c+dz*r)*s
      d.z+=(dz*c-dx*r)*s
    }else{
      const move={a:['yaw',-.08],d:['yaw',.08],w:['tilt',.05],s:['tilt',-.05],
        q:['y',-.25],e:['y',.25],'-':['zoom',-.1],'=':['zoom',.1],t:['time',.2],n:['seed',1]}[k]
      if(!move)return
      d[move[0]]+=move[1]*(k==='n'?1:s)
    }
    e.preventDefault()
    expose(d)
  })
  expose(initial)
  document.querySelector('#loading')?.remove()
  window.photo={render:capture,emptyPixels:pipe.emptyPixels,save,get definition(){return structuredClone(current)}}
}
