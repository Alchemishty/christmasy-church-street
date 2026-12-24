import {outdoor} from './foreground.js'
import {box, ball, group, rod} from './kit'
import {lettering} from './letters'

const iron='#171724', coal='#2c2630', bronze='#805042', walnut='#633730', cedar='#aa5f38'
const cherry='#9c2528', red='#dd4632', fir='#224031', leaf='#496044', bark='#412628'
const brass='#dc9251', amber='#ffbc64', ivory='#ffdda0', milk='#fff2c8', steel='#b5a99b'
const section=(p,x=0,z=0)=>{
  const s=group(p,x,0,z)
  s.userData.dynamic=true
  return s
}

function disc(p,x,y,z,r,h,color,glow=0){
  return rod(p,x,y,z,x,y+h,z,r,color,glow)
}

// Glazed cups. Leave a coffee-coloured centre visible from the pavement.
function cup(p,x,y,z,color,scale=1){
  const c=group(p,x,y,z)
  c.scale.setScalar(scale)
  disc(c,0,0,0,.172,.022,ivory,.5)
  disc(c,0,.023,0,.104,.135,color)
  disc(c,0,.158,0,.112,.02,milk,.72)
  disc(c,0,.179,0,.091,.008,bark)
  box(c,.131,.104,0,.114,.09,.033,color)
  box(c,.143,.104,.006,.047,.044,.041,bark)
  box(c,0,.191,0,.091,.009,.038,ivory,.52).rotation.y=.4
}

function menu(p,x,y,z,title,width){
  box(p,x,y,z,width,.824,.071,cedar)
  box(p,x,y,z+.042,width-.081,.745,.032,'#263133')
  lettering(p,title,x,y+.207,z+.068,width*.68,.184,ivory)
  for(let i=0;i<3;i++){
    const w=width*(.41+.078*(i%2))
    box(p,x-width*.38+w/2,y-.011-i*.119,z+.069,w,.035,.019,steel,.5)
    box(p,x+.31*width,y-.011-i*.119,z+.069,.124,.046,.019,brass,.55)
  }
}

function pendant(p,x,z,base){
  disc(p,x,base+.191,z,.019,3.54-base-.191,coal)
  disc(p,x,base+.153,z,.105,.103,brass)
  disc(p,x,base+.05,z,.182,.113,walnut)
  disc(p,x,base,z,.219,.052,bronze)
  disc(p,x,base-.037,z,.196,.038,amber,.85)
  ball(p,x,base-.068,z,.157,.15,.157,milk,1)
}

function garland(p,x,z,w){
  const n=Math.ceil(w*7)
  for(let i=0;i<=n;i++){
    const t=i/n,y=3.424-.257*4*t*(1-t)
    box(p,x+t*w,y,z,.219,.174+(i%3)*.021,.163,[fir,leaf,fir][i%3]).rotation.z=t*2-.84
    if(i%2===0)box(p,x+t*w,y-.069,z+.091,.052,.066,.051,i%4?milk:amber,1)
    if(i%6===3)ball(p,x+t*w,y-.103,z+.07,.13,.139,.13,red)
  }
  box(p,x,3.356,z+.12,.413,.148,.074,cherry).rotation.z=.144
  for(const s of [-1,1])box(p,x+.087*s,3.26,z+.105,.089,.279,.042,red).rotation.z=.53*s
  box(p,x,3.371,z+.172,.114,.128,.08,red)
}

function grinder(p,x){
  const g=group(p,x,1.044,-.54)
  box(g,0,.039,0,.369,.078,.465,coal)
  box(g,0,.326,-.096,.232,.548,.21,bark)
  disc(g,0,.403,.014,.17,.232,iron)
  disc(g,0,.466,.014,.174,.054,brass)
  disc(g,0,.641,.012,.135,.086,bronze)
  disc(g,0,.73,.012,.181,.265,bark)
  box(g,.084,.86,.157,.058,.234,.022,brass,.5)
  disc(g,0,.996,.012,.193,.052,coal)
  box(g,0,.385,.15,.137,.136,.119,steel)
  disc(g,0,.084,.119,.087,.169,steel)
}

function espresso(p){
  const machine=group(p,.63,1.043,-.65)
  box(machine,0,.289,0,1.22,.562,.379,cherry)
  box(machine,0,.561,.079,1.34,.309,.544,red)
  box(machine,0,.525,.358,1.323,.184,.039,walnut)
  box(machine,0,.049,.22,1.342,.096,.53,bronze)
  box(machine,0,.105,.327,1.261,.038,.305,steel,.5)
  box(machine,0,.127,.326,1.151,.013,.204,coal)
  for(const s of [-1,1]){
    box(machine,s*.608,.342,.191,.107,.592,.461,cherry)
    box(machine,s*.608,.343,.424,.062,.571,.028,ivory,.6)
    box(machine,s*.556,.745,.097,.039,.085,.451,bronze)
    box(machine,s*.279,.405,.293,.22,.116,.151,steel)
    box(machine,s*.279,.323,.319,.061,.071,.066,iron)
    rod(machine,s*.274,.382,.321,s*.469,.376,.596,.033,coal)
    for(let k=0;k<3;k++)box(machine,s*(.212+k*.104),.526,.385,.067,.064,.023,k?amber:milk,.97)
    cup(machine,s*.273,.142,.325,milk,.664)
  }
  // Pressure dial and a little rail of warming demitasses.
  rod(machine,0,.537,.358,0,.537,.395,.117,brass)
  rod(machine,0,.537,.39,0,.537,.405,.088,milk,.6)
  box(machine,.014,.55,.416,.021,.082,.021,coal).rotation.z=-.58
  for(let i=0;i<4;i++)disc(machine,-.381+i*.251,.719,.053,.092,.115,ivory,.5)
  box(machine,0,.78,.275,1.12,.029,.035,steel)
}

function bag(p,x,y,z,color){
  box(p,x,y+.167,z,.232,.326,.187,color)
  box(p,x,y+.34,z,.246,.071,.097,color)
  box(p,x,y+.384,z,.255,.033,.075,bark)
  box(p,x,y+.195,z+.102,.147,.146,.021,ivory,.52)
  box(p,x,y+.195,z+.121,.069,.071,.02,walnut).rotation.z=.71
}

function counter(p,x,w){
  box(p,x,.479,-.59,w,.958,1.158,walnut)
  const n=Math.round(w/.19)
  for(let i=0;i<n;i++){
    box(p,x-w/2+(i+.5)*w/n,.501,.008,w/n-.019,.718,.058,i%3?cedar:bronze)
  }
  box(p,x,.082,.027,w,.164,.097,bark)
  box(p,x,.887,.028,w,.096,.097,brass)
  box(p,x,.985,-.56,w+.033,.115,1.376,'#df9e64',.51)
  box(p,x,.996,.128,w,.039,.029,milk,1)
}

function bar(root){
  const p=section(root)
  box(p,1.97,1.766,-1.63,5.96,3.528,.093,'#f9ad61',.52)
  // Warm raked timber lining and the illuminated spice shelf.
  for(let j=0;j<13;j++)box(p,-.94+.469*j,1.96,-1.571,.026,2.799,.037,'#ce723d')
  box(p,1.922,1.135,-1.357,5.996,.099,.433,brass)
  box(p,1.922,2.65,-1.357,5.996,.099,.433,ivory,.55)
  box(p,1.922,2.58,-1.203,5.996,.038,.043,milk,1)
  menu(p,-.426,2.082,-1.276,'BREW',1.033)
  menu(p,.844,2.082,-1.276,'COFFEE',1.381)
  menu(p,2.132,2.082,-1.276,'CAKE',1.038)
  for(let i=0;i<9;i++)bag(p,2.35+.292*i,1.187,-1.345,[cedar,cherry,fir][i%3])
  for(const x of [-.737,1.164,2.754,4.414])pendant(p,x,-.269,2.72)
  counter(p,1.10,4.30)
  grinder(p,-.447)
  espresso(p)
  // Pick-up ledge in front of the machine.
  cup(p,.44,1.044,-.035,cherry,1.13)
  cup(p,.928,1.044,-.064,fir,1.01)
  for(let i=0;i<3;i++)bag(p,1.577+i*.273,1.046,-.761,[cherry,cedar,fir][i])
  for(const [i,h] of [.27,.36,.44].entries()){
    disc(p,2.464+.24*i,1.045,-.674,.099,h,walnut)
    disc(p,2.464+.24*i,1.045+h,-.674,.113,.065,amber)
  }
  // Two rising curls of steam, each batched on its own small pivot.
  const steam=[.44,.928].map((x,i)=>{
    const cloud=group(p,x,1.261,-.044)
    cloud.userData.dynamic=cloud.userData.moving=true
    for(let j=0;j<4;j++){
      box(cloud,.025*Math.sin(j*2+i),.044+j*.066,.001*j,.039,.076,.029,milk,.83).rotation.z=.46*(j%2?1:-1)
    }
    return cloud
  })
  return t=>steam.forEach((c,i)=>{
    c.position.x=(i?.928:.44)+.026*Math.sin(t*2.7+i)
    c.scale.y=.78+.23*Math.sin(t*2+i*2.8)
    c.rotation.z=.171*Math.sin(t*2.35+i)
  })
}

function cakes(root){
  const p=section(root,-2.151)
  counter(p,0,2.14)
  box(p,0,1.554,-.803,2.13,1.018,.095,bronze,.5)
  for(const x of [-1.014,1.014])box(p,x,1.55,.041,.043,1.028,.057,bronze)
  for(let i=0;i<3;i++){
    const y=1.066+.47*i
    box(p,0,y,-.339,2.109,.063,.837,'#c78346',.53)
    box(p,0,y-.044,.031,2.109,.031,.041,amber,.65)
    if(i===2)break
    for(let j=0;j<4;j++){
      const x=-.751+.491*j
      disc(p,x,y+.035,-.28,.216,.025,steel,.5)
      if(i===0){
        disc(p,x,y+.062,-.28,.173,.194,j%2?bark:cedar)
        disc(p,x,y+.129,-.28,.176,.04,ivory)
        disc(p,x,y+.253,-.28,.182,.04,j%2?ivory:walnut,.5)
        ball(p,x,y+.314,-.28,.086,.089,.086,red)
      }else{
        for(const k of [-1,0,1])box(p,x+.087*k,y+.126,-.294,.112,.124,.224-.05*Math.abs(k),k?amber:cedar).rotation.y=-.42*k
      }
    }
  }
  for(const x of [-1.021,1.021])box(p,x,1.55,.09,.073,1.044,.078,bark)
  menu(p,-.028,2.352,-1.075,'CAKE',1.178)
  pendant(p,-.647,-.275,2.754)
}

function chair(p,x,z,turn){
  const c=group(p,x,0,z)
  c.rotation.y=turn
  box(c,0,.451,0,.477,.067,.466,cedar)
  for(const s of [-1,1]){
    box(c,.19*s,.234,.181,.044,.45,.044,coal)
    box(c,.19*s,.442,-.197,.044,.882,.044,coal)
  }
  for(const h of [.688,.839])box(c,0,h,-.2,.491,.106,.045,cedar)
}

function table(p,x,z,axis,inside=false){
  const t=group(p,x,inside?.063:0,z)
  t.rotation.y=axis
  disc(t,0,.026,0,.285,.044,coal)
  disc(t,0,.05,0,.055,.711,iron)
  disc(t,0,.756,0,.461,.078,inside?brass:bronze)
  disc(t,0,.83,0,.465,.027,inside?ivory:cedar)
  for(const s of [-1,1])chair(t,0,.693*s,s<0?0:Math.PI)
  cup(t,.071,.858,.23,ivory,.72)
  disc(t,-.203,.862,-.063,.061,.119,walnut)
  ball(t,-.203,1.012,-.063,.067,.121,.073,amber,1)
}

function entry(root){
  const p=section(root)
  box(p,-4,1.793,-2.141,5.995,3.486,.17,bronze)
  box(p,-4.025,.036,-1.074,5.946,.072,2.133,brass)
  for(const x of [-6.92,-6.21,-5.5,-4.79,-4.08,-3.37,-2.66,-1.95,-1.24])box(p,x,.073,-1.098,.016,.015,2.087,walnut)
  box(p,-5.769,.438,-1.694,2.263,.697,.59,cherry)
  box(p,-5.769,.905,-1.918,2.263,.644,.164,walnut)
  box(p,-5.811,1.933,-2.015,2.248,1.19,.134,walnut)
  for(let i=0;i<3;i++){
    const y=1.44+i*.402
    box(p,-5.811,y,-1.836,2.255,.052,.335,cedar)
    for(let k=0;k<7;k++){
      const t=group(p,-6.693+k*.29,y+.031,-1.797)
      t.scale.setScalar(.792)
      bag(t,0,0,0,[cherry,leaf,brass][(k+i)%3])
    }
  }
  table(p,-5.954,-.852,Math.PI/2,true)
  pendant(p,-5.724,-.514,2.259)
  pendant(p,-3.975,-1.194,2.352)
  box(p,-3.416,1.629,-2.001,1.524,2.96,.036,'#d5854d',.5)
  menu(p,-3.54,1.968,-1.943,'COFFEE',1.22)
  box(outdoor(p),-4.079,.047,.104,1.686,.092,.311,bronze)
  box(outdoor(p),-4.079,.016,.694,1.517,.03,.876,coal)
  for(const s of [-1,1]){
    box(outdoor(p),-4.079,.033,.694+.36*s,1.369,.009,.024,cedar)
    box(outdoor(p),-4.079+.683*s,.033,.694,.024,.009,.73,cedar)
  }
  const door=group(p,-4.954,.074,0)
  door.rotation.y=1.16
  for(const x of [.022,1.082])box(door,x,1.38,0,.075,2.76,.114,bark)
  for(const h of [.13,.728,2.688])box(door,.551,h,0,1.1,.097,.114,bark)
  box(door,.551,.398,0,1.107,.548,.096,walnut)
  box(door,.551,.398,.062,.886,.384,.038,bark)
  disc(door,.972,.916,.093,.027,.404,amber)
  for(const s of [-1,1])rod(p,-4.099+.336*s,3.452,.057,-4.099+.336*s,2.689,.057,.012,brass)
  box(p,-4.099,2.563,.048,.991,.423,.102,bark)
  lettering(p,'OPEN',-4.099,2.57,.115,.789,.215,amber,1)
}

function canopy(p,x,z,folded){
  const top=folded?2.52:2.655
  disc(p,x,.09,z,.027,top,coal)
  disc(p,x,top,z,.051,.112,bronze)
  if(folded){
    for(let i=-2;i<=2;i++)box(p,x+.046*i,top-.573,z,.06,1.164,.191,i%2?bronze:brass).rotation.z=i*.058
    disc(p,x,top-.727,z,.145,.092,bark)
    return
  }
  // Clone a seven-sided cylinder so only this canvas receives a taper.
  const shade=disc(p,x,top-.406,z,1.16,.412,'#b48a65')
  const g=shade.geometry=shade.geometry.clone(), pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    if(pos.getY(i)>0){
      pos.setX(i,pos.getX(i)*.051)
      pos.setZ(i,pos.getZ(i)*.051)
    }
  }
  g.computeVertexNormals()
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7, x1=x+1.166*Math.sin(a),z1=z+1.166*Math.cos(a)
    rod(p,x,top+.015,z,x1,top-.384,z1,.018,bronze)
    box(p,x1,top-.467,z1,.043,.138,.04,brass)
    ball(p,x1,top-.544,z1,.043,.059,.04,amber,.8)
  }
  disc(p,x,top-.524,z,1.158,.124,bronze)
}

function terrace(root){
  const left=section(root)
  table(left,-5.873,1.755,.129)
  canopy(left,-5.873,1.755,false)
  table(left,-2.344,1.789,.287)
  const right=section(root)
  table(right,3.861,2.745,Math.PI*.5)

  for(const [p,x,w] of [[left,-5.91,2.101],[left,-2.279,1.895],[right,3.762,2.382]]){
    const z=3.36
    const u=x+w*.37
    box(p,u,.285,z+.199,.531,.57,.436,bark)
    box(p,u,.558,z+.199,.595,.108,.496,bronze)
    for(let j=0;j<11;j++){
      const h=.27+.283*Math.abs(Math.sin(j*7))
      box(p,u+.202*Math.sin(j*1.69),.582+h/2,z+.18+.118*Math.cos(j),.089,h,.095,j%2?leaf:fir).rotation.z=Math.sin(j)*.61
    }
    for(const h of [.186,.688,.852])box(p,x,h,z,w,.056,.054,iron)
    for(let i=0;i<=8;i++){
      const u=x+(i/8-.5)*w,k=i%4===0
      box(p,u,.442,z,k?.071:.031,.883,.056,iron)
      if(k)box(p,u,.912,z,.092,.081,.094,bronze)
      const y=.836-.17*Math.abs(Math.sin(i*Math.PI/4))
      box(p,u,y,z+.047,.094,.104,.073,i%2?leaf:fir)
      if(i%2===0)box(p,u,y-.034,z+.089,.044,.051,.046,amber,1)
    }
  }
}

export function cafe(root){
  const p=section(root)
  box(p,-1,3.471,-.033,12,.151,.29,bark)
  box(p,-1,3.279,-.023,12,.057,.125,bronze)
  for(const x of [-6.902,-4.969,-3.213,-1.075,3.286,4.897]){
    box(p,x,1.738,.009,.163,3.476,.21,coal)
    box(p,x,1.728,.117,.095,3.435,.033,walnut)
    box(p,x,.182,.059,.208,.364,.259,bark)
    box(p,x,.367,.072,.219,.046,.231,bronze)
  }
  for(const [x,w] of [[-6.85,1.878],[-4.94,1.713],[-3.204,2.103],[-1.074,2.172],[1.114,2.143],[3.297,1.576]]){
    garland(p,x,.214,w)
    if(x<-5||x>3){
      box(p,x+w/2,.428,.018,w,.856,.155,bark)
      box(p,x+w/2,.87,.051,w,.092,.232,bronze)
      box(p,x+w/2,1.958,-.046,.063,2.374,.115,coal)
    }
  }
  entry(root)
  cakes(root)
  terrace(outdoor(root))
  return bar(root)
}
