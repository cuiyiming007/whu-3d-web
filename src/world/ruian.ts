import { Model, Skin } from './mesh.ts'
import { roofRoom } from './estate.ts'
import { windowBays } from './hillsideWalls.ts'
import type { Block } from './contextPlan.ts'

const cream=0xece4d9,port=0x99594f,terracotta=0xc08a7c,glass=0x695f5c,metal=0xa59c91
export function hotelFront(m:Model,b:Block,e:Block['edges'][number],c:number,t:number){
  const {width:w}=e,{h,y,pitch}=b
  const lintel=y+pitch*2
  const court=c>.987,road=c>.669&&t>.56
  const corner=t<-.57&&c>.603
  if(corner){
    // The narrow reveal under the cupola turns between the two wings.
    m.wall(0,y+.116,.051,w*.616,h-y-3.746,0x403f41,Skin.curtain,4,16)
    for(const s of [-1,1])m.box(s*w*.418,y,.111,w*.169,h-y,.301,port,Skin.panel)
    m.box(0,h-3.74,.256,w+.398,.735,.701,port,Skin.panel)
    m.box(0,h-.612,.343,w+.422,.466,.798,cream,Skin.panel)
    return
  }
  if(court||road){
    const n=court?3:5
    const span=w/n
    // Three groups of deep brown spandrels and paired light pilasters
    // face the campus. A finer rhythm follows the turn toward the flyover.
    m.wall(0,y+.196,.067,w-.283,lintel-y-.847,0x5e605c,Skin.curtain,n*6,4)
    m.box(0,lintel-1.632,.127,w,1.387,.405,court?0x2e7387:port,Skin.panel)
    for(let k=0;k<n;k++){
      const x=(k+.5)*span-w/2
      const pane=span*(court?.573:.782)
      m.wall(x,lintel,.116,pane,h-lintel-1.582,glass,Skin.curtain,court?5:3,14)
      for(let i=1;i<8;i++)
        m.wall(x,lintel+i*pitch-.425,.167,pane,.678,terracotta,Skin.panel)
      m.box(x,h-2.626,.154,pane,2.13,.312,court?cream:port,Skin.panel)
      if(court){
        m.label(x,h-1.566,.329,pane-.126,1.683,'RUIAN','#aa293a','transparent')
        for(let i=0;i<8;i++){
          const z=lintel+pitch*i+.771
          m.wall(x-span*.5+(k?.07:.674),z,.036,k?3.361:2.545,1.992,0x725c52,Skin.glass,3,1)
        }
      }
      for(const j of [-1,1]){
        const u=x+j*(pane/2+.416)
        m.box(u,lintel-.334,.294,.919,h-lintel+.305,.707,cream,Skin.panel)
        if(road)m.box(u,y,.142,.716,lintel-y,.373,port,Skin.panel)
      }
    }
    m.box(0,h-.329,.299,w+.536,.359,.786,port,Skin.panel)
    if(court)m.box(0,lintel-1.846,.966,w+.711,.247,2.331,metal,Skin.metal)
    return
  }
  if(w<15){
    m.box(.893,y,.236,1.334,h-y-.324,.541,cream,Skin.panel)
    m.wall(.893,y+.182,.542,.671,h-y-1.915,glass,Skin.curtain,1,15)
    m.box(0,h-.206,.211,w,.297,.462,port,Skin.panel)
  }else windowBays(m,b,e,Math.round(w/4.31),Skin.facade,port,0,.036)
}

function cupola(m:Model){
  // The drum and cap have different profiles. Construct a shallow
  // bell in short courses, with a ring of dark lancets in the drum.
  m.column(0,.05,0,3.71,.464,cream,24,3.71,Skin.render)
  m.column(0,.508,0,3.398,1.984,cream,24,3.398,Skin.render)
  m.column(0,2.413,0,3.632,.211,0xe7e3d8,24,3.51,Skin.render)
  let r=3.368,y=2.593
  for(let i=1;i<=6;i++){
    const a=i*Math.PI/12
    const u=.327+3.041*Math.cos(a),v=2.593+2.396*Math.sin(a)
    m.column(0,y,0,r,v-y,0xf2f0e8,24,u,Skin.metal)
    r=u;y=v
  }
  m.column(0,4.982,0,.657,.411,cream,12,.498)
  m.column(0,5.376,0,.437,.514,metal,9,.056)
  for(let i=0;i<12;i++)m.at(0,0,0,i*Math.PI/6,()=>{
    m.wall(0,.838,3.413,.773,1.141,0x626874,Skin.glass,2,1)
    m.box(0,2.003,3.411,.991,.143,.148,0xd1cac1)
    m.detail(()=>m.beam([0,2.644,3.363],[0,3.822,2.965],.047,0xbdbdb6))
  })
}

export function hotelRoof(m:Model){
  const ridge=0x884946,blue=0x7794ab
  roofRoom(m,-9.544,4.981,18.931,6.945,2.264,terracotta,ridge)
  roofRoom(m,-22.62,5.49,6.396,7.581,1.497,terracotta,port)
  m.at(9.247,.06,6.073,0,()=>cupola(m))
  m.slab(-26.641,.118,5.91,8.504,12.361,blue,Skin.sheet)
  m.at(17.85,.077,-3.858,.718,()=>{
    m.platform(0,0,0,12.008,1.258,14.382,terracotta,Skin.panel,ridge,Skin.standingSeam)
  })
  m.column(3.25,.063,3.154,1.185,.886,metal,10,1.185,Skin.metal)
  m.column(2.094,.067,6.348,.684,1.141,cream,8,.684,Skin.metal)
  m.detail(()=>{
    for(let i=0;i<3;i++)
      m.box(-12.651+i*4.42,2.28,4.185,2.317,.571,1.697,metal,Skin.louver)
  })
}
