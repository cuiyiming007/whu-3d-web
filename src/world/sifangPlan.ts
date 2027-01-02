import { ADMIN } from './terrain.ts'
import type { V3 } from './math.ts'

export const sifangId='r19078057-0'
export const sifangBase=29.47
export function atSifang(x:number,y:number,z:number):V3{
  const [u,v]=ADMIN.world(x,z)
  return [u,sifangBase+y,v]
}

// Both surveyed entrances are recessed between the two long ranges.
// The uphill (south) landing is a storey above the approach at the north.
export const northLobby={x:-.465,front:-52.69,toe:-46.241,run:3.176,steps:10,rise:1.558,base:-.432}
export const southLobby={x:-.31,front:-89.41,depth:4.475,base:4.214}
export function sifangFloor(x:number,z:number){
  const n=northLobby,s=southLobby
  if(z>n.front&&z<n.toe&&x> -3.92&&x<3.12){
    const d=Math.abs(x-n.x)
    if(d>3.073)return null
    const i=Math.ceil(n.steps*(n.toe-z)/n.run)
    return sifangBase+n.base+n.rise*Math.min(1,i/n.steps)
  }
  if(z<s.front&&z>s.front-s.depth&&x> -3.93&&x<3.127){
    if(Math.abs(x-s.x)>3.139)return null
    return sifangBase+s.base
  }
}
