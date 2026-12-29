import * as T from 'three'

export function weather(scene,random=Math.random){
  const dustCount=45, snowCount=1650
  const n=dustCount+snowCount,pos=new Float32Array(n*3),phase=new Float32Array(n)
  function populate(random){
    for(let i=0;i<n;i++){
      const dust=i<dustCount
      pos.set(dust?[random()*4-1,random()*3,.1+random()*1.6]:
        [random()*34-14,random()*14,.4+random()*18],3*i)
      phase[i]=(dust?-1:1)*random()
    }
  }
  populate(random)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('phase',new T.BufferAttribute(phase,1))
  const time={value:0},focus={value:0}
  const grid={value:new T.Vector2()}
  const particles=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{time,focus,grid},transparent:true,depthWrite:false,
    // Depth-test snow here, but save transmittance in the scene alpha
    // channel so the night grade cannot darken it. Dust adds only RGB.
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    vertexShader:`
    uniform float time,focus;
    uniform vec2 grid;
    attribute float phase;
    varying float power;
    void main(){
      vec3 p=position;
      float s=phase*34.;
      p.x+=.28*sin(time*.76+s)+.13*sin(time*1.4+s*.3);
      gl_PointSize=1.;
      if(phase<0.){
        p.y=.5+mod(p.y+time*.18,2.8);
        power=-.72*pow(.5+.5*sin(s*13.+time*3.),4.);
      }else{
        p.x=mod(p.x-focus+17.,34.)+focus-17.;

        p.y=mod(p.y-time*(.38+.47*phase),14.);
        float size=fract(phase*37.31);
        gl_PointSize=1.+step(.57,size)+step(.91,size);
        power=(.31+.52*size)*smoothstep(0.,.3,p.y);
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      // Snap odd and even sprites to their respective pixel centres so
      // the gl_PointCoord corner mask stays fixed throughout a fall.
      vec2 center=(gl_Position.xy*.5+.5)*grid;
      float offset=fract(gl_PointSize*.5);
      gl_Position.xy=(floor(center+.5-offset)+offset)*2./grid-1.;
    }`,
    fragmentShader:`varying float power;
    void main(){
      vec2 d=abs(gl_PointCoord-.5);
      // Clip only the corners of the three-pixel foreground flakes.
      float snow=d.x+d.y>.58?0.:max(power,0.);
      gl_FragColor=vec4(vec3(1.,.63,.21)*max(-power,0.),snow);
    }`
  }))
  particles.onBeforeRender=renderer=>renderer.getDrawingBufferSize(grid.value)
  particles.renderOrder=10
  particles.frustumCulled=false
  particles.layers.set(1)
  scene.add(particles)
  return (t,x,reseed)=>{
    if(reseed){
      populate(reseed)
      geo.attributes.position.needsUpdate=true
      geo.attributes.phase.needsUpdate=true
    }
    time.value=t
    focus.value=x
  }
}

export function lighting(scene){
  const points=[[1.2,1.78,.16,0xffb64c],[-3,2.93,3.6,0xffca76]].map(([x,y,z,color])=>{
    const light=new T.PointLight(color,1,2)
    light.position.set(x,y,z)
    scene.add(light)
    return light
  })
  const colors=points.map(()=>new T.Color())
  const positions=points.map(p=>p.position)
  return t=>{
    points.forEach((p,i)=>{
      p.intensity=(i===0?.23:.38)+.038*Math.sin(4*t+i)+.027*Math.cos(9*t+i*2)
      colors[i].copy(p.color).multiplyScalar(p.intensity)
    })
    return {colors,positions}
  }
}
