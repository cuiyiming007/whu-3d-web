import { Frame } from './math.ts'

export const clinicId='103642342'
// The map node marks the left set of doors. The wider upper bay spans
// *both* entrances. Measure the stairs, landing and canopy from its axis.
export const clinic=new Frame(-138.974,718.281,-.834862732)
export const threshold=22.405,landing=21.805
export const rampStart=2.664,rampEnd=8.651,front=rampStart,tread=.318
export const lowerStart=8.794,lowerTread=.355,lowerRise=.139
// Both ends of the lower flight meet the forecourt. Its left edge must
// include the full width between the approach ramp's two handrails.
export const leftEdge=-5.944,rightEdge=4.514

export function rampHeight(v:number) {
  return threshold-(threshold-landing)*(v-rampStart)/(rampEnd-rampStart)
}

export function clinicFloor(x:number,z:number,ground:number){
  const [u,v]=clinic.local(x,z)
  if(v<0||v>lowerStart+10*lowerTread||u< -8.19||u>5.482)return
  if(u< -4.46&&v<1.682||u>=-4.46&&u<4.48&&v<1.049)return null
  if(v<lowerStart&&u>=leftEdge){
    if(v<front&&u<=4.69)return threshold
    if(u< -4.688&&v<rampEnd)return rampHeight(v)
    if(u<=4.69&&v<front+3*tread)return threshold-.15*(1+Math.floor((v-front)/tread))
    return Math.max(ground,landing)
  }
  if(v>=lowerStart&&u>=leftEdge&&u<=rightEdge)
    return Math.max(ground,landing-(1+Math.floor((v-lowerStart)/lowerTread))*lowerRise)
}
