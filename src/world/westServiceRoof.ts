import { Model, Skin } from './mesh.ts'
import type { LocalKind } from './localPlan.ts'

// Outlines of the changes of roof material. Vents and housings are
// positioned by the visible clusters, not by a plant or service survey.
export function serviceRoof(m:Model,kind:LocalKind){
  if(kind==='tianyuan'){
    m.box(-.713,.055,10.327,31.992,.764,14.503,0xdbceb0,Skin.ceramic)
    m.box(-.662,.734,10.321,32.148,.207,14.549,0xbcac98,Skin.membrane)
    m.box(-1.763,.917,4.463,24.263,1.471,3.642,0xa59c85,Skin.panel)
    m.box(-1.763,2.357,4.463,24.514,.142,3.822,0x686562,Skin.membrane)
    m.wall(7.698,.533,17.759,12.604,1.295,0x587267,Skin.curtain,6,1)
    m.box(7.698,1.748,14.465,13.127,.195,6.711,0xefe1c6,Skin.render)
    m.box(7.698,.832,14.427,12.681,.991,6.586,0x615f56,Skin.panel)
    for(const [x,z,w,d,y,c] of [[8.412,-9.19,9.218,7.398,1.544,0x41668e],
      [7.514,-2.598,6.426,4.785,1.025,0x547da2],[-.722,-8.247,7.898,7.817,1.191,0x7a9796],
      [-14.661,-13.125,4.131,4.133,1.462,0x627595]]){
      m.box(x,.068,z,w,y,d,0xb8b6a4,Skin.panel)
      m.box(x,y+.045,z,w+.129,.116,d+.225,c,Skin.sheet)
    }
    m.detail(()=>{
      for(let i=0;i<6;i++)for(const x of [-13.371,-11.353]){
        const z=4.547+1.918*i
        m.box(x,.935,z,1.416,.671,1.602,0xe2dbca,Skin.louver)
        m.column(x,1.607,z,.512,.111,0x646861,9)
      }
    })
  }else if(kind==='health'){
    m.box(-13.484,.053,3.686,6.794,.716,10.623,0xbfbaab,Skin.washed)
    m.slab(-13.484,.791,3.686,6.865,10.729,0x7b8b8b,Skin.sheet)
    m.box(1.946,.073,-3.762,32.911,.543,.413,0xa7a598,Skin.washed)
  }else{
    m.box(-.462,.053,3.616,61.185,.554,11.354,0xbbb5a7,Skin.render)
    m.slab(-.462,.63,3.616,61.252,11.479,0x646364,Skin.membrane)
    m.box(4.301,.617,1.321,3.211,1.682,5.474,0xc8c3b1,Skin.render)
    m.slab(4.301,2.314,1.321,3.352,5.53,0xddd5c3,Skin.membrane)
    m.column(.641,.592,1.118,1.246,1.701,0xc2bdb1,14)
    m.box(-26.638,.571,-6.131,4.613,2.048,5.243,0xc8c4b3,Skin.panel)
    m.box(-16.113,.062,14.507,2.171,1.311,12.928,0x6e817e,Skin.sheet)
    for(let i=0;i<4;i++)m.box(9.183+1.517*i,.622,-.577,1.275,.859,2.22,0xaba795,Skin.louver)
  }
}
