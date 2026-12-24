import {outdoor} from './foreground.js'
import {string} from './decor.js'
import { box, ball, rod, group } from './kit.js'

// Local coordinates are in metres from the centre of each shopfront.
const ink='#111320', shadow='#181c2d', blue='#252d48', slate='#354564', ice='#4c5b7c'
const pine='#1b2a2b', leaf='#34463b', moss='#5f6548', wine='#86242a', red='#d84931'
const oak='#6a392e', amber='#ca713c', gold='#f6ab51', cream='#ffdd92', light='#fff3c6'
const noise=i=> .5+.5*Math.sin(145.259*i+11*Math.cos(79.42*i))

function fairy(p,x,y,z,i) {
  box(p,x,y+.03,z,.026,.05,.026,oak)
  ball(p,x,y,z,.062,.076,.062,i%5?light:gold,1)
}

function lights(p,x,y,z,w,drop,count) {
  let last=[x,y,z]
  for(let i=1;i<=count;i++){
    const t=i/count, xyz=[x+t*w,y-4*drop*t*(1-t),z]
    rod(p,...last,...xyz,.012,ink)
    fairy(p,xyz[0],xyz[1]-.045,z,i)
    last=xyz
  }
}

function bow(p,x,y,z,s=1) {
  const b=group(p,x,y,z)
  b.scale.setScalar(s)
  for (const side of [-1,1]){
    box(b,.109*side,-.155,0,.085,.37,.028,wine).rotation.z=.5*side
    ball(b,.116*side,.01,.026,.24,.135,.088,red).rotation.z=.34*side
    ball(b,.145*side,.002,.063,.128,.068,.054,wine)
  }
  box(b,0,0,.087,.1,.102,.07,red)
}

function wreath(p,x,y,z,r) {
  const w=group(p,x,y,z)
  for(let i=0;i<24;i++) {
    const a=Math.PI*i/12, u=r*Math.cos(a), v=r*Math.sin(a)
    box(w,u,v,0,.14,.194,.137,[leaf,pine,moss,pine][i%4]).rotation.z=a+.35
    if(!(i%3)) ball(w,u,v,.078,.082,.082,.072,red)
    if(i%6===1) ball(w,u,v,.083,.032,.032,.026,gold,1)
  }
  bow(w,0,r,.065,.9)
}

function garland(p,x,y,z,w,drop) {
  const n=Math.ceil(w*12)
  for(let i=0;i<=n;i++) {
    const t=i/n, u=x+t*w,v=y-drop*4*t*(1-t)
    box(p,u,v,z,.194,.19+noise(i)*.116,.213,i%3?pine:leaf).rotation.z=t*2-.78
    box(p,u,v+.114,z+.024,.12,.087+noise(i+.3)*.076,.21,i%4?slate:blue).rotation.z=t*2-1
    if(i%4===0) ball(p,u,v-.11,z+.07,.076,.09,.076,i%8?wine:gold,.5)
    if(i%4===2) ball(p,u,v-.02,z+.115,.039,.038,.036,cream,1)
  }
  bow(p,x,y,z+.12,.85)
}

import {lettering} from './letters'
import {balcony} from './balcony'
import {approaches} from './approaches'
import {cafe} from './cafe'

const steel='#45516b',veneer='#633937',cocoa='#3d2629',ceramic='#877979'
const sign='#263e79',glass='#233954',silver='#b9bbc7'
function prestige(root){
  const x0=-7.48,bay=22.16/14
  for(let i=0;i<14;i++){
    const x=x0+(i+.5)*bay,p=group(root,x,0,(x-3.6)*.018)
    p.userData.dynamic=true
    box(p,0,12.28,-1.89,bay+.002,16.86,3.68,shadow)
    box(p,0,12.46,0,bay-.05,16.66,.09,i%4===2?'#294661':glass)
    box(p,-.47,12.46,.056,.138,16.66,.025,'#385170')
    box(p,.09,12.46,.06,.048,16.66,.052,ink)
    for(let j=0;j<10;j++)box(p,0,4.82+1.68*j,.069,bay,.057,.062,shadow)
    box(p,-.663,5.29,.094,.514,2.03,.33,'#783f38')
    for(let j=0;j<13;j++)box(p,-.663,4.39+j*.149,.27,.52,.028,.044,'#4e3238')
    box(p,-.663,13.51,.17,.283,14.38,.50,'#665e62')
    box(p,-.663,13.51,.437,.222,14.38,.049,ceramic)
    for(let j=0;j<3;j++)box(p,-.663,6.31+j*.094,.214,.9-.221*j,.096,.66,ceramic)
    box(p,0,6.28,.229,bay,.076,.455,steel)
    for(const y of [7.8,14.5,17.9]){
      if((i+Math.floor(y))%4!==1) continue
      box(p,0,y,.083,1.21,2.83,.064,'#624340')
      for(let k=0;k<7;k++)box(p,-.5+k*.168,y,.122,.045,2.76,.051,'#926952')
    }
    // Book stacks visible through alternating bays above the sign.
    if(i%3!==0){
      box(p,0,11.91,.094,1.19,1.44,.086,'#945d3d')
      for(let j=0;j<2;j++){
        box(p,0,11.31+j*.625,.15,1.23,.058,.122,oak)
        for(let k=0;k<9;k++){
          const h=.27+noise(k+i+j)*.255
          box(p,k*.127-.48,11.35+j*.625+h/2,.16,.105,h,.1,[wine,amber,leaf,cream,blue][(j+k+i)%5])
        }
      }
    }
    box(p,0,20.76,0,bay,.25,1.27,ice)
  }
  const p=group(root,3.6,0,.76)
  p.userData.dynamic=true
  p.rotation.y=-.018
  box(p,0,9.84,0,22.16,2.447,.19,sign)
  box(p,0,9.22,.106,21.94,1.156,.048,'#253963')
  box(p,0,11.107,0,22.18,.088,.36,ice)
  lettering(p,'ಬ್ಲಾಸಮ್ ಬುಕ್ ಹೌಸ್',0,10.478,.152,17.9,.911,silver)
  lettering(p,'BLOSSOM BOOK HOUSE',0,9.24,.16,20.87,.838,'#cec7bf')
  for(let i=0;i<7;i++)lights(p,-11.08+i*3.16,8.554,.093,3.16,.36,12)
  for(const y of [6.611,7.376])box(p,3.024,y,-.061,6.834,.056,.146,steel)
  lettering(p,'Anthill',2.37,7.118,.12,4.99,.818,'#85ac51')
  lettering(p,'IQ',5.647,7.118,.12,1.375,.855,gold)
  box(p,-4.15,8.012,0,6.37,.87,.186,'#414552')
  lettering(p,'Frankfinn',-4.15,8.03,.12,4.98,.488,silver)
}

function canopy(root){
  const p=group(root)
  p.userData.dynamic=true
  box(p,-1,4.04,-.54,12.13,1.061,2.125,veneer)
  for(let i=0;i<85;i++)box(p,-6.96+i*.142,4.04,.531,.018,1,.016,cocoa)
  for(const y of [3.527,4.55])box(p,-1,y,.511,12.15,.064,.123,cocoa)
  box(p,-1,4.615,.291,12.17,.073,.75,ice)
  lettering(p,'matteo',.29,4.112,.592,3.78,.556,'#ffe5b6',.52)
  lettering(p,'C O F F E A',.29,3.687,.591,1.43,.13,'#e5b987')
  for(let i=0;i<4;i++){
    const x=-5.5+3*i,a=group(p,x,3.64,.49)
    a.rotation.x=.21
    box(a,0,0,0,2.98,.109,.846,'#b4997d')
    box(a,0,.068,0,2.98,.04,.82,ice)
    box(a,0,-.068,.424,2.98,.143,.076,'#bc9870')
    for(let k=0;k<18;k++)box(a,-1.418+k*.166,-.144,.416,.152,.045,.078,'#98725a')
    garland(p,x-1.5,3.594,.994,3,.201)
  }
  bow(p,5,3.594,1.118,.86)
  const blade=group(p,5.014,4.536,.959)
  blade.scale.x=.883
  blade.rotation.y=Math.PI/2
  box(blade,.08,0,0,2.153,1.205,.215,veneer)
  for(let i=0;i<6;i++)box(blade,-1.041-i*.091,0,0,.099,1.204*Math.sqrt(1-(i/6)**2),.213,veneer)
  lettering(blade,'matteo',-.164,.043,.13,2.08,.389,'#d8aa82')
  for(const x of [-7.243,5.18])box(p,x,1.85,-1.56,.458,3.7,3.38,cocoa)
  for(const x of [-5.415,3.46])wreath(p,x,4.04,.64,.327)
}
function food(root){
  const p=group(root,7.981,0,0)
  p.userData.dynamic=true
  box(p,0,1.93,-2.46,5.33,3.86,.15,'#b76e46')
  box(p,0,3.864,-1,5.374,.95,3.15,'#992829')
  lettering(p,"Mel's",0,4.007,.614,1.83,.461,cream)
  lettering(p,'KORNER',0,3.593,.614,1.34,.2,light)
  for(const x of [-2.54,-1.01,1.01,2.54])box(p,x,1.71,0,.205,3.42,.24,x*x>2?red:ink)
  for(const x of [-1.768,1.768]){
    box(p,x,1.15,-.54,1.32,.79,1.083,veneer)
    box(p,x,1.58,-.54,1.38,.094,1.109,cream)
    for(let j=0;j<3;j++){
      for(let k=0;k<3;k++)ball(p,x+(j-1)*.387,1.69+.084*k,-.38,.341,.129,.36,k===1?wine:amber)
      box(p,x+.44*(j-1),2.71,-.633,.389,.608,.086,ink)
      for(let k=0;k<4;k++)box(p,x+.44*(j-1),2.85-k*.083,-.58,.29,.022,.035,cream)
    }
  }
  box(p,0,1.573,-.138,1.77,3.176,.087,'#563436')
  for(const x of [-.822,-.041,.822])box(p,x,1.57,.067,.057,3.168,.071,ink)
  for(const x of [-.198,.198])box(p,x,1.336,.133,.052,.569,.062,gold)
  box(p,0,2.645,-.021,1.552,.116,.09,oak)
  for(let i=0;i<7;i++)box(p,-.627+.204*i,2.816,-.016,.17,.228,.08,i%2?amber:cream)
  box(p,0,.054,.119,5.33,.108,.55,slate)
  string(p,-2.52,3.393,.41,5.04,.37,21)
}
function stair(root){
  const p=group(root,12.659,0,0)
  p.userData.dynamic=true
  for(const x of [-1.86,1.86])box(p,x,2,-1.28,.316,4,3.59,ceramic)
  box(p,0,3.774,-.817,4.004,1.31,3.006,sign)
  box(p,0,4.466,.21,4.047,.104,1.076,ice)
  lettering(p,'BLOSSOM',0,3.965,.72,3.4,.479,light)
  lettering(p,'BOOK HOUSE',0,3.431,.72,2.63,.293,silver)
  for(let i=0;i<15;i++){
    const t=i<4?outdoor(p):p
    const h=.165*(i+1)
    box(t,0,h/2,1.25-.284*i,3.43,h,.286,steel)
    box(t,0,h,1.377-.284*i,3.45,.022,.04,silver)
    if(i%3===0)for(const x of [-1.64,1.64]){
      // Each path light and its shoe travel with their tread.
      box(t,x,h+.078,1.25-.284*i,.123,.166,.114,ink)
      box(t,x,h+.213,1.25-.284*i,.145,.108,.127,cream,.7)
    }
  }
  for(const x of [-1.53,0,1.53]){
    // The fourth tread and its rail post form a complete lower flight.
    // Split at the post so the cutaway cannot strand unsupported spindles.
    const end=1.25-.852,h=1.015+(1.35-end)*(3.317-1.015)/(1.35+2.59)
    rod(outdoor(p),x,1.015,1.35,x,h,end,.033,ink)
    rod(p,x,h,end,x,3.317,-2.59,.033,ink)
    for(let i=0;i<5;i++)box(i<2?outdoor(p):p,x,.596+.495*i,1.25-.852*i,.057,.879,.061,ink)
  }
  string(p,-1.76,3.176,.583,3.52,.238,16)
}
export function shops(root){
  prestige(root)
  canopy(root)
  food(root)
  stair(root)
  balcony(root)
  approaches(root)
  return cafe(root)
}
