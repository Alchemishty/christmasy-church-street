// The game's music-box melody, arranged for a 28-second landscape cut.
const fs=require('fs')
const {tune,bass}=new Function(fs.readFileSync('src/sound.js','utf8').split('function note')[0]+';return {tune,bass}')()
const hz=48000,stereo=new Float32Array(28*hz*2)
let seed=1225
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function add(t,pan,vol,len,attack,partials){
 const start=Math.round(t*hz),end=Math.min(stereo.length/2-start,Math.floor(len*hz))
 const l=vol*Math.sqrt(1-pan),r=vol*Math.sqrt(1+pan)
 for(const [f,g,decay] of partials){
  let a=g,b=Math.exp(-6.9/(hz*decay)),w=2*Math.PI*f/hz
  for(let i=0;i<end;i++){
   const v=a*Math.sin(w*i)*Math.min(1,i/(hz*attack))
   const j=2*(start+i)
   stereo[j]+=l*v; stereo[j+1]+=r*v;a*=b
  }
 }
}
function key(t,n,v,pan=0,kind='box'){
 const f=440*2**((n-69)/12)
 if(kind==='box')add(t,pan,v,2.2,.014,[[f,1,2.2],[2.004*f,.27,.79],[4.09*f,.073,.18]])
 if(kind==='pluck')add(t,pan,v,.75,.004,[[f,.76,.75],[f*1.003,.25,.48],[2*f,.42,.33],[3*f,.23,.29],[4*f,.17,.17],[6*f,.09,.12]])
 if(kind==='bass')add(t,pan,v,1.36,.009,[[f,.91,1.36],[2*f,.44,.86],[3*f,.17,.46],[4*f,.11,.23]])
 if(kind==='chime')add(t,pan,v,1.75,.003,[[f,1,1.75],[f*2.015,.28,.8],[f*2.72,.16,.25],[f*5.4,.06,.1]])
}
function bells(t,v){
 // Short clusters of inharmonic metal resonances on alternating strokes.
 for(let i=0;i<5;i++){
  const f=1950+rand()*1450
  add(t+i*.011+rand()*.005,rand()*1.45-.725,v*(.6+rand()*.4),.26,.001,
    [[f,.45,.19],[f*1.487,.42,.23],[f*2.14,.27,.12],[f*2.51,.16,.09]])
 }
}
key(.04,48,.073);key(.058,76,.085);key(.83,79,.069);key(1.23,83,.082);key(1.23,55,.058);key(2,81,.067)
const chords=[[60,64,67],[59,62,67],[60,64,67],[59,62,67],[60,65,69],[60,64,67],[62,66,69],[59,62,67]]
for(let bar=0;bar<16;bar++){
 const b=bar%8, start=2.4+bar*1.5
 for(let s=0;s<6;s++){
  const t=start+s*.25,ch=chords[b],m=tune[b][s]
  if(m)key(t+.009,m,s%3?.08:.105,-.08)
  if(s%3===0){
   key(t,bass[b][s/3]-12,.12,0,'bass')
   key(t,bass[b][s/3],.067,.12,'pluck')
  }else{
   let j=0
   for(const n of ch)key(t+.005*j++,n,(s%3===1?.043:.029),s<3?-.48:.44,'pluck')
  }
  bells(t,s%3===0?.019:s%3===2?.009:.005)
  if(s===0&&bar%2===0)key(t,m+12,.037,.35,'chime')
  if(s===5&&b===7)key(t,74,.061,-.4)
 }
}
// A rising bell run follows the moving star. Resolve to the tonic at the cup.
for(const [i,n] of [72,76,79,84,88,91].entries())key(8.4+.125*i,n,.049,i*.28-.7,'chime')
for(const [i,n] of [36,48,60,64,67,72,79,84].entries())key(26.4+i*.025,n,i<2?.093:.064,(i-3.5)*.12,i<2?'bass':'box')
bells(26.4,.02)
for(const [delay,gain] of [[.041,.105],[.071,.095],[.133,.078],[.209,.062],[.347,.043]]){
 const dt=2*Math.round(delay*hz)
 for(let i=dt;i<stereo.length;i++)stereo[i]+=gain*stereo[(i-dt)^1]
}
for(let i=0;i<stereo.length;i++)stereo[i]=.87*Math.tanh(2.7*stereo[i])*Math.min(1,(stereo.length-i)/36000)
fs.writeFileSync('artifacts/comparison/carol.f32',Buffer.from(stereo.buffer))
