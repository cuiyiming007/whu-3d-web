import { clamp, smooth, type V2 } from './math.ts'

// Local axes follow the long east wing. Its entrance is one storey above
// the southern and northern squares. All three share the same roof datum.
export const chinese={x:-19.061,z:58.043,w:14.02,glass:-3.147,apron:7.022,rise:.465,run:1.765}
export const doorPost={x:3.311,w:.662,z:-.371}
export const history={x:6.782,z:-48.961,w:7.184,glass:-.814,leaf:1.753}
export const philosophy={x:46.07,z:-11.04,w:9.736,glass:-12.279,apron:9.287,rise:.593,run:1.492,level:3.713}
export const rampEnd=13.64,rampAxis=2.31,rampWidth=1.691
export const rampLevel=(u:number)=>.087+chinese.rise*clamp((rampEnd-u)/(rampEnd-chinese.w/2))
export const planters=[[-14.636,17.451],[15.137,17.653],[-15.853,26.146],[15.374,25.986],
  [-15.221,34.911],[16.113,35.718]] as const
export const historyStone:V2=[-5.157,-56.618]
export const wings:V2[]=[
  [-30.15,-12.94],[-2.89,-12.94],[-2.89,-29.88],[11.11,-29.88],[11.11,-24.21],[31.68,-24.21],
  [31.68,5.375],[20.105,5.375],[20.105,14.669],[5.5,14.669],[5.5,34.702],[20.24,34.702],
  [20.24,26.89],[31.89,26.89],[31.89,19.737],[philosophy.x,19.737],[philosophy.x,-42.325],
  [12.817,-42.325],[12.817,history.z],[-15.37,history.z],[-15.37,-29.786],[-30.15,-29.786],
]
export const bridgePiers=[-24.47,-14.87,-4.61]
export const passagePost=6.163
// Three staggered flights bridge the difference between the two squares.
// Successive landings run north by almost the width of a flight.
export const eastLevels=[21.914,31.542,41.173].map((x,i)=>{
  const n=41.756-5.184*i
  return {x,n,s:n+5.917,end:x+3.353,right:i<2?x+9.63:50.781,
    near:n-(i<2?5.184:13.342),low:i*philosophy.level/3,count:7}
})
// Banks are cut down towards the path, leaving the pale caps of the seat
// walls exposed. The last two strips share a shallow, grassy crease.
export const eastBanks=eastLevels.map((f,i)=>({
  l:f.x+(i===2?.013:1.726),r:f.right+.016,n:f.s+.223,
  s:[63.15,55.88,50.73][i],height:f.low+philosophy.level/3-.058,
}))

export function squareLevel(x:number,z:number){
  const rise=philosophy.level/3
  for(const f of eastLevels){
    if(f.low<2){
      if(z>f.s-.256&&z<(f.low<1?63.59:56.32)&&x>f.x-.317&&x<f.x+2.174)return null
      if(z>f.n-.519&&z<f.n+.231&&x>f.x-.389&&x<f.end+.184)return null
    }
    if(f.low<2&&x>=f.end&&x<f.right&&z>(f.low>0?19.757:26.941)&&z<f.near)
      return f.low+rise-.099
    if(z>f.s+.056||z<f.near-.042||x<f.x-.064||x>f.right+.028)continue
    if(x>=f.end)return f.low+rise+.087
    if(z>=f.n-.039)return f.low+rise*clamp((x-f.x)/(f.end-f.x))+.087
  }
  for(const {l,r,n,s,height} of eastBanks){
    if(z>n-.211&&z<s&&x>=l&&x<=r){
      const h=height*(s-z)/(s-n)-.026
      if(h>0)return h
    }
  }
}
export function zhenhuaGrade(u:number,v:number){
  const slope=philosophy.level*smooth(19.147,36.26,u)*smooth(-46.14,-25.13,v)*smooth(48.7,17.69,v)
  if(v<21||u<15)return slope
  // Keep the five-metre terrain triangles below the independent stone treads.
  const limit=philosophy.level*clamp((u-26)/27)
  return slope+(Math.min(slope,limit)-slope)*smooth(21,30,v)
}

// Two paths run below the raised link. Recesses at the literature and
// philosophy doors are large enough to walk under their lintels.
export function zhenhuaWalls(mark:(l:number,r:number,n:number,s:number)=>void) {
  const p=philosophy,h=history,c=chinese
  mark(-38.217,1.934,15.071,c.z+c.glass)
  mark(-38.217,c.x-5.05,c.z+c.glass,c.z)
  mark(c.x+5.05,1.934,c.z+c.glass,c.z)
  for(const s of [-1,1]){
    const x=c.x+s*doorPost.x
    mark(x-doorPost.w/2,x+doorPost.w/2,c.z+c.glass,c.z+doorPost.z)
    mark(c.x+s*10.218-3.31,c.x+s*10.218+3.31,c.z,c.z+.894)
    mark(c.x+s*6.015-1.033,c.x+s*6.015+1.033,c.z,c.z+1.356)
    const z=p.z+s*passagePost
    mark(p.x-7.286,p.x-6.225,z-.423,z+.423)
    mark(p.x-1.378,p.x+.281,p.z+s*5.84-.983,p.z+s*5.84+.983)
  }
  mark(-30.15,-2.89,-29.786,-12.94)
  mark(-15.37,12.817,h.z-h.glass,-29.724)
  mark(-15.37,h.x-2.698,h.z,h.z-h.glass)
  mark(h.x+2.698,12.817,h.z,h.z-h.glass)
  mark(h.x-.779,h.x+.779,h.z,h.z-h.glass)
  mark(11.11,31.68,-42.325,-24.21)
  mark(31.68,p.x+p.glass,-42.325,19.737)
  for(const [a,b] of [[-42.325,p.z-8.97],[p.z+8.97,19.737]])
    mark(p.x+p.glass,p.x+.22,a,b)
  // Slatted screen, rear jambs and side returns under the high wing.
  mark(p.x-1.469,p.x+.132,p.z-9.176,p.z-6.739)
  mark(p.x-1.469,p.x+.132,p.z+6.739,p.z+9.176)
  mark(p.x+p.glass,p.x-10.662,p.z-9,p.z-2.538)
  mark(p.x+p.glass,p.x-10.662,p.z+2.538,p.z+9)
  mark(20.105,31.89,5.375,26.89)
  mark(5.5,20.24,14.669,34.702)
  mark(-34.65,.312,-7.46,8.465)
  mark(3.211,13.345,-7.772,4.966)
  mark(13.342,31.68,-9.38,1.63)
}

export function southThreshold(u:number,v:number) {
  const a=Math.abs(u)
  if(a<chinese.w/2||a>rampEnd+.24||v<.927||v>rampAxis+rampWidth/2+.27)return
  if(Math.abs(v-rampAxis)>rampWidth/2-.234)return null
  return rampLevel(a)
}
