import { Model, Skin } from './mesh.ts'
import type { Frame } from './math.ts'
import type { Block } from './contextPlan.ts'
import { pave } from './pavement.ts'
import { tianyuan, health, healthId, healthLevel, tianyuanId } from './westServicesPlan.ts'

function noticeBoard(m:Model,w:number){
  const metal=0x818780
  for(const s of [-1,1])m.box(s*(w*.5-.088),-.158,0,.098,2.377,.121,metal,Skin.metal)
  m.box(0,.48,0,w,1.637,.112,metal,Skin.panel)
  m.wall(0,.548,.063,w-.14,1.49,0xe1e0d5)
  m.box(0,2.138,.011,w+.374,.089,.414,0x888679,Skin.metal)
  m.detail(()=>{
    m.wall(0,1.799,.073,w-.257,.185,0x8e564b)
    for(const s of [-1,1]){
      m.wall(s*w*.226,1.384,.071,w*.38,.315,0xadc0bb)
      for(let i=0;i<5;i++)m.wall(s*w*.226,.743+.113*i,.071,w*(i?.371:.232),.038,metal)
    }
  })
}

export function serviceCourt(m:Model,b:Block){
  const strip=(f:Frame,l:number,r:number,a:number,d:number,y:number,col:number,skin:number=Skin.paving)=>
    pave(m,b.relief,[f.world(l,a),f.world(r,a),f.world(r,d),f.world(l,d)],y,col,skin)
  if(b.id===tianyuanId){
    // The two mapped approaches (1476719760 and 1476719761) meet
    // separate streets. Keep the service drive outside the dormitory.
    strip(tianyuan,-30.571,29.986,-.084,6.023,.089,0xccbca4)
    strip(tianyuan,-22.763,33.311,5.934,10.326,.064,0xa29e92,Skin.road)
    strip(tianyuan,32.929,40.625,5.934,11.021,.069,0xa29e92,Skin.road)
    strip(tianyuan,29.745,40.724,-13.765,5.951,.068,0xccc2af)
    strip(tianyuan,29.728,40.838,-9.814,-5.124,.082,0xbeae95)
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const u=s*(5.228+3.056*i)
      strip(tianyuan,u-.034,u+.034,.935,5.661,.107,0xeae2cc,Skin.plain)
    }
  }
  if(b.id===healthId){
    strip(health,-8.679,28.957,-.085,6.634,.087,0xc8bfb1)
    strip(health,-8.741,28.954,6.617,9.502,.071,0xbeb7a9)
    // Match the trees along Hongyi Avenue. The crossing is just east
    // of the canopy centreline and follows the relief across the road.
    for(let i=0;i<10;i++)
      strip(health,.642,4.155,9.752+i*.784,10.119+i*.784,.049,0xeee7d3,Skin.plain)
    for(const [u,w] of [[-6.973,2.32],[9.646,3.035]]){
      const [x,z]=health.world(u,4.192)
      m.at(x,healthLevel+.087,z,health.yaw,()=>noticeBoard(m,w))
    }
  }
}
