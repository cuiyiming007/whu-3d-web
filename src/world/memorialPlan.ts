import { clamp, type V3 } from './math.ts'
import { MEMORIAL, PAVILION_BASE } from './terrain.ts'

export const postRadius=2.23, entryRadius=2.607, toe=entryRadius*Math.sqrt(3)/2+.326

export function atMemorial(x:number,y:number,z:number):V3{
  const [u,v]=MEMORIAL.world(x,z)
  return [u,PAVILION_BASE+y,v]
}

export function memorialFloor(u:number,v:number){
  const a=Math.abs(u),b=Math.abs(v)
  if(Math.abs(a-4.61)<.39&&v> -.358&&v<9.29)return null
  if(a<.53&&b<.473)return null
  const r=Math.max(b,a*Math.sqrt(3)/2+b*.5)
  const side=entryRadius*Math.sqrt(3)/2
  if(r<=side)return PAVILION_BASE+.51
  if(v<toe&&v>=side&&a<1.099)return PAVILION_BASE+.135+.375*clamp((toe-v)/.326)
  if(r<side+.718||a<1.044&&v>0&&v<13.458)return PAVILION_BASE+.135
}
