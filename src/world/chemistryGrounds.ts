import { Model, Skin } from './mesh.ts'
import { type V2, type V3, random } from './math.ts'
import { line, sides } from './details.ts'
import { doors } from './collegeSites.ts'
import { arcAt, arc, endAngle, fromAngle, lowFoot, lowFlights, lowLevel, lowTop, road, west, lamp } from './chemistryPlan.ts'
import { bicycle } from './grounds.ts'
import { pave } from './pavement.ts'
import { Road } from './streets.ts'
import { planting, strip, surfaceArea } from './planting.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

const parked=[-2.32,-1.36,-.31,12.049,13.089]
function lowStairs(m:Model) {
  m.box(7.294,lowLevel-.363,27.661,38.026,road-lowLevel+.361,5.962,0x838680,Skin.road)
  for(const v of [24.801,30.522])m.slab(7.294,road+.009,v,38.036,.164,0xc9c8b5)
  for(const [l,r] of lowFlights){
    const d=(lowFoot-lowTop)/6
    for(let i=0;i<6;i++){
      const h=road-(road-lowLevel)*i/6
      m.box((l+r)/2,lowLevel-.19,lowTop+(i+.5)*d,r-l,h-lowLevel+.19,d+.008,0xb4ad9f,Skin.granite)
      m.box((l+r)/2,h-.027,lowTop+(i+1)*d,r-l,.031,.044,0xd1cdbd)
    }
  }
}

function cycads(m:Model){
  for(const x of [15.81,18.631,24.01]){
    const z=x===24.01?13.732:16.414
    m.column(x,road,z,.314,1.064,0x6f6345,7)
    for(let j=0;j<17;j++){
      const a=j*Math.PI*2/17
      const p=(angle:number,d:number,h:number):V3=>[x+Math.sin(angle)*d,road+h,z+Math.cos(angle)*d]
      const l=p(a-.231,.769,1.368),r=p(a+.231,.769,1.368),t=p(a,1.347,1.319+(j%3)*.24)
      m.tri(p(a,.017,.921),l,r,0x507141,Skin.foliage)
      m.tri(l,t,r,j%2?0x526e3e:0x6a843c,Skin.foliage)
    }
  }
}

/** The low white barriers flank a gap offset to the right of the portal.
 * The walking camera aims through it, then between the two inner piers. */
function eastCourt(m:Model,r:Relief,surface:WalkingSurface) {
  const d=doors.chemistry,white=0xeeeef1
  const pad=(l:number,b:number,e:number,f:number,h:number,tint:number,skin:number=Skin.paving)=>
    pave(m,r,[d.world(l,b),d.world(e,b),d.world(e,f),d.world(l,f)],h,tint,skin)
  pad(-14.706,.353,16.781,14.743,.087,0xafaca4)
  pad(-14.706,14.497,16.781,14.819,.112,0xd2cdbf,Skin.granite)
  pad(-14.706,14.81,16.781,19.477,.08,0x888682,Skin.road)
  for(const t of [-9.615,9.337])pad(t,.383,t+1.217,14.495,.103,0x817f7b)
  const v=14.023,pitch=2.833
  for(const [u,n,s] of [[2.715,5,-1],[5.265,3,1]])for(let i=0;i<=n;i++){
    const t=u+s*pitch*i,[x,z]=d.world(t,v),h=r.meshHeight(x,z)+.093
    surface.obstacle(x,z,.114)
    m.at(x,h,z,d.yaw,()=>{
      m.box(0,0,0,.302,.047,.452,0x363435)
      m.box(0,.043,0,.173,.086,.251,0x4b4542)
      m.box(0,.119,0,.087,.508,.086,white)
      m.column(0,.613,0,.063,.042,white,4,.019)
      m.box(0,.517,.048,.036,.087,.016,0xd6a441)
      if(i===n)return
      for(const y of [.218,.534])m.box(s*pitch/2,y,0,pitch-.063,.036,.044,white)
      for(let j=1;j<=10;j++){
        const dx=pitch*s*j/11
        m.box(dx,.245,0,.038,.303,.042,white)
        m.box(dx,.248,0,.04,.157,.046,0x2b5782)
      }
    })
    if(i<n)for(let j=1;j<=6;j++)surface.obstacle(...d.world(t+j*s*pitch/7,v),.05)
  }
}

export function laboratoryGrounds(m:Model,r:Relief,surface:WalkingSurface){
  eastCourt(m,r,surface)
  const f=doors.chemistry.site
  const world=(u:number,v:number)=>f.world(...west.world(u,v))
  const ground=(p:V2[],dy:number,tint:number,skin:number=Skin.paving)=>pave(m,r,p.map(pt=>world(...pt)),dy,tint,skin)
  const rect=(l:number,n:number,e:number,s:number):V2[]=>[[l,n],[e,n],[e,s],[l,s]]
  ground(rect(-14.58,7.384,26.128,33.582),.072,0xbab09c)
  ground(rect(-12.448,33.041,21.842,43.297),.04,0xb6ae9c)
  ground(rect(-12.979,24.848,40.84,30.647),.081,0x818381,Skin.road)
  // The road beside the lecture hall meets the diagonal drive before
  // it turns onto Siyuan Road. Round the two corners of the junction.
  const path:V2[]=[[25.314,15.491],[32.942,21.812],[40.304,27.481],
    [47.411,33.151],[49.061,34.867],[50.375,37.784],[50.675,45.136]]
  const drive=new Road('',path.map(p=>world(...p)),6.215,false)
  strip(m,r,drive,-3.114,3.114,.12,0x84847f,Skin.road)
  strip(m,r,drive,-3.277,-3.092,.146,0xd3caba)
  strip(m,r,drive,3.07,3.272,.147,0xd3caba)
  const apron:V2[]=[[19.64,31],[34.592,30.132],[38.152,30.273],[42.386,32.917],
    [46.64,36.705],[47.371,39.09],[47.475,43.97],[15.07,46.681],[8.424,46.912],
    [-11.312,41.936],[-11.374,36.534],[12.576,36.233]]
  surfaceArea(m,r,apron.map(p=>world(...p)),.101,0x99978d,Skin.road)
  m.detail(()=>{
    for(const x of [1.333,24.516])for(let i=0;i<=7;i++){
      const a=x+2.584*i,b=44.834-.101*a
      ground(rect(a,b-4.941,a+.097,b),.132,0xdad7c7)
    }
  })
  for(const z of [24.903,30.542])ground(rect(-11.688,z-.098,26.81,z+.098),.099,0xd5cfc3)
  for(let i=1;i<arc.length;i++){
    const angle=(j:number)=>fromAngle+j/(arc.length-1)*(endAngle-fromAngle)
    const q=[arcAt(angle(i-1),29.48),arcAt(angle(i),29.48),arcAt(angle(i),34.127),arcAt(angle(i-1),34.127)]
    pave(m,r,q.map(p=>f.world(...p)),.092,0x918f85,Skin.road)
  }
  const bed=(pts:V2[],h:number,col:number)=>{
    planting(m,r,pts.map(p=>world(...p)),h,col)
    for(let i=0;i<pts.length;i++){
      const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
      const steps=Math.ceil(Math.hypot(u-x,v-z)/.54)
      for(let k=0;k<steps;k++)surface.obstacle(...world(x+(u-x)*k/steps,z+(v-z)*k/steps),.303)
    }
  }
  bed([[13.072,15.693],[17.647,13.196],[26.642,12.613],[30.235,14.764],
    [30.697,20.174],[27.791,23.152],[15.448,23.164],[13.839,21.084]],.427,0x69883b)
  bed([[13.956,17.826],[23.381,17.207],[26.775,18.877],[23.884,19.115],[14.314,19.279]],.97,0x7e4237)
  bed([[21.719,19.011],[25.119,18.591],[22.272,22.513],[17.833,22.604]],.815,0x744438)
  for(const [l,e] of [[-6.614,-2.436],[11.776,14.457],[18.33,22.647]])
    bed(rect(l,30.375,e,34.252),1.071,0x764237)
  bed([[22.926,30.587],[28.313,30.567],[30.764,31.248],[32.371,32.368],
    [32.364,34.626],[29.614,35.621],[25.031,35.183],[22.947,34.338]],.591,0x568044)
  bed([[22.977,33.741],[26.668,34.074],[29.061,33.728],[30.844,32.778],[31.768,31.914],
    [32.42,32.36],[32.423,33.443],[30.618,34.794],[29.307,35.383],[26.547,35.534],
    [22.963,34.878]],.948,0x754138)
  bed([[31.486,12.988],[40.377,13.161],[48.211,16.627],[64.81,15.408],[71.784,17.112],
    [62.801,18.038],[47.103,20.565],[39.146,15.209],[32.826,14.571]],.524,0x699343)
  m.detail(()=>{
    // Low evergreen shrubs and small trees fill the corner against the
    // laboratory wall. Leave the strip of driveway around the island open.
    for(const [u,v,h,w,col] of [[25.91,14.293,1.34,1.58,0x4a662f],[27.963,14.451,1.81,2.18,0x416139],
      [27.453,17.458,1.862,2.073,0x526737],[29.833,15.913,2.318,2.487,0x4c6739],
      [29.722,9.942,3.049,3.371,0x526a38],[34.73,5.333,3.516,3.669,0x4c6b43],
      [39.317,5.477,3.14,3.463,0x795146],[42.893,6.418,3.421,3.328,0x50703c],
      [12.993,32.384,.48,1.208,0x87493d],[20.628,32.347,.53,1.486,0x794031]]){
      const [x,z]=world(u,v),base=r.meshHeight(x,z)
      m.ellipsoid(x,base+(v>30?.65:h*.8),z,w,h,w*.87,col,10,6,false,Skin.foliage)
      if(h>2.29)for(const s of sides){
        const [a,b]=world(u+w*.51*s,v+.871)
        m.ellipsoid(a,base+h*1.121,b,w*.587,h*.719,w*.621,col,9,5,false,Skin.foliage)
      }
    }
    for(const [u,v,radius] of [[36,12,2],[40,9,2.34],[46.55,17.36,2.17],[47,10.71,1.85],
      [53.5,15.218,2.27],[54.96,23.413,1.96],[58,10.34,2.5],[61.114,18.138,2.78],
      [64.782,26.967,2.92],[70.573,24.15,2.282],[68,14,1.854]]){
      const [x,z]=world(u,v)
      m.ellipsoid(x,r.meshHeight(x,z)+.033,z,radius,radius*.733,radius*.925,
        u>43&&u<56?0x748541:0x526839,9,4,true,Skin.foliage)
    }
  })
  m.at(f.x,f.base,f.z,f.yaw,()=>{
    m.at(west.x,0,west.z,Math.PI,()=>{
      lowStairs(m)
      m.detail(()=>{
        cycads(m)
        const ran=random(3127)
        for(const x of [17.511,19.413,20.119,23.134])
          m.ellipsoid(x,road+.241,15.188+ran(),1.122,.642+ran()*.45,.833,0x918570,6,3,true,Skin.granite)
        for(const x of parked)m.at(x,road,25.328,.188+.311*ran(),()=>bicycle(m,0x657b81))
        line(34,10.826,x=>m.box(x+19.991,road+.097,23.217,.145,.471,.091,0xf0e8d7))
        m.box(19.991,road+.401,23.183,10.96,.058,.087,0xe4e5d4)
      })
    })
    m.at(-22.874,0,59.628,0,()=>{
      // Bicycle shelter on the east side, behind the low stone name board.
      m.box(-14.21,2.684,0,39.163,.196,5.568,0x627478,Skin.sheet)
      line(8,38.197,x=>m.column(x-14.21,.018,-.937,.087,2.753,0x6d7163,6))
      m.box(0,-.147,3.693,4.236,1.777,.391,0xdcd9cc,Skin.granite)
      m.label(0,1.088,3.916,3.62,.926,'武 汉 大 学\n化 学 与 分 子 科 学 学 院','#253133','transparent')
      m.detail(()=>line(7,6.418,x=>m.at(x,.097,.708,.091*x,()=>bicycle(m,0x466165,false))))
    })
  })
  for(const x of [-24.496,-23.414,-22.495,-21.34])surface.obstacle(...f.world(x,63.36),.637)
  for(const x of parked)surface.obstacle(...world(x,25.328),.549)
  for(const s of sides)surface.obstacle(...world(lamp[0]+s*.071,lamp[1]),.418)
}
