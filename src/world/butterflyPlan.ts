import { clamp, distToSegment, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'

// OSM 103947068. Three straight runs, the two joints cut back to make
// angled entrances. The smaller returns on the lake side are later work.
export const tuan=new Frame(461,-101.1,.51)
export const west=-17.94,east=19.34, turn=Math.PI/4, mitre=turn/2
export const lane=15.08, wideSteps=13, walkLevel=lane+wideSteps*.141, threshold=walkLevel+.604
export const sillEnd=.422, stairEnd=1.724, wallDepth=3.094, stepToe=7.936
export const jamb=2.432, setback=.236,stairHalf=2.104,railEnd=2.945
export const bottomRail=4.233,wallToe=stepToe-.213
// Width measured at the two edges of the flight. The flared sides turn
// at the fourth riser from the drive. The bottom three corners are cut back.
export const stairWidth=(t:number)=>stairHalf+1.476*clamp(t*wideSteps/9)
const retreat=(x:number)=>clamp((Math.abs(x)-2.544)/1.036)*.241
const bend=(wideSteps-3)/wideSteps
export const stairFront=(x:number,t:number)=>lerp(wallDepth,stepToe,t)-retreat(x)*clamp((t-bend)/(1-bend))
function stepPosition(x:number,z:number){
  const cut=stairFront(x,bend)
  return z<=cut?clamp((z-wallDepth)/(stepToe-wallDepth)):lerp(bend,1,clamp((z-cut)/(stairFront(x,1)-cut)))
}
const diagonal=Math.SQRT1_2
const k=Math.tan(mitre)
export const doorways=[new Frame(west,0,-mitre),new Frame(east,0,mitre)]
export function atTuan(x:number,y:number,z:number):V3 {
  const [u,v]=tuan.world(x,z)
  return [u,walkLevel+y,v]
}
export function atButterfly(x:number,y:number,z:number,index=1){
  const [u,v]=doorways[index].world(x,z)
  return atTuan(u,y,v)
}

export function frontCurve(distance:number):V2[]{
  const a=distance*diagonal
  return [[west-21.08-a,-21.08+a],[west-k*distance,distance],
    [east+k*distance,distance],[east+23.16+a,-23.16+a]]
}
const [w,,,e]=frontCurve(0)
export const outer:V2[]=[
  w,doorways[0].world(-jamb,-k*jamb),doorways[0].world(jamb,-k*jamb),
  doorways[1].world(-jamb,-k*jamb),doorways[1].world(jamb,-k*jamb),e,
  [42.49,-27.18],[34.61,-26.97],[23.24,-15.45],[21.15,-17.65],[18.62,-15.17],
  [19.85,-13.91],[17.41,-11.38],[16.12,-12.56],[13.72,-10.12],[15.78,-8.05],[14.88,-7.06],
  [11.93,-7.11],[11.83,-9.8],[8.25,-9.75],[8.23,-8.48],[5.37,-8.48],[5.29,-9.78],
  [1.84,-9.76],[1.91,-7.21],[-1.1,-7.18],[-1.16,-9.73],[-4.69,-9.76],[-4.71,-8.49],
  [-8.15,-8.49],[-8.19,-9.66],[-11.72,-9.69],[-11.7,-7.27],[-14.48,-7.22],
  [-16.11,-8.82],[-14.04,-10.87],[-16.4,-13.22],[-17.43,-12.19],[-20.68,-15.38],
  [-19.65,-16.41],[-21.4,-18.19],[-23.47,-16.14],[-25.82,-18.49],[-23.84,-20.59],
  [-25.9,-22.66],[-26.98,-21.54],[-28.52,-23.09],[-27.49,-24.12],[-29.45,-26.13],
  [-31.52,-24.08],[-33.78,-26.38],
]
export const nearTuan=(x:number,z:number)=>x>379&&x<543&&z>-179&&z< -24
export function gradeTuan(x:number,z:number,y:number) {
  if(!nearTuan(x,z))return y
  const [u,v]=tuan.local(x,z)
  const distance=Math.max(Math.abs(u)-49,v-14,-v-39)
  return lerp(lane-.143,y,smooth(0,21,distance))
}

// The service drive descends along the west wing, beside a continuous
// retaining wall. Coordinates of the curved rail are local to the west door.
const [left,right]=doorways
const westFoot=-13.282,westTop=-5.512
export const riseWest=(a:number)=>lerp(lane+.061,walkLevel,clamp((a-westFoot)/(westTop-westFoot)))
export const ramp:V2[]=[[westFoot,.876],[-10.439,2.034],[-8.354,2.859],[westTop,3.536]]
const westArc:V2[]=[ramp[ramp.length-1],[-3.768,3.748],[-1.981,3.691],[-.424,3.429],[.909,2.969]]
const edgeCorner=right.world(-bottomRail,wallToe)
const spread=(u:number)=>wallDepth+(edgeCorner[1]-wallDepth)*clamp((14.32-u)/(14.32-(east-edgeCorner[0])))
// The fence turns at the foot of the stair, then returns toward the
// gallery. Express both runs in the frame of their own wing.
const eastWing=new Frame(east,0,turn)
export const terraceEdge=[
  ...westArc.map(([a,b])=>left.world(a,b)),[east-14.32,wallDepth] as V2,
  edgeCorner,right.world(-railEnd,wallDepth),right.world(railEnd,wallDepth),
  right.world(bottomRail,wallToe),eastWing.world(14.32,wallDepth),frontCurve(wallDepth)[3],
]
export const eastGap=westArc.length+2
export const returnWall=(a:number)=>-.216-k*Math.abs(a)
export const landing:V2[]=[
  left.world(westTop,returnWall(westTop)),left.world(0,-.216),right.world(0,-.216),
  frontCurve(-.216)[3],...terraceEdge.slice().reverse(),
]
const rampApron:V2[]=[
  left.world(westFoot,returnWall(westFoot)),left.world(westTop,returnWall(westTop)),
  ...ramp.slice().reverse().map(([a,b])=>left.world(a,b)),
]
export const tuanTrees=[
  ...[-1.437,2.63,7.113,11.098].map(x=>[x,spread(east-x)-.574] as V2),
  ...[7.417,11.781,15.854,20.356,27.033].map(u=>eastWing.world(u,spread(u)-.574)),
  [15.41,spread(east-15.41)-.574] as V2,eastWing.world(3.93,spread(3.93)-.574),
]
export const tuanPalms=[eastWing.world(23.348,2.611),eastWing.world(24.855,2.617)]
const trunks=tuanTrees.concat(tuanPalms)
const rampFence=ramp.slice(1).map(([a,b])=>left.world(a,b))
const barriers=[terraceEdge,rampFence]

export function butterflyFloor(x:number,z:number):number|null|undefined {
  const [u,v]=tuan.local(x,z)
  if(v< -28||u< -42||u>46||v>10.5)return
  if(inside(outer,u,v))return null
  for(const f of doorways) {
    const [a,b]=f.local(u,v),d=Math.abs(a)
    if(d>5.15||b< -2.6||b>stepToe)continue
    if(b<.074-Math.max(0,d-jamb)*k)return null
    if(f===right&&b<.52&&a< -.558&&a> -1.61)return null
    if(b<stairEnd&&d<2.387){
      if(d>1.768&&b<1.135)return null
      return lerp(walkLevel,threshold,clamp((stairEnd-b)/(stairEnd-sillEnd)))
    }
    if(f===right&&b>=wallDepth-.274){
      const t=stepPosition(d,b)
      if(d<=stairWidth(t)-.093)return lerp(walkLevel,lane,t)
      if(d<lerp(railEnd,bottomRail,t)+.354)return null
    }
  }
  const d=Math.max(v,(west-u+v)*diagonal,(u-east+v)*diagonal)
  if(inside(landing,u,v)||inside(rampApron,u,v)){
    if(d<.695)return null
    if(trunks.some(([a,b])=>(a-u)**2+(b-v)**2<.539**2))return null
    for(const wall of barriers){
      for(let i=1;i<wall.length;i++){
        if(wall===terraceEdge&&i===eastGap+1)continue
        if(distToSegment(u,v,wall[i-1],wall[i])<.342)return null
      }
    }
    return riseWest(left.local(u,v)[0])
  }
  if(d<.558&&d>-.038&&u> -39.1&&u<42.7)return null
}
