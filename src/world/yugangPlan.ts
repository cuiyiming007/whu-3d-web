import { Frame, type V2 } from './math.ts'

export const donorHall=new Frame(-546.6,133.2,Math.PI-1.626)

// East is the entrance side. The outlines of the two recessed roofs
// follow the changes of height on OSM building:part 1268336440.
export const rear=-32.55,front=14.68,returnWall=-3.572
export const summit:V2[]=[
  [-54.26,37.04],[-28.55,37.04],[-28.55,-13.97],[returnWall,-13.97],
  [returnWall,front],[38.66,front],[38.66,10.69],[54.52,10.69],
  [54.52,rear],[32.43,rear],[32.43,-3.12],[8.33,-3.12],[8.33,rear],[-54.26,rear],
]
export const eastDoor={x:17.544,w:17.634,z:front,rise:.354,run:.902,offset:-.572,apron:4.516}
export const eastRamp={l:-14.543,r:-eastDoor.w/2,n:3.321,s:4.585}
export const eastRise=(x:number)=>.092+(.087+eastDoor.rise-.092)*(x-eastRamp.l)/(eastRamp.r-eastRamp.l)
export const piers=[-8.045,8.045],pierDepth=.914
export const canopyTop=10.18,soffit=8.369
export const plantingBeds=[[-15.404,-13.887],[-11.012,1.687],[26.723,33.373]] as const
export const tunnelCeiling=8.803
// Three solid areas at grade, separated by two covered drives between
// Guiyuan 1st Road and Siyuan Road (OSM 1477870028 / 1477870029).
export const solids=[
  [-54.26,-28.55,rear,37.04],[-9.57,32.43,rear,front],[39.24,54.52,rear,10.69],
] as const
// The southern drive threads the wide middle bay. The narrower aisles
// remain open for pedestrians on both sides of the road.
export const posts=[-27.97,-23.85,-14.90,-10.056,32.97,38.201]
export const passages=[(posts[1]+posts[2])/2,(posts[4]+posts[5])/2]
export const westApproach:V2[]=[[-24.28,-49.64],[-20.937,-42.716],[passages[0],-38.165],[passages[0],rear]]
export const eastApproach:V2[]=[[passages[0],front],[passages[0],25.4],[passages[0],30.59],[-22.716,46.57],[-25.17,59.18]]
export const stations=[-31.86,-22.65,-13.48,-4.28,4.85,14.02]

export function gradeWalls(mark:(l:number,r:number,n:number,s:number)=>void) {
  for(const [l,r,n,s] of solids)mark(l,r,n,s)
  for(const x of posts)for(const z of stations)mark(x-.483,x+.483,z-.526,z+.526)
  for(const [l,r] of plantingBeds)mark(l,r,front,19.571)
  for(const x of piers)mark(eastDoor.x+x-.497,eastDoor.x+x+.497,front,front+pierDepth+.094)
  for(const z of [eastRamp.n,eastRamp.s])
    mark(eastDoor.x+eastRamp.l,eastDoor.x+eastRamp.r,front+z-.032,front+z+.032)
}
