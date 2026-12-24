import * as T from 'three'
import {move,blocked} from './collision.js'
import {duration,cut,overlap,northShots,path,shots,curve,storyTime,storyEnd} from './timeline.js'

const hz=60
const ticks=Math.round(duration*hz)

// A dedicated stream keeps shaders and scenery reproducible even when Three
// allocates a different number of internal object IDs in development builds.
export function randomStream(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

export {curve}

export function director(canvas,camera,simulate,render,capture){
  const walk=curve(path),aim=[curve(northShots),curve(shots)]
  const state={cut,side:0,counterX:path.at(-1)[1]}
  const target=new T.Vector3()
  // Portrait framing in screen coordinates (feet x, feet y, magnification).
  // Both viewpoints meet on the same mark during the crossing.
  const portrait=curve([
    [-2,.435,.655,2.35],[0,.435,.655,2.35],[1,.425,.66,2.2],
    [3.6,.395,.69,1.12],[6,.39,.695,.91],[8.6,.36,.69,.88],
    [10.45,.294,.685,.76],[11.6,.472,.685,.81],[12.4,.48,.685,.87],[14,.54,.68,.92],
    [15.56,.59,.68,1],[16.78,.59,.68,1],[20,.545,.68,1.18],
    [22.6,.49,.67,1.46],[24.6,.385,.675,1.59],[25.5,.347,.687,1.60],
    [storyEnd,.347,.687,1.60]
  ])
  const start=-2*hz
  let tick=start-1,edit
  function step(){
    tick++
    if(tick===ticks)tick=start
    const t=tick/hz
    state.story=storyTime(t)
    state.scene=Number(t>=cut)
    state.side=1-state.scene
    const [px,pz]=walk(state.story)
    if(tick===start){
      if(blocked(px,pz))throw Error('Director start intersects a collider')
      state.x=px
      state.z=pz
    }
    const {x,z}=state
    // Always send the requested displacement through the game's swept
    // collision solver. Never catch up a missed waypoint by teleporting.
    const dx=px-x,dz=pz-z
    const gain=Math.min(1,(3.6/hz)/Math.max(1e-9,Math.hypot(dx,dz)))
    move(state,dx*gain,dz*gain)
    state.dx=state.x-x
    state.dz=state.z-z
    state.vx=state.dx*hz
    state.vz=state.dz*hz
    state.error=Math.hypot(px-state.x,pz-state.z)
    state.time=t
    state.remaining=edit?Math.max(1.52,duration-t):duration-t
    simulate(t,1/hz,state)
    // Offline only. Cache the incoming shot at 30 fps so the last
    // star wipe reveals a moving walk that leads directly into frame 0.
    if(capture&&!edit&&tick>=-90&&tick<0&&tick%2===0)drawView(0,2-tick/2)
    if(tick===0&&!capture)expose()
  }
  function expose(){
    // Render both sides during the star pass at the same simulation instant.
    if(state.time>=cut&&state.time<cut+overlap)drawView(0,2)
    drawView(state.scene,state.time===0?1:0)
  }
  function drawView(index,save){
    state.save=save
    let [x,y,z,scale,yaw,tilt]=edit?edit(state,index,aim):aim[index](state.story)
    const ratio=canvas.width/canvas.height
    if(ratio<1){
      const [fx,fy,q]=portrait(state.story),height=13.6/q
      if(index===0)yaw-=.22*T.MathUtils.smoothstep(state.story,7,10.4)
      scale=q
      const shift=(.5-fx)*height*ratio
      x=state.x+shift*Math.cos(yaw)
      z=state.z-shift*Math.sin(yaw)
      y=(fy-.5)*height/Math.cos(tilt)
    }
    const zoom=T.MathUtils.clamp(scale,.58,2.35)
    Object.assign(state,{cx:x,cy:y,cz:z,zoom,azimuth:yaw,tilt,viewSide:Math.cos(yaw)<0?1:0})
    // Use the capture aspect ratio for both landscape and portrait. Project continuous
    // coordinates onto a fixed pixel grid once, avoiding two rounding passes
    // when both the viewing angle and magnification change.
    const h=Math.min(13.6,Math.max(8.98,14.4/ratio),22/ratio)/zoom,w=h*ratio
    Object.assign(camera,{top:h/2,bottom:-h/2,left:-w/2,right:w/2})
    camera.updateProjectionMatrix()
    target.set(x,y,z)
    camera.position.setFromSphericalCoords(38,Math.PI/2-tilt,yaw).add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    render(state.time,state)
  }
  if(capture){
    window.director={duration,setLens(fn){edit=fn},frame(index,fps=20){
      if(!Number.isInteger(fps)||fps<=0||hz%fps)throw Error('Frame rate must divide 60')
      const next=index*(hz/fps)
      if(!Number.isInteger(index)||next<tick||next<0||next>=ticks)throw Error('Request ascending frames within the reel')
      while(tick<next)step()
      expose()
      return {png:canvas.toDataURL('image/png'),state:{...state}}
    }}
    return
  }

  let last,elapsed=0
  function play(now){
    elapsed+=last===undefined?1:Math.min(.1,(now-last)/1000)*hz
    last=now
    if(elapsed>=1){
      while(elapsed>=1){step();while(tick<0)step();elapsed--}
      expose()
    }
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
