// Fixed sources in street coordinates. North façades and furniture are built
// in local coordinates and then turned through π about the street centre.
export const emitters=[]
const amber=[1,.69,.38],cream=[1,.84,.59],gold=[1,.76,.42]
const rose=[1,.37,.24],pearl=[1,.91,.76],ice=[.65,.8,1]
function add(kind,x,y,z,r,power,color,north=false){
  if(north){x=11.59-x;z=21.55-z}
  emitters.push({kind,x,y,z,r,power,color})
}

for(const north of [false,true]){
  for(let i=-5;i<=6;i++){
    const pole=!north&&i===1?7.42:i*10-4.55
    add('ring',pole+.21,4.24,7.48+.399+(north?.45:0),6.6,.78,gold,north)
  }
}
for(const x of [45.8,-51.12])for(const z of [7.42,10.55,13.68])
  add('lantern',x,1.03,z,4.8,1.15,amber)
add('lantern',-3,2.8,3.6,4.8,1.15,gold)
add('tree',3.6,1.48,1.3,3.1,.64,gold)

// One source per group of panes or bulbs. Offsets are relative to the
// midpoint of each shopfront, with positive depth towards the pavement.
function shop(x,z,north=false){
  return {
    windows(offsets,y,r,power,color=amber,hero=false){
      for(const u of offsets){
        add('window',x+u,y,z+.12,r,power,color,north)
        emitters.at(-1).hero=hero
      }
    },
    sign(u,y,depth,power,color=cream,r=5){
      add('sign',x+u,y,z+depth,r,power,color,north)
    },
    strings(offsets,y,depth,power=.32,r=4.2){
      for(const u of offsets)add('garland',x+u,y,z+depth,r,power,gold,north)
    }
  }
}

// Matteo, Mel's and Blossom
const matteo=shop(0,0)
matteo.windows([-5.91,-2.15,4.09],1.85,5.15,1.03)
matteo.windows([1.1],1.85,6.8,1.65,amber,true)
matteo.sign(.29,4.11,.59,.75,cream,6)
matteo.sign(-4.1,2.57,.12,.36,gold,4)
matteo.strings([-5.5,-2.5,.5,3.5],3.42,1.1,.45,5)
const mel=shop(7.981,0)
mel.windows([0],1.73,6,1.31)
mel.sign(0,3.94,.61,.61)
mel.strings([0],3.12,.41)
const blossom=shop(12.659,0)
blossom.windows([0],1.86,4.8,.85,cream)
blossom.sign(0,3.86,.72,.45,pearl)
blossom.strings([0],2.99,.58)

// Raised terrace and south approaches
const terrace=shop(-13.32,3.86)
terrace.windows([-2.4,2.4],1.58,5.2,1.08)
terrace.sign(0,3.03,.41,.73,rose)
terrace.sign(.44,3.85,1.61,.39)
terrace.strings([0],2.54,.43)
const ayda=shop(-23.695,4.245)
ayda.windows([0],1.51,5.2,1.06)
ayda.sign(0,4.17,.3,.52)
ayda.strings([0],2.55,.29)
const miniso=shop(-34.345,4.595)
miniso.windows([-4.7,.2],1.52,5.2,1.12,pearl)
miniso.sign(-2.27,3.57,.44,.64,rose)
miniso.strings([-4.7,.2],2.61,.33)
miniso.strings([5.1],3.31,.19,.23)
const glenand=shop(-50.62,4.49)
glenand.windows([-5.27,-.47,4.82],1.43,5,.92,cream)
glenand.sign(-2.84,3.09,.24,.5,pearl)
glenand.strings([-5.27,-.47],2.42,.22)
glenand.strings([4.78],2.99,.21)
for(const side of [-1,1]){
  const bank=shop(33.76+side*6.468,1.624+side*.284)
  bank.windows([0],1.65,5.4,.87,cream)
  bank.sign(.28,3.14,.34,.42,ice)
  bank.strings([-2,2],2.56,.35,.26)
}
shop(45.19,1.965).strings([2.77],3.03,.39)
for(let j=0;j<4;j++)shop(50.79+j*10.4,5.094).strings([-2.6,2.6],1.94,.34,.23,3.7)

// North cafés
const chai=shop(-40.575,4.08,true)
chai.windows([0],1.78,5.9,1.38)
chai.sign(0,3.39,.53,.44)
chai.strings([0],2.65,.55)
const third=shop(-32.135,4.33,true)
third.windows([-2.3,2.3],2.17,6.2,1.32)
third.sign(.57,4.01,.57,.64,pearl,6)
third.strings([-2.3,2.3],3.19,.54,.4)
const gelato=shop(-24.25,3.855,true)
gelato.windows([0],2.13,5.6,1.16,cream)
gelato.sign(0,3.71,.55,.56,rose)
gelato.strings([0],6.27,.44,.23)

// Pavilion wings and curved lobby
const west=shop(-11.205,.01,true)
west.windows([-4.8,0,4.8],2.53,6.1,1.04,cream)
west.sign(-5.46,3.44,.38,.43,pearl)
west.strings([-3.49,3.49],5.18,.46,.36,5)
for(const [x,z,power] of [[-2.025,.475,.85],[1.925,1.095,1.18],[6.39,1.075,.85],[10.79,.45,.85]]){
  const panel=shop(x,z,true)
  panel.windows([0],2.63,5.3,power,cream)
  panel.strings([0],4.68,.93,.29)
}
west.sign(13.13,5.68,2.05,.62,pearl)
west.sign(17.595,5.64,2.03,.48,pearl)
const east=shop(19.61,-.015,true)
east.windows([-4.5,0,4.5],2.32,6.2,1.22)
east.sign(-4.88,3.16,.24,.39,pearl)
east.sign(2.48,1.33,-.32,.61)
east.strings([-3.34,3.34],4.43,.66,.36,5)

// Prestige RR and Plaza
const starbucks=shop(36.51,1.24,true)
starbucks.windows([-2.34,2.34],2.61,6,1.18)
starbucks.sign(0,5.11,.76,.61,pearl,6)
starbucks.strings([-2.34,2.34],4.25,.72)
const retail=shop(45.73,1.335,true)
retail.windows([-2,2],2.61,5.8,1.11,cream)
retail.strings([0],4.17,.63,.38,5)
for(let k=0;k<2;k++){
  const plaza=shop(61.1375+8.595*k,4.385+.53*k,true)
  plaza.windows([-2,2],2.2,5.4,.97,pearl)
  plaza.sign(0,4.38,.65,.57,pearl)
  plaza.strings([0],3.54,.62,.38,5)
}

// Cache circle–cell overlaps once. Callers apply their own distance falloff.
const size=3.5,bins=new Map(),empty=[]
const cell=v=>Math.floor(v/size)
for(const light of emitters){
  const {x,z,r}=light
  for(let i=cell(x-r);i<=cell(x+r);i++){
    if(!bins.has(i))bins.set(i,new Map())
    const column=bins.get(i)
    const dx=Math.max(0,i*size-x,x-(i+1)*size)
    for(let j=cell(z-r);j<=cell(z+r);j++){
      const dz=Math.max(0,j*size-z,z-(j+1)*size)
      if(dx*dx+dz*dz>r*r)continue
      if(!column.has(j))column.set(j,[])
      column.get(j).push(light)
    }
  }
}
export function nearLights(x,z){
  return bins.get(cell(x))?.get(cell(z))??empty
}

// Diffuse bounce on rigid architecture and street furniture. Work in linear
// RGB, before uploading the static batches. Keep the far side of walls cool.
export function bakeBounce(root){
  root.traverse(mesh=>{
    if(!mesh.isMesh||mesh.layers.mask!==1||!mesh.material.vertexColors)return
    const {position,color}=mesh.geometry.attributes
    if(!color)return
    const m=mesh.matrixWorld.elements
    for(let i=0;i<position.count;i++){
      const a=position.getX(i),b=position.getY(i),c=position.getZ(i)
      const x=m[0]*a+m[4]*b+m[8]*c+m[12],y=m[1]*a+m[5]*b+m[9]*c+m[13],z=m[2]*a+m[6]*b+m[10]*c+m[14]
      if(y>10||z< -1||z>22.6)continue
      let r=0,g=0,blue=0,reflection=0
      for(const s of nearLights(x,z)){
        const dx=x-s.x,dy=y-s.y,dz=z-s.z
        if((s.z<10.55?dz:-dz)<-1.1&&s.kind!=='ring'&&s.kind!=='lantern')continue
        // Continue the road pool over raised snow and kerbstones.
        if(s.kind==='ring'&&Math.abs(y)<.19){
          const t=Math.max(0,1-(dx*dx+dz*dz)/(s.r*.57)**2)
          reflection+=s.power*t*t*(1+.22*Math.sin(s.x*.39+s.z))
        }
        const q=1-(dx*dx+dy*dy+dz*dz)*1.9/(s.r*s.r)
        if(q<=0)continue
        const w=s.power*q*q
        r+=w
        g+=s.color[1]**2*w
        blue+=s.color[2]**2*w
      }
      const scale=.34/(1+r)
      const channel=(v,h)=>v+(v+.037)*Math.max(0,1-v)*scale*h
      const bounce=Math.min(.62,reflection*.7)
      const lift=(v,h,target)=>channel(v,h)*(1-bounce)+target*bounce
      color.setXYZ(i,lift(color.getX(i),r,.78),lift(color.getY(i),g,.42),lift(color.getZ(i),blue,.24))
    }
  })
}
