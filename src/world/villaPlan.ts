import { Frame, lerp, smooth, type V2 } from './math.ts'
import type { Relief } from './terrain.ts'
import { cross, floor13, house1, house3, walls13 } from './crossPlan.ts'
import * as row2 from './twoPlan.ts'
import * as twin from './pairedPlan.ts'
import * as row8 from './eightPlan.ts'
import * as row12 from './twelvePlan.ts'
import * as row13 from './thirteenPlan.ts'
import * as row11 from './elevenPlan.ts'
import * as row10 from './tenPlan.ts'
import * as row14 from './fourteenPlan.ts'
import * as row16 from './sixteenPlan.ts'
import * as row17 from './seventeenPlan.ts'
import * as row18 from './eighteenPlan.ts'
import * as row21 from './twentyOnePlan.ts'
import * as row20 from './twentyPlan.ts'
import * as row19 from './nineteenPlan.ts'
import { house6, house18 } from './collegeSites.ts'

/** Centres and angles from site 19994184. The mapped rectangles sometimes
 * cover the annex or just the main block. The section and frontages come
 * from the exhibition model and views of each row, not cadastral sizes. */
type Form='cross'|'dormers'|'gables'|'terraces'|'single'|'loggia'|'pair'|'fanlight'|'side'
interface Gallery { projection:number,span:number,pier:number }
const gallery:Record<number,Gallery>={
  8:row8,11:{projection:row11.projection,span:row11.span,pier:row11.right},
  12:row12,13:row13,14:row14,17:row17,
  19:{projection:row19.arcade,span:row19.span,pier:row19.inner},
}

export class Villa extends Frame {
  readonly porch:number
  readonly width:number
  readonly front:number
  readonly pierWidth:number
  constructor(readonly no:number,readonly key:string,x:number,z:number,yaw:number,
    readonly base:number,readonly w:number,readonly d:number,readonly form:Form) {
    super(x,z,yaw)
    const g=form==='gables'?twin:gallery[no]
    this.porch=g?.projection??(form==='loggia'?row18.arcade:0)
    this.width=g?.span??0
    this.pierWidth=g?.pier??0
    this.front=d/2-this.porch
  }
  get porches() {
    if(!this.porch||this.form==='loggia')return []
    const x=(this.w-this.width)/2
    return this.form==='single'?[this.no===13?0:this.no===11?-x:x]:[-x,x]
  }
}
export const villas=[
  new Villa(1,'1460728028',460.90,871.55,-.161,41.2,2*(house1.half+house1.east),2*house1.front,'cross'),
  new Villa(2,'1382740433',534.05,871.75,.010,44.6,2*row2.outer,2*row2.front,'dormers'),
  // Retain the map centre. The aerial view shows that the main
  // gable follows the north-south axis, unlike the map rectangle.
  new Villa(3,'1460728029',604.60,862.85,.047,44.8,2*(house3.half+house3.east),2*house3.front,'cross'),
  new Villa(4,'1382740436',661.05,855.00,.073,44.7,twin.width,2*twin.front,'gables'),
  new Villa(5,'1037341279',694.00,856.50,.242,43.3,twin.width,2*twin.front,'gables'),
  new Villa(6,house6.blocks[0],house6.x,house6.z,house6.yaw,house6.base,twin.width,2*twin.front,'gables'),
  new Villa(7,'1460728033',807.25,817.55,.298,46.9,twin.width,2*twin.front,'gables'),
  new Villa(8,'1383212282',854.45,773.35,.790,56.807,2*row8.half,2*row8.front,'single'),
  new Villa(9,'1383212284',819.85,780.65,.327,58.8,twin.width,2*twin.front,'gables'),
  new Villa(10,'1383212283',787.55,785.40,.213,61.5,2*row10.hw,2*row10.hz,'pair'),
  new Villa(11,'1382740434',743.60,793.65,.274,64.2,row11.half*2,row11.front*2,'single'),
  new Villa(12,'1382740435',702.70,810.40,.243,61.4,2*row12.half,2*row12.front,'terraces'),
  new Villa(13,'1382740438',675.15,815.55,.107,61.8,row13.half*2,row13.front*2,'single'),
  new Villa(14,'1382740437',645.90,823.25,.088,59.2,2*row14.half,2*row14.front,'single'),
  new Villa(16,'1460728031',523.00,791.45,.546,76.8,2*row16.half,2*row16.front,'side'),
  new Villa(17,'1460728032',559.65,778.10,-.210,82.5,2*row17.half,2*row17.front,'single'),
  new Villa(18,house18.blocks[0],house18.x,house18.z,house18.yaw,house18.base,row18.width,row18.depth,'loggia'),
  new Villa(19,'1037341275',661.25,773.90,Math.atan(1.6/19.2),79.5,2*row19.half,2*row19.front,'terraces'),
  new Villa(20,'1037341276',700.95,767.80,.149,78.93,2*row20.hw,2*row20.hz,'pair'),
  new Villa(21,'1383212281',786.15,758.25,.245,69.1,2*row21.hw,2*row21.hz,'fanlight'),
]
export const villaIds=new Set(villas.map(v=>v.key))
export const HOUSE_1=villas[0],HOUSE_3=villas[2]
export const HOUSE_2=villas.find(v=>v.no===2)!
export const HOUSE_8=villas.find(v=>v.no===8)!

export const HOUSE_14=villas.find(v=>v.no===14)!
export const HOUSE_13=villas.find(v=>v.no===13)!
export const HOUSE_11=villas.find(v=>v.no===11)!
export const HOUSE_10=villas.find(v=>v.no===10)!
export const HOUSE_12=villas.find(v=>v.no===12)!
export const HOUSE_20=villas.find(v=>v.no===20)!
export const HOUSE_21=villas.find(v=>v.no===21)!
export const HOUSE_16=villas.find(v=>v.no===16)!
export const HOUSE_17=villas.find(v=>v.no===17)!
export const HOUSE_18=villas.find(v=>v.no===18)!
export const HOUSE_19=villas.find(v=>v.no===19)!

/** Flights to the uphill doors. "stop" is the top riser, at the edge
 * of the horizontal landing. Share the extents with walking and collision. */
export const upperStairs=[
  {no:16,...row16.west},
  {no:17,...row17.west},
].map(s=>({...s,level:s.no===17?row17.first:row16.court,house:villas.find(v=>v.no===s.no)!}))
export const table16=row16.tea

function bank(h:Villa,x:number,z:number){
  if(h.form==='gables')return h.no===4?twin.fourthBank(x,z):twin.bank(z)
  switch(h.no){
    case 1:case 3:return .393*smooth(-1.177,-7.746,z)
    case 2:return .491*smooth(-3.518,-8.853,z)
    case 8:return row8.terrace8(z)
    case 12:return row12.terrace12(x,z)
    case 14:return row14.terrace14(x,z)
    case 16:return row16.terrace16(x,z)
    case 17:return 2.412*smooth(-1.5,-6.951,z)*(x< -4.48?smooth(-5.291,-8.457,z):1)
    default:return smooth(h.front-.42,-h.d/2-3.9,z)*(h.no<4?.44:2.38)
  }
}

const doubleHouses=villas.filter(v=>v.form==='gables')
export function upperFloor(x:number,z:number,ground:Relief){
  if(x>643&&x<837&&z>762&&z<873)for(const h of doubleHouses){
    if(Math.abs(x-h.x)>15||Math.abs(z-h.z)>15)continue
    const v=twin.pairedFloor(h.no,...h.local(x,z))
    if(v!==undefined)return h.base+v
  }
  if(Math.abs(x-HOUSE_8.x)<13&&Math.abs(z-HOUSE_8.z)<13){
    const y=row8.floor8(...HOUSE_8.local(x,z))
    if(y!==undefined)return HOUSE_8.base+y
  }
  if(x<494||x>628||z<748||z>818)return
  if(Math.abs(x-HOUSE_18.x)<22&&Math.abs(z-HOUSE_18.z)<16){
    const y=row18.floor18(...HOUSE_18.local(x,z))
    if(y!==undefined)return Math.max(HOUSE_18.base+y,ground.meshHeight(x,z))
  }
  for(const s of upperStairs){
    const h=s.house
    if(Math.abs(h.x-x)>21||Math.abs(h.z-z)>21)continue
    const [u,v]=h.local(x,z)
    const y=h.no===17?row17.floor17(u,v):row16.floor16(u,v)
    if(y!==undefined){
      // The far rim of the tea terrace disappears into the hillside.
      return h.no===16&&y===row16.tea.level?Math.max(h.base+y,ground.meshHeight(x,z)):h.base+y
    }
  }
}

/** Keep the downhill doorways exposed and let earth rise at the back. */
export function gradeVillas(x:number,z:number,y:number){
  if(x<429||x>894||z<729||z>915)return y
  for(const h of villas){
    if(h.no===6||h.no===18||h.no===19||Math.abs(x-h.x)>(h.no===14?36:28)||Math.abs(z-h.z)>25)continue
    const [u,v]=h.local(x,z)
    const rear=h.no===16||h.no===17
    // Leave space for the stone table on the east bank of No. 16.
    let half=rear?13.341:h.w/2+3.65
    if(h.no===16&&u>0)half=15.48
    if(h.no===17&&u<0)half=10.317
    if(h.no===1||h.no===3)half=15.49
    if(h.no===2)half=18.69
    if(h.no===14)half=u<0?23.679:12.741
    const back=rear||h.no===14?13.748:h.d/2+(h.form==='gables'?3.568:1.96)
    const a=Math.max(Math.abs(u)-half,v-h.d/2-(h.no<=3?11.81:5.24),-v-back)
    const terrace=h.base+bank(h,u,v)
    // The two ends of the bend are on different terraces. Keep the
    // shoulder of the museum clear of the narrow path behind No. 9.
    const feather=h.no===10&&u>0?6.859:h.no===16&&u>0||h.no===17&&u<0?9.51:11.6
    if(a<feather)y=lerp(terrace,y,smooth(0,feather,a))
  }
  return y
}

export function laterFloor(x:number,z:number){
  if(x<445||x>621||z<847||z>887)return
  for(let i=0;i<3;i++){
    const h=villas[i]
    if(Math.abs(x-h.x)>17||Math.abs(z-h.z)>15)continue
    const [u,v]=h.local(x,z)
    const y=h.no===2?row2.floor2(u,v):floor13(cross(h.no),u,v)
    if(y!==undefined)return h.base+y
  }
}

/** Keep the through arches open. Gate posts align with the curved
 * spandrels on both sides of each loggia. */
export function villaWalls(mark:(p:V2[])=>void){
  for(const h of villas){
    const box=(x:number,z:number,w:number,d:number)=>{
      mark([h.world(x-w/2,z-d/2),h.world(x+w/2,z-d/2),
        h.world(x+w/2,z+d/2),h.world(x-w/2,z+d/2)])
    }
    if(h.no<=3){
      if(h.no===2)row2.walls2(box,poly=>mark(poly.map(([x,z])=>h.world(x,z))))
      else walls13(cross(h.no),box)
      continue
    }
    if(h.no===19)box(0,row19.centre,h.w,row19.block)
    else box(0,-h.porch/2,h.w,h.d-h.porch)
    if(h.form==='loggia'){
      const {ground,front,wall,pierDepth,rearDepth}=row18
      for(const [l,r] of ground)box((l+r)*.5,front-pierDepth*.5,r-l,pierDepth)
      for(const [l,r] of [ground[0],ground[3]])box((l+r)*.5,wall+rearDepth*.5,r-l,rearDepth)
    }
    if(h.no===19){
      const {half,front,wall,inner,outer,court,pierDepth,returnDepth,side,flightWidth,sign}=row19
      for(const s of [-1,1]){
        box(s*(half-outer/2),front-pierDepth/2,outer,pierDepth)
        box(s*(court+inner/2),front-pierDepth/2,inner,pierDepth)
        box(s*(court+row19.rearPier/2),wall+returnDepth/2,row19.rearPier,returnDepth)
        box(s*(half-side/2),front-h.porch/2,side,h.porch)
        const {foot,topStep}=row19.stairRun(s)
        box(s*(half+flightWidth+.058),(-front-2.178+foot)/2,.164,front+2.178+foot)
        box(s*(half+row19.drain/2),(foot+topStep)/2,row19.drain,foot-topStep)
      }
      for(const s of [-1,1])box(row19.arch+s*.836,front-.367,.176,.19)
      box(sign.x,sign.z,1.084,.625)
      box(row19.bamboo.x,row19.bamboo.z,.373,.457)
      box(row19.westStand.x,row19.westStand.z,.229,2.024)
      box(row19.eastStand.x,row19.eastStand.z,.334,.253)
      box(0,-front-2.178,2*(half+flightWidth)+.235,.184)
      continue
    }
    if(h.no===8){
      row8.walls8(box)
      continue
    }
    if(h.no===12){
      row12.walls12(box)
      continue
    }
    if(h.no===13){
      const {edge,lowPier,front,wall,toe,heel,pier,postCentre,post,postZ,sign,approach,west,half}=row13
      for(const s of [-1,1]){
        box(s*(edge-lowPier(s)/2),front-toe/2,lowPier(s),toe)
        box(s*(edge-pier/2),wall+heel/2,pier,heel)
        box(s*postCentre,postZ,post,post)
      }
      box(sign.x,sign.z,.751,.482)
      box(approach.x,approach.z,.493,.488)
      box(west.side+.071,(west.end+west.corner)/2,.142,west.corner-west.end)
      box((west.side-half)/2,west.corner-.064,-half-west.side,.128)
      continue
    }
    if(h.no===11){
      const {board,cx,front,left,right,span,toe,returnDepth,wall}=row11
      for(const s of [-1,1]){
        const t=s<0?left:right
        box(cx+s*(span-t)/2,front-toe/2,t,toe)
        box(cx+s*(span-right)/2,wall+returnDepth/2,right,returnDepth)
      }
      box(board.x,board.z,board.width,board.depth)
      box(row11.guard.x,row11.guard.z,row11.guard.w,.065)
      box(-9.277,2.144,5.266,.414)
      continue
    }
    if(h.no===14){
      row14.walls14(box)
      continue
    }
    if(h.no===16||h.no===17){
      if(h.no===16)row16.walls16(box)
      else row17.walls17(box)
      continue
    }
    if(h.form==='gables')twin.pairedWalls(h.no,box)
    if(h.no===18){
      row18.walls18(box)
      continue
    }
    if(h.no===10){
      const {guide,trunk}=row10
      box(guide.x,guide.z,guide.w+.097,guide.d+.112)
      box(trunk.x,trunk.z,.678,.632)
    }
    const stair=upperStairs.find(s=>s.house===h)
    if(stair){
      for(const s of [-1,1])box(stair.x+s*(stair.w/2-.049),(stair.front+stair.stop)/2,.063,stair.front-stair.stop)
      const outer=stair.x-stair.w/2
      box(outer+.041,(stair.back+stair.stop)/2,.062,stair.stop-stair.back)
      box((outer-h.w/2)/2,stair.back,-h.w/2-outer,.061)
      const end=stair.x+stair.w/2-.049
      if(end<-h.w/2-.17)box((end-h.w/2)/2,stair.stop,-h.w/2-end,.065)
    }
    if(h.no===20){
      const {rail,end,hz,post,hw,flight,channel}=row20
      for(const s of [-1,1]){
        box(s*(rail+.074),(end+hz+.46)/2,.167,hz+.46-end)
        box(s*(hw+channel*.5),(flight[3]-hz)/2,channel,hz+flight[3])
      }
      box(post.x,post.z,.192,.192)
      box(0,end-.063,2*rail+.137,.161)
    }
    if(h.no===21){
      const {west,bay,width,depth,rail,rear,bank,canopy,slope,post}=row21
      box(west+depth/2,bay,depth,width)
      box((rail+west)/2,rear-.045,west-rail,.135)
      for(let i=1;i<bank.length;i++){
        const [x,z]=bank[i-1],[u,v]=bank[i]
        mark([h.world(x,z),h.world(u,v),h.world(u-.167,v-.147),h.world(x-.167,z-.147)])
      }
      box(post.x,post.z,.173,.173)
      for(let i=1;i<slope.length;i++){
        const [x,z]=slope[i-1],[u,v]=slope[i]
        mark([h.world(x,z),h.world(u,v),h.world(u,-1.85),h.world(x,-1.85)])
      }
      box(canopy.end-1.995,canopy.back-1.018,4.291,2.37)
      for(const z of [canopy.front,canopy.back])for(let i=0;i<5;i++)
        box(row21.hw+.959+i*(canopy.end-row21.hw-1.054)/4,z,.05,.072)
    }
  }
}

/** A street-level visitor may be closer to an unpinned house than to
 * the three catalogue entrances on this slope. */
export function villaAt(x:number,z:number){
  if(x<427||x>893||z<724||z>917)return
  let near:Villa|undefined,range=24*24
  for(const h of villas){
    const d=(x-h.x)**2+(z-h.z)**2
    if(d<range){range=d;near=h}
  }
  if(!near)return
  if(near.no===6)return '国学院 · 第 6 栋'
  if(near.no===10)return '闻一多纪念馆 · 第 10 栋'
  if(near.no===12)return '郭沫若故居 · 第 12 栋'
  if(near.no===19)return '周恩来旧居 · 第 19 栋'
  if(near.no===18)return '前沿交叉学科研究院 · 第 18 栋'
  return '十八栋 · 第 '+near.no+' 栋'
}
