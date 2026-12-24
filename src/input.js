const directions={
  ArrowUp:[0,-1], KeyW:[0,-1], ArrowDown:[0,1], KeyS:[0,1],
  ArrowLeft:[-1,0], KeyA:[-1,0], ArrowRight:[1,0], KeyD:[1,0]
}

export function input(canvas){
  const keys=new Set(), fingers=new Map()
  const pad=document.createElement('div')
  pad.id='joystick'
  pad.setAttribute('aria-hidden','true')
  pad.innerHTML='<div class="stick"><i></i></div>'
  if(navigator.maxTouchPoints>0) pad.className='touch'
  document.body.append(pad)
  const stick=pad.firstElementChild
  const blocked=()=>document.querySelector('dialog[open]')!==null
  let pointer=null, dx=0, dz=0, zoom=1

  function release(){
    pointer=null
    dx=dz=0
    stick.style.transform=''
  }

  function clear(){
    fingers.clear()
    keys.clear()
    release()
    zoom=1
  }
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  document.addEventListener('cancel-input',clear)

  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||blocked()||e.target.matches?.('input,textarea,select,[contenteditable]')) return
    if(directions[e.code]){
      e.preventDefault()
      keys.add(e.code)
    }
    if(e.key==='+'||e.key==='=') zoom*=1.12
    if(e.key==='-') zoom/=1.12
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))

  function aim(e){
    if(e.pointerId!==pointer||blocked())return
    const r=pad.getBoundingClientRect()
    const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
    const radius=r.width*.32,d=Math.hypot(x,z)
    // A small dead zone keeps a resting thumb from drifting.
    const pressure=Math.max(0,Math.min(1,(d/radius-.12)/.88))
    dx=x*pressure/(d||1)
    dz=z*pressure/(d||1)
    stick.style.transform='translate('+Math.round(dx*radius)+'px,'+Math.round(dz*radius)+'px)'
  }
  pad.onpointerdown=e=>{
    if(pointer!==null||blocked())return
    pointer=e.pointerId
    pad.setPointerCapture(pointer)
    aim(e)
  }
  pad.onpointermove=aim
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===pointer)release()
  }

  const drag={yaw:0,tilt:0,pan:0}
  function gap(){
    const [a,b]=fingers.values()
    return Math.max(10,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||blocked())return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,e)
  }
  canvas.onpointermove=e=>{
    if(!fingers.has(e.pointerId)||blocked())return
    const old=fingers.get(e.pointerId)
    const last=fingers.size===2?gap():0
    fingers.set(e.pointerId,e)
    const horizontal=e.clientX-old.clientX
    if(last){
      zoom*=gap()/last
      drag.pan-=horizontal*.5
    }else if(e.shiftKey)drag.pan-=horizontal
    else{
      drag.yaw-=horizontal*.004
      drag.tilt+=(e.clientY-old.clientY)*.003
    }
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
  canvas.addEventListener('wheel',e=>{
    if(blocked())return
    e.preventDefault()
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1
    drag.pan+=e.deltaX*unit
    zoom*=Math.exp(-Math.max(-400,Math.min(400,e.deltaY*unit))*.0015)
  },{passive:false})

  return {
    takeDrag(){
      const result={...drag}
      drag.yaw=drag.tilt=drag.pan=0
      return result
    },
    read(yaw){
      if(blocked())clear()
      // Project screen-space thumb direction onto the two isometric axes.
      let x=dx*Math.cos(yaw)+dz*Math.sin(yaw),z=dz*Math.cos(yaw)-dx*Math.sin(yaw)
      for(const key of keys){
        x+=directions[key][0]
        z+=directions[key][1]
      }
      const size=Math.max(1,Math.hypot(x,z))
      return {x:x/size,z:z/size}
    },
    takeZoom(){
      const factor=blocked()?1:zoom
      zoom=1
      return factor
    }
  }
}
