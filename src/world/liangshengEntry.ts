import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V3 } from './math.ts'
import { lobby, frontCol, rearCol, stage as h, ramp, rampHeight } from './liangshengPlan.ts'
import { cap, pearl, stone } from './fengyuanWings.ts'
import { mark } from './liangshengName.ts'
import { ems, name, ink, en, under } from './liangshengTower.ts'

const top=lobby.glass+lobby.apron,step=lobby.run/lobby.count
const foot=top+lobby.run
const floor=0xbcb3a5

function stairs(m:Model){
  const {width,rise,count}=lobby
  m.box(0,-.318,top/2,width,h+.318,top,floor,Skin.granite)
  for(let i=0;i<count;i++){
    const y=h-i*rise/count,z=top+(i+.5)*step
    m.box(0,-.214,z,width,y+.165,step+.007,0xbcb2a4,Skin.granite)
    m.box(0,y-.052,z+.01,width,.052,step+.026,0xd4caba,Skin.granite)
  }
  // The pale hedge boxes also form the side cheeks of the stair.
  for(const s of sides){
    const w=s<0?.697:1.713,d=s<0?4.824:7.014
    const x=(width+w)*.5*s+(s<0?.673:0)
    m.box(x,.064,foot-d/2,w,1.384,d,floor,Skin.granite)
    m.box(x,1.414,foot-d/2,w+.128,.074,d+.103,cap)
    m.box(x,1.475,foot-d/2,w-.119,.576,d-.132,0x5c7137,Skin.foliage)
  }
  const {inside:r,outside:l,top:a,end:b}=ramp
  m.box((l+r)*.5+.134,-.22,a*.5,r-l+.276,h+.22,a,floor,Skin.granite)
  m.quad([l,.087,b],[r,.087,b],[r,h,a],[l,h,a],floor,Skin.granite,r-l,b-a)
  for(const x of [l,r]){
    m.tri([x,.071,b],[x,h,a],[x,.071,a],floor,Skin.granite)
    const p=(z:number,y:number):V3=>[x,rampHeight(z)+y,z]
    m.beam(p(b,.051),p(a,.051),.071,cap,4)
    for(const y of [.594,.889])m.beam(p(a,y),p(b,y),.035,0xc5bdae)
    m.detail(()=>{
      for(let i=0;i<=26;i++){
        const z=a+(b-a)*i/26
        m.beam(p(z,.049),p(z,i%2?.59:.901),i%2?.011:.024,0xbbbbb1,5)
      }
    })
  }
}

// Reflections of the inner vestibule sit behind the outer aluminium
// grid. Keep them on that plane and the door operator in front of it.
function innerLights(m:Model,g:number) {
  const ledge=3.387
  for(const s of sides){
    m.wall(s*1.528,h+.034,g+.012,.896,2.184,0x2a4d4d,Skin.glass,1,1)
    m.wall(s*1.867,h+.028,g+.022,.057,2.22,0x7b8383)
    m.wall(s*1.344,h+.034,g+.018,.839,.678,0x60483c,Skin.panel)
    m.wall(s*1.344,h+.712,g+.024,.863,.069,0x73726b)
    m.wall(s*1.448,2.381,g+.017,.895,.796,0x3a5354,Skin.glass,2,1)
    m.wall(s*1.495,ledge+.221,g-.045,2.071,1.285,0x273c3c,Skin.glass,2,1)
    m.wall(s*1.495,ledge+1.535,g-.045,2.071,.697,0x506361,Skin.glass,2,1)
    m.wall(s*3.384,h+.197,g-.033,1.532,2.106,0x273936,Skin.glass,1,1)
    for(let i=0;i<3;i++)m.wall(s*(2.521+.722*i),h+.044,g-.016,.043,2.308,0x64716b)
    m.wall(s*3.45,2.021,g-.011,2.762,.104,0x2f526d)
    m.wall(s*6.429,ledge+.173,g-.043,2.53,1.798,0x37515b,Skin.glass,2,2)
    m.wall(s*.706,4.914,g-.026,.858,.047,0xafa895)
  }
  // The card reader and its support are fixed on the right mullion.
  m.box(2.149,1.327,g+.083,.125,.789,.097,0x514b4e)
  m.box(2.149,2.047,g+.126,.263,.366,.137,0xb5b3a7)
  m.wall(2.149,2.181,g+.201,.189,.176,0x1e3040)
  m.wall(2.149,2.101,g+.201,.106,.023,0x52666e)
  line(7,3.778,x=>m.wall(x,2.071,g+.084,.082,.022,0xbbbfbb))
}

export function foyer(m:Model){
  const {glass:g}=lobby
  stairs(m)
  m.box(0,-.743,-9.96,18.964,13.102,20.017,pearl,Skin.smallSlip)
  m.wall(0,h-.017,.115,17.674,5.666,0x474940)
  m.wall(0,h,g-.068,17.333,5.507,0x374745,Skin.glass,12,2)
  m.wall(0,h,g,4.142,2.456,0x1d3939,Skin.glass,2,1)
  m.detail(()=>innerLights(m,g))
  line(13,17.343,(x,i)=>{
    const atDoor=i>=5&&i<=7
    m.box(x,atDoor?h+2.456:h,.185,.076,atDoor?3.062:5.522,.117,0xb0aea4)
  })
  for(const y of [h+2.469,5.687])m.box(0,y,.187,17.545,.063,.071,0xa7a59e)
  m.box(0,h+2.309,.249,4.354,.278,.236,0xaba69d,Skin.panel)
  m.wall(0,2.033,g+.081,4.138,.093,0x2c4b86)
  for(const s of sides){
    // Return the two fixed lights into the stone jamb. Break the vertical
    // mullions at the stainless steel door operator and the transom.
    m.wall(5.348*s,h+.024,.181,6.511,2.34,0x354342,Skin.glass,5,1)
    m.wall(7.177*s,h,.192,2.906,5.521,0x3d544d,Skin.glass,2,2)
    m.box(8.751*s,h,.325,.157,5.549,.472,0xa2a093)
    m.at(8.617*s,0,.241,-s*Math.PI/2,()=>{
      m.wall(0,h,0,.164,5.522,0x335654,Skin.glass,1,2)
      m.box(.067*s,h,0,.037,5.524,.047,0xc2bcab)
    })
    m.box(2.092*s,h,.227,.076,2.458,.087,0xa99d8c)
    m.box(5.238*s,h+2.416,.241,6.858,.103,.107,0xc0bbac)
    m.wall(.032*s,h,g+.027,.058,2.34,0x9d9d92)
    m.box(.139*s,1.666,g+.047,.038,.801,.082,0xbbaf96)
    m.box(s*9.149,.051,-.04,.689,6.677,.509,stone,Skin.smallSlip)
    m.box(s*8.925,2.289,.31,.644,.986,.137,0xb3afa2)
    m.detail(()=>{
      m.wall(s*8.925,2.515,.385,.493,.686,0x969580,Skin.panel)
      m.wall(s*8.925,2.986,.395,.487,.204,0x395a74)
      line(5,.31,y=>m.wall(s*8.917,2.745+y,.399,.378,.019,0x757264))
    })
    // The rear columns are almost on the axes of the front pair,
    // leaving the full sliding door unobstructed from the six steps.
    for(const [u,z] of [[lobby.frontPier,frontCol],[lobby.backPier,rearCol]]){
      const x=s*u
      const b=z===frontCol?1.024:.878
      m.box(x,h,z,b,.567,b,0x373336,Skin.granite)
      m.column(x,h+.54,z,.411,4.863,0xe3e2de,24,.411,Skin.veined)
      m.column(x,6.331,z,.431,.123,0xe1dbd0,24)
    }
    m.box(s*9.229,6.342,3.16,.564,.782,6.798,pearl,Skin.panel)
  }
  const y=6.412,edge=6.446
  m.box(0,y,5.671,19.085,1.629,1.469,0xc7c6c4)
  line(13,17.523,x=>m.wall(x,y+.018,edge,1.434,1.599,0xe7e6e3,Skin.panel,1,1))
  m.box(0,8.031,5.693,19.209,.118,1.674,cap)
  // The glazed centre is open between the outer frame members. A white
  // triangle truss ties the two long sides together below the glass.
  m.box(0,7.819,.127,19.009,.334,.425,cap,Skin.panel)
  for(const s of sides)m.box(9.184*s,7.072,2.433,.699,1.006,5.211,0xbebbb4,Skin.panel)
  m.slab(0,8.032,2.471,17.88,4.913,0x639199,Skin.curtain)
  m.slab(0,7.07,2.495,17.916,5.106,0xc6d7d8,Skin.curtain)
  m.box(0,6.376,.142,18.454,.701,.676,cap)
  m.detail(()=>{
    line(15,17.36,u=>{
      m.box(u,6.534,2.434,.065,.053,4.762,0xe4e1d6)
      for(const s of sides){
        for(let i=0;i<3;i++){
          const z=2.489+i*.794*s
          m.beam([u,6.55,z],[u,7.062,z+.397*s],.036,0xe8e3de,5)
          m.beam([u,7.062,z+.397*s],[u,6.55,z+.794*s],.036,0xe8e3de,5)
        }
      }
      if(Math.abs(u)<8){
        m.column(u,y-.037,6.187,.093,.038,0xfcf4dc)
        m.column(u,y-.023,6.187,.114,.025,0x9a9991)
      }
    })
    for(let i=1;i<5;i++)m.box(0,6.583,i*.898,17.81,.046,.059,pearl)
  })
  m.box(0,5.279,5.918,11.382,1.134,.172,0xd7d5ce)
  m.box(0,5.338,5.929,11.311,1.019,.196,0x282029,Skin.louver)
  m.at(-6.131,7.211,edge+.031,0,()=>ems(m,.498))
  for(let i=0;i<name.length;i++)m.at(-5.036+i*.699,7.216,edge+.013,0,
    ()=>mark(m,i,i===2?.912:i<2?.784:.651))
  m.label(5.004,7.358,edge+.059,4.759,.358,en,ink,'transparent')
  m.label(3.871,7.059,edge+.059,2.436,.338,under,ink,'transparent')
}
