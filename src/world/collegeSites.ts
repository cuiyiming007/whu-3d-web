import { clamp, Frame, lerp, smooth, type V3 } from './math.ts'

// Each frame faces the principal facade of a cluster. Several institutes
// share the same walls, but some have their own doors on different wings.
type Pad=[left:number,right:number,back:number,front:number]
export class College extends Frame {
  constructor(readonly blocks:string[], x:number,z:number,yaw:number, readonly base:number,
    readonly pad:Pad, readonly feather=17) {super(x,z,yaw)}
  point(u:number,h:number,v:number):V3 {
    const [x,z]=this.world(u,v)
    return [x,h+this.base,z]
  }
}
export const faculties={
  leijun:new College(['r20242739-0'],-738.2,447.2,1.17,1.7,[-69,70,-39,38]),
  hongyi:new College(['103752735'],-687.7,500.1,Math.PI-.216,1.84,[-26,25,-54,5],11),
  computer:new College(['r19172631-0'],-623.5,-12.4,-.055,1.52,[-75,81,-71,70]),
  zhenhua:new College(['1337114127','1444619751','1444619752'],-550,440,-.318,4.38,[-42,53,-55,65],12),
  yugang:new College(['1472505869'],-546.6,133.2,-1.626,2.34,[-57,57,-39,39]),
  chemistry:new College(['r19078055-0'],-510.8,299.1,1.25,6.12,[-68,67,-76,64],22),
  physics:new College(['103751580','358205726','1477342114'],-247,633,-.43,9.53,[-65,64,-46,53],21),
  advanced:new College(['953298303','953298302','1476723182'],-549,707,.703,2.47,[-34,41,-70,93]),
  marxism:new College(['103753736'],334.4,287.4,-1.743,22.24,[-41,40,-33,31],26),
  humanities:new College(['103940632'],367.2,196.1,-1.679,22.1,[-39,39,-36,37],21),
  journalism:new College(['r9602997-0'],371.9,106.3,-1.676,25.64,[-32,32,-32,33],21),
  sociology:new College(['103940871'],416.6,49.9,-1.69,28.9,[-22,22,-20,25],10),
  specimen:new College(['103940636'],317.9,43.1,-.101,28.18,[-28,29,-14,17],14),
  banshan:new College(['1382740439'],171.8,548.3,Math.PI-.073,58,[-16,16,-8,15],12),
  lawschool:new College(['r19078053-0'],658.4,301.3,-.126,6.74,[-72,73,-34,35]),
  languages:new College(['r19078052-0'],652,208.4,-.132,4.06,[-55,60,-43,43]),
  economics:new College(['r19078054-0'],851,339.2,-.127,4.1,[-85,84,-52,47]),
  international:new College(['103944708'],891.7,483.2,-.181,7.83,[-18,18,-10,16],14),
  information:new College(['103746730'],992.2,613,.604,14.24,[-42,41,-44,36],34),
  socialresearch:new College(['1337114129'],851.9,61.9,-.012,1.82,[-74,74,-33,35],14),
} as const
export type CollegeId=keyof typeof faculties
export const collegeIds=new Set(Object.values(faculties).flatMap(c=>c.blocks))

// These historic buildings already have full models. Share their frames
// with the current schools and keep them out of the generic building pass.
export const scienceHallSite=new College(['1444076092'],221,43,-.108,31,[23,62,-25,-7],5)
export const house6=new College(['1037341278'],733.4,841.65,Math.atan(5.6/18),45.7,[-11,11,-6,9],14)
export const house18=new College(['1460728030'],607.35,779.75,Math.atan(-3.4/17.1),79.66,[-11,11,-7,10],17)
const all=[...Object.values(faculties),scienceHallSite,house6,house18]

export function gradeColleges(x:number,z:number,y:number){
  for(const site of all){
    if(Math.abs(x-site.x)>136||Math.abs(z-site.z)>136)continue
    const [l,r,b,f]=site.pad,[u,v]=site.local(x,z)
    const d=Math.max(l-u,u-r,b-v,v-f)
    if(d<site.feather)y=lerp(site.base,y,smooth(0,site.feather,d))
  }
  // Keep the threshold, stair treads and their landing clear of ground
  // triangles. The approach then blends into the slope of the neighbouring
  // road. The natural DEM includes the crowns of the trees around Luojia.
  for(const d of portals){
    if(Math.abs(x-d.x)>80||Math.abs(z-d.z)>80)continue
    const [u,v]=d.local(x,z)
    const distance=Math.max(Math.abs(u)-d.width*.5-4.1,-v-1.3,v-d.distance)
    if(distance>=16)continue
    const limit=.091*Math.max(0,v-d.front-6.2)
    const hillside=d===doors.marxism||d===doors.humanities||d===doors.journalism
    const floor=d.site.base+(hillside?-limit*.84:clamp(y-d.site.base,-limit,limit))
    y=lerp(floor,y,smooth(0,16,distance))
  }
  return y
}

export class Portal extends Frame {
  readonly localFrame:Frame
  readonly glass:number
  readonly landing:number
  readonly front:number
  constructor(readonly site:College, u:number,v:number,angle:number,
    readonly width:number,readonly run:number,readonly rise:number,readonly distance:number,offset=0,
    readonly startX=0) {
    super(...site.world(u,v),site.yaw+angle)
    this.localFrame=new Frame(u,v,angle)
    this.glass=.651+offset
    this.landing=1.71+offset
    this.front=run+this.landing
  }
  point(u:number,h:number,v:number):V3 {
    const [x,z]=this.world(u,v)
    return [x,h+this.site.base,z]
  }
}

// Distances are in local metres. A door frame is also the origin for its
// steps, its walking camera and the matching gap through the vegetation.
const c=faculties
export const doors={
  leijun:new Portal(c.leijun,-14,28,0,16,4.3,.84,59,1.3),
  hongyi:new Portal(c.hongyi,0,0,0,7.87,2.05,.59,25.4,0,-1.2),
  computer:new Portal(c.computer,3.35,53,0,24,5.4,1.18,57,.89),
  zhenhua:new Portal(c.zhenhua,-19.6,58,0,12,3.88,.82,42),
  history:new Portal(c.zhenhua,7.6,-49,Math.PI,10,3.1,.52,28.3),
  philosophy:new Portal(c.zhenhua,46,-11,Math.PI*.5,11,3.9,.74,30.6),
  yugang:new Portal(c.yugang,1.5,33,0,18,4.2,.83,43),
  chemistry:new Portal(c.chemistry,-8,58,0,13.6,5.7,1.42,48),
  physics:new Portal(c.physics,47,43,0,13.6,3.3,.52,37),
  advanced:new Portal(c.advanced,11.5,87.62,.133,12,3.6,.64,34),
  marxism:new Portal(c.marxism,27,22,0,8.5,3.27,.7,37),
  humanities:new Portal(c.humanities,0,31,0,20,5.5,1.04,48,1.37),
  journalism:new Portal(c.journalism,2,21,0,17.4,7.3,2.4,40,.4),
  sociology:new Portal(c.sociology,-10.5,13.5,-.59,7.6,2.64,.53,25),
  specimen:new Portal(c.specimen,2.06,9.65,0,9.2,3.32,.75,32),
  banshan:new Portal(c.banshan,-.31,5.34,0,3.51,1.63,.49,18.6),
  lawschool:new Portal(c.lawschool,-2,-17,Math.PI,17.1,5.36,1.23,38,2.34),
  languages:new Portal(c.languages,16,17.5,0,17.1,4.32,.88,37,2.34),
  economics:new Portal(c.economics,-43,12,0,16.7,4.73,.96,22.8,0,14.5),
  international:new Portal(c.international,5,10,0,5.4,2.7,.46,25,0,4.5),
  information:new Portal(c.information,-31,-8,-Math.PI/2,13,5.1,1.34,32),
  socialresearch:new Portal(c.socialresearch,-6,16,0,15.6,4.4,.85,44),
  durham:new Portal(scienceHallSite,52.81,-24.82,Math.PI,4.32,1.54,.61,17.8,0,4.1),
  aais:new Portal(house18,0,.77,0,3.49,.46,.17,15.9),
  guoxue:new Portal(house6,0,4.89,0,3.08,1.05,.46,13.9),
} as const
export type EntranceId=keyof typeof doors
const portals=Object.values(doors)

// Approximate paved area in front of each portico (half width, depth).
// Ground cover and scenery use the same clearances as the pavement.
export const courts:Record<EntranceId,[number,number]>={
  leijun:[16,24],computer:[28,20],zhenhua:[26,31],history:[12,9],philosophy:[18,17],
  yugang:[21,11],chemistry:[14,14],physics:[15,14],advanced:[13,9],
  marxism:[12,20],humanities:[25.1,24],journalism:[13.5,27],sociology:[7.5,5.1],
  banshan:[15.8,9.1],specimen:[15.3,25.2],lawschool:[22.3,22.9],languages:[21,25.7],
  economics:[25.9,19.42],international:[7.6,8.3],information:[15.9,12.4],socialresearch:[16.3,11.9],
  durham:[8.34,7.25],aais:[9.44,7.6],guoxue:[6.8,5.2],hongyi:[11.3,8.8],
}
const openings=Object.entries(doors).map(([id,door])=>({door,bounds:courts[id as EntranceId]}))

export function collegeStep(x:number,z:number){
  for(const door of portals){
    if(Math.abs(x-door.x)>22||Math.abs(z-door.z)>22)continue
    const [u,v]=door.local(x,z)
    if(Math.abs(u)<door.width/2&&v>=0&&v<door.front){
      return door.site.base+.087+door.rise*clamp((door.front-v)/door.run)
    }
  }
}

export function blocksEntrance(x:number,z:number) {
  for(const {door:d,bounds} of openings){
    if(Math.abs(x-d.x)>74||Math.abs(z-d.z)>74)continue
    const [u,v]=d.local(x,z)
    if(d===doors.banshan&&v>1&&v<42&&Math.abs(u+v*.22)<18)return true
    if(d===doors.aais&&v>0&&v<36&&u>-17.2&&u<14)return true
    if(d===doors.guoxue&&v>0&&v<34&&Math.abs(u)<15.9)return true
    if(d===doors.durham&&v>0&&v<25&&Math.abs(u)<12.2)return true
    if(v>-.73&&v<bounds[1]+.75&&Math.abs(u)<bounds[0]+.94)return true
    if(v<-1.4||v>d.distance+3.4)continue
    const side=Math.abs(u-d.startX*clamp(v/d.distance))
    if(side<(v<=d.front+5?d.width*.57+3.3:6.42))return true
  }
  return false
}
