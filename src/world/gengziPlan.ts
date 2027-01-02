import { Site } from './sites.ts'
import { Frame, type V2 } from './math.ts'
import { courtBase } from './primaryPlan.ts'

// The long arm of the T points towards Xuefu East Road. Keep the far
// walls aligned with the two ends of the schoolhouse, not the fence.
export const schoolhouse=new Site('103747778',-336.694,798.845,-2.574055,courtBase,[-20.878,20.482,-13.94,18.417],19.659)
export const badminton=new Frame(12.368,8.235,.405)
export const half=4.27,wing=18.01,depth=9.445,front=13.246,rear=-13.391
export const boundary:V2[]=[
  [-21.581,2.272],[-19.28,6.26],[-14.29,12.76],[-9.15,17.34],[-2.08,21.14],
  [5.30,24.07],[12.92,25.13],[19.716,24.587],
]

// The last opening on the playing-field side turns around the corner.
// The two white inner walls can be seen through both outer doorways.
export const entry={
  x:15.94,z:-1.599,wide:1.962,side:1.344,returnX:14.373,back:-2.791,
  floor:.103,soffit:3.067,wall:.348,
}
export function schoolLanding(x:number,z:number){
  const [u,v]=badminton.local(x,z)
  if(Math.abs(u)<=3.48&&Math.abs(v)<=7.23)return .05
  if(x>=entry.returnX&&x<=wing&&z>=entry.back&&z<=0)return entry.floor
}

export function schoolWalls(mark:(pts:V2[])=>void){
  const site=schoolhouse
  mark(site.region([-half,half,rear,front+.148]))
  const {x:door,z:end,wide,side,returnX,back,wall}=entry
  mark(site.region([-wing,wing,-depth,back]))
  mark(site.region([-wing,returnX,back,0]))
  mark(site.region([returnX,door-wide/2,-wall,0]))
  mark(site.region([door+wide/2,wing,-wall,0]))
  mark(site.region([wing-wall,wing,end+side/2,0]))
  mark(site.region([wing-wall,wing,back,end-side/2]))
  mark(site.region([16.9,17.516,-2.728,-2.334]))
  for(let i=1;i<boundary.length;i++){
    const [x,z]=boundary[i-1],[a,b]=boundary[i]
    const r=.226/Math.hypot(a-x,b-z),u=(b-z)*r,v=(x-a)*r
    mark([site.world(x-u,z-v),site.world(a-u,b-v),site.world(a+u,b+v),site.world(x+u,z+v)])
  }
}
