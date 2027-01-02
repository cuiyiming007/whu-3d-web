import { clamp, lerp, type V2, type V3 } from './math.ts'
import { ADMIN, ADMIN_BASE } from './terrain.ts'
import { roadAxis,roadEnd } from './fieldStairPlan.ts'

// Main and rear blocks 1393746476, 1393746475. Separate front wings
// 1383419887 and 1383419888. The east/west paths pass *between* them.
export const engineering={
  // The footprint includes the forecourt. The curtain wall stands well
  // behind the low arch between the towers, visible in the aerial views.
  entry:13.673, center:-.82, deck:3.862, front:21.042, bottom:27.672, stair:6.559, width:3.523,
  half:14.288, wing:35.051, wingHalf:7.047, path:44.08,
  // Outside faces. The hips project past the walls on both sides of
  // the side passage. Its clear span is wider than the gap in plan.
  pair:[{z:15.123,depth:21.116},{z:-17.213,depth:21.532}],
  tower:11.648,towerZ:23.902,
  rear:{wall:28.628,gate:30.468,half:5.686,shoulder:29.793,end:8.761,
    flight:44.071,foot:29.384,head:23.466,glass:6.182,radius:1.677},
  alley:{left:-3.717,right:2.061,opening:1.654,axis:-1.13},
  cross:{edge:46.03,foot:51.944,half:2.513,steps:21},
  plaque:12.056,plaqueW:6.275,plaqueH:3.209,
}

export const smallTower={
  half:2.954,side:2.979,cut:.58,skirt:3.291,sill:3.629,course:4.648,
  parapet:8.169,drum:8.988,radius:2.838,cap:11.569,
}

export const engineeringRoof={
  outer:15.034,eave:21.056,glazed:10.184,belt:24.293,peak:28.175,
  post:1.641,pitch:3.107,inner:8.959,
}

export const flowerBoxes={pitch:1.166,z:26.617,depth:.877,base:.143}
export const verge={from:15.879,to:41.849,z:27.213}

export function atEngineering(x:number,y:number,z:number):V3 {
  const [u,v]=ADMIN.world(x,z)
  return [u,ADMIN_BASE+y,v]
}

// The OSM garden paths (east of the engineering school) enclose two
// beds. Keep the diagonal entries and the path between the beds clear.
export const eastBeds=[
  {x:-55.806,z:13.925,w:12.359,d:14.217},
  {x:-58.823,z:-20.826,w:11.284,d:17.238},
]

export function engineeringFloor(u:number,v:number):number|null|undefined {
  const {deck,front,bottom,stair,width,entry,half,wing,wingHalf,path,pair,tower,towerZ}=engineering
  const a=Math.abs(u),level=ADMIN_BASE+deck,street=ADMIN_BASE+.103
  const r=engineering.rear
  if(u< -48&&u> -66&&eastBeds.some(b=>Math.abs(u-b.x)<b.w*.5+.192&&Math.abs(v-b.z)<b.d*.5+.192))return null
  if(a>52||v< -37.852||v>=35.9)return
  // The south door is at street level. Beyond the outer pair of
  // stairways there is no high podium along the back of the building.
  if(v< -r.head+.34) {
    const face=a<r.half+.35?r.gate:a<r.end+.35?r.shoulder:a<wing-wingHalf-.319?r.wall:
      a<wing+wingHalf+.406?-pair[1].z+pair[1].depth/2+(Math.abs(a-wing)<1.852?1.18:.167):0
    if(face)return -v<face+.451?null:street
    const dx=Math.abs(a-r.flight)
    if(-v>r.foot+.295||a>46.207)return street
    if(dx>1.456)return null
    return lerp(street,level,clamp((v+r.foot)/(r.foot-r.head)))
  }
  // Projecting oriels extend past the doorway on all three sides.
  const sideDepth=Math.abs(v-engineering.center)
  const frontOffset=a>2.862&&a<9.892?1.239:.658
  const sideOffset=sideDepth>2.984&&sideDepth<10.19?1.243:.716
  if(a<half+sideOffset&&v<entry+frontOffset&&v> -15.412||
    a<wing+.3&&v< -14.43||
    Math.abs(a-wing)<wingHalf+.468&&pair.some(b=>Math.abs(v-b.z)<b.depth/2+.512))return null
  // Twin stairs to the main floor. The lower arch is open for the
  // first few metres, stopping where the landing crosses above it.
  if(a<1.5*flowerBoxes.pitch+.284&&Math.abs(v-flowerBoxes.z)<flowerBoxes.depth/2+.281)return null
  if(a>verge.from-.321&&a<verge.to+.281&&v>verge.z-1.044&&v<verge.z+1.251)return null
  if(a>8.632&&a<15.853&&v>27.271&&v<28.397)return null
  if(a<8.65&&v>front-.265&&v<bottom+.315){
    if(Math.hypot(a-4.178,v-bottom-.059)<.398)return null
    if(Math.abs(a-stair)<width/2-.35)return lerp(street,level,clamp((bottom-v)/(bottom-front)))
    if(a<2.867&&v>front+.124||a<4.388&&v>front+.51)return street
    return null
  }
  if(Math.abs(a-tower)<3.676&&Math.abs(v-towerZ)<3.256)return null
  if(a>=8.65&&a<42.395&&v>front-.351&&v<26.778)return null
  if(a>41.97&&a<46.153&&v>=20.782&&v<bottom+.2){
    if(Math.abs(a-path)>1.447)return null
    return lerp(street,level,clamp((bottom-v)/(bottom-21.385)))
  }
  // The rail across the outer gallery returns down the two stair
  // cheeks here. Follow the treads through the opening in both directions.
  const {edge,foot,half:span,steps}=engineering.cross
  const offset=Math.abs(v-engineering.alley.axis)
  if(a>edge-.512&&a<=foot+.041&&offset<span+.323){
    if(offset>span-.318)return null
    if(a>=foot)return street
    const i=Math.floor(clamp((foot-a)/(foot-edge))*steps)+1
    return lerp(street,level,clamp(i/steps))
  }
  if(a>46.153||v>bottom+.2)return street
  if(a>45.73||a>8.643&&a<42.19&&v>20.63&&v<21.35)return null
  if(v>front)return street
  // Tree beds flank the axial path to each side entry.
  if(a>17.74&&a<25.66&&(v< -3.72&&v> -13.72||v>1.89&&v<17.523))return null
  const {left,right,opening}=engineering.alley
  const dx=Math.abs(a-wing)
  if(dx<wingHalf+.203){
    const far=pair[1].z+pair[1].depth/2,near=pair[0].z-pair[0].depth/2
    if(dx>opening-.298&&(v>right-.347&&v<near||v>far&&v<left+.257))return null
    if(dx<=opening+.291&&(v>near-1.013&&v<near||v>far&&v<far+1.013))return null
  }
  if(v>20.571&&a<stair-width/2)return null
  return level
}

// The road in front of the two towers is level. Route the downhill lane
// around the end of the retaining wall, clear of the parapet and cedars.
export function xuefuRoad(points:V2[]){
  if(points.length===16&&Math.hypot(points[0][0]-269.9,points[0][1]-312.7)<.2){
    return [points[0],points[1],ADMIN.world(-roadEnd,roadAxis),ADMIN.world(roadEnd,roadAxis),
      ADMIN.world(57.437,roadAxis),ADMIN.world(68.063,30.56),...points.slice(4)]
  }
  if(points.length===9&&Math.hypot(points[0][0]-148.7,points[0][1]-300.3)<.2){
    return [ADMIN.world(57.437,roadAxis),ADMIN.world(57.471,42.44),ADMIN.world(58.91,51.881),
      ADMIN.world(62.179,63.266),ADMIN.world(66.769,78.071),...points.slice(4)]
  }
  return points
}
