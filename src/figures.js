import {outdoor} from './foreground.js'
import {box,ball,rod,group} from './kit.js'

const iron='#17182a', brass='#c37b39', berry='#b62124', wine='#751321',
  gold='#ffbe58', cream='#ffe6ac', white='#fff8e4'
const {sin,cos,PI}=Math
function pivot(...args){
  const p=group(...args)
  p.userData.dynamic=p.userData.moving=true
  return p
}

// Flared silhouettes, using the same seven flat faces as the metalwork.
function taper(p,y,h,bottom,top,color,glow){
  const m=rod(p,0,y,0,0,y+h,0,bottom,color,glow)
  const g=m.geometry=m.geometry.clone(), pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    if(pos.getY(i)>0){
      pos.setX(i,pos.getX(i)*top/bottom)
      pos.setZ(i,pos.getZ(i)*top/bottom)
    }
  }
  g.computeVertexNormals()
  return m
}

function streetlamp(root){
  const post=group(root,-3,0,3.6)
  taper(post,0,.34,.144,.104,iron)
  taper(post,.31,2.3,.062,.041,iron)
  for(const [h,r,c] of [[.05,.141,iron],[.27,.12,iron],[.305,.108,'#49516a'],[.4,.086,iron],[2.13,.077,brass],[2.47,.077,iron],[2.54,.132,brass]]){
    taper(post,h,.043,r,r,c)
  }
  taper(post,2.31,.19,.07,.11,iron)
  taper(post,2.49,.062,.14,.099,iron)
  taper(post,2.55,.084,.119,.196,iron)
  taper(post,2.63,.035,.189,.17,iron)
  const bulb=pivot(post,0,2.8,0)
  taper(bulb,-.168,.312,.138,.184,white,1)
  taper(bulb,-.169,.082,.129,.139,gold,.75)
  for(let i=0;i<5;i++){
    const a=i*2*PI/5
    rod(post,.151*cos(a),2.62,.151*sin(a),.2*cos(a),2.962,.2*sin(a),.022,iron)
  }
  taper(post,2.907,.097,.206,.248,iron)
  taper(post,2.99,.165,.262,.049,'#17192c')
  taper(post,3.045,.117,.211,.059,'#414d69')
  ball(post,0,3.19,0,.098,.133,.098,iron)
  const holly=group(post,0,2.132,0)
  holly.rotation.y=.5
  for(let i=0;i<14;i++){
    const a=i*PI/7,x=.193*sin(a),y=.196*cos(a)
    ball(holly,x,y,.092,.151,.163,.163,i%2?'#253638':'#14302e')
    if(y>.02)ball(holly,x,y+.064,.095,.137,.077,.138,'#d99b66')
    if(i%3===1)ball(holly,x,y,.175,.059,.052,.056,berry)
  }
  for(const s of [-1,1]){
    ball(holly,s*.093,.04,.2,.171,.124,.091,berry).rotation.z=s*.32
    box(holly,s*.074,-.098,.2,.091,.21,.045,wine).rotation.z=s*.56
  }
  ball(holly,0,.019,.24,.099,.089,.071,'#c63422')
  return t=>{
    const scale=1+.022*sin(8*t)
    bulb.scale.set(scale,1,scale)
  }
}

function present(p,x,z,w,h,wrap,ribbon,rotation){
  const gift=group(p,x,0,z)
  gift.rotation.y=rotation
  box(gift,0,h/2,0,w,h,w*.77,wrap)
  box(gift,0,h-.032,0,w+.012,.061,w*.77+.014,wrap)
  box(gift,0,h/2,0,.064,h+.01,w*.77+.02,ribbon)
  box(gift,0,h/2,0,w+.025,h+.012,.051,ribbon)
  for(const s of [-1,1]) ball(gift,.046*s,h+.039,0,.12,.062,.068,ribbon).rotation.z=.59*s
}

function fir(root){
  const tree=group(root,3.6,0,1.3)
  tree.scale.set(1.06,1.17,1.06)
  taper(tree,0,.35,.17,.17,brass)
  const bulbs=[pivot(tree),pivot(tree),pivot(tree)]
  for(let i=0;i<5;i++){
    const y=.33+i*.347,r=.818-.113*i
    taper(tree,y,.76,r*.9,.066,'#204034')
    const count=15-i*2
    for(let j=0;j<count;j++){
      const angle=(j+i*.32)*2*PI/count
      const branch=group(tree,0,y,0)
      branch.rotation.y=angle
      const end=r*(.91+.052*cos(8*j+i)), lift=.038*sin(j*5+i)
      ball(branch,0,.11+lift,r*.68,.285-.026*i,.26,r*.685,
        ['#37593e','#346043','#537345'][(j+i)%3]).rotation.x=.49
      if(j%3!==2){
        const c=[berry,gold,'#d52f1e','#e78a32'][(j+i)%4]
        ball(branch,0,.021+lift,end,.11,.124,.11,c,.5)
        ball(branch,.023,.056+lift,end+.055,.032,.031,.03,cream,.7)
      }
      const a=angle+PI/count
      const by=y+.093+.095*sin(3*a+i)
      const bx=sin(a)*r,bz=cos(a)*r
      box(bulbs[(i+j)%3],bx,by,bz,.041,.044,.043,j%3===1?gold:white,1)
      for(let k=0;k<4;k++){
        const turn=angle+k*.11
        const radius=r*(.92-.056*k)
        const height=y+.19+.05*k+.056*sin(9*turn)
        const size=.028+.008*cos(j*2+i)
        box(bulbs[(j+k)%3],sin(turn)*radius,height,cos(turn)*radius,
          size,size,size,k%3?gold:cream,.85)
      }
      box(branch,0,.123+.095*sin(3*angle+i),end,.031,.034,.033,gold,.8)
      const next=angle+2*PI/count
      rod(branch,0,.12+.095*sin(3*angle+i),end,
        sin(next-angle)*r,.12+.095*sin(3*next+i),cos(next-angle)*r,.016,brass,.5)
    }
  }
  rod(tree,0,2.36,0,0,2.35,.28,.024,brass)
  const star=pivot(tree,0,2.35,.28)
  star.rotation.y=.52
  star.rotation.x=-.28
  for(let i=0;i<5;i++){
    const point=group(star)
    point.rotation.z=i*2*PI/5
    taper(point,.048,.216,.093,.004,gold,1)
  }
  ball(star,0,0,.019,.187,.187,.136,white,1)
  present(tree,-.73,.315,.45,.365,berry,gold,.13)
  present(tree,-.41,.52,.264,.224,gold,berry,-.3)
  present(tree,.59,.519,.338,.298,'#b3211c',cream,.33)
  present(tree,.943,.262,.421,.452,'#ffac4d',berry,-.12)
  present(tree,.094,.481,.321,.165,'#2a5a53',gold,-.07)
  return t=>{
    star.rotation.z=.046*sin(t*1.67)
    for(let i=0;i<3;i++){
      const pulse=sin((t*2.8)+i*PI*2/3)
      const scale=.982+.037*pulse
      bulbs[i].scale.set(scale,1,scale)
    }
  }
}

export function figures(row){
  const root=outdoor(row)
  const lamp=streetlamp(root),tree=fir(root)
  return t=>{
    lamp(t)
    tree(t)
  }
}
