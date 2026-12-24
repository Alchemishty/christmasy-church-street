import {box} from './kit'
import faces from './face.json'

// A shallow relief, with the word's baseline following the building.
export function lettering(parent,text,x,y,z,width,height,color,glow=.5){
  const [w,h,runs]=faces[text]
  const dx=width/w,dy=height/h
  for(const [i,j,l,k] of runs)
    box(parent,x+(i+(l-w)/2)*dx,y-(j+(k-h)/2)*dy,z,l*dx,k*dy,.025,color,glow)
}
