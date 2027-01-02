import { Model, Skin } from './mesh.ts'
import { ADMIN, ADMIN_BASE } from './terrain.ts'
import { engineering as plan } from './engineeringPlan.ts'
import { facade, line, sides, windowBay } from './details.ts'
import { cement, cloudRail, limestone } from './heritage.ts'
import { periodRoof } from './heritageRoof.ts'
import { wingBays } from './engineeringWingBays.ts'
import { engineeringRear } from './engineeringRear.ts'

const {deck,wing,wingHalf}=plan
const wall=0xd9cbb5,pier=0xe1d5bf,stone=0xc6b7a1,metal=0x4f5353
export const wingRoof={eave:7.569,rise:4.008,cut:.462,overhang:1.106}

function gable(m:Model,z:number,rise:number) {
  // Cast sill and the dark five-part fanlight at each short end. The
  // inclined reveals on either side crop the two outer pairs of lights.
  const span=3.168,h=1.184,y=rise-h-.183
  const head=(x:number)=>h*(1-Math.abs(x)/span)
  m.tri([-span,y,z],[span,y,z],[0,y+h,z],0x35444a)
  line(5,4.025,(x,i)=>{
    const l=x-.431,r=x+.431,k=m.index()
    for(const [u,v] of [[l,.029],[r,.029],[r,head(r)],[l,head(l)]]){
      m.vertex([u,y+v,z+.023],[0,0,1],0x687f90,Skin.glass,(u-l)/.431,v*2.79)
    }
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
    if(i>0)m.box(l-.068,y,z+.048,.136,head(l-.068),.106,metal)
  })
  m.box(0,y-.173,z+.037,2*span+.341,.174,.227,limestone)
  for(const s of sides) {
    m.beam([0,y+h+.052,z],[s*(span+.363),y-.107,z],.123,cement,4)
    m.box(s*(span+.148),y-.101,z+.039,.183,.23,.23,limestone)
  }
}

function basement(m:Model,w:number) {
  // The road-facing pair has a high, rough stone plinth. Bars form
  // diamonds in its three narrow windows below the balcony.
  // The stone below the red door is much finer than the retaining
  // wall on the opposite side of the road.
  m.wall(0,-deck,.023,w,deck-1.041,0xbfa78f,Skin.rubble,w*1.744,(deck-1.041)*1.488)
  m.detail(()=>{
    for(const s of sides)for(const u of [2.977,5.78]){
      const x=u*s
      m.box(x,-.452,.203,.219,.177,.274,0x4c4944)
      m.box(x,-.365,.342,.327,.155,.183,0x524e4b)
      m.wall(x,-.321,.438,.291,.086,0x817b74,Skin.grille,7,1)
      m.slab(x,-.203,.348,.304,.158,0x99999a)
    }
  })
  for(const x of [-4.551,0,4.551]){
    m.box(x,-1.441,.09,1.473,.38,.226,limestone,Skin.render)
    m.wall(x,-2.882,.069,1.037,1.451,stone)
    m.wall(x,-2.711,.091,.624,1.287,0x433f39)
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*.207,-2.716,.106,.033,1.286,.055,limestone)
        for(let i=0;i<3;i++){
          const y=-2.708+i*.424
          m.beam([x+s*.206,y,.124],[x-s*.206,y+.424,.124],.021,0xbdbcb3,4)
        }
      }
    })
  }
}

// Across the side path, a low clipped bed and a carved stone railing
// run up to the red doors. Leave an opening on each side of the drain.
function alley(m:Model) {
  const {left,right,opening}=plan.alley
  const end=wingHalf-.179,length=end-opening
  const z=plan.pair[0].z-plan.pair[0].depth/2,f=plan.pair[1].z+plan.pair[1].depth/2
  const d=left-f
  for(const s of sides){
    const x=s*(end+opening)/2
    m.platform(x,0,left-d/2,length,.241,d,limestone,Skin.granite,0x7e8646,Skin.lawn)
    m.box(x,.236,left-d/2,length-.316,.273,d-.343,0x72783e,Skin.foliage)
    m.detail(()=>{
      line(6,length-1.162,(u,i)=>m.ellipsoid(x+u,.497,left-.746,.615,.162,.517,i%2?0x787f44:0x7d8742,7,4))
    })
    cloudRail(m,[s*opening,.026,right],[s*end,.026,right],3)
    m.box(x,.012,(right+z)/2,length,.093,z-right,stone,Skin.granite)
  }
}

function wingRidge(m:Model,x:number,y:number){
  m.box(0,y-.071,0,2*x+.154,.217,.297,0xb1aa9a,Skin.render)
  m.box(0,y+.106,0,2*x+.215,.091,.362,limestone)
  for(const s of sides){
    m.box(s*x,y-.256,0,.367,.644,.362,0xa69e8b,Skin.render)
    m.box(s*x,y+.338,0,.212,.231,.214,cement)
    m.box(s*x,y+.522,0,.234,.082,.237,limestone)
    m.detail(()=>m.beam([s*x,y+.595,0],[s*x,y+1.309,0],.016,metal,5,.009))
  }
}

export function wingBuilding(m:Model,d:number,back:boolean){
  const w=wingHalf*2,{eave,rise,cut,overhang}=wingRoof
  m.box(0,-deck-.143,0,w,deck-.84,d,0xb39883,Skin.rubble)
  if(!back)for(const s of sides)m.at(s*w/2,0,0,s*Math.PI/2,()=>{
    m.wall(0,-deck,.015,d,deck-1.041,0xbfa78f,Skin.rubble,d*1.744,(deck-1.041)*1.488)
  })
  m.box(0,-1.079,0,w+.173,1.083,d+.192,stone,Skin.render)
  // The wall of each wing turns back at the jambs of the red doors
  // and the steel windows. Keep the inner core behind those reveals.
  m.box(0,0,0,w-.442,7.216,d-.442,wall,Skin.washed)
  m.box(0,7.062,0,w+.352,.152,d+.342,pier)
  m.box(0,7.178,0,w+2*overhang-.143,.092,d+2*overhang-.142,limestone)
  m.slab(0,7.169,0,w+2*overhang-.149,d+2*overhang-.147,0xc7bbab)
  facade(m,w,d,(l,i)=>{
    wingBays(m,l,i,back)
    if(!i){
      if(!back)basement(m,w)
      else{
        m.wall(0,-deck,.032,w,deck-1.065,stone,Skin.render)
        line(3,8.896,x=>windowBay(m,x,-2.725,.054,1.183,1.529,metal,3,4))
      }
    }
  })
  const length=d+2*overhang,width=w+2*overhang
  m.at(0,eave,0,Math.PI/2,()=>periodRoof(m,length,width,rise,
    {cut,lift:.413,color:0x228e94,gable:'plain',carved:true,ridge:wingRidge}))
  for(const s of sides)m.at(0,eave,0,s<0?Math.PI:0,()=>{
    gable(m,(length-width*cut)*.5+.076,rise)
  })
}

export function* engineeringWings() {
  for(const s of sides)for(const b of plan.pair) {
    const m=new Model('deferred'),[x,z]=ADMIN.world(s*wing,b.z)
    m.at(x,ADMIN_BASE+deck,z,ADMIN.yaw+(b.z<0?Math.PI:0),()=>wingBuilding(m,b.depth,b.z<0))
    if(b.z>0){
      const [u,v]=ADMIN.world(s*wing,0)
      m.at(u,ADMIN_BASE+deck,v,ADMIN.yaw,()=>alley(m))
    }
    yield m
  }
  const m=new Model('deferred')
  m.at(ADMIN.x,ADMIN_BASE,ADMIN.z,ADMIN.yaw+Math.PI,()=>engineeringRear(m))
  yield m
}
