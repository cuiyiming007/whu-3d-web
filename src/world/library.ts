import { Model, Skin } from './mesh.ts'
import { sides, stairs, turns } from './details.ts'
import { LIBRARY } from './terrain.ts'
import { libraryPlan as plan } from './lionPlan.ts'
import { clamp, lerp, random, type V3 } from './math.ts'
import { rib, tiledSlope, type Slope, trim } from './heritageRoof.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'

import { brow, frontParapet, porticoGutter } from './libraryParapet.ts'
import { libraryLantern, upperEave } from './libraryLantern.ts'
import { clear, frontBeam, libraryBand, lintel } from './libraryLintel.ts'
import { libraryGable } from './libraryGable.ts'
import { libraryRidge } from './libraryRidge.ts'
import { northWall } from './libraryNorth.ts'
import { bookWings } from './libraryStacks.ts'
import { southWing } from './libraryRoom.ts'
import { libraryTerrace } from './libraryTerrace.ts'
import { sideEntry } from './librarySide.ts'
import { redDoors } from './libraryDoor.ts'
import { hallPiers, porchPaving, porticoEnds } from './libraryPorch.ts'

const eave=8.956,deck=13.867,centre=plan.roofZ,wingRise=4.378
// The round-columned stage is set into the high parapet. Its roof
// edge is about 11.64 m above the eaves of the entrance portico.
const stage=13.764

// The upper roof has eight eaves, but only two gables. The long slopes
// facing the plaza and the lake meet at a single east-west ridge.
function libraryRoof(m:Model) {
  const {roofRadius:r,corner,ridge:half}=plan
  const rise=14.618-upperEave,join=1-half/r
  const eaves=[0,.097,.208,.361,.519,.696,.852,1]
  // A curved lower section tangent to the straight upper rafter at
  // the gable. The verges use the same profile past their meeting point.
  const y=(t:number,u:number,short=false)=>{
    const k=Math.min(t,join)
    const straight=.338*t+.662*k*(2*t-k)/(join*(2-join))
    // The four short eaves are already raised at their midpoints.
    // Both profiles meet at the same height along the entire hip.
    const a=Math.abs(u)
    const flare=short?.597+1.227*a**2.705:1.824*clamp((a-.589)/.411)**2.078
    return rise*straight+(1-t)**3*flare
  }
  const main:Slope=(t,u)=>[u*lerp(corner,half,clamp(t/join)),y(t,u),r*(1-t)]
  const side:Slope=(t,u)=>main(t*join,u)
  const chamfer:Slope=(t,u)=>[u*lerp((r-corner)/Math.SQRT2,.002,t),y(t*join,u,true),
    lerp((r+corner)/Math.SQRT2,Math.SQRT2*half,t)]
  m.box(0,-.53,0,18.7,.54,18.7,0x79644d)
  for(const [i,yaw] of turns.entries()) {
    m.at(0,0,0,yaw,()=>{
      const gable=i%2===1
      tiledSlope(m,gable?side:main,gable?eaves:[...eaves.map(t=>t*join),.773,.862,.934,1],0x27898c,32,undefined,false,'library')
      for(const s of sides)rib(m,t=>side(t,s),'books',11)
      if(gable)libraryGable(m,half,y(join,0)-.026,x=>y(1-x/r,clamp(half/main(1-x/r,1)[0])))
    })
    m.at(0,0,0,yaw+Math.PI/4,()=>tiledSlope(m,chamfer,eaves,0x28868c,18,undefined,false,'library'))
  }
  m.at(0,rise,0,0,()=>libraryRidge(m,half))
}

function portico(m:Model) {
  const width=20.8
  m.platform(0,-1.13,-2.15,width,plan.step+1.13,6.64,limestone,Skin.ashlar,0xb8ad9f,Skin.granite,.83)
  porchPaving(m)
  stairs(m,0,.055,4.7,17.54,1.3,3.53,8)
  for(const s of sides){
    m.box(s*9.23,.024,.554,.947,1.35,1.344,cement,Skin.ashlar)
    m.at(s*9.166,0,0,0,()=>{
      for(const d of sides) {
        const x=d*.396
        m.quad([x,.037,4.75],[x,.037,1.151],[x,1.474,1.151],[x,.219,4.75],limestone)
      }
      m.quad([-.398,.219,4.75],[.398,.219,4.75],[.398,1.474,1.151],[-.398,1.474,1.151],highlight)
      m.box(0,.024,4.74,.803,.211,.086,cement)
    })
  }
  // The door is set well behind the column line. All three bays share
  // one landing; the carved consoles stop above it rather than forming walls.
  const back=(x:number,w:number,y:number)=>m.box(x,y,plan.mainDoor-.197,w,eave-y,.391,0xa8917e,Skin.granite,.982)
  for(const s of sides)back(s*5.975,8.99,1.356)
  back(0,2.96,plan.step+3.21)
  m.box(0,clear+.039,-2.894,width,eave-clear-.294,4.816,0xac9e85,Skin.ashlar,.86)
  redDoors(m)
  hallPiers(m,eave,clear)
  porticoEnds(m)
  const [a,b,c]=plan.piers
  for(const s of sides) {
    lintel(m,s*(b+c)/2,c-b-plan.pierWidth)
    const x=s*(a+b)/2
    const w=b-a-plan.pierWidth
    m.box(x,clear-.736,-.476,w+.009,2.821,.224,0x6d5b4e)
    m.wall(x,clear+.529,-.282,w-.108,.456,0x657577,Skin.glass,1,2)
    for(const y of [clear-.01,clear+1.012])libraryBand(m,x,y,-.268,w,.516)
    m.box(x,clear-.739,-.476,w+.063,.298,.534,limestone)
  }
  lintel(m,0,a*2-plan.pierWidth)
  frontBeam(m)
  m.box(0,eave-.325,-2.82,21.202,.337,5.431,weathered)
  const lip=1.16,base=eave-.07
  const panel:Slope=(t,u)=>[u*lerp(10.419,brow.wing,t),(brow.y-base)*(.49*t+.51*t*t),
    (brow.z-lip-.082)*t]
  m.at(0,base,lip,0,()=>tiledSlope(m,panel,[0,.125,.263,.42,.607,.796,1],0x318e93,24,undefined,false,'carved'))
  porticoGutter(m,base,lip+.118)
  frontParapet(m)
}

function parterre(m:Model,s:number) {
  const rand=random(s+3212)
  const cross=(i:number,offset:number,y:number):V3=>{
    const [x,z]=plan.hedge[i]
    const k=Math.SQRT2-1
    const nx=[0,k,1,1],nz=[1,1,k,0]
    return [(x+offset*nx[i])*s,y,z+offset*nz[i]]
  }
  for(const [start,end,h,color] of [[-1.34,1.34,.214,0xbdb099],[-1.27,-.386,.822,0x6b883d],
    [-.39,.391,.781,0x5d4343],[.385,1.26,.776,0x899538]]) {
    for(let i=0;i<3;i++){
      const a=cross(i,start,h),b=cross(i+1,start,h),c=cross(i+1,end,h),d=cross(i,end,h)
      const skin=h<.25?Skin.stone:Skin.foliage
      m.polygon([a,b,c,d].map(([u,,v])=>[u,v]),h,color,skin)
      for(const [p,q] of [[b,a],[d,c],...i===0?[[a,d]]:[],...i===2?[[c,b]]:[]]){
        const [v,w]=s===1?[p,q]:[q,p]
        m.quad([v[0],0,v[2]],[w[0],0,w[2]],w,v,color,skin,1,1,.72)
      }
      if(h<.25)continue
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.64)
      m.detail(()=>{
        const [x,,z]=cross(i,(start+end)/2,h),[u,,v]=cross(i+1,(start+end)/2,h)
        for(let j=0;j<n;j++){
          const t=(j+.5)/n
          m.ellipsoid(lerp(x,u,t),h-.091,lerp(z,v,t),.465,.15+rand()*.19,.454,color,6,3,false,Skin.foliage)
        }
      })
    }
  }
}

export function oldLibrary(m:Model) {
  m.at(0,LIBRARY,0,0,()=>{
    // Plan and bay counts follow the H plan and the elevations in the
    // survey by Tong Qiaohui and Han Shiyu. Heights are in model metres.
    m.box(0,-2.341,-19.81,26.48,deck+2.221,28.69,limestone,Skin.ashlar,.784,true)
    portico(m)
    bookWings(m)
    for(const s of sides) {
      m.at(s*brow.wing,0,plan.roomZ,0,()=>southWing(m,s,eave,wingRise))
      m.at(s*plan.side,0,plan.entryZ,s*Math.PI/2,()=>sideEntry(m,s))
    }
    m.at(0,0,-34.155,Math.PI,()=>northWall(m))
    m.at(0,deck,centre,0,()=>libraryTerrace(m))
    for(const s of sides) {
      // The inside slopes end at a flat inspection ledge, bounded by a
      // second, short parapet at right angles to the front cornice.
      m.box(s*14.343,deck-.694,-7.829,1.943,.781,5.309,cement,Skin.paving)
      m.box(s*14.273,deck+.061,-10.34,2.053,.596,.232,limestone)
      m.box(s*14.273,deck+.63,-10.34,2.109,.105,.321,trim)
      m.at(s*12.315,deck+.077,-6.018,-s*Math.PI/4,()=>m.box(0,0,0,1.903,1.616,.416,limestone,Skin.granite))
      parterre(m,s)
    }
    m.at(0,stage,centre,0,()=>libraryLantern(m))
    m.at(0,stage+upperEave,centre,0,()=>libraryRoof(m))
  })
}
