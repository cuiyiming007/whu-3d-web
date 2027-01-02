import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { mainBank, eastBank, bankJoint, westEdge, eastEdge, stairEast,
  booth, frontRows, rows, run, tier, benchLimits, midway, upper, rear, rise,
  upperLanding, boothFloor, exitPass, exitEnd, shadeTrees, treeRow } from './meicaoPlan.ts'

const steel=0x41525a,blue=0x618999,concrete=0x969690
const rail=0x88918e

function seat(m:Model,l:number,r:number,v:number,y:number,i:number) {
  const w=r-l,x=(l+r)/2
  const wood=[0xc39760,0xd3a673,0xc9a46b,0xc19867][i%4]
  m.box(x,y+.262,v,w,.054,.37,wood,Skin.decking,.83)
  m.detail(()=>{
    for(const sign of sides)m.slab(x,y+.322,v+sign*.062,w,.012,0x715239)
    m.box(x,y+.203,v-.112,w,.06,.071,steel)
    m.box(x,y+.203,v+.112,w,.06,.071,steel)
    line(Math.ceil(w/1.85)+1,w-.426,u=>{
      m.box(x+u,y,v,.061,.25,.263,steel,Skin.plain,.77,true)
      m.box(x+u,y+.003,v,.159,.024,.311,steel,Skin.plain,1,true)
    })
  })
}

function stand(m:Model,east:boolean){
  const span=(v:number)=>east?[-v*bankJoint,eastEdge]:[westEdge,v*bankJoint]
  // Each row has a true tread and riser. The two banks have a common
  // mitre at every change of depth, even at the cross aisle.
  const band=(v:number,b:number,y:number,h:number,color:number)=>{
    const [l,r]=span(v),[a,c]=span(b)
    m.quad([a,h,b],[c,h,b],[r,h,v],[l,h,v],color,Skin.granite,c-a,b-v)
    if(y<h)m.quad([r,y,v],[l,y,v],[l,h,v],[r,h,v],shade(color,.897),Skin.granite,r-l,h-y,.72)
    if(east)m.quad([c,-1.46,b],[r,-1.46,v],[r,h,v],[c,h,b],0x94989a,Skin.panel)
    else m.quad([l,-1.46,v],[a,-1.46,b],[a,h,b],[l,h,v],0x94989a,Skin.panel)
  }
  band(midway,upper,boothFloor,boothFloor,concrete)
  for(let i=0;i<rows;i++){
    const {v,y}=tier(i)
    band(v,v+run,i?y-rise:-.64,y,i<frontRows?blue:0x9d9b91)
    const z=v+run*.605
    for(const [l,r] of benchLimits(i,east,z))seat(m,l,r,z,y,i)
  }
  if(!east)for(const x of shadeTrees){
    const {y,v}=tier(treeRow)
    const z=v+run/2
    m.box(x,y-rise-.036,z,2.694,rise*2+.222,run*3,0xb49d7a,Skin.brick)
    m.box(x,y+rise+.164,z,2.463,.051,run*3-.217,0x67733b,Skin.foliage)
  }
  const [l,r]=span(rear)
  m.quad([l,-.924,rear],[r,-.924,rear],[r,upperLanding,rear],[l,upperLanding,rear],concrete,Skin.panel)
  const barriers=east?[[l,stairEast-exitPass.width/2],[stairEast+exitPass.width/2,r]]:[[l,r]]
  for(const [a,b] of barriers) {
    const x=(a+b)/2,w=b-a,h=upperLanding+1.189
    m.box(x,upperLanding-.103,rear+.222,w,h-upperLanding+.103,.436,0x848d97,Skin.panel)
    m.box(x,h-.019,rear+.22,w,.065,.479,0xb7b5b0)
    m.detail(()=>{
      const bars=Math.ceil(w/2.748)
      line(bars+1,w-.11,t=>m.box(x+t,h,rear+.192,.052,.882,.052,rail))
      for(const j of [.372,.821])m.box(x,h+j,rear+.192,w,.043,.055,rail)
    })
  }
}

function rearStairs(m:Model) {
  const e=exitPass,y=upperLanding
  m.box(stairEast,-1.27,(rear+e.edge)*.5,e.width,y+1.27,e.edge-rear,concrete,Skin.granite)
  for(let i=0;i<e.steps;i++){
    m.box(stairEast,-.352,e.edge+(i+.5)*e.run,e.width,y+.352-i*e.rise,e.run,concrete,Skin.granite)
  }
  for(const sign of sides) {
    const x=stairEast+sign*(e.width/2-.037),bottom=e.level-e.rise*e.steps
    for(const [v,a,z,b] of [[rear,y,e.edge,y],[e.edge,y,exitEnd,bottom]]){
      const p=(t:number,h:number):V3=>[x,a+(b-a)*t+h,v+(z-v)*t]
      for(const level of [.252,.961])m.beam(p(0,level),p(1,level),.033,rail,6)
      for(let i=0;i<=3;i++)m.beam(p(i/3,0),p(i/3,.962),.038,rail,6)
    }
  }
}

export function meiSeats(m:Model) {
  for(const f of [mainBank,eastBank])m.at(f.x,0,f.z,f.yaw,()=>{
    stand(m,f===eastBank)
    if(f===eastBank)rearStairs(m)
    else for(const s of sides){
      const x=booth.u+s*(booth.w/2+.52),end=upper+10.66*run,start=upper-.31
      for(const h of [.461,.968])m.beam([x,boothFloor+h,start],[x,boothFloor+h+10.66*rise,end],.034,rail,6)
      for(let j=0;j<=4;j++){
        const z=start+(end-start)*j/4,y=boothFloor+rise*(10.66*j/4)
        m.beam([x,y-.021,z],[x,y+.977,z],.026,rail,6)
      }
    }
  })
}
