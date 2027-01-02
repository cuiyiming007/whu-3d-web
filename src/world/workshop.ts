import { hip } from './collegeParts.ts'
import { Model, Skin } from './mesh.ts'
import { workshop } from './songyuanRows.ts'
import { panes, turns, windows } from './songyuanParts.ts'
import { frame, tile, white, workshopFront } from './workshopFront.ts'
import { makerHall } from './workshopHall.ts'
import { depth, inside, outside, returnWall, side } from './workshopPlan.ts'

const back=-26.592
function blueGable(m:Model){
  const l=returnWall,r=1.531,v=(back-.27)/2,y=13.526,a=(r-l)/2,b=-v
  m.box((l+r)/2,-2.736,(back-depth)/2,r-l,y+2.736,-back-depth,tile,Skin.brick)
  const peak=y+3.038,eave=y-.164,finish=b+.839
  m.at((l+r)/2,0,v,0,()=>{
    for(const s of turns){
      const x=s*a,edge=s*(a+.667),z=s*finish
      m.tri([x,y,b*s],[x,y,-b*s],[x,peak,0],tile,Skin.brick)
      const u=s>0?0:Math.PI
      m.at(0,0,0,u,()=>{
        const h=a+.714
        m.quad([-h,eave,finish],[h,eave,finish],[h,peak,0],[-h,peak,0],0x617c99,Skin.standingSeam)
        m.quad([h,eave-.113,finish],[-h,eave-.113,finish],[-h,peak-.113,0],[h,peak-.113,0],white,Skin.panel)
        m.box(0,eave-.172,finish,h*2,.19,.139,frame,Skin.metal)
      })
      m.beam([edge,eave,z],[edge,peak,0],.102,0x9daab4,5)
      m.beam([edge,eave,-z],[edge,peak,0],.102,0x9daab4,5)
      m.at(x,0,0,s*Math.PI/2,()=>{
        for(const t of turns)m.wall(t*6.681,12.105,.021,4.241,1.884,0x45525c,Skin.glass,3,1)
        m.wall(0,12.105,.021,4.528,3.012,0x3d515a,Skin.glass,3,1)
      })
    }
    m.beam([-a-.788,peak,0],[a+.788,peak,0],.105,0x486182,6)
  })
  m.at((l+r)/2,0,back,Math.PI,()=>{
    panes(m,0,6.271,.031,r-l-2.039,4.972,12)
    windows(m,0,.032,r-l-1.417,6,1,4.656)
  })
  m.box((side+l)/2,-2.243,back/2,l-side,13.111,-back,tile,Skin.brick)
  m.box(l+.287,-1.038,-depth/2,.574,14.575,depth,tile,Skin.brick)
  m.box((l+.574+inside)/2,4.086,-depth/2,inside-l-.574,9.451,depth,tile,Skin.brick)
  for(const x of [l+.03,l+.165]){
    m.beam([x,.136,.105],[x,12.944,.105],.054,0xba683d,7)
    m.beam([x,12.944,.105],[x+.191,13.194,.105],.054,0xba683d,7)
  }
}

function serviceWing(m:Model){
  const w=outside-1.471,d=-back-depth
  m.box(outside-w/2,-2.136,back+d/2,w,13.123,d,tile,Skin.brick)
  m.box(outside-w/2,10.994,back/2,w-.134,.036,-back-.162,0x6b6968,Skin.membrane)
  m.box((outside+.391)/2,10.984,-.068,outside-.391,.116,.165,tile,Skin.brick)
  m.box(outside-.082,10.962,back/2,.164,.137,-back,tile,Skin.brick)
  for(const z of [-6.986,-10.576,-15.618,-19.298,-23.658]){
    m.box(4.863,11.014,z,2.297,.473,1.573,0x949296,Skin.compressor)
  }
  m.at(outside,0,0,Math.PI/2,()=>{
    m.box(-back/2,3.26,.033,-back,.758,.091,0xc5c1b9,Skin.smallSlip)
    for(const x of [8.391,13.531,18.671,23.811]){
      m.wall(x,4.886,.021,3.137,4.281,0x434d58,Skin.glass,3,2)
      m.wall(x-.958,4.886,.048,1.259,4.281,0x38404c,Skin.louver)
      m.wall(x,.371,.035,3.142,2.521,0x354854,Skin.glass,3,1)
    }
    m.box(6.147,9.041,.572,.847,1.854,1.08,0x919396,Skin.compressor)
    m.box(6.147,8.922,.558,.967,.079,1.121,frame)
  })
}

// The jogs of the inner court survive behind the two workshop halls.
// Keep the service connections low so they don't close the roof well.
function backRanges(m:Model){
  const high=12.242,stone=0xa89584
  function range(l:number,r:number,n:number,s:number,y:number,capped=true){
    const x=(l+r)/2,z=(n+s)/2
    m.box(x,-3.427,z,r-l,y+3.427,s-n,tile,Skin.brick)
    if(capped)hip(m,x,y,z,r-l,s-n,2.181,0x52536a)
    else m.box(x,y-.134,z,r-l+.166,.257,s-n+.129,stone,Skin.membrane)
  }
  range(-40.969,-29.732,-48.58,-36.287,high)
  range(-40.969,-29.732,-65.06,-48.58,high-.027)
  range(-29.732,-1.115,-65.061,-48.58,high)
  range(-40.969,-29.732,-36.292,-18.813,7.437,false)
  range(-29.732,-24.016,-37.472,-18.775,5.573,false)
  range(-24.016,-16.044,-32.839,back,5.111,false)
  range(-11.593,4.141,-51.11,-35.773,6.314,false)
  range(-7.711,5.51,-35.773,back,6.336,false)
  m.at(-21.018,0,-65.062,Math.PI,()=>{
    for(const u of [-14.817,-4.94,4.94,14.817]){
      windows(m,u,.029,9.223,3,3,3.976)
      m.box(u,11.75,.092,9.135,.147,.197,0xd0ccb8)
    }
    m.box(0,-.226,.114,4.71,3.853,.221,frame)
    panes(m,0,.035,.256,4.352,3.13,4)
    m.box(0,3.521,.773,5.213,.185,1.568,0xcfc5af,Skin.panel)
  })
  m.at(-20.953,0,-48.58,0,()=>windows(m,0,-.443,16.465,5,3,4.048))
  m.at(-40.97,0,-49.873,-Math.PI/2,()=>windows(m,0,.036,26.863,7,3,3.839))
  m.at(-40.97,0,-27.421,-Math.PI/2,()=>windows(m,0,-.157,15.781,4,2,3.643))
  m.at(-1.115,0,-56.952,Math.PI/2,()=>windows(m,0,-1.005,13.187,4,3,3.892))
  m.at(4.141,0,-43.402,Math.PI/2,()=>windows(m,0,-1.017,13.922,4,2,3.471))
  m.at(5.51,0,-31.14,Math.PI/2,()=>windows(m,0,-1.032,8.273,3,2,3.44))
  for(const x of [-37.452,-31.724,-24.638,-16.536,-8.731]){
    m.box(x,high+.638,-61.901,2.905,1.097,2.619,0x756b69,Skin.panel)
    m.wall(x,high+.866,-60.576,2.346,.731,0x343a41,Skin.louver)
    m.box(x,high+1.73,-61.956,3.182,.118,2.88,0x565768)
  }
}

export function engineeringWorkshop(m:Model){
  m.at(workshop.x,workshop.level,workshop.z,workshop.yaw,()=>{
    workshopFront(m)
    blueGable(m)
    serviceWing(m)
    makerHall(m)
    backRanges(m)
  })
}
