import * as T from 'three'
import {colliders} from './collision.js'
import {emitters,nearLights} from './lights.js'
import {box,ball,rod,group} from './kit.js'

const clamp = v => Math.max(0, Math.min(v,1))
const sq = v => v*v
// One precipitation value drives both the ground mask and raised ledges.
const density=32
const query=new URLSearchParams(globalThis.location?.search)
const cover=query.has('debug')&&query.has('snow')?clamp(+query.get('snow')):.72
const cap='#c4d7ea'
// A drift only needs its upper shell. The lower half lies in the ledge.
// Six triangles give wind-blown patches broad, stepped snow edges.
const powderShape=new T.ConeGeometry(.5,.5,6,1,true)
powderShape.translate(0,.25,0)
const powderMaterials=[cap,'#acbfd8'].map(color=>new T.MeshBasicMaterial({color}))
function drift(root,x,y,z,w,depth,seed){
  if(!cover)return
  const f=.68+.3*Math.sin(seed*93.731)
  const h=.011+cover*(.03+f*.056)
  const drift=new T.Mesh(powderShape,powderMaterials[+(f>.72)])
  drift.position.set(x,y-.003,z)
  drift.scale.set(w*(.74+cover*.38),h,depth*(.75+cover*.51))
  drift.userData.kit=true
  root.add(drift)
}
const curb=7.8,opposite=curb+5.5
const posts=[],lights=[],lidCentres=[]
for(let i=-5;i<=6;i++){
  const x=i*10
  lights.push(x-4.55)
  lidCentres.push(x+2.17)
  for(const offset of [-3,-1.24,.52,3.98])posts.push(x+offset)
}
const tactile=6.31
const lampPole=(x,north)=>!north&&x===5.45?7.42:x
const ringOffsetX=.21,ringOffsetZ=.399
// Deterministic tiled value noise. Broad ice ridges and fine powder use the
// same table, but at different frequencies and orientations.
function driftField(rand) {
  const tab = Float32Array.from({length:65536},()=>rand()-.5)
  return (x,y) => {
    const i=Math.floor(x), j=Math.floor(y)
    const s=x-i, t=y-j
    const a=(j&255)<<8, b=((j+1)&255)<<8
    return (tab[a+(i&255)]*(1-s)+tab[a+((i+1)&255)]*s)*(1-t)
         + (tab[b+(i&255)]*(1-s)+tab[b+((i+1)&255)]*s)*t
  }
}

// Clip each emitter to a small rectangle in the texture. The signed scale
// handles the half turn at the north shops and at the eastern garden.
const bounce={window:.63,sign:.12,garland:.08,ring:1.36,lantern:.52,tree:.24}
export function lightField(w,h,x0,z0,scale){
  const field=new Float32Array(w*h*3)
  const step=1/scale
  for(const light of emitters){
    const {kind,color,power,r,x,y,z}=light
    const window=kind==='window'
    const forward=z<10.55?1:-1
    const cx=(x-x0)*scale-.5
    const cz=(z-z0+(window?forward*1.08:0))*scale-.5
    const radius=r*(kind==='ring'?.57:window?.63:kind==='lantern'?.52:.8)
    const width=Math.abs(scale)*radius
    const a=Math.max(0,Math.ceil(cx-width)),b=Math.min(w,Math.ceil(cx+width))
    const top=Math.max(0,Math.ceil(cz-width)),bottom=Math.min(h,Math.ceil(cz+width))
    if(a>=b||top>=bottom)continue
    const variation=kind==='ring'?1+.22*Math.sin(x*.39+z):1
    const gain=power*variation*bounce[kind]/(1+sq(Math.max(0,y-3)*.42))
    const radius2=1/(radius*radius)
    for(let j=top;j<bottom;j++){
      const dz=(j-cz)*step,depth=dz*forward+1.08
      const blur=.18+.22*depth*depth
      for(let i=a,k=(j*w+a)*3;i<b;i++,k+=3){
        const dx=(i-cx)*step
        const t=1-(dx*dx+dz*dz)*radius2
        if(t<=0)continue
        const cone=window?.14+.86*clamp(depth*2+.36)*clamp(.5+(.98+.45*depth-Math.abs(dx+.17*depth))/blur):1
        // Keep the counter beam narrow, with one dominant display.
        const hero=light.hero
        const amount=gain*t*t*cone*(hero?1.65:window?.82*t:1)
        field[k]+=amount*color[0]
        field[k+1]+=amount*color[1]
        field[k+2]+=amount*color[2]
      }
    }
  }
  return field
}

// Cool shadows retain the snow texture. Warm reflections brighten raised
// edges and individual ice crystals before the final palette conversion.
export function reflect(data,k,field,grain,snow,rough){
  const i=k/4*3
  const sparkle=grain>.484?snow*(grain-.484)*3300:0
  const weight=field[i]*(.92+rough*.012)
  const mix=1-1/(1+weight*(1.38+weight))
  const target=212+33*snow+rough*.95
  const red=field[i]||1
  data[k]+=mix*(target-data[k])+sparkle
  data[k+1]+=mix*(target*(.22+.68*field[i+1]/red)-data[k+1])+sparkle*.91
  data[k+2]+=mix*(target*(.23+.62*field[i+2]/red)-data[k+2])+sparkle*.78
}

// Bake the static pools of window light, occlusion and windblown snow into
// one ground map on startup. Coordinates in this pass are in street metres.
function bake(rand,road,north=false) {
  const noise = driftField(rand)
  const canvas = document.createElement('canvas')
  const w=canvas.width=128*density
  const end=north?8.25:curb, center=north?12:0
  const h=canvas.height=Math.round((road?5.5:end+2)*density)
  const x0=north?11.59-center+64:-64,z0=north?23.55:road?curb:-2
  const scale=north?-density:density
  const field=lightField(w,h,x0,z0,scale)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(w,h), bytes=image.data
  let k=0
  for(let j=0;j<h;j++){
    const z=(j+.5)/density-2
    for(let i=0;i<w;i++){
      const x=(i+.5-w/2)/density+center
      const hummock=noise(x*1.7,z*2)
      const frost=noise(z*5,x*4)
      const grain=rand()-.5
      const rough=hummock*22+frost*20+grain*17
      if(road){
        // Grey granite setts. Break each successive course by half a stone.
        const row=Math.floor(j/8), u=i+(row%2)*8
        const a=u%16, b=j%8
        const joint=(a===0||b===0)?-27:(a===1||b===1)?11:0
        const chip=noise(Math.floor(u/16),row)*26
        const edge=Math.min(j,h-j)/density
        // A pair of compressed wheel ruts leave powder across the crown.
        const rut=clamp(1.25-Math.abs(edge-1.94+.06*Math.sin(x*Math.PI/3)+.04*frost)*4)
        const drift=noise(x*.55,z*.93)
        const snow=clamp(.72+.32*clamp(1-edge)+drift*.62+hummock*.54+frost*.32-rut*.48)
        const tone=rough*.57+(chip+joint)*(1-snow*.91)
          -20*clamp(1-edge*3)+snow*92+cover*(1-.75*rut)*(33+drift*27+hummock*18+12*clamp(1-edge))
        bytes[k++]=46+tone
        bytes[k++]=56+tone+snow*8
        bytes[k++]=81+tone+snow*12
        bytes[k++]=255
        reflect(bytes,k-4,field,grain,snow,rough)
        continue
      }

      // Masons' joints alternate between fine pale edges and recessed seams.
      const a=(i+13)%30, b=j%27
      const seam=(a===0||b===0)?1:(a===1||b===1)?-.4:0
      const tile=noise(Math.floor((i+13)/30),Math.floor(j/27))
      const bank=1.87+noise(x*.56,1)*1.45-.42*Math.cos(x*1.7)-.12*x
      const melt=Math.max(1.35,Math.min(3.55,bank))
      const snow=clamp(.45+(z-melt)*2.2+hummock*1.55+frost*1.17+grain*.95)
      const stone=(tile*13+seam*27+grain*10)*(1-snow)
      const foot=clamp((z-.09)*2.9)
      const base=stone+snow*(rough+8+clamp((z-3.4)*.56)*(36+12*hummock))+9*foot+13*(1-snow)*clamp(z-.28)
      const lee=clamp(.38+z*.136+.55*hummock+.38*frost+.41*noise(x*.53,z*.93)+grain*.23)
      const powder=cover*lee*(.18+.82*snow)
      const ambient=base+4+powder*(71+rough*1.42-29*seam+grain*23)
      bytes[k++]=18+ambient
      bytes[k++]=17+ambient+snow*6+powder*12
      bytes[k++]=29+ambient+snow*25+powder*23
      bytes[k++]=255
      reflect(bytes,k-4,field,grain,snow,rough+seam*(1-snow)*20)
    }
  }
  ctx.putImageData(image,0,0)
  if(!road){
    ctx.setTransform(density,0,0,density,w/2-center*density,2*density)
    streetscape(ctx,north)
  }
  ctx.setTransform(scale,0,0,scale,-x0*scale,-z0*scale)
  shadows(ctx)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.magFilter=T.LinearFilter
  return tex
}

function furniture(north,visit){
  for(const x of lights)visit({
    x,shift:north?.45:0,poles:posts.filter(u=>u>x&&u<x+10),
    lamp:lampPole(x,north),
    bench:north&&x===5.45?null:x+6.88
  })
}
function streetscape(c,north) {
  // The tactile guide crosses each driveway. Its ribbed terracotta surface
  // shows through flecks of powder, fading under a deeper drift by the tracks.
  c.save()
  for(let i=-194;i<230;i++){
    const x=i/3
    c.globalAlpha=.775-.53*clamp(1-Math.abs(x-1.4)*.52)
    c.fillStyle='#923734'
    c.fillRect(x,tactile-.156,.322,.313)
    for(let n=0;n<4;n++){
      const z=tactile-.117+n*.077
      c.fillStyle='#cb6746'
      c.fillRect(x+.012,z,.294,.031)
      c.fillStyle='#421d2c'
      c.fillRect(x+.012,z+.031,.294,.022)
    }
    for(let n=0;n<6;n++){
      c.fillStyle='#7b88a4aa'
      c.fillRect(x+.16+.13*Math.sin(52*i+n),tactile+.12*Math.sin(17*i+n),.048,.038)
    }
  }
  c.globalAlpha=1
  for(const x of lidCentres){
    // Paired grooved covers with recessed handles.
    c.fillStyle='#171d2d'
    c.fillRect(x-.53,tactile-.318,1.06,.636)
    for(const off of [-.25,.25]){
      c.strokeStyle='#58617a'
      c.lineWidth=.032
      c.strokeRect(x+off-.223,tactile-.267,.446,.534)
      c.fillStyle='#41485f'
      for(let i=-3;i<=3;i++){
        c.fillRect(x+off+i*.055-.015,tactile-.21,.03,.42)
      }
      c.fillStyle='#0a1021'
      c.fillRect(x+off-.095,tactile-.044,.19,.088)
    }
  }
  c.restore()
}

// Project each static footprint away from the strongest nearby emitter.
// Repeated enlarging silhouettes soften the tip without detaching the foot.
// The same world-space projection runs on both sides of each kerb.
export function castShadow(c,x,z,hw,hd,height,angle=0,round=false){
  let best=0,dx=-.45,dz=.36
  for(const light of nearLights(x,z)){
    const u=x-light.x,v=z-light.z,d=u*u+v*v
    if(d<.23||d>light.r*light.r)continue
    const strength=light.power*sq(1-d/sq(light.r))/(1+d*.27)
    if(strength<=best)continue
    best=strength
    const scale=Math.min(height/Math.max(.5,light.y-height),1.8/Math.sqrt(d))
    dx=u*scale
    dz=v*scale
  }
  if(!best){dx*=height;dz*=height}
  c.save()
  c.translate(x,z)
  c.fillStyle='#081029'
  for(let i=0;i<=10;i++){
    const t=i/10,blur=.05+.18*t
    c.globalAlpha=i===0?.46:(.12-.085*t)
    c.beginPath()
    if(round)c.ellipse(dx*t,dz*t,hw+blur,hd+blur,0,0,2*Math.PI)
    else{
      c.save()
      c.translate(dx*t,dz*t)
      c.rotate(-angle)
      c.rect(-hw-blur,-hd-blur,2*(hw+blur),2*(hd+blur))
      c.restore()
    }
    c.fill()
  }
  c.restore()
}

function shadows(c){
  for(const {name,x,z,hw,hd,r,angle} of colliders){
    if(/limit|lot line/.test(name))continue
    // A narrow contact at each facade avoids projecting a whole building
    // into the light coming through its own window.
    if(z-hd<0||z+hd>21.55){
      c.save()
      c.translate(x,z)
      c.rotate(-angle)
      c.fillStyle='#0a0b2077'
      c.fillRect(-hw-.06,-hd-.11,hw*2+.12,hd*2+.22)
      c.restore()
      continue
    }
    const height=name==='Ring lamp'||name==='Street lamp'?1.7:
      name==='Christmas tree'?1.9:name==='Planter bench'?.48:name==='Gift'?.32:.79
    castShadow(c,x,z,r||hw,r||hd,height,angle,r>0)
  }
}

function plane(root,map,y,near,far){
  const g=new T.PlaneGeometry(128,far-near).rotateX(-Math.PI/2)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map}))
  m.position.set(far===8.25?12:0,y,(near+far)/2)
  root.add(m)
}

// Rounded caps and two steel collars echo the clusters at the pedestrian
// entries. Leave the middle of the walk open where the footprints lead.
function bollard(root,x,z) {
  const dark='#141927'
  const cylinder=(a,b,r,col)=>rod(root,x,a,z,x,b,z,r,col)
  cylinder(.005,.064,.134,dark)
  cylinder(.064,.74,.098,dark)
  cylinder(.065,.086,.109,'#444d65')
  for(const y of [.54,.664])cylinder(y,y+.022,.103,'#8590a6')
  ball(root,x,.74,z,.204,.158,.204,'#292e42')
  ball(root,x-.017,.793,z,.157,.059,.164,'#556383')
  drift(root,x-.011,.813,z,.231,.205,x)
}

function ringLamp(root,x) {
  const steel='#40465b', z=7.48
  drift(root,x-.065,0,z,.61,.411,x)
  drift(root,x+.156,0,z-.046,.36,.35,x+.8)
  rod(root,x,0,z,x,.3,z,.119,'#171f31')
  rod(root,x,.24,z,x,3.53,z,.061,steel)
  rod(root,x,3.53,z,x+ringOffsetX,3.88,z,.052,steel)
  rod(root,x+ringOffsetX,3.88,z,x+ringOffsetX,4.28,z,.043,steel)
  // Slip a narrow warm diffuser under the dark aluminium ring.
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7, b=(i+1)*Math.PI/7
    const ax=x+ringOffsetX+.399*Math.cos(a), bx=x+ringOffsetX+.399*Math.cos(b)
    const az=z+ringOffsetZ+.399*Math.sin(a), bz=z+ringOffsetZ+.399*Math.sin(b)
    rod(root,ax,4.24,az,bx,4.24,bz,.052,'#ffdc9b',.92)
    rod(root,ax,4.296,az,bx,4.296,bz,.055,'#1b2334')
  }
}

const leafShape=new T.IcosahedronGeometry(.5,0)
function planter(root,x,z,rand) {
  function leaf(...args){
    const clump=ball(root,...args)
    clump.geometry=leafShape
  }
  for(const s of [-1,1])for(let i=0;i<7;i++){
    drift(root,x-1+i*.332,.4175,z+s*.333,.44,.15,x+i+s)
  }
  box(root,x,.19,z,2.26,.38,.69,'#343f59')
  box(root,x,.384,z,2.31,.067,.75,'#576887')
  box(root,x-.53,.422,z,.99,.031,.54,'#1b2232')
  for(let n=0;n<5;n++)box(root,x+.54,.443,z+(n-2)*.126,1.11,.068,.108,'#75493b')
  for(let i=0;i<19;i++){
    const dx=x-.94+rand()*.815,dz=z+(rand()-.5)*.44
    const y=.512+rand()*.12
    leaf(dx,y,dz,.284,.289,.244,i%3?'#284439':'#4c6147')
    if(i%3===0)leaf(dx,y+.119,dz,.232,.075,.21,'#7c8fa9')
  }
}

// A shallow projecting kerb at a driveway with quarter-circle corners.
function returnKerb(root,x) {
  const g=new T.Shape(), r=.42
  g.moveTo(-1.22,0)
  g.absarc(-.8,0,r,Math.PI,Math.PI/2,true)
  g.lineTo(.8,r)
  g.absarc(.8,0,r,Math.PI/2,0,true)
  g.closePath()
  const geo=new T.ExtrudeGeometry(g,{depth:.166,bevelEnabled:false,curveSegments:4})
  geo.rotateX(Math.PI/2)
  const m=new T.Mesh(geo,[new T.MeshBasicMaterial({color:'#4b5772'}),
    new T.MeshBasicMaterial({color:'#1c2437'})])
  m.position.set(x,0,curb-.002)
  root.add(m)
}

export function street(root,north=false){
  let seed=1723
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const end=north?8.25:curb
  plane(root,bake(rand,false,north),0,-2,end)
  if(!north)plane(root,bake(rand,true),-.155,curb,opposite)
  if(!north){
    // The crossing is packed down by pedestrians, with ragged powder at its edges.
    const canvas=document.createElement('canvas')
    canvas.width=74
    canvas.height=176
    const ctx=canvas.getContext('2d')
    for(let y=0;y<176;y++)for(let i=0;i<74;i++){
      ctx.fillStyle='rgba(37,52,83,'+(.43*clamp((32-Math.abs(i-37))*.12+Math.sin(y*.6)*.1+.14+.14*Math.sin(y*124.15+i*15.15)))+')'
      ctx.fillRect(i,y,1,1)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const tread=new T.Mesh(new T.PlaneGeometry(2.31,5.5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    tread.position.set(-.27,-.153,10.55)
    tread.renderOrder=-4
    root.add(tread)
    for(let j=0;j<7;j++){
      const z=8.24+j*.773
      box(root,-.27,-.149,z,1.24,.011,.364,'#c8daf0')
      for(let k=0;k<8;k++)box(root,-.82+k*.159,-.141,z+.095*Math.sin(k+j),.046,.005,.075,'#485979')
    }
  }
  // The alley base overlaps the paving underneath. Under each separated
  // kerbstone a continuous recessed bed joins pavement to carriageway.
  box(root,north?12:0,-.14,-23.5,128,.22,45,'#192137')
  box(root,north?12:0,-.091,end-.076,128,.171,.143,'#232d46')
  furniture(north,({x,shift,poles,lamp,bench})=>{
    const section=group(root,0,0,shift)
    section.userData.dynamic=true
    for(let i=0;i<10;i++)box(section,x+i+.5,-.072,curb-.083,.983,.155,.169,'#43516b')
    for(let i=0;i<20;i++){
      const u=x+.25+i*.5
      drift(section,u,.0055,curb-.082,.69,.23+.062*Math.sin(4*u),u)
      if(Math.sin(3*u)>.43)drift(section,u,-.155,curb+.069,.91,.44,u)
    }
    for(const u of poles)bollard(section,u,7.48)
    ringLamp(section,lamp)
    if(bench!==null){
      planter(section,bench,7.43,rand)
    }
  })
  for(const x of [-21.1,15.57,35.75]){
    const g=group(root,x,0,end-curb)
    returnKerb(g,0)
  }
}
