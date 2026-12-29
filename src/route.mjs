import {curve} from './director.js'
import {blocked} from './collision.js'
import {path,duration} from './timeline.js'
const walk=curve(path)
let errors=0,peak=0
for(let i=-120;i<duration*60;i++){
 const t=i/60,[x,z]=walk(t),[u,v]=walk(t-1/60)
 if(blocked(x,z)&&errors++%8===0)console.log(t,x,z)
 peak=Math.max(peak,60*Math.hypot(x-u,z-v))
}
console.log({errors,peak})
if(errors)process.exitCode=1
