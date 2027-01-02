import { clamp, Frame, lerp, type V2 } from './math.ts'

// OSM 103752730. Remove the little projecting porches from the solid
// outline and split the five lecture-room fans at the steps in the roof.
export const fans:V2[][]=[
  [[-12.18,-8.05],[-33.58,-7.27],[-33.51,-2.95],[-40.77,4.87],[-36.06,9.19],
    [-29.37,18.95],[-22.77,18.66],[-14.99,5.6],[-12.18,5.6]],
  [[-12.18,-8.05],[-12.18,5.6],[-10.58,5.57],[-4.45,16.03],[.79,16.19],
    [7.94,5.21],[10.42,5.21],[10.42,-8.31],[8.39,-8.28],[2.85,-19.08],[-4.2,-19.2]],
  [[10.42,-8.31],[10.42,5.21],[14.52,5.15],[21.54,16.42],[26.04,16.45],
    [35.29,4.8],[34.94,-8.37],[29.79,-18.68],[20.49,-18.82],[14.97,-8.34]],
]
export const eaveHeights=[12.06,9.388,9.012]
export const fourthGate=new Frame(-26.085,-7.543,Math.PI+.03643)
export const fourthLevel={base:.409,platform:1.423,door:2.492,landing:5.923,step:7.814,
  entry:-.208,inside:1.877,pier:5.23}
// A splayed bay under the higher side eave. The wall turns across the
// corner from the landing to the long front of the lecture rooms.
export const octagonBay={
  frame:new Frame(6.13,1.173,.842),
  half:1.541,lower:4.025,upper:5.564,r:.532,
}
// Low beds either side of the smaller, north-facing door.
export const sideBeds:V2[][]=[
  [[8.349,-8.392],[3.183,-18.913],[4.721,-19.437],[9.911,-9.454]],
  [[14.977,-8.518],[20.366,-18.834],[18.963,-19.327],[13.824,-9.449]],
]
export const innerRail=2.724

// Seen from the foot of the steps, the two runs splay out to the left
// and right. The post spacing fixes the angle, not the axis of the hall.
// The last bay at street level is an estimate under the roadside foliage.
export const rampBays=7, rampLength=rampBays*1.597, rampHalf=1.973
export const rampAxis=new Frame(4.36,4.069,.951)
export const rampHead=rampAxis.world(-rampHalf,0)
export const rampBack=rampAxis.world(rampHalf,0)

// Two bicycle bays on the street side of the balustrades. Keep the
// pedestrian crossings between the end posts and the centre clear.
export const cycleBay=rampHalf+1.423
export const fourthRacks=[[-1,3.548,6.112],[1,6.871,8.563]] as const

export function fourthWalls(mark:(pts:V2[])=>void){
  const [end,...rear]=fans[0]
  mark([end,fourthGate.world(-2.53,0),fourthGate.world(-2.53,-1.516),
    fourthGate.world(2.53,-1.516),fourthGate.world(2.53,0),...rear])
  for(const plan of [...fans.slice(1),...sideBeds])mark(plan)
  for(const s of [-1,1]){
    const rect=(u:number,r:number,a:number,b:number)=>{
      mark([[u-r,a],[u+r,a],[u+r,b],[u-r,b]].map(([x,z])=>fourthGate.world(s*x,z)))
    }
    for(const u of [-rampHalf,rampHalf]){
      mark([[u-.13,-.085],[u+.13,-.085],[u+.13,rampLength+.086],[u-.13,rampLength+.086]].map(([w,v])=>{
        const [x,z]=rampAxis.world(w,v)
        return fourthGate.world(s*x,z)
      }))
    }
    rect(innerRail,.173,fourthLevel.landing-.238,fourthLevel.step+.103)
    rect(innerRail,.275,fourthLevel.pier-.273,fourthLevel.pier+.273)
    rect(innerRail,.372,-1.485,2.31)
    rect(3.902,1.203,0,2.328)
  }
  for(const [s,a,b] of fourthRacks){
    mark([[a,-.824],[b,-.824],[b,.824],[a,.824]].map(([u,v])=>{
      const [x,z]=rampAxis.world(v-cycleBay,u)
      return fourthGate.world(s*x,z)
    }))
  }
  const {frame,half}=octagonBay
  const [x,z]=frame.world(-half,0)
  mark([fourthGate.world(x-.062,0),fourthGate.world(x-.062,z+.041),
    fourthGate.world(...frame.world(half,0))])
}

export function fourthFloor(x:number,z:number):number|undefined {
  const [u,v]=fourthGate.local(x,z)
  const a=Math.abs(u)
  const {base,platform,door,entry,inside,landing,step}=fourthLevel
  if(v< -1.516||v<=0&&a>=2.53||v>13.17||a>14.91)return
  if(a<=innerRail){
    if(v<inside)return lerp(platform,door,clamp((inside-v)/(inside-entry)))
    if(v<=step+.117)return lerp(platform,base,clamp((v-landing)/(step-landing)))
    return
  }
  const [across,run]=rampAxis.local(a,v)
  if(run>=0){
    if(Math.abs(across)<=rampHalf+.109&&run<=rampLength)
      return lerp(platform,base,run/rampLength)
    return
  }
  if(v<=landing&&a<rampBack[0])return platform
}
