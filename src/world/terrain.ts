import { dormLocal } from './dormPlan.ts'
import { gradePrimary } from './primaryPlan.ts'
import { clamp, Frame, lerp, smooth, type V2 } from './math.ts'
import { gradeCampus, gradeFourth } from './sites.ts'
import { gradeBank } from './lingboPlan.ts'
import { gradeScience } from './scienceTerrace.ts'
import { gradeSquare } from './kunpengPlan.ts'
import { gradeSongCourts } from './songCourtsPlan.ts'
import { gradeNorthDorms } from './songDormPlan.ts'
import { gradeFourteen } from './songFourteenPlan.ts'
import { gradeModelHall } from './hydraulicPlan.ts'
import { gradePractice } from './practicePlan.ts'
import { gradeExpress } from './meiExpressPlan.ts'
import { gradeWest } from './westServicesPlan.ts'
import { gradeStation } from './stationPlan.ts'
import { gradeMapleDorms } from './mapleDormPlan.ts'
import { gradeMaple, mapleDiningId } from './mapleDiningPlan.ts'
import { gradeLakeHall, lakeDiningId } from './lakeDiningPlan.ts'
import { gradeHall, meiDiningId } from './meiDiningPlan.ts'
import { diningId, gradeDining } from './diningPlan.ts'
import { gradeGuiWest } from './guiWestPlan.ts'
import { gradeGym } from './gymPlan.ts'
import { gradeCourts } from './meiCourtsPlan.ts'
import { gradeMei, meiIds } from './meicaoPlan.ts'
import { gradeHeritage, heritageSites } from './heritageSites.ts'
import { centre,marketGrade,nearMarket } from './gongxuePlan.ts'
import { canteen,canteenGrade,byCanteen } from './songDiningPlan.ts'
import { blueMoon,moonGrade,nearMoon } from './blueMoonPlan.ts'
import { stadium,nearStadium,stadiumGrade } from './songyuanStadiumPlan.ts'
import { gradeSongyuan } from './songyuanPlan.ts'
import { gradeLibrary } from './engineeringLibraryPlan.ts'
import { gradeThree } from './songyuanThreePlan.ts'
import { gradeRows,engineeringLibrary,song3 } from './songyuanRows.ts'
import { gradeUrban } from './urbanPlan.ts'
import { gradeTuan } from './butterflyPlan.ts'
import { gradeLodge, lodgeId } from './lodgePlan.ts'
import { gradeClub } from './clubPlan.ts'
import { gradeMiddle } from './middleLanePlan.ts'
import { gradeEnlai } from './enlaiPlan.ts'
import { gradeLane, gradeWestFlight } from './villaLanePlan.ts'
import { gradeVillas, HOUSE_19 } from './villaPlan.ts'
export { HOUSE_19, villaIds } from './villaPlan.ts'
import { gradeColleges, house18, scienceHallSite } from './collegeSites.ts'

type GardenWalk = 'path'|'spine'|'sweep'|'pergola'|'east'|'stones'|'nursery'|'wide'
export interface BuildingInfo {
  use?:string
  name?:string
  entrances?:[number,number,string][]
  height?:number
  roof?:number
  wall?:number
}
export interface CampusData {
  campus: V2[]
  lake: V2[][]
  moon: { bank: V2[], island: V2[], bridge: V2[], deck: V2[] }
  plots: { lake:V2[], ridge:V2[][], moon:V2[] }
  grounds: [string, V2[]][]
  buildings: [string, number, V2[]][]
  woodlandMask?: Record<string,V2[]>
  buildingInfo: Record<string,BuildingInfo>
  courts: Record<string,V2[][]>
  roads: [number, V2[]][]
  songyuan: { roadStart:number,blocks:string[] }
  avenues: [number, string, boolean][]
  lingbo: { deck: V2[][], beach: V2[], rope: V2[] }
  kunpeng: { paving: V2[], beds: V2[][] }
  garden: {
    lawn:V2[], forecourt:V2[], motto:V2[], islands:[V2[],V2[]][],
    paths:[number,GardenWalk][], plazas:V2[][], beds:V2[][], yard:V2[], plots:V2[][],
    connectors:number[], traffic_island:V2[],
    pergola:V2[], trees:V2[], rows:V2[][]
  }
}

export const ADMIN = new Frame(190, 337, Math.PI - .108)
export const SCIENCE = scienceHallSite
export const GATE = new Frame(-678.75, 604, -1.1)
// The paving and the motto turn slightly relative to the arch.
export const HANLIN = new Frame(-645.325,588.775,-1.126)
export const gatePiers=[3.668,6.639]
export const MEMORIAL = new Frame(-286.07,289.738,Math.PI+.104)
export const TOWER = new Frame(678.56,720.74,-.109)
export const TOWER_BASE = 85
export const HOUSE_18_ID = house18.blocks[0]
export const HOUSE_19_ID = HOUSE_19.key
export const PAVILION_BASE = 11.45
export const COTTAGE_BASE = HOUSE_19.base
// The detailed models in these footprints have custom collision geometry.
export const customFootprints = new Set([
  ...meiIds,lodgeId,diningId,meiDiningId,lakeDiningId,mapleDiningId,
  '103753737','103753740','103753734','1383419887','1383419888','1383210125',
  ...heritageSites.map(s=>s.id),
  '103947068','1443847861','1443847863','1488493449','r19232955-0','r19232956-0',
  ...Array.from({length:7},(_,i)=>String(1389536025+i)),
  ...Array.from({length:6},(_,i)=>String(1444076090+i)),
])
export const LIBRARY = 39, AVENUE = 23, ATHLETICS = 18, ADMIN_BASE = 28
export const ARCHES = [-54, 0, 54]
export const STAIR_FRONT = 73.36, STAIR_BACK = 30.6
export const TREAD = .247, RISER = (LIBRARY - AVENUE) / 95
// The longitudinal section shows a street flight, a deep landing under
// the portal, a short inner flight, then one flight per dormitory floor.
// Interpolate between the surveyed ends. Positions are in avenue metres.
export const dormFlights=[
  {first:0,steps:15,z:STAIR_FRONT},
  {first:15,steps:12,z:62.125},
  ...Array.from({length:4},(_,i)=>({
    first:27+17*i,steps:17,z:STAIR_BACK+TREAD*17+(3-i)*6.776,
  })),
]
export const approachLevel=15*RISER, approachEdge=STAIR_FRONT-15*TREAD
// Repeated module in roof coordinates. The fourth house fans out in dormPlan.
// The outer light well opens onto a lower sun terrace, then a tiled canopy.
export const DORM = {
  bays:[-81,-27,27,81], wellWidth:31.46, wells:[[40.216,45.82],[52.05,57.58]],
  courtDrop:[.576,.822],
  storey:17*RISER, sunEnd:63.24, eaveZ:65.69,
  towerZ:62.625, towerWidth:12.414, towerDepth:6.816,
  // The street piers flank a wider covered hall. On the uphill side
  // the window wall is flush with the attic and the open stair narrows.
  aisle:3.096, archHalf:2.724, frontHalf:2.281, archDepth:.688, archFront:66.756, archBack:59.086,
  stairHalf:2.733, rearHalf:2.411, rearCrown:12.326,
  baseWidth:15.94, baseDepth:8.81, step:.12, parapetZ:66.45, capDepth:.39,
} as const
// Two open galleries below the roof or the sun terrace, with a
// short flight down to the drained paving in each light well.
export function dormCourtFloor(i:number) {
  return LIBRARY-(2+i)*DORM.storey-DORM.courtDrop[i]
}
export function stepFront(i: number) {
  const f=dormFlights.find(f=>i<f.first+f.steps)
  return f?f.z-(i-f.first)*TREAD:STAIR_BACK
}
export function stairHeight(z: number) {
  for(const f of dormFlights) {
    const i=(f.z-z)/TREAD
    if(i<=f.steps)return AVENUE+RISER*(f.first+Math.max(0,i))
  }
  return LIBRARY
}

export function avenueZ(x: number) {
  return x < 0 ? 79 - x * .05 + x*x*.0004 : x < 109 ? 79 - .006*x : 78.35+(x-109)*.095
}

function patch(y: number, h: number, outside: number, feather: number) {
  return outside < 0 ? h : outside > feather ? y : lerp(h, y, smooth(0, feather, outside))
}

function axis(start:number,lo:number,hi:number,stop:number) {
  const a:number[]=[]
  for(let x=start;x<=stop;x+=x<lo||x>hi?18:5)a.push(x)
  return a
}
// Preserve the alignment of the grid with the original Lion Hill landings.
export const xs=axis(-1440,-864,1105,1740)
// Keep the original grid lines and split the steep north-to-south grades
// through the design school, Hongyi Avenue and the Songyuan courts. A single break at the foot of 樱园西路
// keeps the terrain behind the retaining wall beside the old club.
export const zs=axis(-1050,-85,887,1590).flatMap(z=>z===-330?[z,z+2,z+4,z+6,z+8,z+10,z+12,z+14,z+16]
  :z>=-510&&z< -408||z>=-384&&z< -276||z>=-258&&z< -78?[z,z+6,z+12]:z===-23?[z,-21.47]:[z])
export function cell(a:number[],x:number) {
  let i=0,j=a.length-1
  while(j-i>1) {
    const k=(i+j)>>1
    if(a[k]<=x)i=k
    else j=k
  }
  return i
}

/** Copernicus surface with local terraces. Heights describe the model, not surveyed elevations. */
export class Relief {
  private samples?: Float32Array
  constructor(private readonly grid: Uint8Array) {
    if (grid.length !== 213 * 177) throw new Error('地形数据不完整')
  }
  sample(x: number, z: number) {
    const u = clamp((x+1440)/15, 0, 211.999), v = clamp((z+1050)/15, 0, 175.999)
    const i = Math.floor(u), j = Math.floor(v), k = j*213+i
    const h = this.grid
    return .5 * lerp(lerp(h[k], h[k+1], u-i), lerp(h[k+213], h[k+214], u-i), v-j) - 3
  }
  get heights() {
    if(!this.samples) {
      this.samples=new Float32Array(xs.length*zs.length)
      for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++)
        this.samples[j*xs.length+i]=gradeSquare(xs[i],zs[j],gradeBank(xs[i],zs[j],this.height(xs[i],zs[j])))
    }
    return this.samples
  }
  /** Interpolate the same pair of triangles used by terrainTiles. */
  meshHeight(x:number,z:number,i=cell(xs,x),j=cell(zs,z)) {
    const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j])
    const h=this.heights,k=j*xs.length+i,t=k+xs.length
    return u+v<=1 ? h[k]*(1-u-v)+h[k+1]*u+h[t]*v :
      h[t+1]*(u+v-1)+h[k+1]*(1-v)+h[t]*(1-u)
  }
  height(x: number, z: number) {
    let y = this.sample(x,z)
    if (x > 80 && z > 405) {
      const d = Math.hypot((x-473)/360,(z-721)/195)
      y += 10 * Math.exp(-d*d*1.7)
      y = patch(y, 98, Math.hypot(x-468,z-721)-16, 78)
      const slope=(468-x)*.532+(721-z)*.847
      y -= 12*smooth(10,44,slope)*(1-smooth(48,182,slope))*smooth(0,.72,slope/Math.max(1,Math.hypot(468-x,721-z)))
      y = patch(y, 85, Math.hypot(x-679,z-721)-15, 50)
      y = gradeMiddle(x,z,gradeVillas(x,z,y))
      y = patch(y, COTTAGE_BASE, Math.max(Math.abs(x-661)-12,Math.abs(z-778)-13), 18)
      y = gradeWestFlight(x,z,gradeEnlai(x,z,gradeLane(x,z,y)))
      y = patch(y, 58, Math.max(Math.abs(x-176)-24,Math.abs(z-548)-14), 40)
    }
    if (x < -500 && z > 460) {
      const [u,v] = GATE.local(x,z)
      y = patch(y, 3, Math.max(Math.abs(u)-39, Math.abs(v)-87), 42)
    }
    if (x > 65 && x < 410 && z > -65 && z < 464) {
      const [a,b] = ADMIN.local(x,z)
      const [u,v] = SCIENCE.local(x,z)
      y = patch(y, ATHLETICS, Math.max(Math.abs(a)-74, 43-b, b-227), 44)
      y = patch(y, 31, Math.max(Math.abs(u)-65,Math.abs(v)-23), 27)
      // The steep drop is inside the masonry. The road deck bridges it.
      // Taper into the wooded banks outside the stairheads.
      const edge=smooth(13.5,40.46,Math.abs(a))
      const h = lerp(ADMIN_BASE,ATHLETICS,smooth(31.92+8.19*edge,37.88+12.547*edge,b))
      y = patch(y, h, Math.max(Math.abs(a)-52,-36-b,b-45), 30)
      // Xuefu Road stays at the deck level over both transverse joints.
      // Outside the stone wings the two arms descend towards the next
      // junctions. The west one turns onto Wenti Road behind the stands.
      const axis=Math.abs(a)
      if(axis>41&&axis<112&&b>8&&b<95) {
        const level=lerp(ADMIN_BASE,a>0?22.72:21.926,smooth(a>0?66:57,a>0?97:93,axis))
        const end=a>0?94:89
        const apron=Math.max(axis-end,20-b,b-36.96)
        y=patch(y,level,apron,12.6)
        if(a>42&&a<94) {
          // Carry the slope down over the full length of the bend. The
          // flat inner track starts beyond the bank on the left.
          const centre=57.35+.103*Math.max(0,b-38)+.189*Math.max(0,b-52)
          const edge=Math.max(centre-a-6.6,a-centre-8.4,25-b,b-74)
          const drop=smooth(35.862,78.748,b)
          const shoulder=lerp(ADMIN_BASE,ATHLETICS+.236,drop)
          const bank=smooth(Math.max(43,b-14),Math.max(50,b-8.33),a)
          y=lerp(y,shoulder,bank*(1-smooth(0,8.21,edge)))
        }
      }
    }
    if (x < 335 && x > -335 && z < 332 && z > -144) {
      y = patch(y, 15, Math.hypot((x+232)*1.16,z-149)-34, 45)
      y = patch(y, 10, Math.hypot((x+109)*.83,z-250)-51, 26)
      y = gradeMei(x,z,patch(y, 20, Math.max(Math.abs(x-62)-46,Math.abs(z-193)-39), 32))
      const r = Math.max(Math.abs(x+151)-49, Math.abs(z-.26*(x+119))-12)
      y = patch(y, 34, r, 27)
      const az = avenueZ(x)
      y = patch(y, AVENUE, Math.max(-112-x,x-273,Math.abs(z-az)-6), 21)
      if(x>147&&x<290&&z>39&&z<90){
        const [u,v]=SCIENCE.local(x,z)
        const foot=lerp(31,AVENUE,clamp((v-26.25)/11.4))
        y = patch(y,foot,Math.max(Math.abs(u)-60,10-v,v-37.7),6)
      }
      if(x>110&&x<296&&z>79&&z<126){
        const [u,v]=SCIENCE.local(x,z)
        const slope=lerp(AVENUE,ATHLETICS,clamp((v-54.25)/8.22))
        y=patch(y,slope,Math.max(Math.abs(u)-62,50-v,v-72),6)
        // A terrain cell is wider than several steps. Start the cut
        // early so the last treads stay above the interpolated slope.
        const bed=lerp(AVENUE,ATHLETICS-.321,clamp((v-53.673)/6.239))
        y=patch(y,bed,Math.max(Math.abs(u)-7.46,51-v,v-63.19),3.22)
      }
      // Cut the slope under the three stair runs so that no terrain protrudes
      // through the treads. The roof and plaza meet at the top landing.
      const floor = z <= 29 ? LIBRARY : z < 68 ? Math.max(AVENUE, stairHeight(z+.8)-1.14) : AVENUE
      y = patch(y, floor, Math.max(Math.abs(x)-108, -44-z, z-88), 34)
      y = gradeClub(x,z,y)
      // Clear one terrain cell beyond each sunken court. Otherwise the
      // hill itself crosses the exposed windows below the first parapet.
      if(z>30&&z<63&&x> -110&&x<103) {
        const [u,v]=dormLocal(x,z)
        if(DORM.bays.some(c=>Math.abs(u-c)<DORM.wellWidth/2+5)){
          DORM.wells.forEach(([back,front],i)=>{
            if(v>=back-5&&v<=front+5)y=Math.min(y,dormCourtFloor(i)-.32)
          })
        }
      }
    }
    y=gradeSongyuan(x,z,gradeRows(x,z,gradeUrban(x,z,y)))
    if(nearStadium(x,z))y=stadiumGrade(...stadium.local(x,z),y)
    if(byCanteen(x,z))y=canteenGrade(...canteen.local(x,z),y)
    if(nearMarket(x,z))y=marketGrade(...centre.local(x,z),y)
    if(nearMoon(x,z))y=moonGrade(...blueMoon.local(x,z),y)
    if(x> -17&&x<103&&z< -388&&z> -487)y=gradeThree(...song3.local(x,z),y)
    if(x< -79&&x> -201&&z< -411&&z> -510)y=gradeLibrary(...engineeringLibrary.local(x,z),y)
    y=gradeLodge(x,z,gradeCourts(x,z,y))
    y=gradeDining(x,z,gradeGuiWest(x,z,gradeGym(x,z,gradeColleges(x,z,gradeCampus(x,z,y)))))
    y=gradeWest(x,z,gradeMapleDorms(x,z,gradeMaple(x,z,y)))
    y=gradeModelHall(x,z,gradeExpress(x,z,gradePractice(x,z,y)))
    y=gradeSongCourts(x,z,gradeNorthDorms(x,z,gradeFourteen(x,z,y)))
    y=gradeLakeHall(x,z,gradeStation(x,z,gradeHall(x,z,y)))
    // The galleries and the path between the two laboratory ranges are
    // at a single level. Avoid the neighbouring faculty pads spilling in.
    if(x>140&&x<356&&z> -47&&z<105) {
      const [u,v]=SCIENCE.local(x,z)
      y=patch(y,31,Math.max(Math.abs(u)-64,-28-v,v-16.1),5)
      y=gradeScience(y,SCIENCE.base,u,v)
    }
    // The flower walk skirts the eastern island. In both long views the
    // benches stay level between the posts, with no step at the crossing.
    if(x> -324&&x< -275&&z>430&&z<491){
      const edge=Math.abs(Math.hypot(x+310.259,z-455.458)-20.517)-5.16
      y=patch(y,4.901+.0046*(462-z),Math.max(edge,-311-x,441-z),9.66)
    }
    if(x< -255&&z>256){
      const [u,v]=MEMORIAL.local(x,z)
      y=patch(y,PAVILION_BASE,Math.max(Math.abs(u)-7,-7-v,v-14.1),7.2)
    }
    return gradePrimary(x,z,gradeTuan(x,z,gradeHeritage(x,z,gradeFourth(x,z,y))))
  }
}
