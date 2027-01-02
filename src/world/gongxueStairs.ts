import { Model,Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V3 } from './math.ts'
import { lo,porch,storey,turn,end,pivot,outer,step,run,start,flights,rise,head,foot,ramp,edge } from './gongxuePlan.ts'
import { wall,white,pale,metal } from './gongxueHall.ts'

const steel=0x9b9fa0,granite=0xb3aea3

/** A strip with parallel inclined top and bottom, descending along local +z. */
function strip(m:Model,x:number,w:number,a:number,b:number,y:number,t:number,h:number,c:number,skin:number){
  const l=x-w/2,r=x+w/2
  m.quad([l,y,a],[l,t,b],[l,t+h,b],[l,y+h,a],c,skin,b-a,h,.88)
  m.quad([r,t,b],[r,y,a],[r,y+h,a],[r,t+h,b],c,skin,b-a,h,.88)
  m.quad([l,t+h,b],[r,t+h,b],[r,y+h,a],[l,y+h,a],c,skin,w,b-a)
  m.quad([l,y,a],[r,y,a],[r,t,b],[l,t,b],c,skin,w,b-a)
  m.wall(x,t,b,w,h,c,skin)
  m.quad([r,y,a],[l,y,a],[l,y+h,a],[r,y+h,a],c,skin,w,h)
}

function flight(m:Model,n:number,pitch:number,w:number,mechanical=false){
  const length=n*pitch,drop=n*rise
  strip(m,0,w,0,length,-.549,-.549-drop,.363,mechanical?metal:pale,mechanical?Skin.metal:Skin.washed)
  const col=mechanical?0x61686a:granite
  for(let i=1;i<=n;i++){
    const a=(i-1)*pitch,y=-i*rise
    m.slab(0,y,a+pitch*.5,w,pitch,col,mechanical?Skin.louver:Skin.granite)
    m.wall(0,y,a,w,rise,mechanical?0x4e5352:0xa79f94,mechanical?Skin.louver:Skin.washed)
    m.detail(()=>{
      if(mechanical)m.slab(0,y+.007,a+.032,w-.074,.046,0xd4a833)
      for(const s of sides)m.wall(w*s/2,y,a,.032,rise,wall)
    })
  }
  for(const s of sides){
    const x=s*w/2
    if(mechanical){
      strip(m,x,.198,0,length,-.524,-.524-drop,.747,steel,Skin.metal)
      strip(m,x,.068,0,length,.213,.213-drop,.712,0x7a9399,Skin.glass)
      strip(m,x,.103,0,length,.894,.894-drop,.106,metal,Skin.metal)
    }else{
      strip(m,x,.181,0,length,-.537,-.537-drop,1.36,white,Skin.panel)
      m.beam([x,1.014,0],[x,1.014-drop,length],.051,steel,7)
      m.detail(()=>{
        for(let i=0;i<=6;i++)m.column(x,.812-drop*i/6,length*i/6,.029,.211,steel,5)
      })
    }
  }
}

// The north leg turns 90° at the landing. The steel-clad second
// approach follows the east elevation drawing. Its treads are fixed.
export function staircases(m:Model){
  const a=(pivot+outer)/2,b=(end+turn)/2,w=outer-pivot,mid=rise*(38-flights)
  m.platform((22.356+start)/2,-.779,b-.035,start-22.356,.779,w+.796,pale,Skin.washed,granite,Skin.paving)
  m.at(a,storey,lo,Math.PI,()=>flight(m,flights,step,w))
  m.at(pivot,mid,b,-Math.PI/2,()=>flight(m,38-flights,run,w))
  m.box(a,mid-.529,b,w,.529,w,wall,Skin.panel)
  m.box(a,mid-.532,end,w,.823+.532,.183,white,Skin.panel)
  m.box(outer,mid-.533,b,.182,1.36,w+.182,white,Skin.panel)
  m.box(a,-.731,b,.517,mid+.217,.521,pale,Skin.panel)
  m.box(a,mid+.967,end,w,.092,.076,steel)
  m.box(outer,mid+.966,b,.084,.091,w,steel)
  m.at((ramp+edge)/2,storey,head,0,()=>flight(m,38,(foot-head)/38,edge-ramp,true))
  m.box((porch+ramp)/2,storey-.508,head,ramp-porch,1.329,.145,white,Skin.panel)
  m.detail(()=>{
    for(const x of [ramp,edge]){
      for(const [s,z,y] of [[-1,head,storey],[1,foot,0]]){
        let last:V3=[x,y+.954,z]
        for(let i=1;i<=8;i++){
          const a=Math.PI*i/8,p:V3=[x,y+.551+.401*Math.cos(a),z+.399*s*Math.sin(a)]
          m.beam(last,p,.057,metal,6)
          last=p
        }
      }
    }
  })
}
