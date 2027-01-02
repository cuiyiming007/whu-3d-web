import { clamp, smooth } from './math.ts'

// All dimensions in metres, about the line through the dial and the 逸夫楼 sign.
// The axis of the west front is offset from the centre of the mapped envelope.
export const clockAxis=-1.674
export const dial={y:22.433,side:3.139,radius:1.192}
export const face=30.613, end=34.214, reveal=19.391, endPier=26.94
export const portico=25.21, raised=.936, bridge=.161, lower=-3.854
export const clockTop=lower+38.95, parapet=12.346, sideTop=26.53, terrace=19.746
export const recess=9.835, farWall=16.142, towerSide=6.441
// The tower projects beyond the glazed ground floor. Keep the landing
// anchored to the six existing treads as the line of the doors recedes.
export const hallEntry={u:clockAxis,v:portico,glass:-2.395,width:11.473,run:2.064,
  apron:4.01,rise:raised-.087,count:6}
export const firstStep=portico+hallEntry.glass+hallEntry.apron
export const outerStep=firstStep+hallEntry.run
export const columns=[6.046,9.174,19.075]
export const slits=[-16.743,-11.611,-7.741,-3.871,0,3.871,7.741,11.611,16.743]
export const well={l:9.473,r:30.117,b:face-.18,f:37.716}
export const stair={edge:17.917,width:2.19,turn:34.745,run:4.027,top:10,bottom:13}
export const rearHall={l:-13.75,r:13.08,b:-26.961}
export const landingHeight=bridge+(lower-bridge)*stair.top/(stair.top+stair.bottom)

// Uneven return of the plan at the foot of the slope. The upper terrace
// covers the large lecture theatre and the pair of smaller side rooms.
export const eastPads=[
  [-25.334,27.569,-16.546,recess],
  [-20.194,27.569,-21.511,-16.546],
  [rearHall.l,rearHall.r,rearHall.b,-21.511],
]
export const backWing:[number,number,number,number]=[13.08,36.976,-35.296,-23.214]
export function humanitiesGrade(v:number) {
  return (lower-.24)*smooth(2.717,27.3,27.3-v)
}

export type Span=(l:number,r:number,b:number,f:number)=>void
export function humanitiesWalls(wall:Span) {
  const {edge,width,run,turn}=stair
  const pair:Span=(l,r,b,f)=>{
    wall(l,r,b,f)
    wall(-r,-l,b,f)
  }
  // The map's one silhouette includes two open, ground-level galleries.
  pair(reveal,end,-4.238,face)
  pair(30.19,37.34,24.623,31.083)
  wall(-towerSide,towerSide,recess,portico+hallEntry.glass)
  pair(towerSide,8.681,12.067,portico+hallEntry.glass)
  pair(6.723,8.299,recess,12.067)
  for(const x of columns)pair(x-.39,x+.39,29.249,face+.046)
  pair(8.951,9.387,face,39.024)
  pair(9.327,reveal,30.011,face)
  pair(9.439,10.018,38.686,39.403)
  pair(9.981,10.578,36.825,37.523)
  // The walls beside the dogleg separate steps, lower court and road.
  pair(well.l,well.r,face-.122,face+.079)
  pair(well.l,edge,well.f-.1,well.f+.092)
  pair(edge+width,well.r-.129,well.f-.1,well.f+.092)
  pair(well.r-.162,well.r+.131,face,well.f)
  pair(edge-.089,edge+.079,turn-.12,well.f)
  pair(edge+width-.121,edge+width+.12,turn-width-.077,well.f)
  pair(edge-run,edge+width,turn-width-.102,turn-width+.117)
  pair(edge-run,edge,turn-.128,turn+.102)
  // Leave the top of the first flight open to the pavement.
  pair(reveal,25.36,-4.242,recess)
  for(const [l,r,b,f] of eastPads)wall(l,r,b,f)
  wall(...backWing)
  wall(13.079,27.57,-23.245,-21.475)
  wall(-19.363,19.363,9.795,10.143)
  pair(18.987,19.239,10.119,15.776)
  for(const z of [recess,farWall])pair(9.023,9.581,z-.271,z+.271)
}

export function humanitiesFloor(x:number,v:number){
  const u=Math.abs(x),{edge,width,run,turn}=stair
  if(u>well.l&&u<well.r&&v>face&&v<well.f){
    const mid=landingHeight
    if(u>=edge&&u<edge+width&&v>=turn-width)
      return mid+(bridge-mid)*clamp((v-turn)/(well.f-turn))
    if(u>edge-run&&u<edge&&v>=turn-width&&v<=turn)
      return lower+(mid-lower)*clamp((u-edge+run)/run)
    return lower
  }
  if(v>=face&&v<39.38&&u<well.l)return bridge
  if(v>=recess&&v<face&&u<reveal){
    return raised+(bridge-raised)*clamp((v-firstStep)/(outerStep-firstStep))
  }
}
