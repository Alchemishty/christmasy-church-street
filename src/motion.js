// Analytic critically damped spring with an exact resting state. The latter
// allows a stationary camera to reuse its colour and depth buffers.
export function spring(position,velocity,key,end,rate,dt,instant){
  const offset=position[key]-end
  const partial=(velocity[key]||0)+rate*offset
  const decay=instant?0:Math.exp(-rate*dt)
  velocity[key]=((velocity[key]||0)-rate*partial*dt)*decay
  position[key]=end+(offset+partial*dt)*decay
  if(Math.abs(position[key]-end)<.00025&&Math.abs(velocity[key])<.005){
    position[key]=end
    velocity[key]=0
  }
}

export function tween(start,end,t){
  t=Math.min(1,Math.max(0,t))
  return start+(end-start)*t*t*(3-2*t)
}
