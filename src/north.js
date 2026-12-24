import {outdoor} from './foreground.js'
import {string} from './decor.js'
import {box, ball, rod, group} from './kit'
import {lettering} from './letters'

const ink='#111526', blue='#202b43', pane='#304060', slate='#4c5973', sill='#748198'
const stone='#ae9e94', pearl='#d3b495', spruce='#235047', pine='#164039'
const gold='#ffc365', amber='#d3884a', light='#fff1bc', red='#a62536', oak='#703e33'
const noise=i=>.5+.5*Math.sin(17.31*i+8.32*Math.cos(i*5.21))

// The x coordinates follow the OSM frontage. The first 2.5 m of each
// building are open to the interior, behind the window mullions.
function section(root,a,b,z,end=z) {
  const p=group(root,(a+b)/2,0,(z+end)/2)
  p.rotation.y=-Math.atan2(end-z,b-a)
  p.userData.dynamic=true
  return p
}

const festoon=string

function star(p,x,y,z,size) {
  for(let i=0;i<5;i++){
    const a=2*i*Math.PI/5
    box(p,x+Math.sin(a)*size*.24,y+Math.cos(a)*size*.24,z,
      size*.134,size*.464,.074,gold,1).rotation.z=-a
  }
  box(p,x,y,z+.036,size*.273,size*.273,.067,light,1).rotation.z=.785
}

function garland(p,y,z,w) {
  for(let j=0;j<2;j++){
    const a=(j-1)*w*.5
    festoon(p,a,y,z,w*.5,.374,Math.ceil(w*1.3),true)
  }
}

function stairs(p,x,w,rise,n,landing=1.14){
  box(p,x,rise/2,landing/2,w,rise,landing,slate)
  for(let i=0;i<n;i++){
    const h=rise*(n-i)/(n+1),z=landing+.139+i*.278
    box(p,x,h/2,z,w,h,.278,blue)
    box(p,x,h-.036,z+.023,w+.008,.077,.288,stone)
  }
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.054)
    for(const i of [0,n]) box(p,u,rise*(1-i/(n+1))+.452,landing+.278*i,.063,.92,.063,ink)
    rod(p,u,rise+.914,landing,u,rise/(n+1)+.914,landing+.278*n,.036,ink)
  }
}

function rail(p,x,z,y,w) {
  for(let i=0;i<4;i++) box(p,x,y+.194+i*.267,z,w,.041,.041,ink)
  const n=Math.ceil(w/1.5)
  for(let i=0;i<=n;i++) box(p,x+w*(i/n-.5),y+.51,z,.046,1.02,.046,ink)
  box(p,x,y+1.023,z,w,.04,.055,slate)
}

// Upper floors. Use separate batches so distant floors drop out of view.
function offices(root,a,b,z,end,base,levels,c,glass=false){
  const p=section(root,a,b,z,end),w=Math.hypot(b-a,end-z)
  const h=levels*3.4+.5-base,n=Math.ceil(w/(glass?1.96:2.39))
  box(p,0,base+h*.5,-1.33,w,h,2.7,c)
  box(p,0,base+h-.101,.068,w,.199,.347,sill)
  const rows=Math.max(1,Math.round(h/3.4)),rh=(h-.284)/rows
  for(let j=0;j<rows;j++){
    const y=base+rh*(j+.5)
    box(p,0,y-rh*.5+.09,.093,w,.177,.284,glass?blue:slate)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),v=noise(7*i+13*j+a)
      const color=v<.113?'#bb754e':v<.231?'#714941':v<.667?pane:blue
      box(p,u,y,.069,w/n-(glass?.072:.521),rh-(glass?.223:.936),.083,color)
      box(p,u,y-.354,.125,w/n-(glass?.07:.513),.059,.047,ink)
      if(v<.23) box(p,u,y+rh*.249,.119,w/n-.722,.052,.034,gold,.54)
      else if(glass) box(p,u-w/n*.351,y+.317,.119,.073,1.262,.027,slate)
      if(!glass) box(p,u,y-rh*.5+.446,.151,w/n-.42,.145,.318,slate)
    }
  }
  return p
}

function room(p,w,y,h,c,wall,panes) {
  box(p,0,y/2-.042,-1.16,w,y+.088,2.686,slate)
  box(p,0,y+h*.5,-2.35,w,h,.432,wall)
  box(p,0,y+h-.084,-1.024,w,.168,2.672,c)
  for(const side of [-1,1]){
    box(p,(w*.5-.116)*side,y+h*.5,-1.154,.227,h,2.796,c)
    box(p,(w*.5-.134)*side,y+h*.5,.281,.263,h,.151,c)
  }
  for(let i=1;i<panes;i++) box(p,w*(i/panes-.5),y+h*.5,.046,.063,h,.117,c)
  box(p,0,y+h-.594,.084,w,.057,.112,c)
  box(p,0,y+.067,.075,w,.123,.103,c)
  for(const s of [-1,1]) box(p,s*.118,y+1.13,.131,.038,.484,.084,gold)
}

function lightRow(p,w,y,n,z=-.577) {
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    const l=i%2?.511:.754
    box(p,x,y-l*.5,z,.027,l,.026,ink)
    box(p,x,y-l,z,.373,.282,.354,amber)
    box(p,x,y-l-.148,z,.305,.058,.292,light,1)
  }
}

function counter(p,x,y,z,w,color,cups=true){
  box(p,x,y+.517,z,w,1.034,.621,color)
  box(p,x,y+1.05,z,w+.089,.097,.709,pearl)
  box(p,x,y+.903,z+.319,w-.135,.042,.038,amber,.5)
  if(!cups) return
  for(const f of [-.31,-.13,.26]){
    box(p,x+f*w,y+1.218,z,.154,.247,.156,f>0?pine:red)
    box(p,x+f*w,y+1.35,z,.169,.04,.173,light)
  }
}

function goods(p,x,y,z,w,rows,items,books=false){
  for(let j=0;j<rows;j++){
    box(p,x,y+j*.494,z,w,.067,.381,oak)
    for(let i=0;i<items;i++){
      const u=x+w*((i+.5)/items-.5),h=.192+noise(i+17*j)*.214
      const color=[red,amber,stone,blue,gold,spruce,oak][(j*3+i)%7]
      box(p,u,y+j*.494+.034+h/2,z,w/items*.857,h,.281,color)
      if(books) box(p,u,y+j*.494+.114,z+.145,w/items*.65,.022,.018,pearl)
    }
  }
}

function fashion(p,x,y,z,c) {
  box(p,x,y+.039,z,.736,.078,.712,stone)
  ball(p,x,y+1.815,z,.269,.387,.284,pearl)
  box(p,x,y+1.327,z,.499,.635,.274,c)
  box(p,x,y+1.576,z,.673,.177,.277,c)
  for(let side of [-1,1]){
    box(p,x+side*.345,y+1.318,z,.118,.634,.174,c).rotation.z=side*.14
    box(p,x+side*.119,y+.564,z,.204,.933,.243,blue)
    box(p,x+side*.129,y+.145,z+.072,.207,.146,.33,pearl)
  }
}

function menu(p,x,y,z,w=1.24){
  box(p,x,y,z,w,.94,.077,oak)
  box(p,x,y,z+.042,w-.092,.859,.041,ink)
  box(p,x,y+.284,z+.078,w*.63,.05,.025,gold,.57)
  for(let i=0;i<4;i++){
    const y0=y+.095-i*.12,b=w*(.28+.24*noise(i))
    box(p,x-w*.371+b/2,y0,z+.073,b,.033,.019,pearl)
    box(p,x+w*.331,y0,z+.073,.099,.035,.019,light)
  }
}

function bistro(p,x,y,z) {
  box(p,x,y+.416,z,.082,.82,.091,ink)
  box(p,x,y+.809,z,.796,.089,.652,amber)
  for(const side of [-1,1]){
    const u=x+side*.667
    box(p,u,y+.24,z,.194,.474,.196,ink)
    box(p,u,y+.479,z,.438,.109,.441,oak)
    box(p,u+.183*side,y+.692,z,.088,.413,.409,oak)
    box(p,x+.21*side,y+.94,z,.149,.194,.151,light)
    box(p,x+.21*side,y+1.041,z,.108,.018,.111,oak)
  }
}

function foliage(p,x,y,z) {
  box(p,x,y+.323,z,.456,.646,.447,oak)
  box(p,x,y+.609,z,.502,.091,.499,amber)
  for(let j=-2;j<=2;j++) box(p,x+j*.088,y+.913,z+.077*Math.cos(j*2),
    .141,.862-Math.abs(j)*.112,.137,j%2?spruce:'#69753f').rotation.z=-j*.408
}

function coffee(p,x,y,z,body){
  const m=group(p,x,y,z)
  box(m,0,.318,-.124,1.135,.607,.294,body)
  box(m,0,.543,0,1.204,.274,.517,body)
  box(m,0,.681,0,1.194,.041,.523,stone)
  box(m,0,.056,0,1.147,.083,.529,sill)
  for(const side of [-1,1]){
    const a=side*.297
    box(m,a,.384,.131,.211,.137,.239,ink)
    box(m,a+.094,.356,.217,.318,.053,.071,slate)
    box(m,a,.182,.124,.171,.162,.166,light)
    box(m,a,.537,.27,.293,.087,.026,ink)
    box(m,a,.539,.289,.152,.039,.021,gold,.72)
    for(let i=0;i<3;i++)box(m,a,.739+.064*i,0,.193,.053,.173,pearl)
  }
  box(m,.844,.239,0,.288,.493,.334,ink)
  box(m,.844,.533,0,.379,.117,.364,slate)
  box(m,.844,.751,0,.283,.344,.293,oak)
  box(m,.844,.937,0,.31,.049,.328,ink)
  box(m,.846,.351,.18,.073,.149,.091,sill)
  for(let i=0;i<3;i++){
    const u=-.898-.261*i
    box(m,u,.164,0,.197,.329,.197,i===1?red:pine)
    box(m,u,.339,0,.216,.051,.219,light)
    box(m,u,.182,.102,.081,.095,.026,light)
  }
}

function kitchen(p){
  // Heated vertical spit beside the service bar
  const g=group(p,-1.389,.814,-.711)
  box(g,0,.476,0,1.316,.952,.784,slate)
  box(g,0,1.018,0,1.39,.141,.901,stone)
  box(g,0,1.832,-.362,1.246,1.609,.113,ink)
  for(let i=-2;i<=2;i++) box(g,i*.223,1.817,-.295,.116,1.312,.063,'#ff6638',.8)
  box(g,0,1.84,.046,.066,1.499,.071,sill)
  for(let i=0;i<8;i++){
    const w=.427+.034*i
    box(g,0,1.303+i*.146,.031,w,.156,w*.85,[oak,amber,'#b35a2c'][i%3]).rotation.y=i*.471
  }
  box(g,0,2.598,0,1.327,.218,.866,slate)
  box(g,0,2.476,.372,1.241,.045,.064,gold,.68)
  // Open trays of salad and falafel, flanked by sauce bottles and flatbreads
  for(let j=0;j<4;j++){
    const x=.423+j*.847
    box(p,x,1.98,-.651,.719,.142,.494,sill)
    for(let i=0;i<6;i++){
      const u=x+(i%3-1)*.189,z=-.747+(i>2?.164:0)
      ball(p,u,2.063+.051*noise(i),z,.161,.144,.162,[oak,'#627b42',red,amber][j])
    }
  }
  for(let j=0;j<4;j++) box(p,4.648,1.958+j*.073,-.666,.647,.065,.459,j%2?gold:pearl).rotation.y=j*.117
  for(let j=0;j<3;j++){
    box(p,3.625+j*.195,2.111,-.651,.147,.424,.158,[red,pearl,amber][j])
    box(p,3.625+j*.195,2.366,-.651,.056,.115,.062,ink)
    menu(p,.812+j*1.536,2.942,-2.03,1.451)
  }
  foliage(p,5.974,.821,-.405)
}

function lobby(p,j,w){
  const y=.816
  // Warm timber fins, pendant lighting and reception terminals
  for(let i=-3;i<=3;i++) box(p,i*.355,2.386,-1.494,.117,3.124,.086,j%2?oak:'#bd7545')
  lightRow(p,w-.941,4.473,3,-.813)
  if(j===0||j===3){
    for(const x of [-.691,.592]){
      box(p,x,2.084,-.461,.078,.423,.095,slate)
      box(p,x,2.342,-.469,.708,.445,.081,ink)
      box(p,x,2.341,-.418,.624,.371,.036,slate)
      box(p,x,2.357,-.395,.274,.054,.029,light,.54)
    }
  } else if(j===1){
    for(let i=-1;i<=1;i++){
      box(p,.817*i,1.302,-.746,.219,.977,.823,slate)
      box(p,.817*i,1.812,-.746,.244,.095,.855,ink)
      box(p,.817*i,1.862,-.465,.153,.041,.157,'#9ecc8a',.6)
    }
    for(const side of [-1,1]) foliage(p,1.522*side,y,.451)
  } else {
    box(p,0,1.157,-1.142,2.822,.627,.7,oak)
    box(p,0,1.412,-1.35,2.818,.778,.244,amber)
    box(p,0,1.449,-1.051,2.675,.139,.576,pearl)
    for(const s of [-1,1]) {
      box(p,s*.921,1.682,-1.114,.419,.396,.146,s>0?pine:red).rotation.z=s*.245
      foliage(p,1.735*s,y,-.592)
    }
  }
}

function cafes(root) {
  const tea=section(root,-43.81,-37.34,4.09,4.07)
  room(tea,6.47,.221,3.013,pine,'#dc9656',4)
  counter(tea,-.873,.22,-.476,3.346,oak)
  bistro(tea,1.722,.267,-1.02)
  menu(tea,-.769,1.783,-2.011)
  lightRow(tea,5.55,3.08,4)
  box(tea,0,3.401,-1.069,6.47,.998,3.161,pine)
  lettering(tea,'CHAI POINT',0,3.391,.53,3.871,.452,light)
  festoon(tea,-3.14,2.874,.549,6.28,.303,17,true)

  const p=section(root,-36.94,-27.33,4.45,4.21)
  const w=9.61
  room(p,w,.732,3.207,oak,'#bb7041',6)
  counter(p,-2.112,.733,-.518,3.766,'#ac7045',false)
  coffee(p,-1.729,1.841,-.518,red)
  menu(p,-2.764,2.512,-2.026)
  menu(p,-1.287,2.512,-2.026)
  bistro(p,2.092,.741,-1.16)
  foliage(p,4.049,.741,-.581)
  for(const x of [-2.466,1.646]) bistro(p,x,4.714,-.981)
  lightRow(p,8.119,3.844,6)
  stairs(outdoor(p),2.2,3.257,.732,3,.674)
  box(outdoor(p),-2.169,.366,.24,4.72,.732,.484,slate)
  rail(outdoor(p),-2.169,.434,.733,4.672)
  box(p,0,4.068,-1.02,w,1.214,3.132,ink)
  lettering(p,'THIRD WAVE COFFEE',.572,4.013,.572,6.673,.491,light,.65)
  ball(p,-3.67,4.03,.577,.875,.517,.069,light,.6)
  box(p,-3.67,4.18,.632,1.002,.144,.067,ink)
  box(p,-3.67,4.22,.672,.973,.047,.047,gold,.7)
  roomAt(p,4.661,w,2.613,oak)
  lightRow(p,8.517,7.121,7)
  rail(p,0,.313,4.664,w-.337)
  garland(p,3.465,.537,w-.412)
  offices(root,-36.94,-27.33,4.45,4.21,7.274,5,slate,true)

  const q=section(root,-26.94,-21.56,3.93,3.78)
  room(q,5.38,.706,3.062,red,'#c08663',4)
  stairs(outdoor(q),0,2.588,.706,3,.773)
  counter(q,-1.38,.706,-.675,2.093,red)
  lightRow(q,4.771,3.629,4)
  box(q,0,3.698,-1.076,5.38,.85,3.19,red)
  lettering(q,'Haagen-Dazs',0,3.705,.546,3.325,.444,light,.64)
  roomAt(q,4.118,5.38,3.268,red)
  goods(q,0,4.194,-1.341,4.965,5,16,true)
  box(q,0,7.04,.222,5.38,.81,.467,red)
  lettering(q,'THE BOOKHIVE',0,7.044,.47,4.407,.409,light,.58)
  festoon(q,-2.554,6.612,.438,5.105,.468,14)
  offices(root,-26.94,-21.56,3.93,3.78,7.451,5,stone)
}

function roomAt(p,y,w,h,c){
  const f=group(p,0,y,0)
  room(f,w,.014,h,c,'#865036',4)
}

function pavilion(root){
  // White stone Lacoste panel above the dark WeWork directory, west end.
  const west=section(root,-18.45,-3.96,.02,0),w=14.49
  room(west,w,.804,5.266,blue,'#bd875a',8)
  for(const u of [-2.879,-.97,1.134,3.17,5.043]) {
    fashion(west,u,.807,-.536,u>2?pine:u>0?red:pearl)
    box(west,u,2.511,-1.916,1.635,3.299,.112,u>0?'#84513e':'#db954f')
    box(west,u,3.953,-1.837,1.256,.051,.043,gold,.66)
  }
  lightRow(west,13.381,5.942,9)
  box(west,-5.461,2.773,-.734,3.463,3.944,2.17,ink)
  lettering(west,'wework',-5.46,3.437,.376,2.436,.437,light,.53)
  box(west,0,6.687,-1.037,w,2.438,3.179,'#c6b6a7')
  lettering(west,'LACOSTE',-3.033,6.296,.573,5.67,.643,ink,.5)
  // Green crocodile relief
  const badge=group(west,-3.033,7.142,.6)
  box(badge,0,0,0,1.424,.372,.079,spruce)
  box(badge,.76,-.053,0,.693,.199,.079,pine)
  box(badge,.938,-.12,.047,.394,.052,.023,red)
  box(badge,-.868,.092,0,.646,.209,.084,spruce).rotation.z=-.361
  for(const x of [-.42,.315]) box(badge,x,-.19,0,.219,.164,.082,spruce)
  box(badge,.562,.131,.047,.071,.061,.033,light)
  stairs(outdoor(west),3.874,3.91,.804,4,1.214)
  box(outdoor(west),-2.595,.398,.712,9.295,.798,1.449,slate)
  rail(outdoor(west),-2.595,1.369,.797,9.153)
  garland(west,5.463,.464,w-.534)
  offices(root,-18.45,-3.96,.02,0,7.906,6,blue,true)

  // The central curtain wall follows the bowed OSM entrance footprint.
  const curve=[[-3.96,0],[-.09,.95],[3.94,1.24],[8.84,.91],[12.74,-.01]]
  for(let j=0;j<curve.length-1;j++){
    const [a,z]=curve[j],[b,end]=curve[j+1]
    const panel=section(root,a,b,z,end),span=Math.hypot(b-a,end-z)
    room(panel,span,.809,5.431,blue,j===1?'#986244':'#38445c',2)
    box(panel,0,3.282,-1.711,span-.456,4.807,.294,j===2?'#be854d':pane)
    for(let i=0;i<3;i++){
      box(panel,(i-1)*span*.269,3.261,-1.488,.064,4.873,.173,slate)
      box(panel,(i-1)*span*.269,5.128,-1.283,.266,.084,.331,gold,1)
    }
    box(panel,0,5.648,-.805,span,1.19,3.484,blue)
    if(j===1) lettering(panel,'THE PAVILION',0,5.679,.962,span-.372,.394,light,.72)
    if(j===2) lettering(panel,'wework',0,5.64,.964,2.787,.49,light,.59)
    if(j===1||j===2) stairs(outdoor(panel),0,span-.149,.81,4,1.48)
    else {
      box(outdoor(panel),0,.394,.826,span,.796,1.717,slate)
      rail(outdoor(panel),0,1.614,.794,span-.079)
      counter(panel,0,.816,-.464,span-.843,oak,false)
    }
    lobby(panel,j,span)
    festoon(panel,-span*.5,4.977,.929,span,.396,11)
    star(panel,0,4.107,.843,.746)
    offices(root,a,b,z,end,6.24,6,blue,true)
  }

  const east=section(root,12.74,26.48,-.01,-.02)
  room(east,13.74,.811,4.258,blue,'#db9553',8)
  box(east,0,5.212,-.976,13.74,.963,3.272,slate)
  box(east,-4.887,2.776,-1.034,3.771,3.914,2.496,pane)
  lettering(east,'wework',-4.881,3.157,.242,2.775,.521,light)
  counter(east,2.42,.811,-.657,5.716,blue,false)
  lettering(east,'Falafel Jee',2.476,1.327,-.322,3.235,.376,light,.91)
  lettering(east,'Falafel Jee',1.78,5.203,.681,4.957,.614,light,.67)
  kitchen(east)
  foliage(outdoor(east),-6.193,0,.712)
  foliage(outdoor(east),-3.424,.811,.712)
  box(east,-4.887,2.663,.252,2.367,.029,.044,gold,.5)
  lightRow(east,11.805,4.657,9)
  box(outdoor(east),2.267,.394,.824,9.177,.796,1.729,slate)
  stairs(outdoor(east),-4.175,3.834,.811,4,1.725)
  rail(outdoor(east),2.234,1.576,.792,8.97)
  garland(east,4.714,.659,13.35)
  offices(root,12.74,26.48,-.01,-.02,5.693,6,blue,true)
}

function prestige(root){
  const p=section(root,31.65,41.37,1.19,1.29)
  room(p,9.72,1.091,3.925,ink,'#885036',6)
  counter(p,-1.476,1.091,-.651,4.963,oak,false)
  coffee(p,-.363,2.194,-.654,pine)
  for(let i=0;i<3;i++) menu(p,-2.863+i*1.435,3.179,-1.965,1.342)
  bistro(p,2.617,1.098,-1.113)
  foliage(p,4.117,1.098,-.541)
  for(let i=0;i<9;i++) box(p,-3.641+i*.536,1.559,-.324,.07,.771,.053,'#985a3d')
  lightRow(p,8.841,4.629,6)
  box(p,0,5.097,-.989,9.72,1.092,3.437,ink)
  lettering(p,'STARBUCKS COFFEE',0,5.106,.756,8.352,.589,'#fff8df',.63)
  box(p,0,6.272,-1.186,9.72,1.263,2.877,blue)
  box(p,0,6.236,.254,8.817,.872,.066,ink)
  // Circular green emblem and white crown in the window
  const medallion=group(p,-2.531,3.282,.158)
  ball(medallion,0,0,0,1.632,1.632,.133,'#208057',.5)
  ball(medallion,0,.077,.089,.516,.762,.063,light,.7)
  for(const side of [-1,1]){
    box(medallion,.247*side,-.171,.105,.137,.803,.064,light,.6).rotation.z=side*.36
    for(let i=0;i<4;i++) box(medallion,side*.528,.296-.173*i,.085,.193,.07,.053,light,.61).rotation.z=side*.278
  }
  star(medallion,0,.496,.11,.309)
  stairs(outdoor(p),2.882,3.496,1.091,5,1.53)
  box(outdoor(p),-1.858,.537,.722,5.972,1.084,1.609,stone)
  rail(outdoor(p),-1.86,1.486,1.079,5.821)
  garland(p,4.531,.723,9.337)
  offices(root,31.65,41.37,1.19,1.29,6.904,5,slate,true)

  const q=section(root,41.37,50.09,1.29,1.38)
  room(q,8.72,1.091,3.97,stone,'#dba16c',6)
  fashion(q,1.516,1.091,-.627,red)
  fashion(q,2.691,1.091,-.609,pearl)
  goods(q,-2.24,1.309,-.72,3.348,5,7)
  lightRow(q,8.323,4.837,6)
  box(q,0,5.032,-1.063,8.72,1.005,3.344,stone)
  lettering(q,'ILAHUI',-2.016,5.062,.637,2.579,.49,red)
  lettering(q,'HAYA',2.031,5.062,.637,2.143,.473,oak)
  stairs(outdoor(q),-.936,3.014,1.091,5,1.59)
  box(outdoor(q),0,.544,.729,8.72,1.09,1.671,stone)
  rail(outdoor(q),2.482,1.482,1.089,3.473)
  festoon(q,-4.209,4.516,.625,8.418,.464,21)
  const upper=offices(root,41.37,50.09,1.29,1.38,5.531,5,slate,true)
  box(upper,0,6.524,.261,8.719,.968,.427,blue)
  lettering(upper,'PRESTIGE RR',0,6.569,.504,4.907,.427,pearl)
}

function plaza(root){
  for(let k=0;k<2;k++){
    const x=56.84+8.595*k,z=4.12+.53*k
    const p=section(root,x,x+8.595,z,z+.53),c=k?red:ink
    room(p,8.61,.546,3.796,c,k?'#9b5941':'#9c7969',6)
    for(const s of [-1,1]){
      fashion(p,s*1.78,.546,-.624,s>0?red:pearl)
      fashion(p,s*3.061,.546,-.606,s>0?stone:pine)
    }
    lightRow(p,7.981,4.221,6)
    box(p,0,4.373,-1.02,8.61,1.003,3.292,c)
    lettering(p,k?'NEW BALANCE':'NIKE',0,4.381,.645,k?5.714:2.814,.547,light,.62)
    stairs(outdoor(p),0,2.713,.546,2,.791)
    festoon(p,-4.097,3.821,.615,8.194,.372,19)
    offices(root,x,x+8.595,z,z+.53,4.875,4,slate,true)
  }
}

export function north(root){
  cafes(root)
  pavilion(root)
  prestige(root)
  plaza(root)
}
