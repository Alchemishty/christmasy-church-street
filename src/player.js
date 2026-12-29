import {stroll,filmStroll} from './stroll.js'
import * as T from 'three'
import {group} from './kit.js'
import {spring} from './motion.js'
import {shopper} from './duffle.js'
import {leg} from './boots.js'
import {dress} from './tailor.js'
const {sin,cos,PI}=Math
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi))
const lerp=T.MathUtils.lerp

// Two surfaces follow the real step between the walk and carriageway.
// The depth buffer hides the lower one under paving, and the upper plane
// is clipped to the pavement outline, including the driveway returns.
function shadow(root,cast){
  const uniforms={castData:{value:cast},shoe:{value:[new T.Vector4(),new T.Vector4()]},contact:{value:new T.Vector2()}}
  // Orient a narrow strip along the cast, including room behind the origin
  // for the trailing boot. Only the two existing receiver planes are drawn.
  const plane=new T.PlaneGeometry(3.25,1.7).rotateX(-PI/2).translate(.775,0,0)
  const shade=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec4 castData;
      varying vec2 delta;
      varying vec3 world;
      void main(){
        delta=position.xz;
        vec2 offset=mat2(castData.xy,-castData.y,castData.x)*delta;
        world=modelMatrix[3].xyz+vec3(offset.x,0.,offset.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec2 delta;
      varying vec3 world;
      uniform vec4 castData,shoe[2];
      uniform vec2 contact;
      void main(){
        if(world.y>0.&&world.z>7.8&&world.z<13.3){
          float x=world.z<10.55?world.x:11.59-world.x;
          vec3 dist=abs(vec3(x)-vec3(-21.1,15.57,35.75));
          float dx=max(0.,min(min(dist.x,dist.y),dist.z)-.8);
          float dz=min(world.z-7.8,13.3-world.z)+.002;
          if(dx*dx+dz*dz>.42*.42)discard;
        }
        float t=clamp(delta.x/(2.*castData.z),0.,1.);
        vec2 v=vec2((delta.x-castData.z)/(castData.z+.11),delta.y/(.27+.16*t));
        vec2 cap=(delta-vec2(1.94*castData.z,0.))/.25;
        float r=min(dot(v,v),dot(cap,cap));
        float opacity=castData.w*(1.-smoothstep(.72-.12*t,1.1+.15*t,r));
        opacity=max(opacity,.62*(1.-smoothstep(.01,.18,dot(delta,delta))));
        for(int i=0;i<2;i++){
          vec2 b=delta-shoe[i].xy;
          float along=dot(b,shoe[i].zw);
          float d=dot(b,b)-.61*along*along;
          opacity=max(opacity,contact[i]*(1.-smoothstep(.001,.031*(.3+.75*contact[i]),d)));
        }
        gl_FragColor=vec4(.008,.007,.021,opacity);
      }`
  })
  const upper=new T.Mesh(plane,shade),lower=new T.Mesh(plane,shade)
  root.add(upper,lower)
  upper.renderOrder=lower.renderOrder=-2
  upper.frustumCulled=lower.frustumCulled=false
  return (x,z,legs)=>{
    upper.position.set(x,.011,z)
    lower.position.set(x,-.136,z)
    lower.visible=z>5.4&&z<15.7
    for(let i=0;i<2;i++){
      const {sole,lift,heading}=legs[i]
      const s=sin(heading),c=cos(heading)
      const dx=sole.x-x-.064*s,dz=sole.z-z-.064*c
      uniforms.shoe.value[i].set(dx*cast.x+dz*cast.y,dz*cast.x-dx*cast.y,
        s*cast.x+c*cast.y,c*cast.x-s*cast.y)
      uniforms.contact.value.setComponent(i,.94-lift*4)
    }
  }
}

// Each landing writes one oriented sole and a few loose grains. All soles
// share one draw, with their own timestamps, so long walks use fixed memory.
function trail(root){
  const count=18
  const geo=new T.BufferGeometry()
  const vertices=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage)
  const born=new T.BufferAttribute(new Float32Array(count*4).fill(-100),1).setUsage(T.DynamicDrawUsage)
  const uv=[],indices=[]
  for(let i=0;i<count*4;i+=4){
    uv.push(-1,-1,1,-1,1,1,-1,1)
    indices.push(i,i+2,i+1,i,i+3,i+2)
  }
  geo.setAttribute('position',vertices)
  geo.setAttribute('born',born)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const now={value:0}
  const prints=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{now},transparent:true,depthWrite:false,
    vertexShader:`
      attribute float born;
      uniform float now;
      varying float fade;
      varying vec2 sole;
      void main(){
        fade=1.-smoothstep(3.,9.,now-born);
        sole=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float fade;
      varying vec2 sole;
      void main(){
        vec2 p=(sole-vec2(0.,-.31))*vec2(1.38,1.91);
        vec2 h=(sole-vec2(.02,.53))*vec2(1.62,3.92);
        float d=min(dot(p,p),dot(h,h));
        if(d>1.26)discard;
        gl_FragColor=d>.88?vec4(.65,.49,.35,.16*fade):vec4(.014,.013,.031,.58*fade);
      }`
  }))
  prints.frustumCulled=false
  prints.renderOrder=-1
  root.add(prints)
  const spray=new T.BufferGeometry()
  const origin=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const launch=new T.BufferAttribute(new Float32Array(count).fill(-100),1).setUsage(T.DynamicDrawUsage)
  spray.setAttribute('position',origin)
  spray.setAttribute('born',launch)
  const dust=new T.Points(spray,new T.ShaderMaterial({
    uniforms:{now},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float now;
      attribute float born;
      varying float power;
      void main(){
        float id=float(gl_VertexID),t=clamp(now-born,0.,.33);
        float angle=id*2.4;
        vec3 v=vec3(.73*sin(angle),(1.26+.24*cos(id))-4.57*t,.73*cos(angle));
        power=.56*max(0.,1.-t/.33);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+t*v,1.);
        gl_PointSize=1.;
      }`,
    fragmentShader:`
      varying float power;
      void main(){gl_FragColor=vec4(.81,.83,.94,power);}`
  }))
  dust.frustumCulled=false
  root.add(dust)
  let mark=0,flake=0,last=-100,cold=true
  return {
    clear(){
      born.array.fill(-100)
      launch.array.fill(-100)
      born.needsUpdate=launch.needsUpdate=true
      last=-100
    },
    step(sole,yaw,t){
      now.value=t
      last=now.value
      for(let i=0;i<4;i++){
        const u=uv[mark*8+i*2]*.091,v=uv[mark*8+i*2+1]*.174-.045
        vertices.setXYZ(mark*4+i,sole.x+cos(yaw)*u+sin(yaw)*v,sole.y+.009,sole.z+cos(yaw)*v-sin(yaw)*u)
        born.setX(mark*4+i,last)
      }
      mark=(mark+1)%count
      for(let j=0;j<5;j++){
        origin.setXYZ(flake,sole.x,sole.y+.023,sole.z)
        launch.setX(flake,last)
        flake=(flake+1)%count
      }
      vertices.needsUpdate=born.needsUpdate=origin.needsUpdate=launch.needsUpdate=true
    },
    update(t,reduced){
      now.value=t
      // Prime both transparent programs with zero opacity during loading.
      prints.visible=!reduced&&(cold||t-last<9)
      dust.visible=!reduced&&(cold||t-last<.33)
      cold=false
    }
  }
}

// The right sleeve swings slightly wider to clear the rear hip satchel.
export function swingArms(bag,arms,swing,walk,breath,lag,a,cloth=walk){
  bag.rotation.x=-.081-stroll.bagSwing*cloth*(.5+.5*sin(2*a-1.1))
  bag.rotation.z=-.055+.14*lag
  for(const {sleeve,elbow,s} of arms){
    sleeve.rotation.set(-.23+s*stroll.arms*(s>0?.87:1)*swing+.03*breath,0,s*(.24+.065*walk)+(s>0?.155+.225*Math.max(0,-swing):0))
    elbow.rotation.x=.49+s*.175*lag+.032*breath
    elbow.rotation.z=-s*(s>0?.08:.162)
  }
}

export function player(scene){
  const root=group(scene)
  root.name='Player'
  const {body,jacket,hem,head,eyes,pom,arms,bag,scarf,fringe}=shopper(root)
  const legs=[leg(body,-1),leg(body,1)]
  const cast=new T.Vector4(),light=dress(root,cast)
  const shade=shadow(root,cast),prints=trail(root)
  root.traverse(o=>o.layers.set(1))
  const gaitBlend={weight:0,pivot:0,fabric:0},velocity={}
  const transfer={age:1,resume:0,foot:null,x:0,z:0,heading:0}
  let previousSpeed=0,spin=0
  let yaw=-.46,facing=yaw,phase=.25,walk=0,reach=1,lastX=0,lastZ=.72
  return (t,dt,state,reduced=false)=>{
    // Follow the controller's hitch cap, including the first frame after tab resume.
    dt=clamp(dt,0,.075)
    const {x,y,z,dx,dz}=state
    const distance=Math.hypot(dx,dz)
    const jump=Math.hypot(x-lastX,z-lastZ)>.74
    lastX=x
    lastZ=z
    const speed=dt>0?distance/dt:0
    const walking=!jump&&speed>.002
    const atCafe=Math.hypot(x-(state.counterX??0),z-.72)<.24
    if(jump){
      prints.clear()
      phase=.25
      gaitBlend.weight=velocity.weight=walk=0
      gaitBlend.pivot=velocity.pivot=0
      facing=yaw=atCafe?-.46:z>10.55?PI:0
    }
    if(walking&&speed>.045)facing=Math.atan2(-dx,-dz)
    const turn=Math.atan2(sin(facing-yaw),cos(facing-yaw))
    // Ease through a reversal without spinning a fully extended stride.
    if(jump||state.preview){
      transfer.age=1
      spin=0
    }
    // Reserve world-space support for stopping or hard braking into
    // a reversal. An ordinary corner must stay free to follow the hips.
    const pivot=stroll.pivot
    if(!jump&&!state.preview&&state.cut===undefined&&transfer.age>.56&&
      previousSpeed>.63&&(state.braking||previousSpeed-speed>dt*pivot.brake)){
      const foot=Math.abs(legs[0].phase-.3)<Math.abs(legs[1].phase-.3)?legs[0]:legs[1]
      if(foot.lift<.009){
        transfer.second=false
        transfer.foot=foot
        transfer.x=foot.sole.x
        transfer.z=foot.sole.z
        transfer.heading=foot.heading
        transfer.age=0
        transfer.hold=pivot.hold
        transfer.duration=pivot.end
        transfer.stop=false
        transfer.resume=0
        // On release, integrate the remaining exponential coast. Place
        // the trailing foot on its final rest mark before lifting the lead.
        if(state.braking&&speed>.3){
          const next=legs[0]===foot?legs[1]:legs[0]
          const fx=.158*next.side,fz=-.024*next.side
          transfer.second=true
          transfer.stop=true
          transfer.start=0
          transfer.hold=.20
          transfer.duration=.42
          transfer.nextX=x+state.vx/stroll.decel+cos(yaw)*fx+sin(yaw)*fz
          transfer.nextZ=z+state.vz/stroll.decel+cos(yaw)*fz-sin(yaw)*fx
          transfer.nextHeading=yaw-next.side*.14
        }
      }
    }
    if(transfer.age<.17&&transfer.age>=.085&&Math.abs(turn)>1.9&&!transfer.second){
      const next=legs[0]===transfer.foot?legs[1]:legs[0]
      transfer.second=true
      // Land beside the turning pelvis, not on the old stride line.
      const heading=yaw+Math.sign(turn)*pivot.angle
      const step=pivot.lead
      transfer.nextX=x-step*sin(facing)+next.side*.155*cos(heading)
      transfer.nextZ=z-step*cos(facing)-next.side*.155*sin(heading)
      transfer.nextHeading=heading
      transfer.start=transfer.age
    }
    // A tap between directions can begin a stop before the new input
    // arrives. Ease both stop marks out together when the player resumes.
    if(transfer.stop&&transfer.age<.56&&(!state.braking||transfer.resume))
      transfer.resume+=dt
    transfer.weight=1-T.MathUtils.smoothstep(transfer.resume,0,pivot.resume)
    previousSpeed=speed
    transfer.age+=dt
    spin=Math.min(9,Math.abs(turn)*21,spin+dt*105)
    yaw+=clamp(turn*(1-Math.exp(-dt*21)),-dt*spin,dt*spin)
    const old=phase,preview=state.preview
    if(preview){
      yaw=preview.yaw
      phase=preview.phase
      walk=preview.walk
      reach=0
    }else{
      // dx/dz are the displacement remaining after collider projection.
      // One amplitude blends both feet to rest together, even on a short tap.
      const pace=state.cut===undefined?stroll:filmStroll
      const gait=pace.amplitude(speed)
      const goal=walking?gait*(1-.76*clamp((Math.abs(turn)-.22)/1.5)):0
      // One critically damped envelope keeps velocity continuous when a
      // collision removes a component of the displacement in one frame.
      spring(gaitBlend,velocity,'weight',goal,26-5*Math.abs(goal-gaitBlend.weight),dt,false)
      walk=gaitBlend.weight
      // A changing stride or sharp turn unloads the heel. Both shoes
      // share this signal, so a pivot cannot strand either leg behind.
      const scuff=clamp(Math.max(Math.abs(turn)*2.7,Math.abs(velocity.weight)*.28))
      spring(gaitBlend,velocity,'pivot',scuff,116,dt,false)
      reach=lerp(reach,!walking&&atCafe?1:0,reduced||jump?1:1-Math.exp(-dt*13))
      if(walking)phase=(phase+dt*pace.cycles(speed))%1
    }
    body.position.set(x,y,z)
    state.yaw=body.rotation.y=yaw
    const clock=reduced?0:t
    const a=(phase-.05)*2*PI,swing=walk*cos(a-.16),lag=walk*cos(a-PI/4)
    const breath=sin(clock*PI/1.6)
    // Shift weight over the loaded leg, then rise as the boots regroup.
    const load=sin(PI*Math.min(1,transfer.age/.21))**2
    const rebound=sin(PI*clamp((transfer.age-.15)/.21))**2
    const bob=-.025*load+.012*rebound+walk*(-.026-stroll.bob*cos(2*a-.29))+(1-walk)*.013*breath
    const sway=.026*(transfer.foot?.side??0)*load-stroll.sway*sin(a)*walk+(1-walk)*(.017+.011*sin(clock*1.35))
    jacket.position.set(sway,.765+bob,0)
    jacket.rotation.set(-.033-.06*walk+.021*walk*sin(2*a-.45),stroll.shoulderTwist*walk*cos(a-.08),.046*sin(a-.31)*walk-.017*breath)
    head.rotation.set(.147+.043*reach+.028*breath+.05*walk+.031*walk*cos(2*a-.71),-.34*reach+.081*sin(clock*1.3)-stroll.headTurn*lag,-.061*lag)
    eyes.scale.y=reduced?1:1-.92*Math.max(0,1-Math.abs(clock%3.2-1.2)*12)
    // Give the loose knit another beat to settle after the feet stop.
    spring(gaitBlend,velocity,'fabric',walk,stroll.fabricResponse,dt,jump||!!preview||reduced)
    const cloth=gaitBlend.fabric,trailSwing=cloth*cos(a-PI/4)
    // The two knees lift alternating sides of the lower panel. Let the
    // waist stay fixed and widen the bottom during the passing pose.
    const pass=cloth*sin(a-.09)**2
    hem.position.y=stroll.hemRise*pass
    hem.scale.z=1+.085*pass
    hem.rotation.set(-.074*cloth*sin(2*a-.78),-.23*trailSwing,.095*trailSwing)
    pom.rotation.x=.052*breath+.41*cloth*sin(2*a-.92)
    pom.rotation.z=.29*trailSwing
    scarf.rotation.x=-.28-.062*breath-cloth*(.26+.13*sin(a*2-.6))
    scarf.rotation.z=-.29+stroll.scarfSwing*trailSwing
    fringe.rotation.x=-.074-.235*cloth*sin(2*a-1.32)
    fringe.rotation.z=.22*trailSwing
    swingArms(bag,arms,swing,walk,breath,lag,a,cloth)
    if(state.cut!==undefined){
      // A look up at the books, then a little wave across the café counter.
      const story=state.story??t
      const cue=(start,end,width)=>T.MathUtils.smoothstep(story,start,start+width)*(1-T.MathUtils.smoothstep(story,end-width,end))
      const look=cue(15.48,16.92,.45),hello=cue(25.15,27.72,.64)
      head.rotation.x-=.33*look
      head.rotation.y+=look*(story-16.2)*.85
      head.rotation.z+=.105*hello
      const {sleeve,elbow}=arms[1]
      sleeve.rotation.x+=1.35*hello
      sleeve.rotation.z+=.68*hello
      elbow.rotation.x+=1.05*hello
      elbow.rotation.z+=hello*(.33+.37*sin((story-25.65)*8.1))
    }
    light(state.photo?{x,y,z}:state)

    for(const leg of legs){
      const lead=leg.side<0
      leg.lift=leg.pose(lead?phase:(phase+.5)%1,walk,bob,yaw,x,y,z,sway,gaitBlend.pivot,transfer)
      if(walking&&!reduced&&gaitBlend.pivot<.23&&Math.abs(turn)<.16&&walk>.12&&(lead?phase<old:old<.5&&phase>=.5)){
        prints.step(leg.sole,leg.heading,t)
      }
    }
    prints.update(t,reduced)
    shade(x,z,legs)
    return legs
  }
}
