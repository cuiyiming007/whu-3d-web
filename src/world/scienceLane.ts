import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { windowBays, highestGround } from './hillsideWalls.ts'
import { gable } from './outbuildings.ts'
import { roofRoom } from './estate.ts'
import { yinhaiWall, yinhaiRoof } from './yinhai.ts'
import { zhongkeWall } from './zhongke.ts'

type Edge=Block['edges'][number]
const chalk=0xe9e5d7,asphalt=0x897d75,steel=0x87837d

function portico(m:Model,b:Block,e:Edge,x:number){
  const y=highestGround(b,e,x,1.798)+.088
  m.box(x,y-.769,.862,3.715,.798,1.838,0x96887a,Skin.granite)
  m.wall(x,y+.018,.547,2.992,2.53,0x4a5a52,Skin.curtain,3,1)
  m.box(x,y+2.521,.997,3.957,.184,2.16,0xd1cbbc,Skin.render)
  for(const t of [-1,1])m.box(x+t*1.648,y-.851,.687,.229,3.451,.283,steel,Skin.panel)
}

// Short blocks on the institute side and the two longer, narrower
// buildings beside the sports court. Keep the bays and window grilles
// in phase with the landings, including the half-buried units uphill.
function walkup(m:Model,b:Block,e:Edge,s:District,c:number){
  const {y,h,floors,pitch}=b,{width:w}=e
  if(w<17){
    windowBays(m,b,e,1,Skin.facade,s.wall,0,.021,w*.387)
    m.box(-w*.346,y,.059,.135,h-y+.36,.175,steel,Skin.metal)
    return
  }
  const n=w>50?4:2,d=w/n
  const corridor=c<-.918
  for(let k=0;k<n;k++){
    const x=d*(k+.5)-w/2
    windowBays(m,b,e,1,Skin.facade,s.wall,x,.019,3.684)
    for(const t of [-1,1]){
      const u=x+t*d*.309
      if(corridor)windowBays(m,b,e,2,Skin.facade,s.wall,u,.021,d*.381)
      else{
        m.box(u,y,.229,d*.331,h-y+.144,.486,chalk,Skin.ceramic)
        windowBays(m,b,e,1,Skin.loggia,0xc3c7b4,u,.487,d*.319)
        m.detail(()=>{
          for(let j=1;j<floors;j++){
            const l=y+j*pitch
            m.box(u,l-.147,.272,d*.334,.183,.602,0xd7d6cb,Skin.slip)
            if((k+j*t)%5===0)continue
            const a=x+t*1.799
            m.box(a,l+.085,.343,.938,.116,.757,0xb1a99c,Skin.panel)
            m.wall(a,l+.193,.688,.872,.602,0xc3bfb1,Skin.compressor,1,1)
          }
        })
      }
    }
    m.box(x-d*.489,y,.113,.114,h-y+.514,.262,steel,Skin.metal)
    if(corridor)portico(m,b,e,x)
  }
  m.box(0,h-.216,.196,w+.201,.256,.584,chalk,Skin.render)
}

export function laneWall(m:Model,b:Block,e:Edge,s:District){
  if(s.kind==='instituteFlat')return zhongkeWall(m,b,e,s)
  const {frame:a,low,y,h,pitch,floors}=b,{frame:f,width:w}=e
  const c=(f.c*a.c+f.s*a.s)*(a.c<0?-1:1)
  if(s.kind==='yinhai')return yinhaiWall(m,b,e,s,c)
  m.wall(0,low-1.47,0,w,y-low+1.47,0x99897c,Skin.ashlar)
  m.wall(0,y,0,w,h+.51-y,s.wall,Skin.slip)
  if(s.kind==='walkup')return walkup(m,b,e,s,c)
  if(s.kind==='threeBays'&&c>.943&&w>10&&w<12.71){
    // Three projecting wings. The middle pair of lights sits deeper
    // than the ones facing the corners of the two open courts.
    windowBays(m,b,e,2,Skin.academic,s.wall,0,.041,w*.396)
    for(const t of [-1,1]){
      const u=w*.347*t
      windowBays(m,b,e,1,Skin.loggia,0xc8b898,u,.062,w*.26)
      m.box(w*.19*t,y,.242,.235,h-y+.386,.536,chalk,Skin.ceramic)
      m.box(w*.481*t,y,.182,.152,h-y+.324,.406,chalk,Skin.ceramic)
      for(let j=1;j<=floors;j++)m.box(u,y+j*pitch-.187,.229,w*.298,.203,.535,chalk,Skin.panel)
    }
    portico(m,b,e,0)
  }else if(s.kind==='twinDormer'&&w>40){
    for(let k=0;k<2;k++){
      const x=(k-.5)*w*.5
      windowBays(m,b,e,2,Skin.facade,s.wall,x,.019,5.728)
      for(const t of [-1,1]){
        windowBays(m,b,e,2,c>0?Skin.loggia:Skin.academic,s.wall,x+t*6.966,.035,7.486)
        m.box(x+t*5.819,y,.117,.221,h-y+.462,.381,chalk,Skin.render)
        m.wall(x+t*3.031,y+.08,.116,.934,h-y-.129,0x86857b,Skin.louver)
      }
      if(c<-.92)portico(m,b,e,x)
    }
    m.box(0,y,.167,.616,h-y+.443,.441,chalk,Skin.ceramic)
  }else if(w>4){
    const main=w>20
    const span=main?w-.849:w*.741
    const glazing=main&&c>.89?Skin.academic:Skin.facade
    windowBays(m,b,e,Math.max(1,Math.round(span/(main?3.741:4.704))),glazing,s.wall,0,.023,span)
    if(main){
      const count=s.kind==='threeBays'?3:2
      for(let i=0;i<count;i++){
        const x=w*((i+.5)/count-.5)
        for(const t of [-1,1])m.box(x+t*2.577,y,.138,.164,h-y+.514,.337,chalk,Skin.slip)
        if(c<-.924||s.kind==='instituteWing')portico(m,b,e,x)
      }
      m.detail(()=>{
        for(let j=1;j<floors;j++)m.wall(0,y+j*pitch-.081,.111,w,.123,chalk,Skin.render)
      })
    }
  }
  m.box(0,h-.189,.112,w+.123,.276,.277,chalk,Skin.render)
}

function panelBank(m:Model){
  // Sixteen narrow columns in two fields. Racks fall towards the lawn.
  for(const t of [-1,1]){
    const x=t*8.015-.51
    m.box(x,.069,6.412,15.776,.548,6.047,0x88847d,Skin.louver)
    for(let i=0;i<8;i++){
      const u=x+(i-3.5)*1.961,a=u-.927,b=u+.927
      m.quad([a,.627,9.543],[b,.627,9.543],[b,1.443,3.28],[a,1.443,3.28],0x3f4b59,Skin.curtain,1,4)
      m.quad([b,.552,3.28],[a,.552,3.28],[a,1.443,3.28],[b,1.443,3.28],0x686969,Skin.louver)
      for(const edge of [a,b]){
        const p:[number,number,number]=[edge,1.443,3.28]
        const q:[number,number,number]=[edge,.627,9.543]
        const r:[number,number,number]=[edge,.627,3.28]
        if(edge===a)m.tri(q,p,r,steel)
        else m.tri(p,q,r,steel)
      }
    }
  }
}

export function laneRoof(m:Model,s:District){
  const {wall,deck}=s
  const room=(x:number,z:number,w:number,d:number,h:number,cap=deck)=>roofRoom(m,x,z,w,d,h,wall,cap)
  const slope=(x:number,z:number,w:number,d:number,h:number,rise:number,cap=deck,turn=0)=>{
    m.at(x,h,z,turn,()=>gable(m,w,d,rise,cap,wall,Skin.standingSeam))
  }
  switch(s.kind){
    case 'yinhai':return yinhaiRoof(m,s)
    case 'instituteFlat':
      room(-.559,-.68,21.41,5.828,2.146,0xc0bcb1)
      for(const x of [-8.673,7.58])room(x,-1.687,4.461,4.503,3.147)
      for(const x of [-13.437,-6.317,1.245,8.757,16.12])room(x,-7.326,1.431,1.82,.936,asphalt)
      return panelBank(m)
    case 'twinDormer':
      slope(0,0,45.387,15.134,.611,1.903)
      for(const x of [-10.335,10.354]){
        room(x,-2.363,8.56,8.972,2.397)
        slope(x,-2.364,10.049,9.274,2.711,1.414,0x494f70,Math.PI/2)
      }
      return
    case 'threeBays':
      room(26.015,2.677,10.921,12.919,.402,0x756c63)
      for(const x of [-26.172,-.261,25.761]){
        room(x,6.873,4.659,3.69,2.386,0x8b8277)
        room(x+2.611,-6.767,7.46,5.068,2.984,0x9a9184)
        room(x-6.219,-6.272,6.887,6.172,.683)
      }
      return
    case 'instituteWing':
      room(-18.121,-4.918,3.749,4.341,2.421,0x877c66)
      room(.347,-4.474,3.893,4.478,2.413,0x7c8089)
      room(17.698,-3.788,7.957,6.622,2.313,0x828c93)
      room(-9.842,1.233,37.89,1.327,.461,0xa89d8d)
      return
    case 'walkup':
      if(s.unit===1||s.unit===2){
        const a=s.unit===1
        room(a?-4.15:9.68,-2.722,2.411,1.288,1.783)
        room(a?-1.397:14.792,-2.554,1.131,.98,.884,0xada499)
        if(!a)room(-10.16,-1.21,3.061,2.18,.733,0xb5ac9c)
        return
      }
      if(s.unit===4){
        slope(-13.977,0,8.162,13.137,.584,.719,0xe4e5dc)
        slope(12.58,0,10.939,13.121,.619,.804,0x546b8f)
      }
      if(s.unit===5)slope(0,0,36.091,12.218,.613,1.437)
      const vents=s.unit===3?[-9.252,5.71]:s.unit===4?[-8.693,4.324]:s.unit===5?[-11.188,-8.735,6.967]:[-4.971,-2.114,-.341]
      for(const u of vents)room(u,-2.384,1.236,1.445,s.unit===5?2.59:1.141,0x746a5a)
  }
}
