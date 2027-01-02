import { pave } from './pavement.ts'
import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import { platformFrame as f, shaftCenters } from './xiaohongshanPlan.ts'

const blue=0x24436a,rail=0xc5d2cf,sill=0x778484

export function stationSide(m:Model,b:Block,e:Block['edges'][number]){
  const {width:w,frame:v}=e,{low,y,h}=b
  const end=w<10,front=end&&v.s*f.c-v.c*f.s>.9
  m.wall(0,low-1.47,0,w,y-low+1.47,sill,Skin.ashlar)
  if(!front){
    m.wall(0,y,0,w,h-y+.51,0x51696d,Skin.curtain,end?5:14,2)
    m.box(0,y-.121,.06,w,.767,.184,0xa7b1af,Skin.panel)
    m.detail(()=>{
      const n=end?4:8
      for(let i=0;i<=n;i++)m.box(w*(i/n-.5),y+.533,.076,.119,h-y-.351,.168,0x48595a,Skin.metal)
    })
  }else{
    // A recessed mouth under the sign keeps the return walls visible
    // in an oblique view. Only the above-ground part is represented.
    m.wall(0,h-.646,0,w,1.156,0x344759,Skin.metal)
    m.wall(0,y-.23,-6.449,w,h-y-.165,0x303e46,Skin.panel)
    m.slab(0,y+.014,-3.198,w,6.508,0x585e60,Skin.granite)
    m.box(0,h-.751,-3.192,w,.189,6.609,0xaeb8b8,Skin.panel)
    for(const s of [-1,1]){
      m.box(3.414*s,y-.18,-3.241,.304,h-y-.412,6.49,0x859596,Skin.panel)
      m.box(3.147*s,y-.18,-3.246,.286,1.011,6.513,0x546672,Skin.metal)
      m.box(1.87*s,h-.796,-3.141,.117,.079,5.93,0xffefd1)
      m.box(1.214*s,y-.137,-2.802,.183,.73,6.373,0x879796,Skin.metal)
      m.beam([1.214*s,y+.63,-6.174],[1.214*s,y+.978,.514],.083,0x364347)
    }
    for(let j=0;j<7;j++)m.box(0,y+.007,-3.465+j*.555,2.196,.047+j*.033,.551,0x707c7d,Skin.granite)
    m.box(0,h-.553,.104,w+.103,.731,.317,blue,Skin.panel)
    m.label(-1.553,h-.222,.277,2.884,.464,'小洪山站','#ffffff','transparent')
    m.label(2.593,h-.222,.278,.49,.511,'A','#ffffff','transparent')
    m.wall(0,h-.717,.098,w-.212,.164,0xe0dfdb,Skin.grille,w,1)
    for(const t of [-1,1]){
      m.box(3.422*t,y-.645,.219,.509,h-y+.573,.576,0xa9b4b5,Skin.panel)
      m.box(3.087*t,y-.457,.589,.293,1.104,1.31,0xc7c7bf,Skin.granite)
      m.beam([2.558*t,y+.223,.084],[2.558*t,y+.983,1.186],.053,rail)
      m.column(2.558*t,y-.284,1.186,.048,1.27,rail)
    }
  }
}

export function stationCover(m:Model,b:Block){
  const {frame:p,w,d,h}=b
  m.at(p.x,h,p.z,f.yaw,()=>{
    m.box(0,-.061,0,w+.671,.337,d+.732,0x485b63,Skin.metal)
    m.platform(0,.241,0,w+.811,.255,d+.899,0xc5c9c9,Skin.panel,0x949f9d,Skin.standingSeam)
    m.box(0,.461,0,w+.972,.114,d+1.085,0x526469,Skin.metal)
    m.slab(0,.593,0,w+.759,d+.83,0x9fa7a8,Skin.standingSeam)
  })
}

// A strip of open ground separates the shafts. Do not connect the
// masonry curbs into a wall, even at the farthest level of detail.
export function stationShafts(m:Model,b:Block){
  pave(m,b.relief,[f.world(-24.6,-5.926),f.world(-24.6,10.95),f.world(29.932,10.95),f.world(29.932,-5.926)],.057,0xb8b9b1,Skin.paving)
  pave(m,b.relief,[f.world(24.51,-3.836),f.world(24.51,4.471),f.world(30.43,4.471),f.world(30.43,-3.836)],.098,0xa19988,Skin.granite)
  for(const x of shaftCenters){
    const z=6.948
    const [u,v]=f.world(x,z)
    const y=b.relief.meshHeight(u,v)
    m.at(u,y,v,f.yaw,()=>{
      m.box(0,-.968,0,5.025,1.716,4.834,0x9a9d95,Skin.ashlar)
      m.box(0,.731,0,4.808,.463,4.621,0x42575a,Skin.louver)
      m.slab(0,1.208,0,4.796,4.614,0x425c58,Skin.grille)
      for(const t of [-1,1]){
        m.box(t*2.39,.731,0,.249,.575,4.846,rail)
        m.box(0,.737,t*2.303,4.541,.569,.24,rail)
      }
    })
  }
}
