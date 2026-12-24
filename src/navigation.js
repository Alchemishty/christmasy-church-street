import {stroll} from './stroll.js'
import * as T from 'three'
import {spring} from './motion'
import {move} from './collision'
import {input} from './input'

export const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=T.MathUtils.clamp
const spawn={x:0,z:.72,y:0,vx:0,vz:0,dx:0,dz:0,side:0}
const speed=stroll.speed
export function navigation(canvas,camera){
  const controls=input(canvas),state={...spawn}
  const follow={x:0,z:.72,zoom:1},velocity={}
  const center=new T.Vector3(),axis=new T.Vector3()
  // The header and thumb pad have CSS-sized hit areas. Cache their geometry
  // on resize, including device safe insets, without forcing layout per frame.
  const projection=new T.Vector3()
  let viewport
  function measure(){
    const header=document.querySelector('header').getBoundingClientRect()
    const pad=document.getElementById('joystick').getBoundingClientRect()
    viewport={top:header.bottom+6,padInset:pad.width?window.innerWidth-pad.left+6:0,padTop:pad.top,
      height:canvas.clientHeight}
  }
  window.addEventListener('resize',()=>{viewport=null})
  const home={yaw:.764,tilt:.625,pan:0}
  const orbit={...home}
  Object.assign(follow,home)
  let zoom=1,heading=0,held=null,previousSide=0
  // A reversible, time-based arc. Keep the movement basis of a held input
  // through the turn, so crossing the centre line never reverses the walk.
  const duration=1.85
  let start=0,elapsed=2
  function face(side){
    if(state.side===side)return
    start=heading
    elapsed=0
    state.side=side
    orbit.pan=0
  }
  function reset(){
    Object.assign(state,spawn)
    Object.assign(follow,{x:0,z:.72,zoom:1})
    velocity.x=velocity.z=velocity.zoom=0
    zoom=1
    heading=start=previousSide=0
    held=null
    elapsed=2
    controls.takeZoom()
    controls.takeDrag()
    Object.assign(orbit,home)
    Object.assign(follow,home)
    velocity.yaw=velocity.tilt=velocity.pan=0
  }
  function turn(){
    face(1-state.side)
  }
  function update(dt){
    if(previousSide!==state.side&&elapsed>=duration)heading=state.side
    const v=controls.read(held?.yaw??follow.yaw)
    if(v.x||v.z){
      held??={yaw:follow.yaw,dir:state.side?-1:1}
      orbit.pan=0
    }else held=null
    const dir=held?.dir??1
    const {x,z}=state
    // Exact integral of an exponential velocity response, independent of FPS.
    state.braking=!v.x&&!v.z
    const rate=state.braking?stroll.decel:stroll.accel
    const response=1-Math.exp(-rate*dt)
    const tx=v.x*speed*dir,tz=v.z*speed*dir
    const dx=(tx-state.vx)*response,dz=(tz-state.vz)*response
    state.vx+=dx
    state.vz+=dz
    if(Math.abs(state.vx)<.002)state.vx=0
    if(Math.abs(state.vz)<.002)state.vz=0
    const px=tx*dt-dx/rate,pz=tz*dt-dz/rate
    move(state,px,pz)
    state.dx=state.x-x
    state.dz=state.z-z
    if(Math.abs(state.dx)<1e-7)state.vx=0
    if(Math.abs(state.dz)<1e-7)state.vz=0
    // Anticipate the crossing after a metre in the road. The outer
    // thresholds also recover if a walker changes their mind mid-road.
    if((z<8.85&&state.z>=8.85)||(z<12.8&&state.z>=12.8))face(1)
    if((z>12.25&&state.z<=12.25)||(z>8.3&&state.z<=8.3))face(0)
    previousSide=state.side
    elapsed+=dt
    const u=reduced.matches?1:Math.min(1,elapsed/duration)
    heading=start+(state.side-start)*(.5-.5*Math.cos(Math.PI*u))
    const drag=controls.takeDrag()
    orbit.yaw=clamp(orbit.yaw+drag.yaw,.06,1.1)
    orbit.tilt=clamp(orbit.tilt+drag.tilt,.36,1.02)
    for(const key of ['yaw','tilt'])spring(follow,velocity,key,orbit[key],22,dt,reduced.matches)
    const yaw=follow.yaw+heading*Math.PI
    const arc=Math.sin(Math.PI*heading)
    const tilt=follow.tilt+(1.02-follow.tilt)*arc
    state.viewSide=Math.cos(yaw)<0?1:0
    state.azimuth=yaw
    state.tilt=tilt
    const portrait=innerWidth<600&&innerHeight>innerWidth
    const min=portrait?.60:.58,max=2.35
    zoom=clamp(zoom*controls.takeZoom(),min,max)
    spring(follow,velocity,'zoom',zoom,15,dt,reduced.matches)
    const ratio=canvas.width/canvas.height
    // Cap the world span on ultrawide displays and tall phones.
    const h=Math.min(portrait?15.3:13.6,Math.max(8.98,14.4/ratio),22/ratio)/follow.zoom
    const w=h*ratio
    const look=reduced.matches?0:Math.min(.135,.018*Math.min(h,w))
    for(const k of ['x','z']){
      const target=state[k]+state['v'+k]*look
      const delta=target-follow[k]
      const goal=target-clamp(delta,-.098,.098)
      spring(follow,velocity,k,goal,13,dt,false)
    }
    const sign=state.side?-1:1
    orbit.pan=clamp(orbit.pan+sign*drag.pan*w/innerWidth,-w*.39,w*.39)
    spring(follow,velocity,'pan',held?0:orbit.pan,14,dt,reduced.matches)
    const margin=Math.max(0,Math.min(w*.28,h*.32,(w+h/.62)*.36-10))
    const cx=clamp(follow.x+clamp(follow.pan,-w*.39,w*.39)-.25*Math.cos(heading*Math.PI)/follow.zoom,-50.66+margin,45.34-margin)
    const cz=clamp(follow.z+.38*Math.cos(heading*Math.PI)/follow.zoom,.65,20.94)
    center.set(cx,1.02+.91/follow.zoom,cz)
    Object.assign(camera,{top:h/2,bottom:-h/2,left:-w/2,right:w/2})
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(38,Math.PI/2-tilt,yaw).add(center)
    camera.lookAt(center)
    // Quantize only the projected translation. The physical body and spring
    // retain fractional metres. Snap to the same grid on every settled frame.
    const pitch=h/canvas.height
    // Clamping street coordinates alone can push the walker out of shot
    // at an oblique angle. Reserve room for the hat and the moving feet
    // along the camera axes, independently of zoom, tilt and turn heading.
    if(!viewport)measure()
    const unit=h/viewport.height
    projection.set(state.x,state.y,state.z).sub(center)
    let horizontal
    for(let i=0;i<2;i++){
      axis.set(i===0?1:0,i,0).applyQuaternion(camera.quaternion)
      const offset=projection.dot(axis)
      if(i===0){
        const limit=Math.max(0,w/2-.64-pitch)
        // A landscape joystick can be too high for the body to fit
        // above it. In that case keep the entire walker to its left.
        const right=viewport.padInset&&w>h?
          Math.min(limit,Math.max(0,w/2-viewport.padInset*unit-.64)):limit
        horizontal=clamp(offset,-limit,right)
        camera.position.addScaledVector(axis,offset-horizontal)
      }else{
        const head=2.14*Math.cos(tilt)+.34*Math.sin(tilt)+pitch
        const shoe=.47*Math.sin(tilt)+pitch
        const top=h/2-head-viewport.top*unit
        const pad=viewport.padInset&&w<=h?1-T.MathUtils.smoothstep(
          w/2-horizontal-viewport.padInset*unit,.54,.96):0
        const bottom=shoe-h/2
        const floor=bottom+pad*Math.max(0,h-viewport.padTop*unit)
        camera.position.addScaledVector(axis,offset-clamp(offset,Math.min(top,floor),Math.max(top,bottom)))
      }
      const d=camera.position.dot(axis)
      camera.position.addScaledVector(axis,Math.round(d/pitch)*pitch-d)
    }
    state.zoom=follow.zoom
    return state
  }
  return {update,state,reset,turn}
}
