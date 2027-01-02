import { Model, Skin } from './mesh.ts'
import { boundsOf, TAU, type V2, type V3 } from './math.ts'
import { sides, stairs } from './details.ts'
import { cement, highlight } from './heritage.ts'
import { ballCourt } from './courts.ts'
import { GYM, bleacherEnds, forecourt, pitchFloor, pitchLevel, platform, stepAxis } from './gymPlan.ts'
import type { CampusData } from './terrain.ts'

const paint=0xe9e9de
export const refereeX=5.746
export const PITCH=GYM.world(-14.249,-106.92)
export const pitchYaw=GYM.yaw+Math.PI/2+.031
export function guiCourts(data:CampusData) {
  return data.grounds.flatMap(([kind,p])=>{
    if(kind!=='volleyball'&&kind!=='basketball')return []
    const {x,z}=boundsOf(p.map(q=>GYM.local(...q)))
    return x>=-117&&x<=60&&z> -173&&z< -51?[{x,z,basket:kind==='basketball'}]:[]
  })
}

function markedPitch(m:Model) {
  // The long dimension of the pitch follows the length of the hall.
  // Retain the bands of contrasting turf in the athletics photographs.
  const ring:V2[]=[]
  for(const s of sides)for(let i=0;i<=44;i++){
    const a=i*Math.PI/44
    ring.push([s*44.368*Math.cos(a),s*(42.195+44.368*Math.sin(a))])
  }
  m.polygon(ring,.119,0x9d6457,Skin.track)
  m.polygon([[35.9,-65],[44.418,-65],[44.418,60],[35.9,60]],.133,0xa26a56,Skin.track)
  const width=67.601,half=width/2,length=98.152,a=length/2
  for(let j=0;j<24;j++)m.slab(0,.17,-a+(j+.5)*length/24,width,length/24+.001,j%2?0x497f43:0x91ad4f,Skin.court)
  m.slab(0,.203,0,width,.126,paint)
  for(let i=0;i<48;i++){
    const p=(i:number,r:number):V3=>[Math.sin(i*TAU/48)*r,.213,Math.cos(i*TAU/48)*r]
    m.quad(p(i,9.15),p(i+1,9.15),p(i+1,9.025),p(i,9.025),paint)
  }
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    m.slab(0,.213,a-.786,width-1.94,.126,paint)
    m.slab(half-.964,.213,0,.126,length-1.456,paint)
    for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
      m.slab(0,.207,a-.786-d,w,.116,paint)
      for(const sign of sides)m.slab(sign*w*.5,.214,a-.786-d/2,.116,d,paint)
    }
    for(const sign of sides) {
      m.column(sign*3.66,.199,a-.786,.067,2.44,paint,6)
      const x=sign*3.66
      m.beam([x,2.634,a-.786],[x,2.612,a-.071],.041,paint,6)
      m.beam([x,2.612,a-.071],[x,.184,a+.897],.046,paint,5)
      m.beam([x,.211,a-.786],[x,.211,a+.897],.041,paint,5)
      m.detail(()=>{
        for(let j=1;j<9;j++){
          const e=j/9,y=.193+e*2.411
          m.beam([x,y,a-.748],[x,y,a+.888-e*.949],.009,0xb6b899,3)
        }
      })
    }
    m.beam([-3.66,2.641,a-.786],[3.66,2.641,a-.786],.061,paint,6)
    m.slab(0,.207,a+.897,7.42,.123,paint)
    m.detail(()=>{
      const col=0xd3cfaf
      for(let i=-17;i<=17;i++){
        const x=i*.206
        m.beam([x,.21,a+.9],[x,2.612,a-.074],.009,col,3)
        m.beam([x,2.612,a-.074],[x,2.599,a-.786],.009,col,3)
      }
      for(let j=1;j<=11;j++){
        const y=.211+j*.218,z=a+.892-j*.088
        m.beam([-3.654,y,z],[3.654,y,z],.009,col,3)
      }
    })
  })
}

// One umpire stand on the outer side of the net. The two rails taper
// towards a narrow seat, with the ladder sloping towards the court.
function referee(m:Model){
  const color=0x323c45
  m.box(0,1.302,0,.554,.093,.629,color)
  for(const s of sides){
    m.beam([-.448,.139,.324*s],[-.213,2.086,.284*s],.024,color,6)
    m.beam([.445,.139,.324*s],[.094,2.086,.284*s],.024,color,6)
    m.beam([-.213,2.092,.284*s],[.093,2.092,.284*s],.022,color,5)
    m.beam([-.431,.213,.322*s],[.427,.213,.322*s],.021,color,5)
  }
  m.detail(()=>{
    for(let i=0;i<5;i++){
      const x=.411-.042*i,y=.293+.219*i
      m.beam([x,y,-.315],[x,y,.315],.024,color,5)
    }
    m.beam([-.23,2.084,-.274],[-.23,2.084,.274],.019,color,5)
    m.beam([-.423,.273,-.316],[-.423,.273,.316],.022,color,5)
    m.beam([-.332,1.102,-.306],[-.332,1.102,.306],.022,color,5)
  })
}

function seats(m:Model) {
  const rust=0x9c7964
  for(const [a,b] of bleacherEnds) {
    const x=(a+b)/2
    m.at(x,0,stepAxis(x),.0176,()=>{
      for(let j=0;j<13;j++){
        const y=pitchFloor+(forecourt-pitchFloor)*(j+1)/13
        m.box(0,pitchLevel-1,1.358+(j+.5)*.404,b-a+.025,y-pitchLevel+1,.409,rust,Skin.ashlar,.71,true)
        m.box(0,y-.097,1.358+(j+.5)*.404,b-a+.035,.097,.412,cement,Skin.granite)
      }
      m.box(0,pitchLevel-1,9.29,b-a,forecourt-pitchLevel+1,5.373,0xc5b69e,Skin.paving,.73,true)
    })
  }
  m.box(-.794,pitchLevel-.37,-44.988,39.724,platform-pitchLevel+.37,5.524,0xa58065,Skin.rubble,.69)
  m.slab(-.794,platform+.012,-44.99,39.895,5.515,cement,Skin.paving)
  m.box(-.795,pitchLevel-.36,-35.59,39.729,forecourt-pitchLevel+.36,4.039,cement,Skin.paving,.768)
  m.box(1.026,pitchLevel-.37,-39.953,36.18,forecourt-pitchLevel+.37,4.914,0xb59178,Skin.rubble,.71)
  m.box(1.026,forecourt-.205,-39.962,36.219,.205,4.967,cement,Skin.paving)
  m.at(-18.477,0,-42.41,Math.PI,()=>stairs(m,0,platform,0,3.44,forecourt-platform,4.852,15,false,pitchLevel-.417))
  for(const [u,v] of [[-26.394,-20.648],[24.536,19.068]])
    m.at(u,0,stepAxis(u),Math.atan(.0176)-Math.sign(v-u)*Math.PI/2,()=>{
      stairs(m,0,pitchFloor,0,2.455,platform-pitchFloor,Math.abs(v-u),16,false,pitchLevel-.352)
    })
  for(const u of [-83.15,-47.53,-12,24.525]){
    m.column(u,pitchLevel+.076,stepAxis(u)-1.373,.117,12.256,0x61727e,8,.069)
    m.box(u,pitchLevel+12.33,stepAxis(u)-1.373,1.443,.164,.487,highlight)
  }
}

export function guiyuan(m:Model,data:CampusData) {
  m.at(PITCH[0],pitchLevel,PITCH[1],pitchYaw,()=>markedPitch(m))
  m.at(GYM.x,0,GYM.z,GYM.yaw,()=>{
    for(const {x,z,basket} of guiCourts(data))m.at(x,pitchLevel,z,Math.PI/2+.031,()=>{
      m.box(0,-.033,0,basket?18.783:15.441,.152,basket?31.896:22.712,basket?0xa46152:0x688980,Skin.court)
      ballCourt(m,basket)
      if(!basket)m.at(refereeX,0,0,0,()=>referee(m))
    })
    seats(m)
    m.at(56.716,pitchLevel,-51.995,-.139,()=>{
      m.box(0,-.32,0,15.338,3.698,4.751,0xa89477,Skin.render,.71)
      m.box(0,3.351,0,15.756,.239,5.11,cement)
      m.box(0,3.59,0,13.661,.628,3.388,0x82776b)
      m.box(0,4.177,0,14.11,.113,3.706,0x6d7167,Skin.sheet)
      for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
        for(let i=-5;i<=5;i++)m.wall(i*1.19,2.109,2.386,.513,.95,0x474a49,Skin.grille,4)
        m.box(7.572,.063,0,.274,2.431,1.681,0x555248)
      })
    })
  })
}
