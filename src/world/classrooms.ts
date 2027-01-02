import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { bicycle } from './grounds.ts'
import { fifth } from './fifth.ts'
import { fanBeds, fanCenter, fifthParking } from './fifthPlan.ts'
import { T1, T2, T3, T4, T5, T6, type Site } from './sites.ts'
import { fourthCourt } from './fourthCourt.ts'
import { fourth } from './fourth.ts'
import { third, thirdCourt } from './third.ts'
import { second } from './second.ts'
import { first } from './first.ts'
import { sixth } from './sixth.ts'
import type { CampusData, Relief } from './terrain.ts'

// Two lines of parked bicycles flank the central opening in front of No. 5.
function bicycles(m:Model) {
  const {left,right,z,gap}=fifthParking
  for(const side of sides)for(let i=0;i<(side<0?16:32);i++){
    if(i===6||side===1&&i%8===5||side===-1&&i===3)continue
    const c=[0x407c82,0x956948,0x397ba1,0xe1a52a,0x628a83,0x846756][(i+(side+1))%6]
    const w=side<0?-left:right
    const x=gap+.38+(w-gap-.76)*i/(side<0?15:31)
    m.at(side*x,.079,z+.133*Math.sin(i*4),.29+.15*Math.cos(i*1.8)+(i%4===1?Math.PI:0),()=>{
      bicycle(m,c,i%3!==2)
    })
  }
}

function forecourt(m:Model) {
  // The broad walk between the hedges and the bicycle strip runs east–west.
  const brickRed=0xb56660,{x,z}=fanCenter
  const p=(r:number,a:number,h=.115):[number,number,number]=>
    [x+r*Math.sin(a),h,z+r*Math.cos(a)]
  m.slab(0,.077,(z+10.11)/2,107.7,z-10.11,0xbeb8af,Skin.paving)
  m.slab(0,.094,26.903,80,.078,0x686963)
  m.detail(()=>bicycles(m))
  const radii=[0,3.578,4.146,7.731,8.872,12.92,14.111,16.586,17.784,22.647,23.808]
  const segments=84
  for(let j=0;j<segments;j++) {
    const a=Math.PI*(j/segments-.5),b=a+Math.PI/segments
    for(let i=0;i<radii.length-1;i++){
      const r=radii[i],s=radii[i+1],c=i%2?brickRed:0xd3c5b8
      if(!i)m.tri(p(0,a),p(s,a),p(s,b),c)
      else m.quad(p(r,a),p(s,a),p(s,b),p(r,b),c,Skin.paving)
    }
  }
  // The middle and outer rings have six sectors. The inner circle and
  // the narrow band between them are continuous.
  for(const [lo,hi] of [[8.141,13.532],[17.381,23.085]])for(let i=-3;i<=3;i++){
    const a=i*Math.PI/6,l=i===-3?0:.563,r=i===3?0:.563
    const q=(r:number,t:number)=>p(r,t,.138)
    m.quad(q(lo,a-l/lo),q(hi,a-l/hi),q(hi,a+r/hi),q(lo,a+r/lo),brickRed,Skin.paving)
  }
  m.slab(1.072,.086,52.369,5.491,4.072,0xcfc4b9,Skin.paving)
  for(const bed of fanBeds)m.at(bed.x,0,bed.z,bed.yaw,()=>{
    m.box(0,.115,0,7.4,.311,2.48,0xaca193,Skin.stone)
    m.box(0,.415,0,7.18,.59,2.276,0x534036,Skin.foliage)
    m.detail(()=>line(10,6.31,(x,i)=>{
      for(const s of sides)m.ellipsoid(x,.82,.49*s,.697,.305+.07*Math.sin(i*6.69+s),.621,
        i%3?0x614339:0x654839,7,3,true,Skin.foliage)
    }))
  })
  fifth(m)
}

export function* teachingBuildings(data:CampusData,relief:Relief) {
  const rooms:[Site,(m:Model,data:CampusData)=>void][]=[[T1,first],[T2,second],[T3,third],[T4,fourth],[T5,forecourt],[T6,sixth]]
  for(const [f,draw] of rooms) {
    const m=new Model('deferred')
    m.at(f.x,f.base,f.z,f.yaw,()=>draw(m,data))
    if(f===T3)thirdCourt(m,relief)
    if(f===T4)fourthCourt(m,relief)
    yield m
  }
}
