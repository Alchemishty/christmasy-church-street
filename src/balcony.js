import {outdoor} from './foreground.js'
import {string} from './decor.js'
import {box, ball, rod, group} from './kit.js'
import {lettering} from './letters'

const metal='#181929', teal='#235042', deep='#172e32', trim='#37634e'
const gold='#ffc348', cream='#ffebac', rose='#a3322f', oak='#674035'
const stone='#645663', slate='#3f414e'

function strand(p,x,y,z,w,n,depth){
  string(p,x,y,z,w,depth,n)
}

function steps(p) {
  const x=-6.56
  for(let i=0;i<7;i++){
    const h=.18*(7-i),z=.58+.248*i
    box(p,x,h/2,z,3.22,h,.248,slate)
    box(p,x,h-.032,z+.019,3.236,.066,.277,i%2?stone:'#756769')
  }
  for(const u of [x-1.59,x+1.59]) {
    for(let i=0;i<=6;i+=2) box(p,u,1.688-.18*i,.58+.248*i,.064,.925,.063,metal)
    for(const y of [2.146,1.73]) rod(p,u,y,.58,u,y-1.08,2.068,.045,metal)
    rod(p,u,2.17,.58,u,1.09,2.068,.017,'#d6a36c')
  }
  // Guard rail beside the lower service entrance
  for(let i=0;i<5;i++) box(p,-9.292,.161+i*.21,.54,2.226,.05,.064,metal)
  for(let i=0;i<3;i++) box(p,-10.41+i*1.11,.524,.54,.063,1.048,.063,metal)
}

function entrance(p) {
  box(p,-7.56,.621,-.617,5.814,1.242,2.15,deep)
  box(p,-7.56,1.214,-.617,5.826,.088,2.165,stone)
  box(p,-7.56,2.302,-1.593,5.81,2.241,.186,'#ed9854',.5)
  for(const x of [-9.88,-8.445,-6.98,-5.565]){
    box(p,x,2.15,-1.223,1.23,1.788,.45,oak)
    for(let i=0;i<4;i++){
      box(p,x,1.563+i*.383,-.95,1.253,.065,.291,'#bb7448')
      for(let j=0;j<5;j++){
        const h=.128+.118*Math.abs(Math.sin(4*i+j))
        box(p,x-.474+.227*j,1.6+i*.383+h/2,-.94,.127,h,.151,[gold,rose,cream,teal][(j+i)%4])
      }
    }
  }
  for(const x of [-8.22,-6.527,-4.824]){
    box(p,x,2.33,.035,.107,2.247,.155,rose)
    box(p,x,2.29,.123,.039,2.213,.025,'#d86238')
  }
  box(p,-6.52,3.174,.042,3.513,.425,.214,rose)
  box(p,-6.52,3.016,.16,3.481,.033,.041,gold,.8)
  for(const x of [-6.68,-6.364]) box(p,x,2.089,.14,.038,.427,.061,gold)
  box(p,-9.34,1.714,-.065,2.051,.88,.417,oak)
  box(p,-9.34,2.181,-.065,2.131,.083,.502,'#ec9764')
  for(let i=0;i<8;i++) box(p,-10.21+i*.244,1.72,.164,.078,.795,.054,'#a36041')
  for(const x of [-10.284,-8.321]){
    box(p,x,1.802,.181,.276,3.604,.451,deep)
    box(p,x,2.071,.418,.209,1.06,.054,metal)
    for(let i=0;i<5;i++) box(p,x,2.436-i*.156,.448,i%2?.162:.104,.031,.016,'#ceaf84')
  }
  for(const x of [-9.68,-8.992,-5.551]) {
    box(p,x,3.106,-.086,.029,.594,.025,metal)
    box(p,x,2.762,-.086,.336,.132,.321,'#d65f32')
    ball(p,x,2.681,-.086,.145,.154,.145,cream,1)
  }
  strand(p,-10.31,3.425,.453,5.407,18,.263)
}

function terrace(p) {
  box(p,-7.579,3.821,-.577,5.818,.801,4.271,deep)
  box(p,-7.579,3.821,1.552,5.819,.795,.083,teal)
  box(p,-7.579,4.192,1.612,5.819,.049,.077,trim)
  lettering(p,"Wolf'ish",-6.24,3.846,1.614,2.23,.381,'#e8b570',.55)
  box(p,-6.24,3.545,1.61,.948,.018,.032,gold,.56)
  // Set the bar behind the rail so its yellow stools read in silhouette.
  box(p,-7.579,5.461,-1.857,5.784,2.486,.19,'#573532')
  for(const y of [4.91,5.58]){
    box(p,-7.579,y,-1.582,5.389,.081,.311,oak)
    for(let i=0;i<17;i++){
      const h=.219+.191*Math.abs(Math.cos(42*i+y))
      box(p,-10.016+.3*i,y+.041+h/2,-1.561,.135,h,.179,[rose,teal,'#e0894d',gold][i%4])
    }
  }
  box(p,-7.579,4.671,-.56,5.535,.91,.458,'#924f33')
  box(p,-7.579,5.159,-.56,5.579,.086,.536,'#ffc377',.5)
  for(let i=0;i<5;i++){
    const u=-9.902+i*1.119
    box(p,u,5.003,.674,.467,.093,.469,gold,.5)
    box(p,u,5.228,.462,.441,.428,.077,'#dc9739',.5)
    for(const side of [-1,1]) {
      box(p,u+.176*side,4.616,.709,.041,.794,.042,'#b7703e').rotation.z=side*.082
      box(p,u+.176*side,4.616,.496,.041,.794,.042,metal)
    }
    box(p,u,4.514,.71,.363,.032,.035,oak)
    box(p,u,6.342,.423,.024,.782,.024,metal)
    box(p,u,5.934,.423,.272,.119,.245,'#d67831')
    ball(p,u,5.842,.423,.136,.166,.136,cream,1)
  }
  for(const x of [-10.394,-4.753]){
    box(p,x,5.521,1.192,.138,2.604,.138,deep)
    for(let i=0;i<4;i++) box(p,x,4.423+.242*i,.454,.038,.037,2.155,metal)
  }
  for(let i=0;i<=8;i++) box(p,-10.407+.704*i,4.779,1.477,.044,1.113,.052,metal)
  for(let i=0;i<4;i++) box(p,-7.58,4.423+.242*i,1.477,5.718,.033,.039,metal)
  box(p,-7.58,5.356,1.445,5.778,.093,.264,trim)
  for(const x of [-9.35,-7.11,-5.99]){
    box(p,x,4.654,.927,.061,.849,.064,metal)
    box(p,x,5.092,.927,.724,.079,.552,oak)
    box(p,x,5.181,.927,.138,.13,.137,'#ed9238')
    ball(p,x,5.287,.927,.074,.123,.074,cream,1)
  }
  strand(p,-8.125,3.357,.603,3.103,11,.284)
  for(const x of [-8.146,-4.97]){
    for(let j=0;j<=6;j++){
      const y=2.164-.18*j, z=.591+.248*j
      box(outdoor(p),x,y,z,.12,.111,.31,j%2?deep:trim).rotation.x=.586
      ball(outdoor(p),x,y-.079,z+.06,.072,.083,.072,j%2?rose:cream,j%2?0:.86)
    }
  }
  for(let j=0;j<3;j++) strand(p,-10.41+j*1.891,6.554,1.468,1.891,7,.247)
}

function upper(p) {
  box(p,-6.75,6.382,-3.95,7.49,12.764,3.87,slate)
  box(p,-3.83,3.394,-.655,1.644,6.788,3.205,teal)
  for(let i=0;i<18;i++)box(p,-3.851,.349+i*.351,.951,1.538,.018,.012,deep)
  // Green end wall, pale glass and the band of windows above the terrace
  box(p,-6.75,9.752,-.337,7.485,6.189,3.431,'#8d7771')
  box(p,-6.75,6.673,-.31,7.492,.186,3.738,slate)
  box(p,-6.75,8.031,1.4,7.327,2.333,.093,'#465573')
  for(let i=0;i<5;i++){
    const x=-9.65+i*1.458
    box(p,x,7.931,1.471,1.377,2.126,.057,i===2?'#bb8059':'#4c6177')
    box(p,x,7.391,1.501,1.362,1.009,.036,i===2?'#a26e56':'#3b475c')
    box(p,x,10.557,1.402,1.143,1.722,.157,metal)
    box(p,x,10.566,1.513,.997,1.596,.086,i===1?'#d29160':'#364264')
    box(p,x,10.519,1.567,.046,1.622,.041,slate)
    box(p,x,9.693,1.551,1.254,.127,.341,stone)
  }
  box(p,-6.75,9.332,1.484,7.47,.114,.311,'#a38a78')
  box(p,-6.75,11.732,1.481,7.47,.152,.293,stone)
  box(outdoor(p),-3.82,.327,1.372,1.592,.654,.771,slate)
  for(let i=0;i<12;i++){
    const x=-4.565+i*.129
    box(outdoor(p),x,.883,1.328+.142*Math.sin(i),.187,.631+.154*Math.sin(2*i),.253,i%2?trim:'#697440').rotation.z=.334*Math.cos(i)
    ball(outdoor(p),x,1.134+.102*Math.cos(i*2),1.506,.073,.083,.073,i%3?gold:rose,.6)
  }
}

export function balcony(root){
  const p=group(root,-3.854,0,3.86)
  p.scale.x=10.84/7.49
  p.userData.dynamic=true
  steps(outdoor(p))
  entrance(p)
  terrace(p)
  upper(p)
  // Red lower entrance beneath the open hospitality terrace.
  box(p,-6.54,2.996,.28,3.63,.763,.224,'#561827')
  lettering(p,"GOOD FLIPPIN'",-6.53,3.112,.41,2.82,.217,'#fc4934',.8)
  lettering(p,'BURGERS',-6.54,2.816,.41,1.73,.222,'#ff7142',.76)
  box(p,-6.52,2.584,.257,3.66,.061,.452,rose)
  for(const x of [-7.9,-7.2,-6.5,-5.8,-5.1])ball(p,x,2.536,.425,.067,.063,.065,cream,.8)
}
