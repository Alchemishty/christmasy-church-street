import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Scene,OrthographicCamera,Vector3} from 'three'
import {transform} from 'esbuild'
async function load(name){
 const file=pathToFileURL(process.cwd()+'/src/'+name+'.js')
 const source=readFileSync(file,'utf8')
 const js=await transform(source.replace(/from '([^']+)'/g,(_,id)=>
  "from '"+(id==='three'?import.meta.resolve(id):new URL(id.endsWith('.js')?id:id+'.js',file))+"'"),{format:'esm'})
 return import('data:text/javascript;base64,'+Buffer.from(js.code).toString('base64'))
}
// Only DOM and event delivery are stubbed. Exercise keyboard normalization,
// thumb dead zone and projection, swept collisions and director simulation.
const events={},pad={firstElementChild:{style:{}},setAttribute(){},setPointerCapture(){},
 getBoundingClientRect:()=>({width:100,height:100,left:0,top:0})}
const canvas={width:640,height:400,clientHeight:800,addEventListener(){},toDataURL(){}}
globalThis.matchMedia=()=>({matches:false})
globalThis.window={addEventListener:(type,fn)=>events[type]=fn}
globalThis.document={body:{append(){}},createElement:()=>pad,addEventListener(){},
 querySelector:q=>q==='header'?{getBoundingClientRect:()=>({bottom:68})}:null,
 getElementById:()=>({getBoundingClientRect:()=>({width:0,top:800})})}
globalThis.innerWidth=1280;globalThis.innerHeight=800
const {navigation}=await load('navigation'),{player}=await load('player')
const {director}=await load('director')
const {groundHeight}=await load('collision')
const {stroll,filmStroll}=await import('./stroll.js')
const {sin,cos,hypot,max,min,abs}=Math
const stance=stroll.stance,full=stroll.speed
if((abs(full-2.6208)>1e-6||abs(filmStroll.speed-1.872)>1e-6))
 throw Error('Check live and cinematic speed independently')
function input(x,z){
 events.blur()
 if(Number.isInteger(x)&&Number.isInteger(z)){
  for(const code of [x<0?'KeyA':x?'KeyD':null,z<0?'KeyW':z?'KeyS':null])
   if(code)events.keydown({code,key:'',target:{},preventDefault(){}})
 }else{
  const r=hypot(x,z),k=32*(.12+.88*r)/r,c=cos(.764),s=sin(.764)
  pad.onpointerdown({pointerId:1,clientX:50+k*(x*c-z*s),clientY:50+k*(x*s+z*c)})
 }
}
const seqs={
 'start-stop':[[.12,0,0],[.62,1,0],[.74,0,0]],
 'reverse taps':[[.14,1,0],[.74,0,0],[.11,-1,0],[.8,0,0],[.18,1,0],[.12,-1,0],[.76,0,0]],
 diagonal:[[.7,1,1],[.5,-1,-1],[.7,0,0]],
 'wall slide':[[.65,0,-1],[1.31,1,-1],[.67,0,0]],
 'four turns':[[.43,0,1],[.36,1,0],[.31,0,-1],[.36,-1,0],[.76,0,1],[.75,0,0]],
 'slow stick':[[1.44,.12,0],[1.5,.07,0],[.74,0,0]],
 hitch:[[.24,1,0],[.01,1,0,1.5],[.5,0,1],[.74,0,0]],
 street:[[14/full,0,1],[.88,0,0]],
 reversal:[[1.3,0,1],[1.25,0,-1],[.8,0,0]]
}
const lanes={east:[1,0],west:[-1,0],north:[0,1],south:[0,-1],NE:[1,1],NW:[-1,1],SE:[1,-1],SW:[-1,-1],analog:[.5,0]}
for(const [name,[x,z]] of Object.entries(lanes))seqs[name]=[[4.1,x,z],[.8,0,0]]
const rows=[],failures=[]
function run(name,hz,actions){
 const pace=name==='director'?filmStroll:stroll
 const full=pace.speed
 const scene=new Scene(),update=player(scene),camera=new OrthographicCamera()
 // Last two chains in the rigid skin are thigh, shin, boot. Sample the
 // front and rear bottom vertices of each outsole after world transforms.
 let pose
 scene.traverse(o=>{if(o.material?.uniforms?.pose)pose=o.material.uniforms.pose.value})
 const last=[],swings=[],hits=[]
 const row={name,hz,frames:0,phaseError:0,opposition:0,reach:0,velocity:0,deltaV:0,spike:0,
  maxSpeed:0,ankleSpeed:0,ankleSpike:0,support:0,settled:0,locks:0,drift:0,contact:0,near:0,planted:0,penetration:0,swings}
 const check=(ok,why)=>{if(!ok)failures.push({name,hz,why})}
 let age=0
 function sample(t,raw,state){
  const legs=update(t,raw,state),dt=min(raw,.075)
  scene.updateMatrixWorld(true)
  const speed=dt?hypot(state.dx,state.dz)/dt:0
  age=speed<.04?age+dt:0
  row.frames++
  row.maxSpeed=max(row.maxSpeed,speed)
  row.opposition=max(row.opposition,abs(abs(legs[1].phase-legs[0].phase)-.5))
  for(const [j,{phase:p,lift,sole,planted,side}] of legs.entries()){
   const b=last[j],matrix=pose.at(j?-1:-4)
   const toe=new Vector3(0,-.17,-.246).applyMatrix4(matrix)
   const heel=new Vector3(0,-.17,.118).applyMatrix4(matrix)
   const ankle=new Vector3().setFromMatrixPosition(matrix)
   // Flexion in degrees from the rendered chain, with 0° fully extended.
   const hip=new Vector3().setFromMatrixPosition(pose.at(j?-3:-6))
   const knee=new Vector3().setFromMatrixPosition(pose.at(j?-2:-5))
   const flex=knee.clone().sub(hip).angleTo(ankle.clone().sub(knee))*180/Math.PI
   const floor=groundHeight(sole.x,sole.z)
   const bottom=min(toe.y,heel.y)-floor
   const u=sole.x-state.x,v=sole.z-state.z,yaw=state.yaw
   const local=new Vector3(cos(yaw)*u-sin(yaw)*v,lift,sin(yaw)*u+cos(yaw)*v)
   row.reach=max(row.reach,hypot(u,v))
   row.penetration=max(row.penetration,-bottom)
   if(age>.25)row.settled=max(row.settled,local.distanceTo(new Vector3(.158*side,0,-.024*side)))
   const now={floor,ankle,p,lift,sole:sole.clone(),toe,heel,bottom,planted,local,dt,speed,yaw}
   if(b&&dt){
    const cycles=pace.cycles(speed)
    const expected=(b.p+(speed>.002?dt*cycles:0))%1
    row.phaseError=max(row.phaseError,abs(p-expected))
    const velocity=local.clone().sub(b.local).divideScalar(dt)
    now.velocity=velocity
    now.world=ankle.clone().sub(b.ankle).divideScalar(dt)
    row.ankleSpeed=max(row.ankleSpeed,now.world.length())
    row.velocity=max(row.velocity,velocity.length())
    if(b.dt===dt&&b.velocity){
     row.deltaV=max(row.deltaV,velocity.distanceTo(b.velocity))
     if(b.prev)row.spike=max(row.spike,b.velocity.distanceTo(b.prev.clone().lerp(velocity,.5)))
     now.prev=b.velocity
     if(b.prevWorld){
      const spike=b.world.distanceTo(b.prevWorld.clone().lerp(now.world,.5))
      if(spike>row.ankleSpike){
       row.ankleSpike=spike
       row.peakAt=t-dt
       row.adjacent=[b.prevWorld,b.world,now.world].map(v=>v.toArray())
      }
     }
     now.prevWorld=b.world
    }
    const delta=hypot(sole.x-b.sole.x,sole.z-b.sole.z)
    if(planted&&b.planted)row.planted=max(row.planted,delta)
    for(const key of ['toe','heel']){
     const height=max(now[key].y-floor,b[key].y-b.floor)
     const slide=now[key].distanceTo(b[key])
     if(height<.00001)row.support=max(row.support,slide)
     if(height<.001)row.contact=max(row.contact,hypot(now[key].x-b[key].x,now[key].z-b[key].z))
     if(height<.01)row.near=max(row.near,slide)
    }
    if(p<stance&&b.p<stance&&speed>.2&&abs(speed-b.speed)<1e-6&&abs(yaw-b.yaw)<1e-6&&bottom<1e-5&&b.bottom<1e-5){
     row.locks++
     const key=toe.y<heel.y?'toe':'heel'
     if(b[key].y-b.floor<1e-5)row.drift=max(row.drift,b[key].distanceTo(now[key]))
    }
    if(p>=stance){
     now.swing=b.p<stance?{j,start:t,clearance:0,toe:0,minSpeed:speed,peakFlex:0}:b.swing
     if(now.swing){
      const s=now.swing
      s.peakFlex=max(s.peakFlex,flex)
      s.clearance=max(s.clearance,bottom)
      s.toe=max(s.toe,toe.y-floor)
      s.minSpeed=min(s.minSpeed,speed)
     }
    }else if(b.p>=stance){
     if(b.swing)swings.push({...b.swing,end:t,landingFlex:flex,stepHeight:floor-state.y})
     if(t>.8&&t<4.1)hits.push(t)
    }
   }
   last[j]=now
  }
 }
 if(name==='director'){
  director(canvas,camera,sample,()=>{},true)
  window.director.frame(Math.round(window.director.duration*60)-1,60)
  check(abs(row.maxSpeed-full)<full*.05,'director speed')
 }else{
  const nav=navigation(canvas,camera),state=nav.state
  if(lanes[name]){
   state.z=10.55-2.05*full*lanes[name][1]/max(1,hypot(...lanes[name]))
   // Cross the gaps between the bollards at both ends of this diagonal.
   const [x,z]=lanes[name]
   if(x&&z)state.x=(x===z?.83:-3.24)-2.05*full*x/Math.SQRT2
   state.y=groundHeight(state.x,state.z)
  }
  sample(0,0,state)
  let t=0
  for(const [seconds,x,z,gap] of actions){
   input(x,z)
   for(let i=0;i<(gap?1:Math.round(seconds*hz));i++){
    const raw=gap||1/hz,dt=min(.075,raw)
    nav.update(dt)
    sample(t+=dt,raw,state)
   }
   if(name==='wall slide'&&z===-1)check(abs(state.z-.47)<.001&&(!x||state.x>1),'slide')
   if(name==='street'&&z===1)check(state.z>13,'crossing')
   if(lanes[name]&&(x||z)){
    const mag=max(1,hypot(x,z))
    check(hypot(state.dx*hz-full*x/mag,state.dz*hz-full*z/mag)<1e-5,'speed/direction')
   }
  }
 }
 if(lanes[name]||name==='director'){
  row.cadence=(hits.length-1)/(hits.at(-1)-hits[0])
  const steady=lanes[name]&&name!=='analog'
  const target=pace.cadence*(name==='analog'?Math.pow(.5,.33):1)
  check(hits.length>=3&&abs(row.cadence-target)<target*.1,'cadence')
  if(steady){
   check(abs(row.maxSpeed-full)<.001,'walking speed')
   // A raised kerb demands a bent knee even on touchdown. Compare
   // extension at heel strike only when both feet are on level ground.
   const strides=swings.filter(s=>s.start>.8&&s.end<4.1&&abs(s.stepHeight)<.001)
   check([0,1].every(j=>strides.some(s=>s.j===j))&&strides.every(s=>
    s.peakFlex>=55&&s.peakFlex<=115&&s.landingFlex<45&&s.peakFlex-s.landingFlex>=40),'knee flexion')
  }
  check(row.locks>hz&&[0,1].every(j=>swings.some(s=>s.j===j&&s.minSpeed>.65)),'both legs')
 }
 check(row.phaseError<1e-7&&row.opposition<1e-7,'phase')
 check(row.settled<.01&&row.reach<.62,'reach or settle')
 // World-space peak of a smoothstep is 1.5 x stride / swing time.
 // The ankle also rises with heel roll. Check isolated outliers against
 // adjacent equal-duration samples in both local and world coordinates.
 const peak=1.5*max(row.maxSpeed,full)/(1-stance)
 // Compare changes in velocity in units of stride speed. Faster steps
 // traverse the same foot arc in fewer samples, especially at 30 Hz.
 const rate=pace.cadence/2.4
 check(row.velocity<peak&&row.ankleSpeed<peak+1.5&&row.deltaV<4*rate&&row.spike<2*rate&&row.ankleSpike<2*rate,'velocity')
 check(row.drift<.0001&&row.support<.0001&&row.planted<.0001&&row.contact<.002&&row.near<.03,'slide')
 check(row.penetration<1e-6,'penetration')
 check(swings.every(s=>min(s.clearance,s.toe)>max(.025,.11*min(1,s.minSpeed/full))),'clearance')
 rows.push(row)
}
for(const hz of [30,60,90,120])for(const [name,actions] of Object.entries(seqs))run(name,hz,actions)
run('director',60)
console.log(rows.length,'gait scenarios',failures)
if(failures.length)process.exitCode=1
