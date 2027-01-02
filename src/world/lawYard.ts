import { Model,Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { cement, limestone } from './heritage.ts'
import { annex, lawBed, lawFence, stoneTable } from './lionPlan.ts'
import { type V2 } from './math.ts'

const metal=0x73797b,plinth=0xa1917c
function railing(m:Model,length:number) {
  const count=Math.ceil(length/1.335)
  m.box(0,-.13,0,length,.287,.18,cement,Skin.ashlar)
  m.box(0,.948,0,length,.065,.078,metal)
  m.box(0,.239,0,length,.047,.048,metal)
  line(count+1,length,x=>m.box(x,.12,0,.065,.849,.072,metal))
  m.detail(()=>{
    const n=count*8
    line(n,length-length/n,x=>m.wall(x,.226,.013,.027,.744,metal))
    m.box(0,.778,0,length,.037,.05,metal)
  })
}

function bed(m:Model,pts:V2[]) {
  m.polygon(pts,.196,0x877953,Skin.lawn)
  for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
    m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      const width=Math.hypot(u-x,v-z)
      m.box(0,-3.7,0,width+.044,3.896,.146,plinth,Skin.rubble)
      m.box(0,.187,0,width+.071,.095,.21,limestone)
    })
  }
}

export function lawYard(m:Model){
  // Railings return around both sides of the north wing. The west
  // planting bed retains the higher paving above the club's courtyard.
  const x=lawFence.right,z=lawFence.back,d=annex.depth/2
  m.at(annex.x,0,annex.z,0,()=>{
    m.slab(0,.119,-.6,2*x,2*z-1.174,0x777065,Skin.paving)
    m.at(0,0,-z,Math.PI,()=>railing(m,2*x))
    for(const s of sides)m.at(s*x,0,(d-z)/2,s*Math.PI/2,()=>railing(m,d+z))
  })
  m.slab(0,.058,annex.z-.184,24.318,annex.depth+1.619,0xd7c5a7,Skin.paving)
  bed(m,lawBed)
  m.platform(-13.975,-3.474,-20.161,9.486,3.528,2.033,plinth,Skin.rubble,limestone,Skin.paving)
  m.at(stoneTable[0],0,stoneTable[1],0,()=>{
    m.column(0,.048,0,.218,.647,plinth,10,.149,Skin.granite)
    m.column(0,.657,0,.743,.113,limestone,16,.707,Skin.granite)
    for(const s of sides)for(const t of sides){
      m.column(s*.857,.052,t*.857,.206,.335,cement,12,.238,Skin.granite)
      m.column(s*.857,.385,t*.857,.253,.076,limestone,12,.229,Skin.granite)
    }
  })
  m.detail(()=>{
    for(let j=0;j<12;j++){
      const b=j%4,a=Math.floor(j/4)
      m.ellipsoid(-13.12-1.425*b,.486+(j%3)*.102,-22.105-a*1.062,.856,.541,.714,
        [0x6f843f,0x5d7341,0x857143][j%3],9,4,false,Skin.foliage)
    }
  })
}
