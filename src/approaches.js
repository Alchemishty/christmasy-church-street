import {outdoor} from './foreground.js'
import {string} from './decor.js'
import {group,box,ball,rod} from './kit'
import {lettering} from './letters'

const black='#111320',night='#191f34',blue='#293552',slate='#485979',snow='#7284a0'
const concrete='#797582',cream='#ffdc9f',gold='#ffb64c',red='#c02b34',wine='#74202d'
const wood='#6b4036',fir='#1e443c',leaf='#44634a',brass='#c38347'
const select=(i,colors)=>colors[Math.abs(i)%colors.length]

// Local x runs west, local z points out to the pavement. Endpoints are
// chainage and northing in metres in the reference board's rotated OSM plan.
function frontage(root,west,nw,east,ne,levels,color){
  const w=Math.hypot(east-west,ne-nw),h=levels*3.4+.5
  const p=group(root,11.59-(west+east)/2,0,10.55+(nw+ne)/2)
  p.rotation.y=Math.atan2(ne-nw,east-west)
  p.userData.dynamic=true
  box(p,0,h/2,-2.415,w,h,.17,night)
  for(const s of [-1,1]){
    box(p,s*(w/2-.09),h/2,-1.235,.18,h,2.53,color)
    box(p,s*(w/2-.083),h/2,.036,.162,h,.079,concrete)
  }
  box(p,0,h-.205,-1.174,w,.41,2.66,color)
  box(p,0,h+.009,-1.15,w+.03,.053,2.731,snow)
  box(p,0,h-.382,.135,w,.079,.189,night)
  for(let j=0;j<levels;j++){
    const y=3.4*j
    box(p,0,y+.067,-1.22,w,.134,2.54,slate)
    box(p,0,y+.133,-1.206,w,.023,2.57,j?concrete:'#98796c')
  }
  return [p,w]
}

function strand(p,x,y,z,w,count=16,green=false){
  string(p,x,y,z,w,.27,count,green)
}

function wreath(p,x,y,z,r){
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10,dx=r*Math.cos(a),dy=r*Math.sin(a)
    box(p,x+dx,y+dy,z,.14,.16,.123,i%3?fir:leaf).rotation.z=a+.69
    if(!(i%4))ball(p,x+dx,y+dy,z+.073,.072,.072,.067,gold,.81)
  }
  for(const s of [-1,1]){
    ball(p,x+.091*s,y+r,z+.074,.198,.145,.07,red)
    box(p,x+.08*s,y+r-.1,z+.068,.084,.216,.044,wine).rotation.z=.4*s
  }
  ball(p,x,y+r,z+.113,.111,.125,.087,red)
}

function pendant(p,x,y,z,drop=.42){
  rod(p,x,y,z,x,y-drop,z,.014,black)
  box(p,x,y-drop,z,.18,.111,.18,brass)
  ball(p,x,y-drop-.132,z,.224,.25,.224,cream,1)
}

function entry(p,x,y,w,h,trim=night){
  const left=x-w/2,right=x+w/2
  for(const u of [left,x,right])box(p,u,y+h/2,-.071,.072,h,.12,trim)
  box(p,x,y+h-.016,-.071,w,.115,.12,trim)
  for(const s of [-1,1]){
    box(p,x+w*s*.25,y+.15,-.075,w*.5,.19,.073,trim)
    box(p,x+w*s*.25,y+1.39,-.075,w*.5,.044,.073,brass)
    box(p,x+s*.115,y+1.082,.01,.042,.493,.077,cream)
  }
}

function rail(p,x,y,z,w,n){
  for(let i=0;i<=n;i++)box(p,x+w*(i/n-.5),y+.468,z,.053,.935,.059,black)
  for(const h of [.12,.47,.87])box(p,x,y+h,z,w,.04,.041,black)
  box(p,x,y+.926,z,w+.062,.058,.088,concrete)
}

function star(p,x,y,z,r){
  let prev=[x,y+r,z]
  for(let j=1;j<=10;j++){
    const a=j*Math.PI/5,d=j%2?r*.47:r
    const next=[x+d*Math.sin(a),y+d*Math.cos(a),z]
    rod(p,...prev,...next,.031,gold,.79)
    prev=next
  }
}

// Persian upstairs dining room over the narrow western retail entrance.
// Its deep oxblood parapet and projecting sign follow the panorama.
function ayda(root){
  const [p,w]=frontage(root,32.44,-6.35,38.13,-6.26,2,wine)
  box(p,0,5.218,-2.053,w-.32,3.2,.18,wood)
  box(p,0,6.66,-.069,w,.57,.311,wine)
  for(const x of [-2.49,0,2.49])box(p,x,5.18,-.09,.171,2.61,.29,wine)
  for(const x of [-1.23,1.23]){
    box(p,x,5.37,-1.895,1.02,1.357,.17,brass)
    box(p,x,5.37,-1.788,.906,1.22,.075,wine)
    star(p,x,5.37,-1.73,.365)
    box(p,x,3.89,-1.485,1.836,.7,.513,'#977669')
    box(p,x,4.211,-.992,1.47,.102,.695,wood)
    ball(p,x,4.392,-.989,.18,.29,.18,cream)
    pendant(p,x,6.69,-.697,.633)
  }
  rail(p,0,3.551,.058,w-.32,6)
  box(p,0,4.143,.138,3.804,1.129,.278,'#ac3829')
  box(p,0,4.666,.293,3.765,.035,.091,gold,.8)
  lettering(p,'AYDA',0,4.172,.297,2.577,.554,cream,.71)
  box(p,0,3.146,.055,w,.794,.399,'#a59383')
  lettering(p,'CITY WALK',0,3.156,.273,3.764,.419,night)
  box(p,0,1.472,-2.06,w-.345,2.754,.16,'#ab6241')
  entry(p,0,.137,1.78,2.565)
  for(const s of [-1,1]){
    const x=s*1.794
    box(p,x,1.396,-1.271,1.478,2.454,.446,wood)
    for(let j=0;j<5;j++){
      box(p,x,.38+j*.451,-.908,1.453,.058,.429,brass)
      for(let k=-1;k<=1;k++){
        const u=x+k*.455,v=.49+j*.451
        box(p,u,v,-.809,.405,.161,.249,select(j+k,[night,wine,cream,fir]))
        box(p,u,v+.029,-.68,.133,.054,.015,cream)
      }
    }
    pendant(p,x,2.712,-.38,.18)
  }
  strand(p,-2.675,2.76,.289,5.35,21)
}

// Ribbed white fascia, shopping bag sign, upper stock racks and strings
// of wreaths visible in gallery-Miniso.jpg.
function rack(p,x,y,w,rows){
  box(p,x,y+rows*.222,-1.82,w,rows*.444,.31,'#a56844')
  for(let j=0;j<rows;j++){
    const v=y+.445*j
    box(p,x,v,-1.447,w,.065,.559,'#d89051')
    for(let k=0;k<6;k++){
      const u=x+(k-2.5)*w/6,c=select(k+2*j,[cream,'#d47964',gold,'#689589'])
      if(j===rows-1){
        ball(p,u,v+.213,-1.377,.341,.325,.25,c)
        for(const s of [-1,1])ball(p,u+.106*s,v+.338,-1.373,.116,.119,.115,c)
        for(const s of [-1,1])box(p,u+.063*s,v+.221,-1.244,.033,.043,.025,black)
      }else{
        box(p,u,v+.184,-1.354,w*.135,.298,.299,c)
        box(p,u,v+.26,-1.194,w*.131,.052,.028,cream)
      }
    }
  }
}
function miniso(root){
  const [p,w]=frontage(root,38.54,-5.88,53.33,-6.03,2,slate)
  const x=-2.27,span=9.93
  for(const y of [0,3.4]){
    box(p,x,y+1.69,-2.177,span,3.224,.167,'#bb7549')
    for(const dx of [-3.23,0,3.23]){
      rack(p,x+dx,y+.338,2.743,5)
      pendant(p,x+dx,y+3.399,-.87,.252)
    }
    for(let i=0;i<=4;i++)box(p,x+span*(i/4-.5),y+1.651,-.185,.061,3.234,.081,slate)
  }
  entry(p,x,.14,2.082,2.692,concrete)
  rail(p,x,3.563,-.017,span,8)
  box(p,x,3.501,.082,span,1.423,.377,'#9c979a')
  for(let i=0;i<69;i++)box(p,x+span*(i/69-.493),3.501,.291,.043,1.423,.067,'#b1a6a1')
  box(p,x,3.49,.36,1.535,1.069,.116,red)
  for(const s of [-1,1])box(p,x+s*.238,4.08,.36,.063,.18,.083,red)
  box(p,x,4.152,.36,.522,.064,.082,red)
  lettering(p,'MINISO',x,3.572,.437,1.303,.293,cream,.75)
  for(let i=-3;i<=3;i++)box(p,x+.087*i,3.149+.011*i*i,.435,.093,.039,.034,cream)
  for(const s of [-1,1]){
    wreath(p,x+1.73*s,3.499,.421,.401)
    star(p,x+s*3.32,3.522,.43,.485)
    strand(p,x+(s===1?0:-4.889),2.818,.328,4.889,18)
  }
  // Next bay in the same two-storey envelope has a tall glazed return.
  const u=5.061
  box(p,u,3.307,-1.981,4.197,6.584,.279,'#3a4156')
  for(const s of [-1,1])box(p,u+2.122*s,3.4,-.235,.268,6.8,.518,slate)
  for(let i=0;i<=4;i++)box(p,u+(i-2)*.98,4.986,-.071,.062,2.935,.136,black)
  box(p,u,5.095,-.078,4.217,.056,.109,black)
  entry(p,u,.14,2.256,2.698)
  box(p,u,3.14,.036,4.186,.62,.269,night)
  strand(p,u-2.072,3.511,.19,4.144,13)
  wreath(p,u,2.103,.07,.44)
  for(const s of [-1,1])pendant(p,u+1.52*s,3.207,-.68,.499)
}

// Recessed ribbons of metal framed windows with alternating blinds.
function offices(p,x,y,w,n,floor){
  const pitch=w/n
  box(p,x,y+.355,-.145,w,.71,.439,slate)
  box(p,x,y+.75,.083,w,.114,.212,concrete)
  box(p,x,y+3.217,-.113,w,.366,.459,blue)
  for(let i=0;i<n;i++){
    const u=x+(i+.5)*pitch-w/2
    const lit=(i*7+floor*13)%11<3
    box(p,u,y+1.891,-.261,pitch,2.323,.23,lit?'#89533b':select(i+floor,[night,blue,'#223750']))
    box(p,u,y+2.419,-.109,pitch-.071,.912,.05,lit?'#bd8258':'#34425b')
    box(p,u,y+1.935,-.078,pitch,.062,.081,black)
    box(p,u,y+1.909,-.054,.056,2.277,.076,black)
    if(lit){
      box(p,u,y+2.716,-.071,pitch*.5,.068,.062,cream,.6)
      for(let j=0;j<4;j++)box(p,u,y+2.03+.125*j,-.031,pitch-.04,.035,.057,wood)
    }
    box(p,u-pitch/2,y+1.892,-.018,.117,2.35,.27,slate)
  }
}

function glenand(root){
  const [p,w]=frontage(root,54.317,-5.983,70.102,-6.141,2,blue)
  offices(p,0,3.4,w-.34,10,0)
  box(p,0,6.719,.116,w,.36,.211,night)
  lettering(p,'GLENAND',.233,6.733,.245,2.294,.222,'#dbc4a3')
  for(const x of [-7.694,-2.636,1.957,7.681])box(p,x,1.664,-.421,.22,3.328,1.057,blue)
  box(p,-2.851,3.079,.106,9.7,.786,.231,black)
  lettering(p,'UNDER ARMOUR',-2.84,3.087,.244,4.823,.357,cream,.62)
  box(p,-2.8,1.374,-2.026,9.56,2.747,.337,'#514048')
  entry(p,-2.63,.145,2.056,2.517)
  for(const x of [-6.178,-4.619,-.737,.845]){
    box(p,x,.255,-.828,1.319,.231,.823,night)
    box(p,x,.39,-.828,1.335,.052,.844,slate)
    for(const s of [-1,1]){
      box(p,x+s*.135,.892,-.808,.186,.921,.188,black).rotation.z=s*.044
      box(p,x+s*.151,.503,-.736,.215,.137,.367,cream)
      box(p,x+s*.354,1.544,-.784,.154,.538,.24,red).rotation.z=s*.253
    }
    box(p,x,1.581,-.807,.577,.682,.313,x< -1?red:blue)
    box(p,x,1.701,-.641,.299,.064,.038,cream)
    ball(p,x,2.113,-.816,.361,.43,.368,'#ba9a85')
    pendant(p,x,2.816,-1.196,.169)
  }
  for(const x of [-7.618,-2.816])strand(p,x,2.628,.222,4.7,16,true)
  box(p,4.815,1.79,-1.805,5.458,3.298,.236,'#795044')
  entry(p,4.792,.136,1.787,2.655,wood)
  for(const s of [-1,1]){
    const x=4.818+s*1.811
    for(let i=0;i<7;i++)box(p,x,.317+i*.352,-.931,1.219,.058,.53,wood)
    pendant(p,x,3.314,-.603,.581)
  }
  box(p,4.81,3.116,.072,5.586,.582,.226,wood)
  wreath(p,4.808,2.432,.218,.399)
  strand(p,2.094,3.194,.212,5.376,19)
}

function bank(p,x,w,hdfc){
  const q=group(p,x,0,0)
  q.userData.dynamic=true
  const navy=hdfc?'#283464':'#253f61'
  box(q,0,1.51,-2.061,w,3.019,.215,'#856057')
  // Separate the interior floor from the exterior lip of the landing.
  box(q,0,.228,-.7895,w,.456,1.579,slate)
  box(q,0,.461,-.7965,w,.069,1.593,concrete)
  const landing=outdoor(q)
  box(landing,0,.228,.1505,w,.456,.301,slate)
  box(landing,0,.461,.1575,w,.069,.315,concrete)
  for(let i=0;i<3;i++){
    const h=.15*(3-i)
    box(landing,0,h/2,.469+.287*i,2.56,h,.291,slate)
    box(landing,0,h-.017,.502+.287*i,2.603,.051,.279,concrete)
  }
  for(const s of [-1,1]){
    const u=s*1.249
    rod(landing,u,1.367,.385,u,1.015,1.143,.036,black)
    for(let j=0;j<3;j++)box(landing,u,.87-j*.151,.466+j*.291,.041,.866,.041,black)
    const a=s*w*.309
    box(q,a,1.727,-.697,w*.35,2.45,.577,blue)
    box(q,a,1.717,-.382,w*.335,1.946,.056,'#465476')
    for(let i=0;i<8;i++)box(q,a,1.741+i*.116,-.328,w*.336,.062,.081,'#727785')
    box(q,a,1.332,-.297,w*.34,.086,.077,navy)
    box(q,a,1.647,-.238,.083,2.286,.221,night)
    box(q,a,1.02,-.204,w*.349,.05,.114,brass)
    pendant(q,a,3.091,.136,.25)
  }
  entry(q,0,.49,2.006,2.265)
  box(q,0,3.131,.119,w,.723,.373,navy)
  box(q,0,3.497,.185,w,.054,.492,snow)
  if(hdfc){
    box(q,-2.432,3.134,.338,.517,.519,.048,red)
    box(q,-2.432,3.134,.369,.349,.35,.021,cream)
    box(q,-2.432,3.134,.39,.165,.166,.034,navy)
  }else{
    for(let i=0;i<3;i++)box(q,-2.73+i*.134,3.134,.351,.091,.428,.052,gold).rotation.z=-.31
    box(q,0,2.791,.31,w,.062,.063,gold)
  }
  lettering(q,hdfc?'HDFC BANK':'FEDERAL BANK',.28,3.137,.344,hdfc?4.404:4.958,.371,cream,.53)
  for(const s of [-1,1])strand(q,s>0?0:-w/2,2.764,.353,w/2,14)
  wreath(q,0,2.102,.098,.332)
}

function msr(root){
  const [p,w]=frontage(root,-33.076,-8.447,-11.261,-9.406,5,concrete)
  box(p,w*.5+.029,8.68,-1.238,.062,17.36,2.49,'#50506a')
  for(let j=1;j<5;j++){
    const q=group(p,0,3.4*j,0)
    q.userData.dynamic=true
    offices(q,0,0,w-.319,14,j)
    for(let i=-3;i<=3;i++){
      const x=i*(w-.319)/7
      box(q,x,.389,.089,2.827,.469,.113,'#474054')
      for(let k=0;k<3;k++)box(q,x,.211+.142*k,.149,2.742,.049,.049,'#6d5960')
    }
  }
  for(let j=0;j<8;j++){
    const x=(j/7-.5)*(w-.319)
    box(p,x,10.237,.145,.226,13.748,.414,concrete)
    box(p,x,10.218,.373,.141,13.794,.112,'#9f9491')
  }
  for(const s of [-1,1]){
    const x=s*2.168
    box(p,x,1.768,-.51,.463,3.536,1.566,slate)
    box(p,x,1.702,.309,.297,3.404,.114,concrete)
    box(p,s*10.705,1.788,-.643,.36,3.576,1.727,concrete)
    bank(p,s*6.468,8.092,s<0)
  }
  box(p,0,1.651,-1.989,3.909,3.302,.188,'#704c41')
  entry(p,0,.146,2.441,2.717)
  box(p,0,3.14,.303,4.195,.765,1.415,night)
  box(p,0,3.533,.295,4.246,.038,1.433,slate)
  lettering(p,'MSR WEST PARK',0,3.141,1.036,3.389,.271,cream)
  for(const x of [-1.631,1.631]){
    pendant(p,x,2.747,.259,.336)
    box(outdoor(p),x,.416,.293,.492,.832,.428,wood)
    for(let i=0;i<7;i++)box(outdoor(p),x+(i-3)*.043,1.07,.293,.094,.717,.231,i%2?leaf:fir).rotation.z=(3-i)*.239
  }
}

function boundary(root){
  const court=group(root,45.19,0,1.965)
  court.userData.dynamic=true
  box(court,6.34,5.1,-7.51,13.5,10.2,15.04,night)
  for(let j=0;j<5;j++){
    const x=.865+j*2.59
    box(court,x,5.07,.046,2.56,10.14,.11,j%2?blue:'#30344e')
    for(let i=0;i<3;i++){
      const y=1.61+i*3.22
      box(court,x,y,.121,1.96,2.26,.136,black)
      for(const a of [-1,1])box(court,x+.447*a,y,.205,.821,2.046,.106,(j+i)%3?slate:'#935940')
      box(court,x,y-.037,.302,1.94,.088,.121,black)
      box(court,x,y-1.152,.263,2.06,.154,.282,snow)
    }
  }
  strand(court,-.3,3.232,.391,6.14,22)
  // Limit the western view with an unlettered garden boundary where the
  // commercial frontage ends. Its construction is inferred.
  for(let j=0;j<4;j++){
    const p=group(root,50.79+j*10.4,0,5.094)
    p.userData.dynamic=true
    box(p,0,1.043,0,10.401,2.086,.425,slate)
    box(p,0,2.087,0,10.401,.189,.528,concrete)
    box(p,0,.227,.194,10.401,.448,.184,blue)
    for(let i=0;i<4;i++){
      const x=-5.2+i*2.6
      box(p,x,1.139,0,.274,2.278,.606,blue)
      box(p,x,2.267,0,.397,.148,.713,snow)
      for(let k=0;k<5;k++){
        const u=x+.293+k*.526
        const y=2.29+.491*Math.sin(6*j+4*i+k)
        box(p,u,y,-.689+.012*k,.663,.905,.949,k%2?fir:'#192e32').rotation.z=k*.37
      }
    }
    strand(p,-5.19,2.139,.34,5.187,17)
    strand(p,0,2.139,.34,5.187,17)
  }
}

export function approaches(root){
  ayda(root)
  miniso(root)
  glenand(root)
  msr(root)
  boundary(root)
}
