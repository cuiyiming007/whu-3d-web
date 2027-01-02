import { Frame, lerp, smooth, type V2 } from './math.ts'
import { labLevel, lower11, gradeMonitor, gradeEleven, monitorBarriers, elevenBarriers, monitorFloor, elevenFloor } from './westLabsPlan.ts'
import { waterBase, waterLabBarriers, waterLabFloor, gradeWaterLab } from './waterLabPlan.ts'
import { workshopBase, workshopBarriers, workshopFloor, gradeWorkshop } from './workshopPlan.ts'
import { farmId,laboratoryIds,gradeLabs,labBarriers,labsFloor } from './songyuanLabsPlan.ts'
import { level10, gradeTen, barriersTen, floorTen } from './songyuanTenPlan.ts'
import { level9, gradeNine, barriersNine, floorNine } from './songyuanNinePlan.ts'
import { level3,barriersThree,hallBarriers,floorThree } from './songyuanThreePlan.ts'
import { baseLevel,libraryBarriers,libraryFloor } from './engineeringLibraryPlan.ts'
import { barriersEight, gradeEight, floorEight } from './songyuanEightPlan.ts'
import { barriersSeven, floorSeven, gradeSeven, hallW, hallD } from './songyuanSevenPlan.ts'
import { barriersSix, floorSix, gradeSix } from './songyuanSixPlan.ts'
import { gradeFive, barriersFive, floorFive } from './songyuanFivePlan.ts'
import { north,songyuan,southRise } from './songyuanPlan.ts'

/** The teaching blocks stand on either side of the forecourt.
 * Bearings here are relative to the axis of No. 1. */
export class SongBlock extends Frame {
  constructor(readonly id:string,u:number,v:number,yaw:number,readonly level:number){
    super(...songyuan.world(u,v),songyuan.yaw+yaw)
  }
  region(l:number,r:number,n:number,s:number):V2[]{
    return [this.world(l,n),this.world(r,n),this.world(r,s),this.world(l,s)]
  }
}
export const engineeringLibrary=new SongBlock('153744434',-68.032,-13.694,Math.PI-.0177,baseLevel)
export const song3=new SongBlock('153752966',68.781,-12.96,Math.PI+.00781,level3)
export const lecture3='380915252'
export const song4=new SongBlock('153751902',-109.185,70.682,Math.PI/2-.0146,10.968)
export const song5=new SongBlock('153752967',110.861,67.93,-Math.PI/2,12.494)
export const song6=new SongBlock('153751904',-110.12,122.04,Math.PI-.0128,10.099)
export const song7=new SongBlock('153752697',80.037,145.989,Math.PI-.0131,15.334)
export const highVoltage=new SongBlock('153752702',120.181,141.913,Math.PI,15.654)
export const song8=new SongBlock('153752721',1.89,134.31,Math.PI-.00995,14.364)
export const song9=new SongBlock('153753514',0,0,0,level9)
export const song10=new SongBlock('153753164',-104.92,-99.33,-.0116,level10)
export const labs=new SongBlock(farmId,.47,186.9,-.0129,0)
export const workshop=new SongBlock('r19071034-0',-91.901,232.357,Math.PI-.090882,workshopBase)
export const waterLab=new SongBlock('r20206556-0',-192.344,231.822,Math.PI-.0716854,waterBase)
export const monitoring=new SongBlock('153744028',-213.91674,336.64226,Math.PI+.05721961,labLevel)
export const song11=new SongBlock('153744031',-167.68813,337.15896,.05689956,lower11)
export const songBlocks=new Set([monitoring.id,song11.id,waterLab.id,workshop.id,...laboratoryIds,engineeringLibrary.id,song3.id,lecture3,song4.id,song5.id,song6.id,song7.id,highVoltage.id,song8.id,song9.id,song10.id])
// The two surveyed ends of Guizi Road meet the gate and the crossing.
// Keep them fixed. In between, the road threads past the east lab, the
// workshop and the gabled building, then rounds the corner of No. 11.
export function guiziRoad(path:V2[]){
  if(path.length!==7)return path
  const [a,b]=song11.local(...path[5]),[u,v]=song11.local(...path[6])
  if(Math.hypot(a-49.11,b+6.71)>.3||Math.hypot(u+74.69,v-54.911)>.3)return path
  const bend=[[64.768,-92.288],[63.541,-79.117],[62.18,-61.925],[61.403,-46.019],[61.085,-37.472],
    [59.956,-29.612],[58.011,-23.102],[55.461,-17.491],[52.451,-12.095],[49.11,-6.71],
    [41.778,-.243],[35.537,4.824],[29.713,9.389],[23.881,13.208],[16.737,17.196],
    [10.664,19.764],[3.667,22.356],[-4.514,26.383],[-13.211,30.869],[-21.414,34.278],
    [-30.728,37.601],[-42.389,41.882],[-57.113,47.917]]
  return [...path.slice(0,2),...bend.map(([x,z])=>song11.world(x,z)),path[6]]
}

export const wing=16.232,outer=36.957,bar=8.916,arm=23.31,project=2.557
export const axis4=bar+.941,steps4=4,landing4=.562,pier4=3.981
export const deck4=bar+5.081,tread4=.319,entry4=deck4+steps4*tread4
export const ramp4=9.795,run4=6.114
export const corner4=21.713,path4=37.337
export function walk4(v:number){
  return v<=corner4?0:(v-corner4)/(path4-corner4)*(north+southRise-song4.level)
}

function nearWestLabs(x:number,z:number){
  return x> -326&&x< -209&&z> -162&&z< -101
}
function nearWaterLab(x:number,z:number){
  return x> -332&&x< -166&&z> -274&&z< -126
}

function nearWorkshop(x:number,z:number){
  return x> -204&&x< -96&&z> -263&&z< -129
}

export function nearRows(x:number,z:number){
  return x> -227&&x<162&&z> -637&&z< -218||nearWorkshop(x,z)||nearWaterLab(x,z)||nearWestLabs(x,z)
}

export function gradeRows(x:number,z:number,y:number){
  if(nearWestLabs(x,z)){
    y=gradeEleven(...song11.local(x,z),y)
    y=gradeMonitor(...monitoring.local(x,z),y)
  }
  if(nearWaterLab(x,z))y=gradeWaterLab(...waterLab.local(x,z),y)
  if(nearWorkshop(x,z))y=gradeWorkshop(...workshop.local(x,z),y)
  if(!nearRows(x,z)||z>= -218)return y
  if(x< -71&&z< -477)y=gradeTen(...song10.local(x,z),y)
  if(x>8&&z< -451)y=gradeNine(...song9.local(x,z),y)
  if(x< -97&&z> -362)y=gradeSix(...song6.local(x,z),song6.level,y)
  if(x> -125&&x<8&&z> -372)y=gradeEight(...song8.local(x,z),song8.level,y)
  if(z> -320&&x> -92&&x<= -40)y=gradeLabs(...labs.local(x,z),y)
  if(x> -40){
    if(x>0)y=gradeFive(...song5.local(x,z),song5.level,y)
    if(z> -336)y=gradeSeven(...song7.local(x,z),song7.level,y)
    if(z> -320&&x<0)return gradeLabs(...labs.local(x,z),y)
    return y
  }
  const [u,v]=song4.local(x,z)
  // The rear of the west court and its eastern walk are on one terrace.
  // Ease off before the outer edge of Songyuan's south plaza.
  const d=Math.max(Math.abs(u)-38,-30-v,v-30)
  return lerp(song4.level-.064,y,smooth(0,7,d))
}

export type Barriers=(poly:V2[])=>void
export function songBarriers(id:string,mark:Barriers){
  if(id===monitoring.id)return monitorBarriers((...box)=>mark(monitoring.region(...box)))
  if(id===song11.id)return elevenBarriers((...box)=>mark(song11.region(...box)))
  if(id===waterLab.id)return waterLabBarriers((...box)=>mark(waterLab.region(...box)))
  if(id===workshop.id)return workshopBarriers((...box)=>mark(workshop.region(...box)))
  if(laboratoryIds.has(id))return labBarriers(id,(...box)=>mark(labs.region(...box)))
  if(id===engineeringLibrary.id)return libraryBarriers((...box)=>mark(engineeringLibrary.region(...box)))
  if(id===song10.id)return barriersTen((...box)=>mark(song10.region(...box)))
  if(id===song9.id)return barriersNine((...box)=>mark(song9.region(...box)))
  if(id===song3.id)return barriersThree((...box)=>mark(song3.region(...box)))
  if(id===lecture3)return hallBarriers((...box)=>mark(song3.region(...box)))
  if(id===song8.id)return barriersEight((...box)=>mark(song8.region(...box)))
  if(id===song7.id)return barriersSeven((...box)=>mark(song7.region(...box)))
  if(id===highVoltage.id)return mark(highVoltage.region(-hallW,hallW,-hallD,hallD))
  if(id===song6.id)return barriersSix((...box)=>mark(song6.region(...box)))
  if(id===song5.id)return barriersFive((...box)=>mark(song5.region(...box)))
  if(id!==song4.id)return
  const add=(l:number,r:number,n:number,s:number)=>mark(song4.region(l,r,n,s))
  add(-wing,wing,-bar,bar)
  add(-7.411,7.411,-bar-1.164,bar+.469)
  add(-7.411,-3.269,bar+.468,axis4)
  add(3.269,7.411,bar+.468,axis4)
  for(const sign of [-1,1]){
    const x=sign*(wing+outer)/2,a=5.369,h=(outer-wing)/2
    add(x-h,x+h,-arm,arm)
    add(x-a,x+a,-arm-3.656,arm+project)
    const u=sign*pier4
    add(u-.303,u+.303,deck4-1.16,deck4)
    // The rail borders the ramps. Leave both top landings open.
    add(sign*6.61-2.731,sign*6.61+2.731,deck4-.307,deck4-.132)
    add(sign*6.524-2.523,sign*6.524+2.523,axis4+.191,axis4+.377)
  }
}

export function rowFloor(x:number,z:number){
  if(nearWestLabs(x,z)){
    const a=monitorFloor(...monitoring.local(x,z))
    if(a!==undefined)return monitoring.level+a
    const b=elevenFloor(...song11.local(x,z))
    if(b!==undefined)return song11.level+b
  }
  if(nearWaterLab(x,z)){
    const h=waterLabFloor(...waterLab.local(x,z))
    if(h!==undefined)return waterLab.level+h
  }
  if(nearWorkshop(x,z)){
    const h=workshopFloor(...workshop.local(x,z))
    if(h!==undefined)return workshop.level+h
    if(z>= -218)return
  }
  if(z> -312&&x> -81&&x<0){
    const h=labsFloor(...labs.local(x,z))
    if(h!==undefined)return h
  }
  if(z< -477&&x< -71){
    const h=floorTen(...song10.local(x,z))
    if(h!==undefined)return song10.level+h
  }
  if(z< -451&&x>8){
    const h=floorNine(...song9.local(x,z))
    if(h!==undefined)return song9.level+h
  }
  if(z< -435&&x>5&&x<42){
    const h=floorThree(...song3.local(x,z))
    if(h!==undefined)return song3.level+h
  }
  if(z< -447&&x< -91){
    const h=libraryFloor(...engineeringLibrary.local(x,z))
    if(h!==undefined)return engineeringLibrary.level+h
  }
  if(x< -153&&z> -344){
    const h=floorSix(...song6.local(x,z))
    if(h!==undefined)return song6.level+h
  }
  if(z> -340&&x> -100&&x< -18){
    const h=floorEight(...song8.local(x,z))
    if(h!==undefined)return song8.level+h
  }
  if(z> -334&&x> -40){
    const h=floorSeven(...song7.local(x,z))
    if(h!==undefined)return song7.level+h
  }
  if(x>0){
    const h=floorFive(...song5.local(x,z))
    return h===undefined?undefined:song5.level+h
  }
  const [u,v]=song4.local(x,z),a=Math.abs(u),h=song4.level
  if(a>wing||v<bar||v>41)return
  if(a<=3.275&&v>=deck4&&v<entry4)
    return h+landing4*(steps4-Math.floor((v-deck4)/tread4))/steps4
  if(v>=axis4&&v<=deck4&&a<ramp4){
    return h+landing4*Math.min(1,(ramp4-a)/run4)
  }
  if(a<3.269&&v<axis4)return h+landing4
  if(a<3.082&&v>=entry4&&v<path4)return h+walk4(v)
}
