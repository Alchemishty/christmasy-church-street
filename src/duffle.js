import {box,ball,rod,group} from './kit.js'
import {cut,joint} from './tailor.js'

const wine='#7c1329',red='#d4212b',berry='#ba1728',pine='#245644',fir='#152f2b'
const ink='#131321',hair='#231b25',cream='#ffe5aa',honey='#eaa561'
const {sin,cos,PI}=Math

function knit(head){
  const hat=joint(head,0,.267,.014)
  hat.rotation.set(.057,0,-.108)
  cut(hat,pine,[[.04,.238,.228],[.144,.242,.232],[.217,.207,.201,.015],[.265,.123,.134,.051],[.276,.056,.074,.071]])
  cut(hat,fir,[[.022,.229,.227],[.034,.26,.249],[.138,.254,.239],[.144,.242,.228]])
  cut(hat,'#ffdb84',[[.064,.263,.251],[.097,.262,.248]])
  for(let i=0;i<18;i++){
    const a=i*PI/9
    box(hat,.252*sin(a),.122,.237*cos(a),.032,.033,.024,'#43654d').rotation.y=a
  }
  box(hat,.097,.093,-.233,.08,.092,.022,'#9e562f').rotation.y=-.36
  box(hat,.097,.095,-.247,.046,.04,.024,cream).rotation.y=-.36
  const pom=joint(hat,0,.259,.065)
  ball(pom,0,.06,.025,.175,.164,.178,cream)
  ball(pom,.021,.105,.026,.135,.094,.128,'#fff1ca')
  return pom
}

function portrait(jacket){
  const head=joint(jacket,0,.644,-.029)
  cut(head,'#ffb977',[[.003,.124,.141,-.04],[.076,.184,.185,-.037],[.17,.218,.209,-.019],[.292,.221,.21],[.351,.168,.164]])
  const eyes=joint(head,0,.164,-.008)
  for(const s of [-1,1]){
    const cheek=group(head,.131*s,.113,-.191)
    cheek.rotation.y=-s*.63
    ball(cheek,0,0,0,.083,.048,.036,'#d07146')
    box(eyes,.108*s,0,-.205,.038,.059,.034,ink).rotation.y=-.52*s
    box(head,.105*s,.216,-.208,.064,.017,.026,hair).rotation.y=-.48*s
    ball(head,.218*s,.137,.002,.076,.113,.078,'#e89255')
    // Temple locks emerge from beneath the ribbed brim.
    ball(head,s*.196,.231,-.069,.078,.172,.099,hair).rotation.x=.34
  }
  ball(head,0,.129,-.229,.073,.066,.054,'#ffbf7b')
  box(head,0,.073,-.216,.067,.016,.021,'#8c4435')
  cut(head,ink,[[.065,.163,.091,.124],[.111,.217,.127,.105],[.225,.239,.172,.059],[.311,.229,.197,.024]])
  for(let i=-2;i<3;i++){
    ball(head,i*.08,.119+.016*cos(i*2),.195-.015*i*i,.118,.117,.076,i%2?ink:hair)
  }
  for(let i=-1;i<=1;i++)ball(head,-.062+i*.063,.279-.01*i,-.178,.085,.078,.088,hair).rotation.z=-.44
  return {head,eyes,pom:knit(head)}
}

function arm(jacket,s){
  const sleeve=joint(jacket,.263*s,.496,0)
  cut(sleeve,red,[[-.316,.099,.105,.017],[-.271,.117,.119,.012],[-.207,.101,.118],[-.06,.125,.131],[.024,.12,.116],[.093,.058,.069]])
  const elbow=joint(sleeve,0,-.276,.015)
  cut(elbow,berry,[[-.253,.092,.093],[-.16,.11,.111],[-.102,.118,.117],[-.065,.106,.108],[.024,.108,.104]])
  cut(elbow,wine,[[-.24,.109,.106],[-.179,.11,.114]])
  cut(elbow,cream,[[-.258,.105,.102],[-.224,.109,.108]])
  cut(elbow,'#23324a',[[-.297,.084,.087],[-.255,.094,.095]])
  cut(elbow,'#182138',[[-.426,.046,.048,-.033],[-.394,.079,.097,-.022],[-.326,.089,.103],[-.281,.071,.08]])
  ball(elbow,-s*.062,-.331,-.074,.085,.123,.082,'#263352')
  return {sleeve,elbow,s}
}
function satchel(jacket){
  const hide='#683529',edge='#b87340'
  // Crossbody webbing wraps around the left shoulder and clears the scarf.
  const route=[[-.194,.488,-.16],[-.213,.578,-.092],[-.21,.596,.035],[-.193,.507,.159],[-.103,.428,.204],[.026,.335,.215],[.088,.201,.215],[.121,.115,.286]]
  for(let i=1;i<route.length;i++){
    rod(jacket,...route[i-1],...route[i],.036,hide)
    if(i>3)rod(jacket,...route[i-1].map((x,j)=>j===2?x+.031:x),...route[i].map((x,j)=>j===2?x+.031:x),.011,edge)
  }
  for(const [a,b] of [[[-.194,.488,-.16],[-.025,.362,-.213]],[[-.025,.362,-.213],[.142,.268,-.179]],[[.142,.268,-.179],[.274,.182,-.144]],[[.274,.182,-.144],[.295,.146,.086]],[[.295,.146,.086],[.276,.115,.234]]])rod(jacket,...a,...b,.031,hide)
  const bag=joint(jacket,.121,.115,.286)
  bag.rotation.y=.32
  box(bag,0,-.136,0,.325,.253,.152,'#42232a')
  box(bag,0,-.137,.022,.3,.229,.154,'#995132')
  box(bag,0,-.062,.041,.328,.127,.167,edge)
  box(bag,0,-.095,.123,.325,.044,.022,'#cd8650')
  box(bag,0,-.155,.119,.074,.111,.032,hide)
  box(bag,0,-.136,.142,.072,.074,.029,'#ffca6e')
  for(const s of [-1,1]){
    box(bag,s*.165,-.145,.006,.022,.217,.134,hide)
    box(bag,s*.172,-.091,.018,.028,.089,.148,edge)
    box(bag,s*.189,-.101,.022,.021,.048,.042,'#ffcb75')
  }
  return bag
}
export function shopper(root){
  const body=joint(root),jacket=joint(body,0,.765,0)
  const hem=joint(jacket)
  // Flared lower panels overlap the fitted waist even at full sway.
  cut(hem,wine,[[-.088,.337,.286,.009],[-.064,.346,.291,.009],[-.021,.338,.281,.006]])
  cut(hem,berry,[[-.047,.347,.295,.008],[.024,.335,.271],[.121,.284,.214]])
  cut(jacket,red,[[.019,.336,.268],[.075,.318,.246],[.199,.261,.197],[.316,.264,.208],[.454,.301,.216],[.53,.309,.194],[.594,.179,.153]])
  box(jacket,0,.233,-.218,.061,.457,.054,wine).rotation.x=.059
  for(const y of [.077,.198,.322,.438]){
    const z=y<.11?-.258:-.229
    box(jacket,0,y,z,.178,.031,.035,'#63202a')
    rod(jacket,-.044,y,z-.032,.044,y+.009,z-.032,.019,'#ffcd79')
  }
  box(hem,0,-.008,.29,.028,.093,.025,wine)
  for(const s of [-1,1]){
    const pocket=group(jacket,s*.196,.088,-.193)
    pocket.rotation.y=-s*.61
    box(pocket,0,0,0,.137,.158,.047,berry)
    box(pocket,0,.058,-.026,.155,.054,.04,wine).rotation.z=.14*s
    ball(pocket,0,.051,-.049,.031,.031,.019,honey)
  }
  const arms=[arm(jacket,-1),arm(jacket,1)]
  const bag=satchel(jacket)
  const collar=group(jacket,0,.604,-.01)
  cut(collar,honey,[[-.068,.251,.212],[-.006,.299,.266],[.06,.272,.256]])
  cut(collar,cream,[[-.018,.294,.269],[.052,.303,.27],[.097,.248,.233]]).rotation.z=-.1
  const scarf=joint(collar,-.158,.014,.185)
  ball(scarf,0,0,.014,.195,.165,.186,cream)
  box(scarf,0,-.132,.045,.175,.314,.074,'#ffcf88')
  const fringe=joint(scarf,0,-.278,.044)
  box(fringe,0,-.143,0,.183,.303,.066,cream)
  box(fringe,0,-.209,0,.187,.056,.071,pine)
  for(let i=-2;i<=2;i++)box(fringe,i*.036,-.31,.001,.023,.083+.018*sin(i),.046,cream)
  return {body,jacket,hem,scarf,fringe,bag,arms,...portrait(jacket)}
}
