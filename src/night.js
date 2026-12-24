// Scene-linear light is graded once into the 64³ display lookup.
// Inputs are sRGB code values. Keep the shadow toe above display black.
export const night={exposure:.30, warmth:.64, saturation:.49, vignette:.105, fog:.052, bloom:.36}
function ramp(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function grade(r,g,b,out,i){
  const y=.2126*r+.7152*g+.0722*b
  const key=Math.max(ramp(48,215,r)*ramp(-9,56,r-b),ramp(202,250,Math.min(r,g))*ramp(-20,0,r-b))
  // Pale blue paint and ice can catch light without becoming warm emitters.
  const ice=.145*ramp(191,227,r)*ramp(5,21,b-r)
  const x=night.exposure+night.warmth*key+ice
  const sat=night.saturation+.5*key
  const cool=(1-key)*(.32+.68*ramp(0,145,y))
  out[i]=Math.min(255,4+x*(y+(r-y)*sat)+cool*1)
  out[i+1]=Math.min(255,4+x*(y+(g-y)*sat)+cool*3.7)
  out[i+2]=Math.max(0,Math.min(255,6+x*(y+(b-y)*sat)+cool*16.6-16*key))
}
