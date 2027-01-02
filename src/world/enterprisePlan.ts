import { Frame } from './math.ts'
import type { Skyline } from './skylinePlan.ts'

// Two street-level commercial footprints, with smaller office towers.
// The total roof heights are photographic estimates (see BUILDINGS.md).
export const aSite='127192210',bSite='127192201'
export const offices:Record<string,Skyline>={
  [aSite]:{kind:'enterpriseA',courses:[5.74,4.17,4.17],floors:25,height:96.746,wall:0x454b54,window:0x51697b},
  [bSite]:{kind:'enterpriseB',courses:[5.74,4.17,4.17],floors:23,height:84.228,wall:0x58565a,window:0x697989},
}

export const link=new Frame(-867.47791,253.58075,-1.30374619)
export const pillars=[-43.596,-33.104].flatMap(x=>[3.805,8.215].map(z=>link.world(x,z)))

export function atArcade(x:number,z:number){
  if(Math.abs(x-link.x)>57||Math.abs(z-link.z)>62)return false
  const [u,v]=link.local(x,z)
  return u>=-49.3&&u<=-15.84&&v>=-27.92&&v<=23.643
}
