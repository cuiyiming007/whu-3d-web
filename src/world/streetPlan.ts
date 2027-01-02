import type { V2 } from './math.ts'
import { hydraulics } from './heritageSites.ts'
import { doors, scienceHallSite } from './collegeSites.ts'
import { domeOffset, labBend, labStreet } from './scienceTerrace.ts'
import { bs } from './banshanPlan.ts'
import { home16 } from './songCourtsPlan.ts'
import { guiziRoad } from './songyuanRows.ts'
import { xuefuRoad } from './engineeringPlan.ts'
import { donorHall, eastApproach, westApproach, passages, front, rear } from './yugangPlan.ts'

// The corner room of 宋卿体育馆 and the west flowerbed of 鲲鹏广场
// leave just over 6.5 m between them. Each point carries its own half
// carriageway, in metres. Keep the crossing on the approach to the steps.
const bend:[number,number,number][]=[
  [-200.3,152.8,3.77],[-199.6,143.5,3.77],[-200.2,137.9,3.65],
  [-202.62,132.48,3.18],[-205.248,128.435,2.68],[-208.129,125.53,2.183],
  [-209.944,123.716,2.071],[-212.537,121.608,2.081],[-216.25,119.603,2.41],
  [-219.598,117.711,2.85],[-223.765,115.017,3.406],[-228.841,108.711,3.77],
  [-232.883,101.468,3.77],[-237.024,96.626,3.71],[-245.132,88.133,3.46],[-252.174,80.494,3.77],
]
export const squareWidths=bend.map(p=>p[2])
const turn=bend.map<V2>(([x,z])=>[x,z])
export const atSquareBend=(p:V2[])=>p[0]===turn[0]

// The lane sketched across the forecourt passes through the planters.
// It runs straight along the flower boxes in the recent views from both
// ends. The small access drive to 校友之家 leaves it just west of the house.
export function banshanWay(p:V2[]):V2[]|undefined{
  const [x,z]=p[0]??[]
  const d=doors.banshan,join=()=>d.world(20.37,8.188)
  if(p.length===2&&Math.hypot(x-152,z-539.3)<.06&&Math.hypot(p[1][0]-150.6,p[1][1]-554.2)<.06)
    return [join(),p[1]]
  if(p.length===6&&Math.hypot(x-118.3,z-531.6)<.06)
    return [p[0],d.world(53.35,3.284),d.world(51.162,1.391),d.world(47.621,1.268),
      d.world(38.334,2.705),d.world(28.835,5.785),join(),d.world(16.154,bs.drive),
      d.world(-15.984,bs.drive),d.world(-20.557,10.483),d.world(-46.612,23.651),
      p[4],p[5]]
}

const lab=([east,z]:V2)=>scienceHallSite.world(east,z+domeOffset)

export function accessWay(p:V2[]):V2[]|undefined{
  if(p.length===2&&Math.hypot(p[0][0]-291.3,p[0][1]-17.9)<.06&&Math.hypot(p[1][0]-289.9,p[1][1]-29.9)<.06){
    return [lab(labBend),p[1]]
  }
  return banshanWay(p)
}

// Identify a survey line from its start and length, not the order of
// entries in campus.json. Use the same alignment on the map, under
// the terrain, in street lookup and when setting out the kerbs. These
// small shifts allow for steps, projecting corners and retaining walls.
export function streetPlan(p:V2[]):V2[]{
  if(!p.length)return p
  const access=accessWay(p)
  if(access)return access
  const [x,z]=p[0]
  const from=(u:number,v:number,n:number)=>p.length===n&&Math.abs(x-u)<.06&&Math.abs(z-v)<.06
  // At intersections multiple two-point ways share the same start.
  const segment=(u:number,v:number,a:number,b:number)=>from(u,v,2)&&Math.hypot(p[1][0]-a,p[1][1]-b)<.06
  // The two ranges of the old Science College are separated by a
  // garden. Turn north behind the deeper lab wing and rejoin the short
  // path to the specimen building outside the projection of its eaves.
  if(from(71.4,-195.8,19))return [...p.slice(0,13),...labStreet.map(lab),...p.slice(15)]
  // Bend the two approach roads into the wide portal of 于刚·宋晓楼.
  const hall=([u,v]:V2)=>donorHall.world(u,v)
  if(segment(-597.5,154.7,-580.4,155.8))return [p[0],...westApproach.slice(1).map(hall)]
  if(segment(-533.3,158.8,-488.9,161.6))return [...eastApproach.slice(0,-1).map(hall),p[1]]
  if(segment(-519.2,98.8,-522.6,159.3))return [p[0],hall(eastApproach[1])]
  if(segment(-577.1,95.2,-593.8,94.1))return [hall([passages[1],rear]),p[1]]
  if(segment(-519.2,98.8,-530,98.1))return [p[0],hall([passages[1],front])]
  // The OSM lane behind No. 15 crosses the lower flight of No. 16.
  // Keep both ways joined on the lane side of the bottom tread.
  const atSixteen=(x:number,z:number)=>home16.frame.world(x,z)
  if(from(355.2,-64.4,3))return [p[0],p[1],atSixteen(-24.026,4.713),
    atSixteen(-13.657,6.657),atSixteen(-7.768,8.871),atSixteen(-3.986,9.246),
    atSixteen(4.518,9.244),atSixteen(7.538,8.721)]
  if(from(227.8,-78.6,4))return [atSixteen(7.538,8.721),atSixteen(12.416,6.566),...p.slice(1)]
  if(from(-200.3,152.8,13)){
    // 桂园路 returns to its original course past 教二. At the other
    // end the north kerb follows the full length of 桂园一舍.
    return [...turn,...p.slice(6,11),[-440.837,16.378],[-458.346,15.586],
      [-484.299,15.072],[-507.021,14.403],[-518.025,14.92],p[12]]
  }
  if(from(-45.3,-24.1,24)){
    // 樱园西路 skirts the law school light well, the kitchen wing of
    // the old dining hall, then 樱园四舍 at the turn onto Sakura Avenue.
    return [...p.slice(0,2),[-58.76,-31.16],[-64.82,-32.991],[-76.964,-34.704],
      [-82.57,-33.751],[-86.89,-32.197],[-94.646,-28.873],[-99.4,-27.407],
      [-109.263,-26.871],[-115.061,-26.32],p[6],p[7],[-171.248,-28.902],
      [-186.196,-32.617],[-197.931,-35.172],[-202.93,-35.361],[-207.062,-34.198],
      [-210.805,-31.613],...p.slice(10,22),[-116,76.6],[-105.471,79.48],p[23]]
  }
  if(from(252.6,437.2,16)){
    // 梅园二路. Keep the lowest tread and the two handrails of the
    // hydraulics institute on the footway, then round the west wall.
    const a=(x:number,z:number)=>hydraulics.world(x,z)
    return [...p.slice(0,4),a(-24.7,27.8),a(-10.7,28.2),a(-4.5,28.5),a(1.3,28.3),
      a(7.3,27.5),a(12.7,26.2),a(22.17,23.277),a(34.192,22.641),a(40.114,21.92),
      a(45.778,19.498),...p.slice(6,9),[27.638,471.841],[21.614,479.453],
      [11.304,492.041],[-1.248,509.342],p[10],[-43.278,557.958],
      [-53.744,563.837],[-62.817,568.461],[-73.988,573.72],...p.slice(13)]
  }
  if(from(-326.6,-76.1,5)){
    // West branch of 桂子路. The opposite corners at 教三 and its
    // neighbour project into the bend. Both paths meet beside 教二.
    return [p[0],[-326.171,-38.961],[-323.218,-32.831],[-319.412,-26.134],
      [-314.129,-18.734],[-307.129,-9.61],[-301.164,-2.17],[-296.103,4.904],
      [-283.198,23.368],p[3],[-252.054,68.92],[-248.891,79.439],turn[14]]
  }
  // 梅园一舍, the entrance steps of 梅园食堂 and the lab on 环山南路.
  if(from(-21.4,429.9,7))return [p[0],[-22.6,385.76],[-23.86,369.536],[-24.31,359.014],
    [-24.655,348.91],[-25.012,345.029],[-26.094,342.625],[-28.366,340.939],[-30.976,340.292],
    [-36.982,340.124],[-48.6,340.926],p[5],p[6]]
  if(from(93.1,375.9,11))return [...p.slice(0,6),[-55.96,477.63],[-63.989,493.581],
    [-72.362,511.911],[-79.354,524.201],[-81.871,533.306],...p.slice(7)]
  if(from(-90.7,650.6,45))return [...p.slice(0,4),[-50.02,695.61],[-42.87,701.51],
    [-34.34,709.428],[-26.276,715.541],[-20.6,718.256],[-13.66,719.012],
    ...p.slice(7,43),[846.184,793.131],[858.857,787.783],...p.slice(43)]
  if(from(915.8,760.7,35))return [...p.slice(0,29),[340.397,501.13],[314.183,491.913],...p.slice(30)]
  if(from(-277.8,802.5,9))return [p[0],[-311.938,781.702],[-319.74,777.638],[-332.008,773.392],
    [-340.129,772.619],[-348.043,772.982],[-355.243,774.766],[-364.567,778.956],...p.slice(5)]
  // Narrow approaches at the lakeside residences, 雅各楼 and the
  // long stairs and elevated links on the engineering campus.
  if(from(714.7,246.3,5))return [...p.slice(0,4),[693.006,64.892],[686.761,46.481],
    [687.001,37.411],[687.174,29.031],[685.781,22.959],p[4]]
  if(from(-302.4,-393.8,4))return [p[0],[-305.607,-381.278],[-306.927,-368.61],
    [-306.324,-363.831],p[2],p[3]]
  if(segment(319.1,-251.9,349.4,-506.9))return [p[0],[327.948,-319.749],[330.597,-346.068],
    [333.287,-369.082],[335.183,-391.997],p[1]]
  if(segment(82.7,-279.8,319.1,-251.9))return [p[0],[225.01,-262.49],[255.04,-257.681],
    [277.31,-254.997],[289.62,-253.761],p[1]]
  if(segment(-195.2,-345.2,23,-322.3))return [p[0],[-174.668,-345.222],[-146.982,-342.117],
    [-107.556,-338.012],[-77.842,-334.778],[-26.641,-329.409],[-5.974,-326.923],p[1]]
  return xuefuRoad(guiziRoad(p))
}
