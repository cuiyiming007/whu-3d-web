import { Model, Skin } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { facade, line, palm, sides } from './details.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'
import { tiled } from './villaMasonry.ts'
import { panelLeaf, windowBays, type Bay } from './villaBays.ts'
import { half, front, low, base, court, west, side, annex, tea, east, bench } from './sixteenPlan.ts'

const stone=0x9a9086,granite=0xb0a79a,wood=0x70342b

function paving(m:Model,l:number,r:number,n:number,s:number,y:number){
  const x=(l+r)/2,z=(n+s)/2
  m.box(x,-1.472,z,r-l,y+1.35,s-n,0x897965,Skin.rubble)
  m.box(x,y-.139,z,r-l,.139,s-n,stone,Skin.paving)
}

function flight(m:Model,x:number,w:number,foot:number,end:number,from:number,to:number,n:number,rails=true){
  const dz=(end-foot)/n,dy=(to-from)/n
  for(let i=0;i<n;i++){
    const y=from+(i+1)*dy,z=foot+(i+.5)*dz
    m.box(x,from-.29,z,w-.062,y-from+.195,Math.abs(dz)+.003,0x776f63,Skin.stone)
    m.box(x,y-.103,z,w,.103,Math.abs(dz)+.002,granite,Skin.stone)
  }
  if(rails)for(const s of sides){
    const u=x+s*(w/2-.047)
    for(const h of [.48,.896])m.beam([u,from+h,foot],[u,to+h,end],.031,0x474342,6)
    for(let j=0;j<7;j++)m.column(u,from+(to-from)*j/6,foot+(end-foot)*j/6,.027,.909,0x434241,6)
  }
}

function serviceWing(m:Model,brick:number,tile:number){
  const {x,z,w,d,wall,edge,step,first,width,centre}=annex
  const back=z-d/2,depth=wall-back,h=2.607
  const body=(k:number):Bay[]=>{
    if(k===0)return [
      {x:centre-x,y:0,w:1.017,h:2.113,lights:0},
      {x:-1.459,y:.748,w:.777,h:1.278,lights:1,bars:2},
      {x:-.225,y:0,w:.92,h:2.064,lights:0},
      {x:1.336,y:.777,w:.839,h:1.274,bars:2},
      {x:3.274,y:0,w:1.116,h:2.118,lights:0},
    ]
    if(k===1)return [{x:.024,y:1.089,w:1.412,h:.819,bars:1}]
    if(k===3)return [{x:-.647,y:.827,w:1.269,h:1.257,bars:1}]
    return sides.map(s=>({x:s*2.742,y:.804,w:1.12,h:1.237,bars:2}))
  }
  m.at(x,first,z,0,()=>{
    m.box(0,-2.473,0,w,2.464,d,brick,Skin.bond)
    m.box(0,-.129,0,w+.02,.129,d+.028,granite,Skin.paving)
    m.at(0,0,(wall-edge)*.5,0,()=>facade(m,w,depth,(length,k)=>{
      const bays=body(k)
      windowBays(m,-length/2,length/2,h,brick,bays)
      if(!k)for(const b of bays)if(b.lights===0)panelLeaf(m,b.x,b.y,b.w,b.h,wood)
    }))
    for(const s of sides){
      const a=s*(w/2-.286)
      if(s<0)m.box(a,0,(wall+edge)/2-z,.572,h,edge-wall,brick,Skin.bond)
      else m.at(w/2,0,(wall+edge)/2-z,Math.PI/2,()=>{
        const span=edge-wall
        windowBays(m,-span/2,span/2,h,brick,[
          {x:.196,y:1.137,w:.59,h:.801,lights:1,transom:true,paint:0x9b3d3b},
        ])
        m.box(0,0,-.419,span,h,.306,brick,Skin.bond)
        for(const t of sides)m.box(t*(span-.054)*.5,0,-.139,.054,h,.28,brick,Skin.bond)
      })
      m.box(a,-1.882,(wall+edge)/2-z,.691,1.951,edge-wall+.134,0xb3a995,Skin.ashlar)
    }
    tiled(m,w,d,h,tile,.589,true,.471,1)
    m.box(0,h-.195,d/2-.423,w-.226,.149,2.045,0xe2dcd4)
    line(6,w-1.754,u=>m.column(u,h-.247,d/2-.484,.124,.059,granite))
  })
  m.box(x+w/2,first-1.228,z,.147,1.297,d,0xb9a58a,Skin.ashlar)
  m.box(x+w/2+.027,first-.09,z,.173,.138,d+.093,0xc7c0aa,Skin.render)
  for(const [a,b] of [[x-w/2+.513,centre-width/2],[centre+width/2,x+w/2-.512]]){
    for(const u of [a,b])m.box(u,first,edge-.093,.124,.993,.126,wood)
    const length=b-a
    for(const y of [.117,.854])m.box((a+b)*.5,first+y,edge-.095,length,.095,.093,wood)
    line(Math.max(2,Math.round(length/.188)),length-.203,u=>m.box((a+b)/2+u,first+.098,edge-.093,.046,.823,.045,wood))
  }
  for(const u of [centre+width/2,x+.104,x+2.326])m.box(u,first,edge-.083,.145,h,.154,wood)
  flight(m,centre,width,step,edge,court,first,6,false)
  const corner=(edge-front)/2,len=-front-edge
  m.box(-5.564,5.046,corner,1.943,.182,len+.109,0xebdfc9)
  m.box(-5.564,5.161,corner,2.033,.144,len+.239,0x65382b)
  for(const s of sides)m.at(-5.564,5.269,corner,s*Math.PI/2,()=>{
    const u=len/2+.124
    const pitch=.302/1.022
    pressedPitch(m,0,pitch,.302,[[-u,1.022],[u,1.022],[u,0],[-u,0]],0,tile,wood)
    m.at(0,0,1.022,0,()=>pressedEave(m,2*u,pitch,tile))
    m.box(0,-.093,1.019,len+.288,.125,.096,wood)
    m.box(0,-.09,1.015,.122,.144,.214,wood)
  })
  m.beam([-5.564,5.572,edge],[-5.564,5.572,-front],.081,0x975841,6)
  m.column(-6.576,court,-6.279,.085,3.311,wood,7)
}

function patio(m:Model){
  const {level:y,cx,cz,r}=tea
  const point=(j:number,r:number,h:number):V3=>[cx+Math.sin(j*TAU/52)*r,h,cz+Math.cos(j*TAU/52)*r]
  for(let j=0;j<52;j++){
    const a=point(j,r-.23,y),b=point(j+1,r-.23,y)
    const u=point(j,r,y),v=point(j+1,r,y)
    const k=m.index()
    for(const p of [[cx,y,cz],a,b] as V3[])m.vertex(p,[0,1,0],0x998e7e,Skin.paving,p[0],p[2])
    m.face(k,k+1,k+2)
    m.quad(a,u,v,b,granite,Skin.stone)
    m.quad(point(j,r,-.627),point(j+1,r,-.627),v,u,0x9a8a7a,Skin.rubble,.701,2.859)
  }
  for(const a of sides)m.box(bench.x+.703*a,y,bench.z,.231,.393,.381,granite,Skin.stone)
  m.box(bench.x,y+.386,bench.z,1.901,.124,.532,0xb6a682,Skin.stone)
  m.at(tea.x,y,tea.z,0,()=>{
    const c=0xb7aa8e
    m.column(0,0,0,.279,.112,c,14,.243,Skin.stone)
    for(const [a,h,b] of [[.107,.171,.148],[.278,.143,.125],[.421,.226,.183],[.647,.106,.172]]){
      m.column(0,a,0,.111,h,c,14,b,Skin.stone)
      m.column(0,a+h-.044,0,b,.044,0x968267,14,.137,Skin.stone)
    }
    m.column(0,.736,0,.614,.071,c,28,.639,Skin.stone)
    m.column(0,.804,0,.638,.034,0xd1c5a7,28,.622,Skin.stone)
    for(let j=0;j<4;j++)m.at(0,0,0,(j+.5)*Math.PI/2,()=>{
      m.column(0,.001,tea.radius,.196,.328,c,12,.164,Skin.stone)
      m.column(0,.326,tea.radius,.167,.125,0xcdc0a5,12,.146,Skin.stone)
    })
  })
}

export function grounds16(m:Model,brick:number,tile:number){
  paving(m,-8.044,6.554,front,7.438,base)
  paving(m,-8.044,-half,west.stop,front,base)
  paving(m,-8.045,east.join,annex.edge,-front,court)
  paving(m,-8.044,side.edge,-front,west.stop,court)
  paving(m,half,6.799,-front,east.end,court)
  paving(m,half,6.799,east.end,front,base)
  flight(m,west.x,west.w,west.front,west.stop,base,court,17)
  flight(m,(side.edge-half)/2,-half-side.edge,side.foot,side.north,court,low,3,false)
  flight(m,east.x,east.w,east.foot,east.end,base,court,13,false)
  m.box(6.534,.071,(east.foot+east.end)/2,.41,.181,east.foot-east.end,0x856f58,Skin.rubble)
  for(const s of sides){
    const u=east.x+s*(east.w/2-.032)
    m.beam([u,base+.111,east.foot],[u,court+.102,east.end],.089,granite,4)
  }
  for(let j=0;j<8;j++){
    const y=base+(court-base)*(j+.41)/8,z=east.foot-(east.foot-east.end)*(j+.5)/8
    m.ellipsoid(6.928,y-.092,z,.436,.377,.783,j%2?0x677a48:0x7d874f,7,4,false,Skin.foliage)
  }
  // Extend past the circular edge. The paving tucks under the flagstones.
  paving(m,east.join,east.join+.52,east.north,east.south,(court+tea.level)/2)
  paving(m,east.join+.52,east.endX,east.north,east.south,tea.level-.006)
  serviceWing(m,brick,tile)
  patio(m)
  palm(m,6.142,-11.268,3.829,1.751)
}
