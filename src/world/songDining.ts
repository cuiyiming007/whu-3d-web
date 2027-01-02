import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { canteen,level,north,south,west,east,summit } from './songDiningPlan.ts'
import { diningFront,panes,tile,joint } from './songDiningFront.ts'
import { diningStair } from './songDiningSteps.ts'
import { studentCenter } from './songActivity.ts'
import { diningWest } from './songDiningWest.ts'
import { canteenRoof } from './songDiningRoof.ts'

function kitchen(m:Model){
  const front=south-2.035,c=(west+east)/2
  m.platform(c,-4.195,(front+north)/2,east-west,13.397,front-north,tile,Skin.smallSlip,0xb2a695,Skin.membrane)
  m.platform(c,9.181,7.429,east-west-.289,summit-9.181,32.457,tile,Skin.smallSlip,0xb9b1a5,Skin.membrane)
  for(const s of sides){
    m.at(s>0?east:west,0,-12.731,s*Math.PI/2,()=>{
      line(5,19.447,x=>{
        for(const y of [.634,5.224])panes(m,x,y,.086,3.235,2.876,4,3)
      })
      m.box(0,4.096,.06,25.471,.149,.329,joint,Skin.washed)
    })
  }
  m.at(0,0,north,Math.PI,()=>{
    line(10,50.591,x=>{
      for(const y of [.757,5.114])panes(m,x,y,.039,3.911,2.595,4,3)
    })
    m.box(0,4.124,.118,58.688,.212,.442,joint,Skin.washed)
  })
  m.at(east,0,0,Math.PI/2,()=>{
    for(const i of [-2.249,-7.641,-12.481])
      for(const y of [-.793,4.744])panes(m,i,y,.183,3.718,3.472,4,4)
    m.box(-17.984,-1.974,.891,7.502,5.149,1.817,tile,Skin.smallSlip)
    panes(m,-20.224,-1.541,1.862,2.372,3.271,4,1)
    m.box(-18.619,3.134,.934,8.717,.286,2.425,joint,Skin.washed)
  })
}

export function songDining(m:Model){
  m.at(canteen.x,level,canteen.z,canteen.yaw,()=>{
    kitchen(m)
    canteenRoof(m)
    diningFront(m)
    diningWest(m)
    diningStair(m)
    studentCenter(m)
  })
}
