import * as T from 'three'
import {filmStroll} from './stroll.js'
// Crossing at the Pavilion · two phrases of the game's 6/8 theme.
export const storyEnd=893/30, storyCut=10.9, overlap=1.4
// Negative time is a run-in. Already mid-stride at the first exposure.
// One continuous route in metres. Thread the bollards at 11.95 and 14.7.
export const path=[
 [-2,38.9,15.1],[-1,36.6,15.1],[0,34.3,15.1],[3,27.4,16.45],
 [6,20.4,16.65],[8.7,14.18,16.32],[9.55,12.47,15.47],
 [10.29,11.95,13.82],[10.56,12.02,13.18],
 [12.2,13.86,10.12],[13.15,14.64,8.04],[13.61,14.72,7.01],
 [14.67,13.54,4.96],[15.56,12.56,3.68],[16.78,12.56,3.68],
 [17.42,11.62,3.68],[18.9,8.18,4.1],[20.48,4.63,4.61],
 [21.8,1.71,4.44],[22.7,.09,3.5],[23.42,-.7,2.23],
 [24.06,-.58,1.16],[24.55,-.38,.72],[storyEnd,-.38,.72]
]
// Seconds, target XYZ, zoom, yaw and elevation (radians).
const N=Math.PI
export const northShots=[
 [-2,38.55,1.1,15.1,2.35,N+.72,.53],[-1,36.25,1.1,15.1,2.35,N+.72,.53],
 [0,33.95,1.1,15.1,2.35,N+.72,.53],
 [1,31.55,1.15,15.51,2.18,N+.72,.53],
 [3.25,25.3,1.95,15.5,.95,N+.72,.53],
 [5.72,18.85,2.2,15,.58,N+.63,.53],
 [8.73,13.55,2.12,15,.58,N+.37,.48],
 [10.36,14.06,2.54,15.4,.58,N+.24,.46],
 [12.9,14.06,2.54,15.4,.58,N+.24,.46]
]
export const shots=[
 [storyCut,12.71,2.01,5.3,.58,.08,.4],
 [11.7,12.71,2.01,5.3,.58,.08,.4],[13.6,10.79,1.66,4.2,.58,.08,.4],
 [15.56,8.6,1.95,3.6,.58,.08,.38],
 [16.78,8.6,1.95,3.6,.58,.08,.38],
 [18.93,6.48,1.84,3.28,.705,.112,.443],
 [20.88,4.26,1.75,3.18,.862,.143,.49],
 [22.91,1.93,1.77,2.55,1.08,.17,.51],
 [24.65,1.05,1.95,1.52,1.27,.19,.46],
 [25.49,.93,1.98,1.24,1.33,.19,.44],
 [storyEnd,.93,1.98,1.24,1.33,.19,.44]
]

// Monotone cubic Hermite with an eased departure and arrival. A key repeated
// at a later time creates a true hold, with zero speed at both joins.
export function curve(keys){
  const slope=(i,k)=>(keys[i+1][k]-keys[i][k])/(keys[i+1][0]-keys[i][0])
  const tangent=keys.map((key,i)=>key.map((_,k)=>{
    if(i===0||i===keys.length-1)return 0
    const a=slope(i-1,k),b=slope(i,k)
    if(a*b<=0)return 0
    const before=key[0]-keys[i-1][0],after=keys[i+1][0]-key[0]
    return 3*(before+after)/((2*after+before)/a+(after+2*before)/b)
  }))
  return time=>{
    let i=0
    while(i<keys.length-2&&time>keys[i+1][0])i++
    const a=keys[i],b=keys[i+1],span=b[0]-a[0]
    const u=T.MathUtils.clamp((time-a[0])/span,0,1),v=1-u
    return a.slice(1).map((p,k)=>p+(b[k+1]-p)*u*u*(3-2*u)+
      span*u*v*(v*tangent[i][k+1]-u*tangent[i+1][k+1]))
  }
}

// Retain the authored camera path and holds. Stretch fast sections by
// their arc length so projected motion never demands a running cadence.
const rate=60, pad=2*rate, route=curve(path)
const clock=new Float64Array(pad+Math.round(storyEnd*rate)+1)
let previous=route(-2)
for(let i=1;i<clock.length;i++){
  const next=route((i-pad)/rate)
  const distance=Math.hypot(next[0]-previous[0],next[1]-previous[1])
  clock[i]=clock[i-1]+Math.max(1/rate,distance/filmStroll.speed)
  previous=next
}
const epoch=clock[pad]
export const cut=clock[pad+Math.round(storyCut*rate)]-epoch
export const duration=Math.ceil((clock.at(-1)-epoch)*30)/30
export function storyTime(seconds){
  const t=seconds+epoch
  let a=0,b=clock.length-1
  while(b-a>1){
    const mid=(a+b)>>1
    if(clock[mid]<=t)a=mid
    else b=mid
  }
  return (a-pad+T.MathUtils.clamp((t-clock[a])/(clock[b]-clock[a]),0,1))/rate
}
