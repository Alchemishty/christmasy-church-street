import {facing} from './facing'
import {night,grade} from './night'
import * as T from 'three'
import palette from './palette.json'

// 64³ colour lookup, packed as horizontal slices for WebGL.
function lookup(colors,custom=false) {
  const rgb=colors.map(c=>c.match(/../g).map(x=>parseInt(x,16)))
  const data=new Uint8Array(64**3*4)
  for(let i=0;i<64**3;i++){
    const r=(i%64)*255/63,b=((i>>6)%64)*255/63,g=(i>>12)*255/63
    if(!custom){grade(r,g,b,data,i*4);continue}
    let best=Infinity,p
    for(const c of rgb){
      const d=(r-c[0])**2+1.2*(g-c[1])**2+.85*(b-c[2])**2
      if(d<best){best=d;p=c}
    }
    data.set(p,i*4)
  }
  const t=new T.DataTexture(data,4096,64)
  t.needsUpdate=true
  return t
}

export function pipeline(canvas,director=false,portrait=false){
  const [filmW,filmH]=portrait?[360,640]:[640,360]
  const low=new URLSearchParams(location.search).get('lighting')==='low'
  // Sphere tests overestimate tall, narrow facades. Test projected mesh
  // extents once per camera change using their static world boxes.
  let bounds
  function cull(scene,camera){
    if(!bounds){
      bounds=[]
      const box=new T.Box3()
      scene.traverse(o=>{
        if(!o.isMesh||o.layers.mask!==1||!o.visible)return
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
        box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
        bounds.push([o,box.getCenter(new T.Vector3()),box.getSize(new T.Vector3()).multiplyScalar(.5),facing(o)])
      })
    }
    const m=view.elements
    const direction=camera.matrixWorld.elements
    const slope=direction[9]/Math.hypot(direction[8],direction[10])
    const axis=Math.min(Math.abs(direction[8]),Math.abs(direction[10]))
    const quadrant=axis<.0001||slope<.28||slope>2.4?-1:(direction[8]>0?1:0)+(direction[10]>0?2:0)
    for(const [mesh,c,r,select] of bounds){
      const x=m[0]*c.x+m[8]*c.z+m[12]
      const y=m[1]*c.x+m[5]*c.y+m[9]*c.z+m[13]
      mesh.visible=Math.abs(x)<1.001+Math.abs(m[0])*r.x+Math.abs(m[8])*r.z&&
        Math.abs(y)<1.001+Math.abs(m[1])*r.x+Math.abs(m[5])*r.y+Math.abs(m[9])*r.z
      if(mesh.visible)select?.(quadrant)
    }
  }
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
  const rt=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,colorSpace:T.SRGBColorSpace})
  rt.depthTexture=new T.DepthTexture(1,1)
  // At rest retain static colour AND depth. Moving parts still intersect the
  // window and ground correctly. During camera travel draw everything directly.
  const cache=rt.clone()
  const previous=new T.Matrix4(),view=new T.Matrix4()
  let valid=false
  const restore=new T.Scene()
  restore.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{base:{value:cache.texture},distanceMap:{value:cache.depthTexture}},
    vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 uv0;
      uniform sampler2D base,distanceMap;
      void main(){
        gl_FragColor=texelFetch(base,ivec2(gl_FragCoord.xy),0);
        gl_FragDepth=texelFetch(distanceMap,ivec2(gl_FragCoord.xy),0).r;
      }`
  })))
  // Screen-aligned Bayer noise alternates on every single-pixel pan.
  // Keep the palette and hard edges. Studio can opt into the print effect.
  const settings={scale:2,dither:0,edge:.28,bloom:low?0:night.bloom}
  const uniforms={}
  const leadIn=[]
  const opening=director&&new T.FramebufferTexture(filmW,filmH)
  const bookshop=director&&new T.FramebufferTexture(filmW,filmH)
  if(director){
    uniforms.cup={value:new T.Vector3()}
    uniforms.postcard={value:null}
    uniforms.wipe={value:0}
  }
  for(const [key,value] of Object.entries({reel:new T.Vector2(),unproject:new T.Matrix4(),tints:[],sources:[],image:rt.texture,zMap:rt.depthTexture,reverseImage:cache.texture,reverseDepth:cache.depthTexture,blend:0,lut:lookup(palette),stepUV:new T.Vector2(),playerHead:new T.Vector3(),halo:new T.Vector3(),tree:new T.Vector3(),pitch:0,...settings}))uniforms[key]={value}
  const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 v;
    uniform highp sampler2D image,lut;
    uniform sampler2D zMap,reverseImage,reverseDepth;
    uniform float blend;
    uniform vec2 stepUV,reel;
    ${director?'uniform vec3 cup; uniform sampler2D postcard; uniform float wipe;':''}
    uniform mat4 unproject;
    uniform vec3 tints[2],sources[2];
    uniform vec3 halo,tree,playerHead;
    uniform float dither,edge,bloom,pitch;
    vec3 glow(vec2 p){
      vec3 c=texture2D(image,p).rgb;
      if(blend>0.)c=mix(c,texture2D(reverseImage,p).rgb,blend);
      return c*vec3(1.,.67,.42)*smoothstep(.62,1.,c.r)*.36;
    }
    float depth(vec2 p){return texture2D(zMap,p).r*89.9;}
    // Each cutaway has its own depth field during a turn. Occluders
    // nearer than the source's physical envelope block its halo.
    float visibility(vec3 source,float radius){
      float front=source.z*89.9-radius;
      float vis=smoothstep(front-.15,front,depth(v));
      if(blend>0.)vis=mix(vis,smoothstep(front-.15,front,texture2D(reverseDepth,v).r*89.9),blend);
      return vis;
    }
    vec4 shaded(sampler2D surface,sampler2D depths,vec2 a,vec2 b){
      float z=texture2D(depths,v).r*89.9;
      vec2 l=(vec2(texture2D(depths,v-a).r,texture2D(depths,v-b).r)*89.9-z)/pitch;
      vec2 r=(vec2(texture2D(depths,v+a).r,texture2D(depths,v+b).r)*89.9-z)/pitch;
      float rim=smoothstep(2.,7.,max(max(l.x,l.y),max(r.x,r.y)));
      vec3 n1=normalize(vec3(l,1.)),n2=normalize(vec3(-r,1.));
      float crease=smoothstep(.12,.95,1.-dot(n1,n2));
      vec4 sampleColor=texture2D(surface,v);
      vec3 c=sampleColor.rgb;
      vec3 location=(unproject*vec4(v*2.-1.,z*2./89.9-1.,1.)).xyz;
      for(int i=0;i<2;i++){
        vec3 dir=location-sources[i];
        float q=max(0.,1.-dot(dir,dir)*.28);
        c+=tints[i]*q*q*(c+.035);
      }
      c*=1.-edge*(rim+.28*crease)*(1.-smoothstep(.24,.88,c.r));
      return vec4(c,sampleColor.a);
    }
    void main(){
      vec2 a=vec2(stepUV.x,0.),b=vec2(0.,stepUV.y);
      vec4 sceneColor=shaded(image,zMap,a,b);
      if(blend>0.)sceneColor=mix(sceneColor,shaded(reverseImage,reverseDepth,a,b),blend);
      vec3 c=sceneColor.rgb;
      if(bloom>0.){
        // A four-neighbour diffusion on the native pixel lattice.
        vec3 blur=glow(v-a)+glow(v+a)+glow(v-b)+glow(v+b);
        vec2 toLamp=(v-halo.xy)*pitch/stepUV;
        vec2 toTree=(v-tree.xy)*pitch/stepUV;
        c+=bloom*(blur+vec3(1.,.48,.155)*(
          .31*exp(-dot(toLamp,toLamp)*6.)*visibility(halo,.25)+
          .15*exp(-dot(toTree,toTree)*1.1)*visibility(tree,1.15)));
      }
      c=1.055*pow(max(c,vec3(.00001)),vec3(1./2.4))-.055;
      // Apply a fixed exposure. A screen vignette quantized before the LUT
      // cuts moving circular bands through flat roofs and shaded walls.

      vec2 q=floor(gl_FragCoord.xy);
      vec2 j=mod(q,2.),k=mod(floor(q*.5),2.);
      float pattern=(4.*(2.*abs(j.x-j.y)+j.y)+2.*abs(k.x-k.y)+k.y-7.5)/16.;
      vec3 p=floor(clamp(c+dither*pattern,0.,1.)*63.+.5);
      vec2 uv=(vec2(p.r+p.b*64.,p.g)+.5)/vec2(4096.,64.);
      vec2 corner=v-.5;
      vec3 inked=texture2D(lut,uv).rgb;
      float fog=smoothstep(31.,48.,depth(v))*${night.fog};
      gl_FragColor=vec4(mix(inked,vec3(.18,.18,.27),fog)*(1.-${night.vignette}*dot(corner,corner)),1.);
      // Resolve depth-tested flakes once on the same pixel grid as the street.
      gl_FragColor.rgb=mix(vec3(.88,.94,1.),gl_FragColor.rgb,sceneColor.a);
      // Show a tiny locator only if foreground geometry masks both the
      // head and chest. It never changes the character's actual depth.
      vec2 marker=floor((v-playerHead.xy)/stepUV)-vec2(0.,floor(.35/pitch));
      if(abs(marker.x)<5.&&marker.y>=0.&&marker.y<6.){
        vec2 chest=playerHead.xy-vec2(0.,.41*stepUV.y/pitch);
        float front=depth(playerHead.xy),lower=depth(chest);
        if(blend>0.){
          front=max(front,texture2D(reverseDepth,playerHead.xy).r*89.9);
          lower=max(lower,texture2D(reverseDepth,chest).r*89.9);
        }
        float dz=playerHead.z*89.9-front;
        if(dz>.34&&playerHead.z*89.9-lower>.12){
          float d=marker.y-abs(marker.x);
          if(d>=0.)gl_FragColor.rgb=d<1.||marker.y==5.?vec3(.063,.082,.141):vec3(1.,.7647,.2824);
        }
      }
      ${director?`

      vec2 pos=floor(gl_FragCoord.xy)-vec2(.5)/stepUV;
      // Sparse flakes closer to the lens. Wrap each cell without edge pops.
      vec2 drift=pos+vec2(12.*sin(reel.x*.85)-8.*reel.x,42.*reel.x);
      vec2 cell=floor(drift/72.);
      vec2 seed=fract(sin(vec2(dot(cell,vec2(15.,19.)),dot(cell,vec2(21.,13.))))*437.9);
      vec2 flake=abs(floor(mod(drift,72.)-10.-seed*51.));
      if(max(flake.x,flake.y)<1.+2.*step(.80,seed.y)&&min(flake.x,flake.y)<1.)
        gl_FragColor.rgb=seed.y>.74?vec3(.878,.929,.957):vec3(.698,.78,.855);
      // Near-lens crystals fall on a second, slower diagonal.
      vec2 snow=pos+vec2(12.*sin(reel.x*1.8)+reel.x*13.,reel.x*54.);
      vec2 tile=floor(snow/176.);
      vec2 offset=fract(sin(vec2(dot(tile,vec2(23.,13.)),dot(tile,vec2(57.,7.))))*714.);
      vec2 crystal=abs(floor(mod(snow,176.)-16.-offset*144.));
      float tip=max(crystal.x,crystal.y);
      if(offset.x>.47&&tip<=4.&&(min(crystal.x,crystal.y)==0.||(crystal.x==crystal.y&&tip<3.)))
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.88,.93,.96),.84-.085*tip);
      // A curl above the pickup cup briefly forms a heart as he waves.
      if(reel.y<4.46&&reel.y>1.51){
        float t=(4.46-reel.y)/2.95;
        vec2 steam=floor((v-cup.xy)/stepUV);
        float lift=12.+53.*smoothstep(.02,.51,t)+10.*smoothstep(.73,1.,t);
        float strength=smoothstep(.0,.18,t)*(1.-smoothstep(.66,.96,t));
        float curl=sin(steam.y*.217-6.*t)*3.-26.*smoothstep(5.,58.,steam.y);
        if(steam.y>0.&&steam.y<lift&&abs(steam.x-curl)<1.65)
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.956,.837),strength*.8);
        float size=2.45*smoothstep(.15,.45,t)*(1.-smoothstep(.78,.97,t));
        vec2 heart=vec2(steam.x+26.*smoothstep(5.,58.,lift)-sin(t*9.)*2.,steam.y-lift);
        if(size>.08&&max(abs(heart.x),abs(heart.y))<18.){
          // Two stepped lobes with a fine cream edge over the red machine.
          float fill=0.;
          for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
            vec2 h=floor((heart+vec2(float(a),float(b))*1.4)/size+.5);
            h.x=abs(h.x);
            if(h.y>=-4.&&h.y<=3.&&h.x<=min(4.,4.+h.y)&&
               !(h.y==3.&&(h.x<1.||h.x>3.))&&!(h.y==2.&&h.x==0.))
              fill=max(fill,a==0&&b==0?2.:1.);
          }
          if(fill>0.)gl_FragColor.rgb=fill==1.?vec3(1.,.956,.837):
            heart.y< -size?vec3(.73,.14,.19):vec3(.93,.27,.205);
          if(fill==2.&&length(heart/size-vec2(-2.4,1.8))<.82)gl_FragColor.rgb=vec3(1.,.88,.66);
        }
      }
      // A falling star pulls the new postcard behind its trail.
      if(wipe!=0.){
        float u=abs(wipe);
        vec2 paper=vec2(wipe>0.?v.x:1.-v.x,v.y);
        float lead=mix(-.16,1.24,smoothstep(0.,1.,u));
        float sx=paper.x-lead;
        float arc=.59+.18*sin(paper.x*3.14159);
        float sy=paper.y-arc;
        float seam=sx+.035+.13*sy+.016*sin(paper.y*9.);
        vec3 past=texture2D(postcard,v).rgb;
        float ink=smoothstep(-.06,.06,seam+.047*pattern);
        vec3 page=wipe>0.?mix(gl_FragColor.rgb,past,ink):mix(past,gl_FragColor.rgb,ink);
        vec2 dist=abs(vec2(sx,sy)/stepUV);
        float sparkle=max(dist.x,dist.y)+3.*min(dist.x,dist.y);
        float tail=clamp(1.+sx*4.,0.,1.)*step(sx,0.)*(1.-smoothstep(.76,.96,u));
        vec3 gold=vec3(1.,.78,.32);
        page+=gold*(.48*exp(-dot(dist,dist)*.003)+.27*tail*exp(-dist.y*.17));
        if(dist.y<1.4*tail||sparkle<14.)page=gold;
        if(sparkle<9.)page=vec3(1.,.98,.84);
        // Four-point sparks fade in the star's wake.
        vec2 fleck=vec2(paper.x,sy)/stepUV;
        float j=floor(fleck.x/18.);
        float r=fract(sin(j*17.)*71.);
        vec2 dp=abs(floor(vec2(mod(fleck.x,18.)-8.,fleck.y+(.5-r)*43.)));
        if(max(dp.x,dp.y)+3.*min(dp.x,dp.y)<tail*(2.+r*7.))page=vec3(1.,.88,.64);
        gl_FragColor.rgb=page;
      }`:''}
    }`
  })))
  // Software rasterizers must draw both sides of the street at the same
  // instant. Choose a fixed budget on resize, never during motion. Keep the
  // normal GPU grid available for reference captures and detailed inspection.
  const gl=renderer.getContext()
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const software=info&&/llvmpipe|swiftshader|softpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  const budget=software&&new URLSearchParams(location.search).get('detail')!=='full'?520:840
  function resize(){
    const base=Math.max(2,Math.round(settings.scale),Math.ceil(Math.max(innerWidth,innerHeight)/budget))
    const dpr=window.devicePixelRatio
    const scale=director?Math.min(innerWidth/filmW,innerHeight/filmH):Math.round(base*dpr)/dpr
    const w=director?filmW:Math.ceil(innerWidth/scale),h=director?filmH:Math.ceil(innerHeight/scale)
    if(director)Object.assign(canvas.style,{position:"fixed",inset:"0",margin:"auto",cursor:"default"})
    // Crop the final partial pixel instead of stretching every texel.
    canvas.style.width=w*scale+'px'
    canvas.style.height=h*scale+'px'
    size(w,h)
  }
  function size(w,h){
    renderer.setSize(w,h,false)
    rt.setSize(w,h)
    cache.setSize(w,h)
    valid=false
    uniforms.stepUV.value.set(1/w,1/h)
  }
  resize()
  // Only the photography rig reads this mask. Untouched depth marks a
  // missing surface even when foreground snowfall disguises the void.
  let depthMask
  function emptyPixels(){
    const quad=post.children[0],original=quad.material
    if(!depthMask)depthMask=new T.ShaderMaterial({
      uniforms:{zMap:uniforms.zMap},vertexShader:original.vertexShader,
      fragmentShader:'varying vec2 v;uniform highp sampler2D zMap;void main(){gl_FragColor=vec4(step(1.,texture2D(zMap,v).r));}'
    })
    quad.material=depthMask
    renderer.render(post,cam)
    const data=new Uint8Array(rt.width*rt.height*4)
    gl.readPixels(0,0,rt.width,rt.height,gl.RGBA,gl.UNSIGNED_BYTE,data)
    quad.material=original
    renderer.render(post,cam)
    let count=0
    for(let i=0;i<data.length;i+=4)if(data[i])count++
    return count
  }
  return {emptyPixels,settings,resize,size,palette,setPalette(){uniforms.lut.value.dispose();uniforms.lut.value=lookup(palette,true)},
    draw(scene,camera,lights,state,showRow){
      // At grazing angles both cutaways are rendered at the SAME camera
      // transform. Mix their lit colour before the palette, never their depth.
      // The idle cache is unused while rotating, so reuse it for the second view.
      if(director){
        uniforms.reel.value.set(state.time,state.remaining)
        uniforms.cup.value.set(.44,1.25,-.035).project(camera).multiplyScalar(.5).addScalar(.5)
        const dt=state.time-state.cut
        // Positive reveals Blossom. Negative brings back frame zero.
        const closing=state.remaining<=1.5
        uniforms.postcard.value=closing?(leadIn[Math.max(1,Math.round(state.remaining*30))]??opening):bookshop
        uniforms.wipe.value=state.save===2?0:closing?-Math.min(1,(1.51-state.remaining)/1.42):
          dt>=0&&dt<1.4?(dt+.001)/1.4:0
      }
      const turn=showRow?T.MathUtils.smoothstep(-Math.cos(state.azimuth),-.24,.24):0
      const blend=turn===1?0:turn
      uniforms.blend.value=blend
      // Do not bind the cache until its depth attachment has been allocated at the current size.
      uniforms.reverseDepth.value=blend?cache.depthTexture:rt.depthTexture
      uniforms.reverseImage.value=blend?cache.texture:rt.texture
      showRow?.(turn===1?1:0)
      camera.updateMatrixWorld()
      uniforms.playerHead.value.set(state.x,state.y+1.8,state.z).project(camera).multiplyScalar(.5).addScalar(.5)
      if(state.photo)uniforms.playerHead.value.set(-2,-2,-2)
      uniforms.halo.value.set(-3,2.8,3.6).project(camera).multiplyScalar(.5).addScalar(.5)
      uniforms.tree.value.set(3.6,1.48,1.3).project(camera).multiplyScalar(.5).addScalar(.5)
      uniforms.pitch.value=(camera.top-camera.bottom)/rt.height
      for(const key in settings)uniforms[key].value=settings[key]
      uniforms.tints.value=lights.colors
      uniforms.sources.value=lights.positions
      uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      if(state.photo||blend||!previous.equals(view)){
        cull(scene,camera)
        previous.copy(view)
        valid=false
        camera.layers.enable(1)
        renderer.setRenderTarget(rt)
        renderer.render(scene,camera)
        if(blend){
          showRow(1)
          renderer.setRenderTarget(cache)
          renderer.render(scene,camera)
        }
      }else{
        if(!valid){
          camera.layers.set(0)
          renderer.setRenderTarget(cache)
          renderer.render(scene,camera)
          valid=true
        }
        renderer.setRenderTarget(rt)
        renderer.render(restore,cam)
        camera.layers.set(1)
        const bg=scene.background
        scene.background=null
        renderer.autoClear=false
        renderer.render(scene,camera)
        scene.background=bg
        renderer.autoClear=true
      }
      camera.layers.set(0)
      renderer.setRenderTarget(null)
      if(blend)showRow(2)
      renderer.render(post,cam)
      if(director&&state.save){
        const dest=state.save>2?(leadIn[state.save-2]??=new T.FramebufferTexture(filmW,filmH)):
          state.save===1?opening:bookshop
        renderer.copyFramebufferToTexture(dest)
      }
    }}
}
