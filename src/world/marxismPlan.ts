import type { V2 } from './math.ts'

// Fronts onto Renwen Road. The entrance is in the lower right wing
// (13273232939). The footprint in the yard is a separate low structure.
export const westPortal={u:26.694,v:22.156,width:7.187,run:1.378,rise:.603,glass:.237,apron:1.379}
export const hallL=-24.331,hallR=20.235,hallRear=8.672,hallFront=26.857
// The hall's openings are not centred on its roof. The corner near the
// entrance has more bare wall, with four small pierced flower vents.
export const westEntry={center:26.319,spacing:2.186,left:20.223,right:30.568,top:4.349,under:3.688,front:1.682}
export const hallBays={first:14.59,spacing:3.643,count:10}
export const highEave=15.864,lowEave=12.936,hallRise=4.789
export const vents=[4.446,7.679,11.024,14.14]
export const flanks=[
  {x:-31.589,b:-23.648,w:14.783,z:22.202},
  {x:28.831,b:-31.274,w:17.324,z:westPortal.v},
]

export const innerRoom:V2[]=[
  [-12.735,-7.076],[-5.974,-7.052],[-5.883,-10.457],[7.562,-10.393],
  [7.532,-6.932],[15.216,-6.772],[15.31,-21.025],[7.562,-21.096],
  [7.524,-17.312],[-5.92,-17.452],[-5.817,-21.056],[-12.737,-21.124],
]
export const halfGardens=[{z:hallRear-.049,s:-1},{z:-7.069,s:1}]
export function walkArc(z:number,s:number,r:number):V2[]{
  return Array.from({length:19},(_,i)=>{
    const a=Math.PI*i/18
    return [-7.664+r*Math.cos(a),z+s*r*Math.sin(a)]
  })
}
