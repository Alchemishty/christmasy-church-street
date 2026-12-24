import {stroll} from './stroll.js'
import * as T from 'three'
import {pipeline} from './render'
import {lighting} from './effects'
import {player} from './player'

const by=id=>document.getElementById(id)
const speedControl=by('speed')
speedControl.max=speedControl.defaultValue=String(stroll.speed)
const canvas=by('world'), pipe=pipeline(canvas)
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,90)
const center=new T.Vector3(0,1,.72)
camera.position.setFromSphericalCoords(38,Math.PI/2-.625,.764).add(center)
camera.lookAt(center)
const floor=new T.Mesh(new T.PlaneGeometry(160,160).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#394961'}))
scene.add(floor)
const lights=lighting(scene), pose=player(scene)
const state={x:0,y:0,z:.72,dx:0,dz:0,vx:0,vz:0,preview:{}}
const headings={NE:0,NW:Math.PI/2,SE:-Math.PI/2,SW:Math.PI}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

let dir='SE',warm=true,paused=reduced.matches,phase=0,t=0,stamp=0,manual=false
let layout
function measure(){
  pipe.resize()
  layout=by('stage').getBoundingClientRect()
  const ratio=canvas.width/canvas.height,portrait=innerWidth<600&&innerHeight>innerWidth
  const span=Math.min(portrait?15.3:13.6,Math.max(8.98,14.4/ratio),22/ratio)
  const limit=Math.min(layout.height/2.55,layout.width/1.85)*span/canvas.clientHeight
  by('zoom').max=Math.max(1,Math.floor(limit*10)/10)
}
function render(yaw,at,walk,time,zoom,lit,dt,pixelsPerMeter){
  const {width,height}=canvas
  const scale=canvas.clientHeight/height
  const ratio=width/height,portrait=innerWidth<600&&innerHeight>innerWidth
  const span=Math.min(portrait?15.3:13.6,Math.max(8.98,14.4/ratio),22/ratio)
  // The production shader spans the whole canvas. Offset its frustum to
  // centre the pose within the visible stage while retaining integer texels.
  const cx=manual?width/2:Math.round((layout.x+layout.width*.5)/scale)
  const cy=manual?height/2:Math.round((layout.y+layout.height*.46)/scale)
  const density=pixelsPerMeter??height/span*zoom
  const ppm=manual?density:Math.min(density,layout.height/(2.55*scale),layout.width/(1.85*scale))
  Object.assign(camera,{left:-cx/ppm,right:(width-cx)/ppm,top:cy/ppm,bottom:(cy-height)/ppm})
  camera.updateProjectionMatrix()
  Object.assign(state.preview,{yaw,phase:at,walk,warm:lit})
  pose(time,dt,state,false)
  const light=lights(time)
  if(!lit)for(const c of light.colors)c.setRGB(0,0,0)
  pipe.draw(scene,camera,light,state)
  return {pixelsPerMeter:ppm,width,height,phase:at,yaw}
}

// The isolated studio can count the actual WebGL submissions, including
// the cache and palette passes. Never install counters in the street scene.
let calls=0, triangles=0
function counters(){
  const gl=canvas.getContext('webgl2')
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const draw=gl[name].bind(gl)
    gl[name]=(...args)=>{
      ++calls
      if(args[0]===gl.TRIANGLES)triangles+=(name.startsWith('drawArrays')?args[2]:args[1])*(name.endsWith('Instanced')?args.at(-1):1)/3
      return draw(...args)
    }
  }
}
window.preview=({yaw=headings.SE,phase=0,walk=1,time=phase*2/stroll.cadence,zoom=1,warm=true,pixelsPerMeter}={})=>{
  if(!manual)counters()
  manual=true
  document.querySelector('main').hidden=true
  calls=triangles=0
  const result=render(yaw,phase,walk,time,zoom,warm,0,pixelsPerMeter)
  return {...result,calls,triangles}
}
function update(dt=0){
  if(manual)return
  const speed=by('speed').valueAsNumber,zoom=by('zoom').valueAsNumber
  t+=dt
  phase=(phase+dt*(speed?stroll.cycles(speed):.4))%1
  render(headings[dir],phase,stroll.amplitude(speed),t,zoom,warm,dt)
  const step=String(1+Math.floor(phase*8)).padStart(2,'0')+' / 08'
  if(by('step').textContent!==step)by('step').textContent=step
}
function refresh(){
  const speed=by('speed').valueAsNumber
  by('rate').value=speed.toFixed(1)+' m/s'
  by('scale').value=by('zoom').valueAsNumber.toFixed(1)+'×'
  by('play').textContent=paused?'Play':'Pause'
  by('light').setAttribute('aria-pressed',warm)
  by('label').textContent=dir+' · '+(speed?'Walk':'Idle')
  for(const button of by('directions').children)button.setAttribute('aria-pressed',button.dataset.dir===dir)
  update()
}
by('speed').oninput=by('zoom').oninput=refresh
by('directions').onclick=e=>{
  if(!e.target.dataset.dir)return
  dir=e.target.dataset.dir
  refresh()
}
by('play').onclick=()=>{paused=!paused;refresh()}
by('light').onclick=()=>{warm=!warm;refresh()}
by('next').onclick=()=>{
  paused=true
  const advance=(Math.floor(phase*8)+1)/8-phase
  t+=advance/(stroll.cycles(by('speed').valueAsNumber)||.4)
  phase=(phase+advance)%1
  refresh()
}
by('reset').onclick=()=>{
  dir='SE'
  warm=true
  paused=reduced.matches
  phase=t=0
  for(const input of document.querySelectorAll('input'))input.value=input.defaultValue
  refresh()
}
reduced.onchange=()=>{if(reduced.matches){paused=true;refresh()}}
window.onresize=()=>{measure();refresh()}
function frame(ms){
  const dt=Math.min((ms-stamp)*.001,.075)
  stamp=ms
  if(manual)return
  if(!paused)update(dt)
  requestAnimationFrame(frame)
}
measure()
refresh()
requestAnimationFrame(frame)
