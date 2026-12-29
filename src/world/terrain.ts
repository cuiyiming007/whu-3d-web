import { clamp, Frame, lerp, smooth, type V2 } from './math.ts'
import { gradeCampus } from './sites.ts'
import { gradeBank } from './lingboPlan.ts'
import { gradeColleges, house6, house18, scienceHallSite } from './collegeSites.ts'

type GardenWalk = 'path'|'spine'|'sweep'|'pergola'|'east'|'stones'|'nursery'|'wide'
export interface CampusData {
  campus: V2[]
  lake: V2[][]
  grounds: [string, V2[]][]
  buildings: [string, number, V2[]][]
  courts: Record<string,V2[][]>
  roads: [number, V2[]][]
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
export const gatePiers=[3.61,6.91]
export const MEMORIAL = new Frame(-286, 289)
// The monument looks down the long walk parallel to Classroom Building 2.
export const KUNPENG = new Frame(-202.4,110.5,-Math.PI/2-.322)
export const SQUARE_LEVEL=15.55, SQUARE_PAVING=.094
export const DAIS={x:-.55,width:3.23,back:-1.77,front:1.65,run:1.36,rise:.6,count:4}
export const HOUSE_18_ID = house18.blocks[0]
export const HOUSE_19 = new Frame(661.25,773.9,Math.atan(1.6/19.2))
export const HOUSE_19_ID = '1037341275'
export const PAVILION_BASE = 11.45
export const COTTAGE_BASE = 79.5
// The detailed models in these footprints have custom collision geometry.
export const customFootprints = new Set([
  '103753737','103753740','103753734','1383419887','1383419888','1383210125',
  '1443847861','1443847863','1488493449','r19232955-0','r19232956-0',
  ...Array.from({length:7},(_,i)=>String(1389536025+i)),
  ...Array.from({length:6},(_,i)=>String(1444076090+i)),
])
// Rectangular houses within OSM site relation 19994184. Keep their wall collisions.
export const villaIds = new Set([
  HOUSE_19_ID,'1037341276',house6.blocks[0],'1037341279','1382740433','1382740434',
  '1382740436','1382740437','1382740438','1383212281','1383212282','1383212283',
  '1383212284','1460728029',HOUSE_18_ID,'1460728031','1460728032','1460728033',
])
export const LIBRARY = 39, AVENUE = 23, ATHLETICS = 18, ADMIN_BASE = 28
export const ARCHES = [-54, 0, 54]
// The gatehouses sit on a shallow stone step. The two light wells in
// each dormitory leave continuous roof walks beside the stair parapets.
export const DORM = {
  bays:[-81,-27,27,81], wellWidth:33.6, wells:[[38.79,43.49],[50.25,59.74]],
  towerZ:62, towerWidth:12.18, towerDepth:8.26,
  baseWidth:15.94, baseDepth:9.73, step:.22, parapetZ:66.45, capDepth:.39,
} as const
export const STAIR_FRONT = 66.6, STAIR_BACK = 30.6
export const TREAD = .312, RISER = (LIBRARY - AVENUE) / 95
export const LANDING = (STAIR_FRONT - STAIR_BACK - 95 * TREAD) / 4

export function stepFront(i: number) {
  return STAIR_FRONT - i * TREAD - Math.floor(Math.min(i,94) / 19) * LANDING
}
export function stairHeight(z: number) {
  const stride = TREAD * 19 + LANDING
  const d = clamp(STAIR_FRONT - z, 0, STAIR_FRONT - STAIR_BACK)
  const flight = Math.floor(d / stride)
  return AVENUE + RISER * (flight * 19 + Math.min(19, (d - flight * stride) / TREAD))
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
export const xs=axis(-1440,-864,1105,1740), zs=axis(-1050,-85,887,1590)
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
        this.samples[j*xs.length+i]=gradeBank(xs[i],zs[j],this.height(xs[i],zs[j]))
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
      y = patch(y, COTTAGE_BASE, Math.max(Math.abs(x-661)-12,Math.abs(z-778)-13), 18)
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
      const h = lerp(ADMIN_BASE,ATHLETICS,smooth(33.4,36.2+7*smooth(22,30,Math.abs(a)),b))
      y = patch(y, h, Math.max(Math.abs(a)-52,-36-b,b-45), 30)
    }
    if (x < 335 && x > -335 && z < 332 && z > -144) {
      y = patch(y, 15, Math.hypot((x+232)*1.16,z-149)-34, 45)
      y = patch(y, 10, Math.hypot((x+109)*.83,z-250)-51, 26)
      y = patch(y, 20, Math.max(Math.abs(x-62)-46,Math.abs(z-193)-39), 32)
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
      }
      // Cut the slope under the three stair runs so that no terrain protrudes
      // through the treads. The roof and plaza meet at the top landing.
      const floor = z <= 29 ? LIBRARY : z < 68 ? Math.max(AVENUE, stairHeight(z+.8)-.65) : AVENUE
      y = patch(y, floor, Math.max(Math.abs(x)-108, -44-z, z-88), 34)
    }
    y=gradeColleges(x,z,gradeCampus(x,z,y))
    if(x> -218&&x< -187&&z>95&&z<126)
      y=patch(y,SQUARE_LEVEL,Math.hypot(x-KUNPENG.x,z-KUNPENG.z)-8.4,6.6)
    if(x< -255&&z>256)y=patch(y,PAVILION_BASE,Math.hypot(x+286,z-289)-8,15)
    return y
  }
}
