import { Model, Skin } from './mesh.ts'
import { stairs, stairFlight, stairGap, studyCourt, studyRise } from './advancedPlan.ts'
import { block, cement } from './studyWings.ts'
import { onLine, channelGlass } from './studyGlass.ts'
import { studiesGate } from './studyScreens.ts'

const granite=0xb8b5a9

function court(m:Model){
  const h=studyRise
  const edge=(a:number,b:number,hedge=true)=>{
    const u=studyCourt[a],v=studyCourt[b]
    onLine(m,u,v,w=>{
      m.box(0,-.37,0,w+.118,h+.406,.347,cement,Skin.render,.737)
      if(a===3)m.at(0,0,-.18,Math.PI,()=>channelGlass(m,w,0))
      m.box(0,h,0,w+.145,.893,.446,block,Skin.render)
      m.box(0,h+.876,0,w+.21,.121,.526,granite)
      if(hedge)m.box(0,h+.991,0,w+.05,.263,.452,0x678043)
    })
  }
  const {l,r,n,s}=stairs
  const [a,b,c,d,e,f]=studyCourt
  m.polygon([a,b,c,[l,n],[l,s],[r,s],[r,n],d,e,f],h,granite,Skin.paving)
  // Recess the stairwell in the deck.
  for(const [a,b] of [[0,1],[1,2],[3,4],[4,5],[5,0]])edge(a,b,a!==5)
  for(const [a,b] of [[studyCourt[2][0],l],[r,studyCourt[3][0]]]){
    m.box((a+b)/2,-.112,n,b-a,h+1.119,.377,cement,Skin.render)
    m.at((a+b)/2,0,n-.216,Math.PI,()=>channelGlass(m,b-a,0))
    m.box((a+b)/2,h+.944,n,b-a+.04,.411,.519,0x718143)
  }
  for(const x of [l,r]){
    // Below the planter the stair has vertical balusters. Daylight
    // filters through them from the corridor flanking each flight.
    m.box(x,h-1.16,(s+n)/2,.453,2.151,s-n,0x999999,Skin.granite)
    m.box(x,h-1.214,(s+n)/2,.427,.062,s-n,0x4c5554)
    m.detail(()=>{
      const count=56
      for(let i=0;i<count;i++){
        const z=n+(i+.5)*(s-n)/count
        const y=.074+(h-.087)*.5*(Math.min(1,(z-n)/stairFlight)+Math.max(0,(z-n-stairFlight-stairGap)/stairFlight))
        if(y<h-1.214)m.box(x,y,z,.043,h-1.203-y,.048,0x353f40)
      }
    })
    m.box(x,h+.887,(s+n)/2,.515,.162,s-n+.114,granite)
    m.box(x,h+1.028,(s+n)/2,.477,.177,s-n+.106,0x647442)
  }
  const x=(l+r)/2
  // The landing spans the foot of the stairs. Keep a clear opening
  // beneath it and open sky above the rest of the stairwell.
  m.box(x,h-1.16,n+.756,r-l,1.16,2.846,0x999999,Skin.granite)
  for(const z of [n-.58,n+2.123]){
    m.box(x,h-.041,z,r-l,.978,.34,0x999999,Skin.granite)
    m.box(x,h+.919,z,r-l,.093,.397,granite)
    m.box(x,h+1.01,z,r-l,.172,.286,0x60783f)
  }
  const dy=(h-.087)/36,run=stairFlight/18
  for(let j=0;j<36;j++){
    const a=n+run*j+(j<18?0:stairGap)
    const b=a+run+(j===17?stairGap:0)
    const y=.087+dy*(j+1)
    m.box(x,-.047,(a+b)/2,r-l,y+.037,b-a,0xa5a497,Skin.granite,.812)
    m.box(x,y-.049,(a+b)/2-.029,r-l,.049,b-a+.069,0xc8c5b7,Skin.granite)
  }
  // Tinted bands of paving and the raised planting strips around the court.
  m.at(4,h,-18.902,-.298,()=>{
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const z=j*4.022+(i%2)*1.483
      m.slab(i*2.549,.014,z,1.233,3.88,j===0?0x88877d:0x7c7b74,Skin.paving)
    }
  })
  for(const u of [-5.183,13.235])m.slab(u,h+.019,-19.913,.438,17.219,0x999689)
  for(const u of [-4.771,12.624]){
    m.box(u,h,-15.711,1.085,.568,11.41,block)
    m.box(u,h+.553,-15.711,.869,.368,11.153,0x687b41)
  }
}

export function studyEntrance(m:Model){
  studiesGate(m)
  court(m)
}
