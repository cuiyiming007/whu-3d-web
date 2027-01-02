import { sides } from './details.ts'
import { type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { northFlight, sideFlight } from './clubTerrace.ts'
import {
  auditorium, club, clubBody, clubCourt, courtLevel, hillLevel, landing, stairCorner, terrace, westApron,
  apronX, bendZ, rampHeight, rampX, wallPath, northStair, opensOntoStairs,
} from './clubPlan.ts'
import { clubUpperDoor } from './clubDoor.ts'
import { brick, hallWindows, sideWall } from './clubWindows.ts'
import { diningEnd } from './clubDining.ts'
import { clubKitchen } from './clubKitchen.ts'
import { upperEntrance } from './clubBridge.ts'
import { clubCourts } from './clubCourts.ts'
import { clubRoof } from './clubRoof.ts'

const plaster=0xdaceba,up=landing-courtLevel
const {east,south,arcade,door}=clubBody

function mainHall(m:Model) {
  // The bottom of the stair is fixed to the high pavement. The lower
  // wall projects beyond the gabled auditorium, under a return eave.
  m.box(0,-.311,0,east*2-.636,5.043,(south-.239)*2,brick,Skin.limeBrick)
  m.box(0,4.36,0,(door-.026)*2,1.598,15.873,limestone,Skin.ashlar)
  m.box(0,5.188,0,(arcade-.132)*2,2.922,15.424,plaster,Skin.render)
  m.box(0,7.835,0,24.227,3.64,7.55,plaster,Skin.render)
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>{
      sideWall(m,s<0)
      hallWindows(m,false)
      hallWindows(m,true)
    })
    m.at(east*s,0,0,s*Math.PI/2,()=>diningEnd(m,s>0))
    m.at(door*s,up,0,s*Math.PI/2,()=>clubUpperDoor(m,s>0))
  }
  upperEntrance(m)
  clubRoof(m)
  clubCourts(m)
}

function retainingWall(m:Model){
  const low=courtLevel-.73,h=hillLevel
  const brickwork=0x847766
  // Sloping return beside 樱园西路. The walk and the wall end together
  // near the low, north approach to the club.
  const ramp=(t:number,y:number,z=bendZ):V3=>[
    rampX+t*(apronX-rampX),courtLevel+t*(h-courtLevel)+y,z,
  ]
  m.quad(ramp(0,0),ramp(1,0),ramp(1,0,-23),ramp(0,0,-23),0xd9cbb7,Skin.paving,apronX-rampX,23+bendZ)
  m.quad([rampX,low,bendZ],[apronX,low,bendZ],ramp(1,.31),ramp(0,.31),brickwork,Skin.bond)
  m.quad(ramp(1,0,bendZ-.22),ramp(0,0,bendZ-.22),ramp(0,.31,bendZ-.22),ramp(1,.31,bendZ-.22),brickwork,Skin.bond)
  m.quad(ramp(0,.31),ramp(1,.31),ramp(1,.31,bendZ-.22),ramp(0,.31,bendZ-.22),cement,Skin.granite)
  // Solid edge between the pavement and the lower road mesh.
  for(const [a,b] of [[rampX,apronX],[apronX,-80]]){
    const p:V3=[a,rampHeight(a),-23],q:V3=[b,rampHeight(b),-23]
    m.quad([b,q[1]-.211,-23],[a,p[1]-.211,-23],p,q,0xb8a894,Skin.granite,b-a,.211)
  }
  for(let j=1;j<wallPath.length;j++){
    const [x,z]=wallPath[j-1],[u,v]=wallPath[j]
    const length=Math.hypot(x-u,z-v)
    m.at((x+u)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
      m.box(0,low,0,length+.064,h-low,.33,brickwork,Skin.bond,.78,true)
      if(opensOntoStairs(j))return
      m.box(0,h-.008,0,length+.051,.447,.249,brickwork,Skin.bond)
      m.box(0,h+.432,0,length+.059,.085,.293,0xb4a99b,Skin.granite)
    })
  }
}

function platform(m:Model) {
  const h=hillLevel-courtLevel
  m.polygon(westApron,hillLevel,0xe6d8bc,Skin.paving)
  m.at(club.x,courtLevel,club.z,club.yaw,()=>{
    m.polygon(clubCourt,0,0xd7c8b4,Skin.paving)
    // The retaining wall continues downhill below the court edge.
    for(let i=0;i<clubCourt.length;i++){
      const [x,z]=clubCourt[i],[a,b]=clubCourt[(i+1)%clubCourt.length]
      m.quad([a,-4.82,b],[x,-4.82,z],[x,0,z],[a,0,b],weathered,Skin.brick,Math.hypot(a-x,b-z),4.82)
    }
  })
  retainingWall(m)
  m.at(northStair.x,courtLevel,northStair.z,northStair.yaw,()=>northFlight(m,h))
  m.at(terrace.x,courtLevel,terrace.z,terrace.yaw,()=>{
    sideFlight(m,h)
  })
  const a=stairCorner
  m.box((-107.5+a[0])*.5,courtLevel-1.63,a[1],107.5+a[0],h+1.617,.206,brick,Skin.brick)
  m.box(-107.447,courtLevel-4.67,28.89,.193,h+4.666,4.155,brick,Skin.brick)
  // Close the exposed end of the upper paving against the splayed
  // wall of Fourth House, above the lower court.
  m.box(-104.31,courtLevel-4.67,30.899,6.317,h+4.665,.198,brick,Skin.brick)
  for(const [x,z,w,d] of [[-104.31,30.899,6.317,.21],[-107.447,29.204,.21,3.396],[-105.088,a[1],4.768,.21]]){
    m.box(x,hillLevel-.01,z,w,.429,d,brick,Skin.bond)
    m.box(x,hillLevel+.419,z,w+.049,.063,d+.049,weathered,Skin.granite)
  }
}

export function* studentClub() {
  const hall=new Model('deferred'),wing=new Model('deferred')
  hall.at(auditorium.x,courtLevel,auditorium.z,auditorium.yaw,()=>mainHall(hall))
  wing.at(club.x,courtLevel,club.z,club.yaw,()=>clubKitchen(wing))
  platform(hall)
  yield hall
  yield wing
}
