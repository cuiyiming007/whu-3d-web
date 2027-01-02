import { Frame, clamp, inside, lerp, smooth, type V2, type V3 } from './math.ts'

// The two long elevations of the canteen front different streets. The
// datum is the outdoor terrace, between the street and the row of shops.
export const meiDiningId='103751587',hall=new Frame(-25.816,495.341,.878462)
export const terrace=21.51,shops=6.93,street=-4.056,plinth=-2.184
export const portal=new Frame(-20.961,-9.602,Math.PI-.0383)
export const columnX=2.979,columnZ=1.512
export const staff=new Frame(-55.43,-4.55,-Math.PI/2)
export const staffPosts=[-7.193,-4.143,-1.212,1.704,4.379,6.565,7.216]
export const shades=[-3.113,-.921,1.317,3.536,5.746],shadeDepth=2.244
export const staffPath:V2[]=[[-65.166,-12.055],[-69.176,-11.717],[-82.675,-11.153],
  [-85.284,-10.429],[-85.284,-2.197],[-72.611,-2.127],[-71.279,-1.373],[-65.166,-1.263]]
export const staffPlanting:V2[]=[[-71.226,-11.492],[-76.747,-11.491],[-82.136,-11.007],
  [-80.121,-2.088],[-70.869,-1.405],[-64.68,1.687],[-60.462,2.716]]
export const atHall=(u:number,y:number,v:number):V3=>{
  const [x,z]=hall.world(u,v)
  return [x,terrace+y,z]
}

// The curved window follows the line of the dining hall, not the longer
// line of the balustrade. Each survey point is also a seam in the eaves.
export const glassLine:V2[]=[
  [-17.9,-9.43],[-12.86,-10.88],[-7.33,-13.13],[-1.24,-15.19],[3.63,-16.37],
  [9.33,-17.33],[14.07,-17.88],[19.39,-17.88],[27.51,-17.34],[37.51,-16.4],
]
// The upper notice and the stone lettering overlook the same flower
// bed. Reuse its angled edge for both signs, the paving and the guard.
const eastJamb:V2=[39.101,-24.045],eastReturn:V2=[42.93,-23.303]
export const cornerSign=new Frame((eastJamb[0]+eastReturn[0])/2,(eastJamb[1]+eastReturn[1])/2,
  Math.atan2(eastReturn[1]-eastJamb[1],eastJamb[0]-eastReturn[0]))
export const signWall=Math.hypot(eastReturn[1]-eastJamb[1],eastReturn[0]-eastJamb[0])
export const barrier:V2[]=[
  [-11.429,-15.565],[-11.83,-19.66],[-8.88,-20.8],[-3.45,-22.71],[2.32,-24.37],
  [7.4,-25.6],[14.02,-26.55],[18.89,-26.95],[24.84,-26.82],[34.662,-25.881],[37.186,-24.095],eastJamb,eastReturn,[42.93,-22.496],
]
export const tables:V2[]=[[-8.67,-18.51],[-2.35,-20.76],[4.37,-22.05],
  [10.29,-23.06],[16.14,-23.37],[22.34,-23.57],[30.03,-23.85]]
export const shadeRow:V2[]=[[-12.632,-14.034],[-6.194,-18.294],[-.028,-20.854],[6.522,-22.554],
  [12.492,-23.241],[19.351,-23.611],[25.882,-23.633],[33.464,-23.197]]
export const eastPlane:V2=[39.628,-25.977]
export const pit:V2=[-21.93,-21.969]
export const westHall:V2[]=[[-55.43,12.015],[-55.43,-15.28],[-28.091,-13.529],[-27.292,-10.829],[-24.252,-9.682],[-24.252,12.015]]
export const centreHall:V2[]=[[-24.252,12.015],[-24.252,-9.682],...glassLine,[55.44,-13.73],[55.49,1.68],[54.17,6.67],[-11.798,6.4],[-11.798,12.015]]
export const rear:V2[]=[[-11.798,.014],[55.49,.014],[55.49,1.68],[54.17,6.67],[49.36,18.72],[36.35,18.86],
  [36.35,13.53],[17.4,13.39],[-9.63,13.07],[-9.58,18.62],[-55.12,18.84],[-55.43,11.908],[-11.798,11.908]]
export const returnToRoad:V2[]=[[58.84,-16.79],[58.88,-.35],[59.272,2.432],[51.44,2.432],[52.13,-11.66],
  [36.224,-15.12],[37.21,-20.05]]
const paving:V2[]=[[-27.321,-8.122],[-27.321,-13.264],[-26.436,-18.732],[-21.67,-18.732],
  [-21.67,-13.729],[-16.402,-13.729],[-16.402,-15.304],...barrier,[37.41,-22.496],[37.21,-20.05],[37.334,-14.236],[24,-6],[-14,-5]]
export const shopWalk:V2[]=[[-55.17,18.3],[-10.287,18.3],[-10.287,12.813],[36.719,13.175],
  [36.719,18.257],[55.57,18.257],[55.57,21.716],[59.272,21.716],[59.272,24.391],[-55.17,24.391]]

export interface Flight {f:Frame,w:number,low:number,high:number,n:number,run:number}
function flight(x:number,z:number,yaw:number,w:number,low:number,high:number,n:number,run:number):Flight {
  return {f:new Frame(x,z,yaw),w,low,high,n,run}
}
export const treeFlight=flight(-21.857,-24.504,0,5.953,street,plinth,12,3.984)
export const pitLevel=(v:number)=>street+.173+(pit[1]+v-treeFlight.f.z)*(plinth-street)/treeFlight.run
export const turns=[
  flight(-17.913,-18.732,0,3.022,plinth,plinth/2,7,2.281),
  flight(-19.424,-15.09,-Math.PI/2,2.722,plinth/2,0,7,2.246),
]
// A second route from Meiyuan First Road forks at the foot of the
// switchback below the east corner, beside the low flower bed.
const corner=-1.56
export const eastRuns=[
  flight(41.424,-32.532,0,2.961,street,corner,16,5.568),
  flight(48.942,-33.518,-.626,2.536,street,corner,16,8.472),
  flight(44.971,-25.193,Math.PI/2,2.328,corner,corner/2,5,1.8),
  flight(46.771,-21.273,-Math.PI/2,2.446,corner/2,0,5,1.8),
]
export const toShops=[0,1,2].map(i=>flight(57.428,2.432+i*6.958,0,3.688,
  shops*i/3,shops*(i+1)/3,14,5.368))
export const mainSteps=flight(portal.x-.043,-10.822,0,4.823,0,.298,2,.756)
export const flights=[treeFlight,...turns,...eastRuns,...toShops,mainSteps]
const rect=(l:number,r:number,a:number,b:number):V2[]=>[[l,a],[r,a],[r,b],[l,b]]
export const pads:[number,V2[]][]=[
  [plinth,[[-33.918,-20.108],[-27.431,-21.199],[-24.835,-20.52],[-18.88,-20.52],[-16.402,-20.52],
    [-16.402,-18.732],[-33.918,-18.732]]],
  [plinth/2,rect(-19.424,-16.402,-16.451,-13.729)],
  [0,paving],[0,returnToRoad],[0,rect(-65.166,-54.232,-13.649,4.57)],[0,staffPath],
  [corner,[[37.991,-26.964],[42.905,-26.964],[42.951,-27.395],[45.006,-25.909],[44.971,-24.029],[37.991,-24.029]]],
  [corner/2,rect(46.771,49.964,-26.357,-20.05)],
  [0,[[37.41,-22.496],[44.971,-22.496],[44.971,-20.05],[37.21,-20.05],[37.109,-19.72]]],
  ...[1,2].map((i):[number,V2[]]=>[shops*i/3,rect(55.584,59.272,2.432+i*6.958-1.59,2.432+i*6.958)]),
  [shops,shopWalk],
]
export const rails:V3[][]=[
  ...[-24.831,-18.882].map((u):V3[]=>[[u,street,-24.504],[u,plinth,-20.52]]),
  [[-18.882,plinth,-20.52],[-16.402,plinth,-20.52],[-16.402,plinth,-18.732],[-16.402,plinth/2,-16.451],[-16.402,plinth/2,-13.729]],
  [[-19.424,plinth,-18.732],[-19.424,plinth/2,-16.451],[-21.67,0,-16.451],[-21.67,0,-18.732],[-26.113,0,-18.732]],
  [[-16.402,0,-13.729],[-21.67,0,-13.729]],
  [[-16.402,0,-13.729],[-16.402,0,-15.304],...barrier.map(([x,z]):V3=>[x,0,z])],
  [[42.93,0,-22.496],[44.971,0,-22.496],[46.771,corner/2,-22.496]],
  [[37.21,0,-20.05],[44.971,0,-20.05],[46.771,corner/2,-20.05],[49.964,corner/2,-20.05],[49.964,corner/2,-26.357],[46.771,corner/2,-26.357],[44.971,corner,-26.357]],
  [[43.918,corner,-24.029],[44.971,corner,-24.029],[46.771,corner/2,-24.029]],
  [[39.944,street,-32.532],[39.944,corner,-26.964],[37.991,corner,-26.964],[37.991,corner,-24.029]],
  [[42.904,street,-32.532],[42.904,corner,-26.964]],
  [[49.97,street,-32.775],[45.006,corner,-25.91]],
  [[37.21,0,-20.05],[58.84,0,-16.79],[58.88,0,-.35]],
  ...[55.584,59.272].map((x):V3[]=>toShops.flatMap(({low,high,f,run}):V3[]=>[[x,low,f.z],[x,high,f.z+run]])),
]

export function hallFloor(x:number,z:number){
  if(x< -96||x>45||z<420||z>563)return
  const [u,v]=hall.local(x,z)
  if(u< -86||u>60||v< -35||v>25)return
  for(const {f,w,low,high,n,run} of flights){
    const [a,b]=f.local(u,v)
    if(Math.abs(a)>w/2+.001||b< -.001||b>run+.001)continue
    return terrace+lerp(low,high,clamp(Math.ceil(b*n/run)/n))
  }
  for(const [h,p] of pads)if(inside(p,u,v))return terrace+h
}

export function hallWalls(mark:(p:V2[])=>void){
  const wall=(p:V2[])=>mark(p.map(q=>hall.world(...q)))
  for(const p of [westHall,centreHall,rear])wall(p)
  for(const [x,z] of staffPlanting)wall(rect(x-.281,x+.281,z-.281,z+.281))
  wall(rect(-67.252,-60.26,.433,3.202))
  wall(rect(-85.214,-72.438,-2.147,-1.066))
  for(const x of shades)wall(rect(x-.398,x+.398,shadeDepth-.794,shadeDepth+.794).map(p=>staff.world(...p)))
  for(const x of staffPosts)wall(rect(x-.121,x+.121,.568,.945).map(p=>staff.world(...p)))
  wall(rect(eastPlane[0]-.237,eastPlane[0]+.237,eastPlane[1]-.24,eastPlane[1]+.24))
  const [a,b]=eastRuns
  wall([a.f.world(a.w/2,0),a.f.world(a.w/2,a.run),b.f.world(-b.w/2,b.run),b.f.world(-b.w/2,0)])
  wall(rect(39.096,43.917,-24.202,-23.301))
  wall(rect(-8.543,-7.449,0,2.603).map(p=>staff.world(...p)))
  wall(rect(7.326,8.09,0,2.542).map(p=>staff.world(...p)))
  wall(rect(-55.43,-31.508,-15.545,-13.22))
  wall(rect(-33.931,-26.753,-18.732,-11.931))
  wall(rect(3.579,6.055,.749,1.514).map(p=>portal.world(...p)))
  wall(rect(pit[0]-.824,pit[0]+.824,pit[1]-.992,pit[1]+.992))
  for(const [u,v] of tables)wall(rect(u-.845,u+.845,v-.71,v+.71))
  for(const [u,v] of shadeRow)wall(rect(u-.163,u+.163,v-.163,v+.163))
  for(const x of [-columnX,columnX])wall(rect(x-.422,x+.422,columnZ-.422,columnZ+.422).map(p=>portal.world(...p)))
  for(const line of rails)for(let i=1;i<line.length;i++){
    const [a,,b]=line[i-1],[c,,d]=line[i]
    if(a!==c||b!==d)wall([[a,b],[c,d]])
  }
}

export function gradeHall(x:number,z:number,y:number){
  if(x< -104||x>54||z<410||z>576)return y
  const [u,v]=hall.local(x,z)
  // Meiyuan First Road bends up to a broad brick court west of the
  // staff grille. The toilet block sits on the uphill side of the path.
  const lane=Math.max(-87.621-u,u+61.23,-12.991-v,v+.393)
  if(lane<7)y=lerp(terrace-.219,y,smooth(0,7,lane))
  const outside=Math.max(-65.861-u,u-61.882,-35.4-v,v-28.38)
  if(outside>=9)return y
  // Leave a cell under the retaining walls so the coarse elevation
  // triangles cannot cut across the two short flights or the shop fronts.
  const low=street-.182
  const below=lerp(low,-.213,smooth(-17.15,-8.8,v))
  const west=lerp(low,-.354,smooth(-30.25,-15.775,v))
  const road=lerp(below,west,smooth(-33,-52,u))
  const slope=lerp(road,shops-.226,smooth(-1.43+9.72*smooth(46,53,-u),16.285,v))
  const under=lerp(road,shops-.226,clamp((v-5.62)/16.225))
  return lerp(terrace+lerp(slope,under,smooth(44,53.3,u)),y,smooth(0,9,outside))
}
