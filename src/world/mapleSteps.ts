import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lerp } from './math.ts'
import { type Flight, apron, benches, maples, mainSteps, sideSteps, plinth, shop, edge, gap, across, along,
  canteen, flavour, long, short, wallCut, reading, study, bridge, store } from './mapleDiningPlan.ts'

const tile=0xc7c4b8,edgeTile=0xc8c4ae,side=0xaaa798,stone=0x938c7f,steel=0x959896,lip=0x898f8e

function steps(m:Model,f:Flight,w:number,base:number,handrails=false){
  const d=(f.to-f.from)/f.n,dy=(f.high-f.low)/f.n
  for(let i=0;i<f.n;i++){
    const z=f.from+(i+.5)*d,h=f.high-dy*i
    m.platform(0,base,z,w,h-base-.026,d,stone,Skin.granite,edgeTile,Skin.granite,.848)
    m.box(0,h-.031,z+.006,w+.017,.031,d+.018,edgeTile,Skin.granite)
    m.detail(()=>m.slab(0,h+.002,z+d*.5-.034,w,.024,lip))
  }
  if(handrails)for(const s of sides){
    const x=s*(w/2-.058)
    for(const h of [.421,.911])m.beam([x,h+f.high,f.from],[x,h+f.low,f.to],h>.5?.044:.025,steel,5)
    line(6,f.to-f.from,(u,i)=>{
      const z=u+(f.to+f.from)*.5
      m.box(x,lerp(f.high,f.low,i/5)-.121,z,.068,1.073,.069,steel)
    })
  }
}

function railing(m:Model,x:number,w:number,z:number,y=0){
  m.box(x,y-.068,z,w,.206,.25,side,Skin.granite)
  m.box(x,y+.963,z,w,.073,.082,steel)
  for(const h of [.427,.685])m.box(x,y+h,z,w,.033,.025,steel)
  line(Math.ceil(w/1.883)+1,w-.049,u=>m.box(x+u,y,z,.058,.981,.062,steel))
}

function streetSteps(m:Model){
  for(const [stair,f,w] of [[across,short,gap],[along,long,3.406]] as const)m.at(f.x,0,f.z,f.yaw,()=>{
    const [a,b]=stair
    for(const q of stair)steps(m,q,w,shop-.754,true)
    m.platform(0,shop-.241,(a.to+b.from)/2,w,.241-shop/2,b.from-a.to,stone,Skin.granite,tile,Skin.paving)
    for(const s of sides)for(const h of [.421,.911])
      m.box(s*(w/2-.058),h+shop/2-.024,(a.to+b.from)/2,.064,.057,b.from-a.to,steel)
  })
  // The head of the long stairs meets the narrow service road.
  m.at(long.x,0,long.z,long.yaw,()=>{
    const d=along[0].from+2.326
    m.platform(0,shop-.102,along[0].from-d/2,3.406,.102-shop,d,stone,Skin.granite,tile,Skin.paving)
  })
  // Stone-clad return walls on the two sides of the stairwell.
  for(const s of sides){
    const z=across[0].from,d=apron.end-z,x=edge+s*(gap/2+.051)
    m.box(x,shop-.321,z+d/2,.103,.321-shop,d,side,Skin.granite)
    m.at(x,0,z+d/2,Math.PI/2,()=>railing(m,0,d,0))
  }
  m.box(-25.425,shop-.381,38.161,48.838,.381,2.413,edgeTile,Skin.paving)
  m.at(store.x,0,store.z,0,()=>{
    m.box(0,shop-.073,.3985,9.256,.517,.797,stone,Skin.granite)
    steps(m,{from:.797,to:1.763,high:shop+.444,low:shop,n:3},9.256,shop-.136)
  })
}

export function mapleSteps(m:Model){
  const {l,r,top,end}=apron
  function paving(a:number,b:number,z:number){
    m.platform((a+b)/2,shop-.62,(z+top)/2,b-a,.62-shop,z-top,side,Skin.render,tile,Skin.plaza)
  }
  for(const [a,b] of [[l,edge-gap/2],[edge+gap/2,wallCut]]){
    paving(a,b,end)
    railing(m,(a+b)/2,b-a,end-.085)
    m.box((a+b)/2,-.583,end,b-a,.478,.197,edgeTile,Skin.panel)
  }
  paving(edge-gap/2,edge+gap/2,across[0].from)
  for(const [f,s] of [[canteen,mainSteps],[flavour,sideSteps]] as const)m.at(f.x,0,f.z,f.yaw,()=>{
    m.box(0,-.077,s.back/2,s.width,plinth+.077,s.back,tile,Skin.granite)
    steps(m,{from:s.back,to:s.front,high:plinth,low:0,n:s.n},s.width,-.088)
  })
  for(const x of [2.301,7.211,12.121,17.031,21.941,26.851,31.761]){
    const z=x>edge-gap/2&&x<edge+gap/2?across[0].from:end
    m.slab(x,.012,(top+z)/2,.106,z-top,0x808780,Skin.granite)
  }
  for(const z of [14.038,18.918,23.798,28.678,33.558]){
    const a=z>28.911?edge+gap/2:l
    m.slab((a+r)/2,.0125,z,r-a,.106,0x808780,Skin.granite)
  }
  for(const [x,z] of benches){
    m.box(x,-.01,z,.46,.341,2.54,side,Skin.granite)
    m.box(x,.313,z,.48,.104,2.582,edgeTile,Skin.granite)
  }
  for(const [x,z] of maples){
    m.box(x,-.008,z,2.037,.278,2.037,side,Skin.granite)
    m.slab(x,.284,z,1.79,1.79,0x57593e,Skin.lawn)
  }
  streetSteps(m)
  m.at(reading.x,study,reading.z,reading.yaw,()=>{
    m.platform(0,-.511,bridge.d/2,bridge.width,.511,bridge.d,side,Skin.render,edgeTile,Skin.paving)
    const length=bridge.landing-bridge.d
    m.platform(0,-3.561,bridge.d+length/2,7.01,3.513,length,side,Skin.render,tile,Skin.paving)
    for(const [l,r] of [[-10.481,-bridge.width/2],[bridge.width/2,10.977]]){
      const w=r-l,x=(l+r)/2
      m.box(x,-5.245,bridge.d+.201,w,5.319,.412,stone,Skin.rubble)
      railing(m,x,w,bridge.d+.174)
    }
    for(const s of sides){
      const x=s*(bridge.width-.19)*.5
      m.box(x,-.059,bridge.d/2,.196,.914,bridge.d,0xb1b1a9,Skin.slip)
      m.box(x,.824,bridge.d/2,.246,.073,bridge.d,edgeTile,Skin.granite)
      m.box(x*.761,-5.487,bridge.d-.434,.494,5.212,.693,side,Skin.render)
    }
  })
}
