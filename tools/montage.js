import {curve} from "../src/timeline.js"
// Screen-space lens keys for the landscape comparison.
const shots=[
 [[545,.64,.74,.82,.35,.56],[635,.58,.73,1.14,.18,.47]],
 [[635,.60,.81,2.30,-.84,.355],[725,.63,.80,2.10,-.58,.39]],
 [[725,.65,.74,1.13,.42,.61],[815,.45,.73,1.41,.31,.51]],
 [[815,.49,.81,2.16,-.26,.40],[905,.38,.82,1.94,.05,.375]],
 [[905,.39,.76,1.26,.31,.52],[975,.38,.78,1.64,.19,.44],[1000,.38,.78,1.64,.19,.44]]
].map(k=>[k[0][0],curve(k)])
export function lens(s,index,aim){
 const i=Math.round(s.time*30)
 if(i>=320&&i<545)return aim[index](s.story)
 if(i<=105)return aim[index](s.story)
 let fx,fy,q,yaw,tilt
 if(i<320){
  const old=aim[index](s.story)
  const u=Math.min(1,(i-105)/75),w=u*u*(3-2*u)
  const goal=[s.x+.38,1.23,s.z+.1,1.83,Math.PI+.44,.39]
  return old.map((a,j)=>a+w*(goal[j]-a))
 }
 ;[fx,fy,q,yaw,tilt]=shots.findLast(([start])=>i>=start)[1](i)
 const h=8.98/q,shift=(.5-fx)*h*16/9
 return [s.x+shift*Math.cos(yaw),(fy-.5)*h/Math.cos(tilt),s.z-shift*Math.sin(yaw),q,yaw,tilt]
}
