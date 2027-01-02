import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { type V2 } from './math.ts'
import { left,right,apron,oldFront,oldBack,back,floor,doors,westDoor,side } from './songyuanStadiumPlan.ts'

const chalk=0xe2dfd3,pane=0x404449,frame=0x5d5e57,rim=0xb6b1a4
const hall=24.082,sky=19.988,lightTop=7.744,eave=11.472

function west(m:Model){
  const w=6.386
  m.at(right,side,westDoor,Math.PI/2,()=>{
    m.platform(0,-.719,.796,w,.719,1.591,rim,Skin.washed,0xbbb6ab,Skin.granite)
    m.wall(0,.037,.044,5.864,2.861,pane,Skin.glass,6,2)
    m.box(0,2.871,.744,6.643,.211,1.716,rim,Skin.washed)
    for(const s of sides){
      m.box(s*2.871,0,.147,.287,2.89,.363,frame,Skin.granite)
      m.box(s*.17,.769,.139,.053,.76,.085,0xb9995e)
    }
    m.box(0,2.046,.093,5.752,.108,.134,frame)
    line(7,5.811,x=>m.box(x,0,.099,.071,2.106,.114,frame))
  })
}

function terrace(m:Model){
  const d=doors-apron,z=(doors+apron)/2
  m.platform((left+right)/2,-3.671,z,right-left,floor+3.671,d,chalk,Skin.panel,0xc6bca9,Skin.terrazzo)
  for(const s of sides){
    m.at(s>0?right:left,0,z,s*Math.PI/2,()=>{
      m.box(0,floor-.286,-.139,d,1.413,.306,0xccc7bc,Skin.washed)
      m.box(0,floor+1.081,-.136,d,.129,.37,rim,Skin.granite)
      m.box(0,floor-.257,.043,d,.284,.189,rim,Skin.washed)
      line(10,d-.53,x=>m.box(x,floor-.036,-.129,.376,1.315,.389,chalk,Skin.panel))
      line(17,d-3.717,x=>{
        const positive=s>0
        if(positive&&Math.abs(z-x-westDoor)<4.922)return
        const y=positive?2.799:1.486,h=positive?1.419:2.662
        m.wall(x,y,.064,2.567,h,pane,Skin.glass,3,2)
        m.detail(()=>{
          m.box(x,y-.087,.109,2.711,.121,.289,rim,Skin.washed)
          m.wall(x,y+h*.69,.106,2.601,.091,frame)
        })
      })
    })
  }
  west(m)
}

function glazedBay(m:Model){
  const depth=apron-oldFront
  m.box(0,floor-.526,(apron+oldFront)/2,2*sky,lightTop-floor+.489,depth,0xc8c8c2,Skin.smallSlip)
  m.wall(0,floor+.242,apron+.051,2*sky-.689,lightTop-floor-.576,pane,Skin.glass,20,2)
  m.quad([-sky,lightTop,apron],[sky,lightTop,apron],[sky,lightTop+.497,oldFront],[-sky,lightTop+.497,oldFront],
    0x9ab4c4,Skin.skylight,2*sky,depth)
  line(11,2*sky,x=>{
    m.beam([x,lightTop+.55,oldFront],[x,lightTop+.053,apron],.128,0x7a8284,4)
    m.box(x,floor,apron+.091,.234,lightTop-floor,.291,chalk,Skin.panel)
  })
  m.box(0,lightTop-.213,apron,2*sky+.212,.239,.326,0xa6afb0,Skin.metal)
  for(const k of sides){
    m.box(k*(sky+4.12),floor-.157,(apron+oldFront)/2,8.24,1.283,depth,0xc0b8a7,Skin.membrane)
    const a=sky+8.24,b=k>0?right:-left
    m.box(k*(a+b)/2,floor-.181,apron+.061,b-a,1.262,.267,chalk,Skin.smallSlip)
    m.box(k*(a+b)/2,floor+1.079,apron+.059,b-a,.103,.339,rim,Skin.metal)
  }
}

// The separate southern hall has a warm gable roof running along
// the ridge. Its outline and slightly angled return follow the map.
function olderHall(m:Model){
  const plan:V2[]=[[left,apron],[right,apron],[right,-27.637],[30.198,back],[-18.609,-54.401],
    [-18.527,back],[-28.031,back],[left,-27.637]]
  m.polygon(plan,floor-.052,0xada599,Skin.membrane)
  for(let i=1;i<plan.length;i++){
    const [a,b]=plan[i],[u,v]=plan[(i+1)%plan.length]
    const l=Math.hypot(u-a,v-b)
    m.at((u+a)/2,0,(v+b)/2,Math.atan2(b-v,u-a),()=>{
      m.wall(0,-4.341,0,l,floor+4.294,chalk,Skin.washed)
      m.box(0,floor-.198,.011,l+.134,.367,.287,rim,Skin.washed)
      if(l>6){
        const n=Math.round(l/3.527)
        line(n,l-3.446,x=>m.wall(x,1.704,.058,2.359,2.234,pane,Skin.glass,3,2))
      }
      m.box(0,floor-.062,-.119,l,.739,.211,0xbab3a5,Skin.panel)
    })
  }
  const center=(oldBack+oldFront)/2,d=(oldFront-oldBack)/2,height=14.293
  m.box(0,floor-.221,center,2*hall,eave-floor+.221,2*d,chalk,Skin.smallSlip)
  for(const k of sides){
    m.at(0,0,center,k>0?0:Math.PI,()=>{
      const a=hall+.662,b=d+.463
      m.quad([-a,eave,b],[a,eave,b],[a,height,0],[-a,height,0],0xbaaa93,Skin.standingSeam,2*a,b)
      m.box(0,eave-.214,b,2*a,.302,.207,rim,Skin.metal)
      line(12,44.148,x=>m.wall(x,8.518,d+.046,3.129,2.349,pane,Skin.glass,4,2))
    })
    m.at(k*hall,0,center,k*Math.PI/2,()=>{
      m.tri([-d,eave,0],[d,eave,0],[0,height,0],chalk,Skin.smallSlip)
      for(const s of sides)m.beam([0,height,.562],[s*(d+.544),eave,.562],.137,rim,4)
      line(6,19.415,x=>m.wall(x,floor+.289,.037,3.312,4.975,pane,Skin.glass,3,3))
    })
  }
  m.box(0,height-.097,center,2*hall+1.423,.197,.323,rim,Skin.metal)
}

export function stadiumHalls(m:Model){
  terrace(m)
  glazedBay(m)
  olderHall(m)
}
