import {Vector3} from 'three'

// Metres, in the same south-facing world coordinates as the player's feet.
// Each footprint is a rectangle in its own yaw frame, or a circle if r > 0.
// The radius is applied once, when querying, so the debug view can show
// actual physical widths separately from the player's clearance.
export const radius=.28
export const colliders=[]
const xmin=11.59-62.25,xmax=11.59+33.75,zmax=21.55
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const bins=Array.from({length:48},()=>[])
const bin=x=>clamp(Math.floor((x-xmin)/2),0,bins.length-1)
const stride=.085

function add(name,x,z,hw,hd,angle=0,r=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  const ex=Math.abs(c)*hw+Math.abs(s)*hd+r
  const ez=Math.abs(c)*hd+Math.abs(s)*hw+r
  if(x-ex>xmax||x+ex<xmin)return
  const body={name,x,z,hw,hd,angle,r,c,s,ex,ez}
  colliders.push(body)
  const margin=radius+stride
  for(let i=bin(x-ex-margin);i<=bin(x+ex+margin);i++)bins[i].push(body)
}

function box(name,x,z,w,d,yaw=0){add(name,x,z,w/2,d/2,yaw)}
function disc(name,x,z,r){add(name,x,z,0,0,0,r)}
box('Brigade Road limit',xmin-.5,zmax/2,1,zmax+2)
box('Metro limit',xmax+.5,zmax/2,1,zmax+2)
box('South lot line',-2.66,-.5,98,1)
box('North lot line',-2.66,zmax+.5,98,1)

// Model the front face and its steps separately, leaving room to walk
// right up to the shop between stairs. North façades rotate by pi about
// the same origin as the rendered row in main.js.
function facade(name,a,b,z,end=z,north=false){
  const x=(a+b)/2,y=(z+end)/2,w=Math.hypot(b-a,end-z)
  const yaw=-Math.atan2(end-z,b-a), c=Math.cos(yaw),s=Math.sin(yaw)
  function piece(label,u,width,back,front){
    const v=(back+front)/2,px=x+c*u+s*v,pz=y-s*u+c*v
    box(name+label,north?11.59-px:px,north?zmax-pz:pz,width,front-back,yaw)
  }
  piece('',0,w,-Math.max(z,end,0)-.5,.19)
  return (u,width,front,label=' steps')=>piece(label,u,width,0,front)
}

// Southern shops from the Brigade Road end toward the metro.
facade('Glenand',11.59-70.102,11.59-54.317,4.409,4.567)
facade('Miniso',11.59-53.33,11.59-38.54,4.52,4.67)
facade('Ayda',11.59-38.13,11.59-32.44,4.29,4.2)
const balcony=facade('Wolfish',-19.05,-8.19,4.25)
balcony(.27,4.79,1.85)
balcony(4.24,2.41,1.37,' garden')
facade('Matteo',-7.48,5.32,0)
facade('Mel’s Korner',5.32,10.66,.21)
const blossom=facade('Blossom',10.64,14.68,.33)
blossom(0,3.47,1.07)
facade('Garden court',44.61,58,2.27)
const msr=facade('MSR West Park',22.851,44.666,1.144,2.103)
for(const sign of [-1,1]){
  msr(sign*6.468,8.15,.324,' plinth')
  msr(sign*6.468,2.613,1.186,sign<0?' HDFC steps':' Federal steps')
  msr(sign*1.631,.544,.51,' planter')
  msr(sign*2.168,.47,.374,' column')
}

// Matteo's open-air furniture. Umbrella centres are inside the table
// footprints, with sufficient overhead clearance beneath the open shades.
for(const [x,z,a] of [[-5.873,1.755,.129],[-2.344,1.789,.287],[3.861,2.745,Math.PI/2]]){
  disc('Terrace table',x,z,.465)
  for(const sign of [-1,1])box('Chair',x+.693*sign*Math.sin(a),z+.693*sign*Math.cos(a),.5,.486,a)
}
for(const [x,w] of [[-5.91,2.101],[-2.279,1.895],[3.762,2.382]]){
  box('Terrace rail',x,3.39,w+.098,.155)
  box('Terrace planter',x+w*.37,3.559,.606,.503)
}
disc('Street lamp',-3,3.6,.152)
disc('Christmas tree',3.6,1.3,.89)
for(const [x,z,w,a] of [[-.73,.315,.45,.13],[-.41,.52,.264,-.3],[.59,.519,.338,.33],[.943,.262,.421,-.12],[.094,.481,.321,-.07]]){
  box('Gift',3.6+1.06*x,1.3+1.06*z,(w+.023)*1.06,(w*.77+.02)*1.06,a)
}

const north=(name,a,b,z,end)=>facade(name,a,b,z,end,true)
const wave=north('Third Wave',-36.94,-27.33,4.45,4.21)
wave(2.2,3.27,1.55)
wave(-2.169,4.72,.484,' rail')
north('Bookhive',-26.94,-21.56,3.93,3.78)(0,2.605,1.646)
const lacoste=north('Lacoste',-18.45,-3.96,.02,0)
lacoste(3.874,3.923,2.37)
lacoste(-2.595,9.309,1.45,' terrace')
const curve=[[-3.96,0],[-.09,.95],[3.94,1.24],[8.84,.91],[12.74,-.01]]
for(let i=0;i<4;i++){
  const [a,z]=curve[i],[b,end]=curve[i+1]
  const landing=i===1||i===2
  north('Pavilion',a,b,z,end)(0,Math.hypot(b-a,end-z)-(landing?.135:0),landing?2.636:1.692,landing?' steps':' rail')
}
const east=north('Falafel Jee',12.74,26.48,-.01,-.02)
east(2.267,9.194,1.701,' terrace')
east(-4.175,3.85,2.877)
east(-6.193,.55,.999,' planter')
const coffee=north('Starbucks',31.65,41.37,1.19,1.29)
coffee(2.882,3.511,2.964)
coffee(-1.858,5.981,1.543,' terrace')
const prestige=north('Prestige RR',41.37,50.09,1.29,1.38)
prestige(0,8.735,1.58,' terrace')
prestige(-.936,3.033,3.022)
north('Cititalk Plaza',56.84,65.435,4.12,4.65)(0,2.733,1.39)

// Both pavements use the same ten-metre pattern in local coordinates.
// Translate only furniture that was actually placed by street.js.
for(const back of [false,true]){
  const world=u=>back?11.59-u:u
  const z=back?13.62:7.48
  for(let i=-5;i<=6;i++){
    const local=i*10-4.55
    for(const off of [-3,-1.24,.52,3.98]){
      disc('Bollard',world(i*10+off),z,.134)
    }
    disc('Ring lamp',world(!back&&i===1?7.42:local),z,.119)
    if(!back||i!==1)box('Planter bench',world(local+6.88),back?13.67:7.43,2.31,.75)
  }
}

const returns=[-21.1,15.57,35.75]
export function groundHeight(x,z){
  const north=z>10.55
  // Signed distance to the kerb, including the rounded driveway returns.
  let distance=north?13.3-z:z-7.8
  for(const u of returns){
    const side=Math.max(0,Math.abs(x-(north?11.59-u:u))-.8)
    if(side<.62)distance=Math.min(distance,Math.hypot(side,Math.max(0,distance+.002))-.42)
  }
  const f=clamp(.5+distance/.32,0,1)
  return f===0?0:-.155*f*f*(3-2*f)
}

export function blocked(x,z){
  if(!(x>=xmin&&x<=xmax&&z>=0&&z<=zmax))return true
  for(const b of bins[bin(x)]){
    const dx=x-b.x,dz=z-b.z
    if(Math.abs(dx)>b.ex+radius||Math.abs(dz)>b.ez+radius)continue
    const u=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.hw)
    const v=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.hd)
    if(u*u+v*v<(b.r+radius)**2)return true
  }
  return false
}

// Sweep the disc against offset faces and the arcs joining them, retaining
// only the unspent tangential velocity after each impact. Limit travel in
// each solve to keep the spatial index local and slides around posts smooth.
function step(state,dx,dz){
  let x=state.x,z=state.z
  for(let pass=0;pass<4;pass++){
    const speed2=dx*dx+dz*dz
    if(speed2<1e-15)break
    let first=1,nx=0,nz=0
    for(const b of bins[bin(x)]){
      const rx=x-b.x,rz=z-b.z
      if(Math.abs(rx)>b.ex+radius+stride||Math.abs(rz)>b.ez+radius+stride)continue
      const u=rx*b.c-rz*b.s,v=rx*b.s+rz*b.c
      const du=dx*b.c-dz*b.s,dv=dx*b.s+dz*b.c
      const r=b.r+radius
      if(b.hw){
        const su=du>0?-1:1,sv=dv>0?-1:1
        const tu=(su*(b.hw+r)-u)/du,tv=(sv*(b.hd+r)-v)/dv
        if(tu>=0&&tu<first&&Math.abs(v+tu*dv)<=b.hd){
          first=tu;nx=su*b.c;nz=-su*b.s
        }
        if(tv>=0&&tv<first&&Math.abs(u+tv*du)<=b.hw){
          first=tv;nx=sv*b.s;nz=sv*b.c
        }
      }
      // Each substep is shorter than the radius, so only the nearest
      // corner in each quadrant can be reached from a valid position.
      const a=u-Math.sign(u)*b.hw,d=v-Math.sign(v)*b.hd
      const dot=a*du+d*dv
      if(dot>=0)continue
      const disc=dot*dot-speed2*(a*a+d*d-r*r)
      if(disc<=0)continue
      const t=(-dot-Math.sqrt(disc))/speed2
      if(t<0||t>=first)continue
      const cx=(a+t*du)/r,cz=(d+t*dv)/r
      if(b.hw&&(cx*u<0||cz*v<0))continue
      first=t;nx=cx*b.c+cz*b.s;nz=-cx*b.s+cz*b.c
    }
    const safe=first===1?1:Math.max(0,first-1e-7)
    x+=dx*safe;z+=dz*safe
    if(first===1)break
    const inward=nx*dx+nz*dz
    dx=(1-first)*(dx-inward*nx)
    dz=(1-first)*(dz-inward*nz)
  }
  if(!blocked(x,z)){state.x=x;state.z=z}
}

export function move(state,dx,dz){
  const distance=Math.hypot(dx,dz)
  if(!Number.isFinite(distance))return state
  const steps=Math.ceil(distance/stride)
  for(let i=0;i<steps;i++)step(state,dx/steps,dz/steps)
  state.y=groundHeight(state.x,state.z)
  return state
}

let overlay
export function drawColliders(camera,state){
  if(!camera){overlay?.remove();overlay=null;return}
  if(!overlay){
    overlay=document.createElement('canvas')
    overlay.id='collider-overlay'
    overlay.setAttribute('aria-hidden','true')
    overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
    document.body.appendChild(overlay)
  }
  const w=innerWidth,h=innerHeight
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
  const ctx=overlay.getContext('2d'),v=new Vector3()
  camera.updateMatrixWorld()
  ctx.clearRect(0,0,w,h)
  function point(x,z,y,start=false){
    v.set(x,y,z).project(camera)
    const i=(v.x+1)*w*.5,j=(1-v.y)*h*.5
    if(start)ctx.moveTo(i,j)
    else ctx.lineTo(i,j)
  }
  function circle(x,z,r,y){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      point(x+r*Math.cos(a),z+r*Math.sin(a),y,i===0)
    }
    ctx.closePath()
  }
  ctx.lineWidth=1.3
  ctx.strokeStyle='#ff8879'
  ctx.fillStyle='rgba(255,74,73,.19)'
  for(const b of colliders){
    ctx.beginPath()
    if(b.r)circle(b.x,b.z,b.r,0)
    else{
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        point(b.x+u*b.hw*b.c+v*b.hd*b.s,b.z-u*b.hw*b.s+v*b.hd*b.c,0,u<0&&v<0)
      }
      ctx.closePath()
    }
    ctx.fill();ctx.stroke()
  }
  ctx.lineWidth=2.5
  ctx.strokeStyle=blocked(state.x,state.z)?'#ff2626':'#4cffe1'
  ctx.fillStyle='rgba(63,255,216,.24)'
  ctx.beginPath()
  circle(state.x,state.z,radius,state.y)
  ctx.fill();ctx.stroke()
  ctx.beginPath()
  point(state.x-.085,state.z,state.y,true);point(state.x+.085,state.z,state.y)
  point(state.x,state.z-.085,state.y,true);point(state.x,state.z+.085,state.y)
  ctx.stroke()
}
