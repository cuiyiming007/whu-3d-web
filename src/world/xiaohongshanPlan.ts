import { Frame, type V2 } from './math.ts'

// The transport polygon includes the verge and four separate shafts.
// Its eastern midpoint is the surveyed A exit (node 10651551531).
export const exitA='1144328904'
export const platformFrame=new Frame(-1074.4,275.05,-.7192125551)
export const shaftCenters=[-21.601,-6.757,3.238,17.807]
const rect=(x:number,z:number,u:number,v:number):V2[]=>[
  platformFrame.world(x,z),platformFrame.world(u,z),platformFrame.world(u,v),platformFrame.world(x,v),
]
export const subwayOutline=rect(5.148,-3.438,24.573,4.052)
export const shafts=shaftCenters.map(x=>rect(x-2.511,4.529,x+2.511,9.366))
