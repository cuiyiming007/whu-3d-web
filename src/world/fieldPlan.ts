import { ADMIN, ADMIN_BASE, ATHLETICS, type CampusData } from './terrain.ts'
import { backWall, lower, rim, slope, standBack, standFront } from './fieldStairPlan.ts'
import { boundsOf, clamp, inside, type V2 } from './math.ts'

// The edge nearest the running track, from the five mapped grandstands
// (1445854281/89, 1445859797/99 and 1447522300). The two gates and the
// stair exits interrupt the curve. All coordinates use the engineering axis.
function stand(width:number,points:V2[]){
  const outer=points.map(([x,z],i):V2=>{
    if(Math.abs(x)===standFront[0]&&z===standFront[1])return [Math.sign(x)*standBack[0],standBack[1]]
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
    const u=b[1]-a[1],v=a[0]-b[0]
    const k=width/Math.hypot(u,v)
    return [x+k*u,z+k*v]
  })
  const polygon=points.concat([...outer].reverse())
  return {points,outer,polygon,...boundsOf(polygon)}
}
export const stands=[
  stand(3.78,[[58.63,197.53],[54.72,204.09],[50.56,209.37],[43.5,216.57],[37.89,221.41],
    [33.84,223.96],[28.47,226.45],[23.03,228.15],[17.42,229.36],[11,230.57],[4.6,231.1]]),
  stand(3.76,[[-3.33,231.1],[-9.97,230.92],[-18.8,230.17],[-26.55,229.2],[-34.37,227.53],
    [-40.41,225.67],[-46,223.26],[-51.78,220.06],[-56.66,215.87],[-59.95,211.49],[-62.49,207.55],
    [-64.13,203.6],[-65.54,199.83],[-66.46,196.01],[-66.98,191.23],[-67.1,174.35]]),
  // The lower tiers stop outside both projecting flights.
  stand(3.64,[standFront,[34.25,56.14],[40.37,59.7],
    [44.88,63.23],[49.18,67.69],[52.86,72.83],[56.08,78.41],[58.67,84.67],[60.67,91.09],
    [61.5,96.84],[61.37,102.18]]),
  stand(3.83,[[-67.72,125.93],[-67.82,98.08],[-67.52,93.42],[-66.58,89.1],[-65.26,85.53],
    [-63.75,82.75],[-61.82,80.13],[-57.53,75.24],[-48.69,66.74],[-42.02,61.49],[-38.01,58.54],
    [-34.25,56.14],[-standFront[0],standFront[1]]]),
  stand(3.41,[[61.26,105.81],[60.72,186.14]]),
]
// Trees are spaced along the surveyed boundary, including the four
// bays occupied by the stairs. Keep their sampling independent of the
// stair cut-outs so other avenues do not change with the seating plan.
export const fieldBelts=[
  stands[0],stands[1],
  stand(3.21,[[9.1,48.7],[14.54,49.72],[18.06,50.45]]),
  stand(3.64,[[24.68,52.58],...stands[2].points.slice(1)]),
  stand(3.83,[...stands[3].points.slice(0,-2),[-32.46,55.02],[-27.31,52.45],[-25.31,51.61]]),
  stand(3.21,[[-18.11,49.8],[-15.77,49.39],[-11.5,48.82]]),
  stands[4],
]
// Continue behind the upper row of seats, following its two different
// radii. The inner edge meets the bank of cedars on each flank.
export const returns=stands.slice(2,4).map(({outer},i)=>{
  const front=(i?outer.slice(-3).reverse():outer.slice(0,3)).map(([x,z]):V2=>[Math.abs(x),z])
  const s=i?-1:1
  const back:V2[]=[backWall[6],[front[1][0]+.754,front[1][1]-1.375],[front[2][0]+1.122,front[2][1]-1.489]]
  const apron=[...front,...back.slice().reverse()]
  const bank:V2[]=[...back,[back[2][0]+.49,rim],slope[7]]
  return {front,back,apron,bank,s}
})
export const lightPoles:V2[]=[[-69.6,131.4],[-68.9,171.85],[62.51,103.85],[62.45,191.6]]
export function courts(data:CampusData){
  return data.grounds.flatMap(([kind,p])=>{
    if(!['basketball','volleyball','athletics','九一二操场'].includes(kind))return []
    const poly=p.map(a=>ADMIN.local(...a)),{x,z}=boundsOf(poly)
    return Math.abs(x)<68&&z>48&&z<231?[{kind,x,z,poly}]:[]
  })
}
export function fieldFloor(x:number,z:number) {
  if(z<44||z>235||Math.abs(x)>74)return
  if(Math.abs(x)>=standBack[0]&&Math.abs(x)<45&&z<57){
    const {apron,bank}=returns[x<0?1:0]
    if(inside(apron,Math.abs(x),z))return lower+ADMIN_BASE
    if(inside(bank,Math.abs(x),z))return null
  }
  for(const {l,r,n,s,points,outer,polygon} of stands){
    if(x<l||x>r||z<n||z>s||!inside(polygon,x,z))continue
    let closest=Infinity,t=0
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i],dx=u-a,dz=v-b
      const q=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
      const d=Math.hypot(x-a-dx*q,z-b-dz*q)
      if(d<closest){closest=d;t=d/Math.hypot(outer[i][0]-u,outer[i][1]-v)}
    }
    return ATHLETICS+.127+1.43*clamp(t)
  }
  // Outside the seats the ground follows the slope down Wenti Road.
  if(x>42&&z<84&&x>z-16.5)return
  if(z>=47&&z<232&&Math.abs(x)<(x<0?68:62))return ATHLETICS+.145
}
