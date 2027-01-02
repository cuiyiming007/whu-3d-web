import { Frame, lerp, smooth, type V3 } from './math.ts'

// The two long entrance fronts face in opposite directions. The hall
// opens towards the running track, the restaurant towards Guiyuan Road.
export const windHall=new Frame(-427.8,108.25,1.517529228)
// The mapped door lies within the band of tall glazed bays. The smaller
// lettered entrance is farther north, beside the plane at the kerb.
export const windId='103948529',windBase=6.218,windDoor=18.672,windCentral=-1.318
export const atWind=(u:number,y:number,v:number):V3=>{
  const [x,z]=windHall.world(u,v)
  return [x,windBase+y,z]
}
export const windTrees=[-40.241,-32.672,-25.184,-17.387,-12.238,-6.638,3.931,11.876,19.907,28.522,35.083,41.33]
export const walkEdge=(u:number)=>17.77+u*.0128

export function gradeGuiWest(x:number,z:number,y:number){
  if(x< -466||x> -398||z<45||z>172)return y
  const [u,v]=windHall.local(x,z)
  const d=Math.max(Math.abs(u)-43.528,4.623-v,v-21.293)
  return lerp(windBase,y,smooth(0,9,d))
}
