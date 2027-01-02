import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import { pave } from './pavement.ts'

const slate=0x4c4141,carmine=0xa4443e,light=0xe5e3da

function youth(m:Model){
  // Three raised characters sit on the wall above the barred second
  // storey. Only the narrow patterned fascia hangs below the flat slab.
  m.wall(0,5.744,.018,4.358,1.073,0xe2c3b6,Skin.smallSlip)
  Array.from('青年楼').forEach((c,i)=>m.label((i-1)*1.286,6.263,.041,.731,.807,c,'#b63a40','transparent'))
  m.box(0,2.967,1.411,5.357,.367,2.913,slate,Skin.granite)
  m.box(0,3.309,1.428,5.446,.071,2.966,0x82776a,Skin.metal)
  m.box(0,2.438,2.149,4.177,.573,.268,0x685450,Skin.panel)
  m.wall(0,2.487,2.296,3.996,.471,0xb7a68f,Skin.screen,7,1)
  for(const t of [-1,1]){
    m.box(t*1.912,-.08,2.085,.444,3.067,.47,0x725b54,Skin.granite)
    m.box(t*1.916,2.444,1.039,.346,.567,2.131,slate,Skin.panel)
    m.box(t*1.912,.104,2.085,.514,.162,.526,slate,Skin.granite)
    m.box(t*1.833,-.033,.217,.597,3.031,.47,0x776057,Skin.granite)
    m.detail(()=>m.box(t*2.141,3.399,.204,.753,.609,.46,0xdadbd3,Skin.compressor))
  }
  m.wall(0,3.542,.087,1.747,2.063,0x6c7b78,Skin.glass,2,2)
  m.detail(()=>{
    for(let i=-5;i<=5;i++)m.box(i*.149,3.537,.123,.033,2.088,.069,light)
    m.box(0,4.878,.143,1.721,.065,.078,light)
  })
}

function guest(m:Model){
  // The square piers bound three openings. Each outer bay has its own
  // screen and recessed frame. The lettering stands above the coping.
  const width=11.749
  m.box(0,3.509,1.392,width+.721,.485,2.957,0xcccfcf,Skin.panel)
  m.box(0,3.479,1.415,width+.784,.069,3.058,0x4e5252,Skin.metal)
  m.box(0,3.973,1.402,width+.847,.094,3.016,0x737a79,Skin.metal)
  m.box(0,2.92,2.244,width,.593,.451,0xd8dada,Skin.panel)
  for(const t of [-1,1]){
    const x=t*3.763
    for(const a of [1.821,5.563]){
      m.box(t*a,-.34,2.231,.577,3.296,.496,0xe0e2df,Skin.panel)
      m.box(t*a,.08,2.231,.614,.179,.538,0x656364,Skin.granite)
      m.box(t*a,-.114,.216,.54,3.632,.511,0xccceca,Skin.panel)
    }
    m.box(x,.178,2.038,3.293,2.766,.112,0x73695f,Skin.panel)
    m.wall(x,.242,2.107,3.26,2.632,0xc2b6a6,Skin.screen,7,6)
    m.detail(()=>{
      m.box(t*.994,2.917,1.706,.035,.598,.033,0x63544a)
      m.column(t*.994,2.587,1.706,.227,.298,carmine,12)
      m.column(t*.994,2.494,1.706,.106,.106,0xc09345,8)
      m.column(t*.994,2.872,1.706,.089,.039,0xb88a43,8)
      m.column(x,-.076,3.174,.399,.557,slate,12,.512,Skin.ashlar)
      m.column(x,.444,3.174,.627,.402,0x657646,12,.471,Skin.foliage)
    })
  }
  Array.from('星湖园').forEach((c,i)=>{
    m.box((i-1)*1.829,4.018,2.079,.039,.47,.057,slate)
    m.label((i-1)*1.829,4.491,2.166,.771,.816,c,'#a63034','transparent')
  })
  Array.from('学术交流中心').forEach((c,i)=>m.label(1.825,2.566-.329*i,2.507,.267,.286,c,'#45474c','transparent'))
  m.detail(()=>{
    for(let i=-10;i<=10;i++)m.wall(i*.57,3.56,2.884,.021,.413,0x666e74)
  })
}

export function xinghuEntry(m:Model,b:Block,e:Block['doors'][number],hotel:boolean){
  const {frame:f}=e.wall,{center:u,sill}=e
  const half=hotel?6.36:3.197
  const at=(x:number,z:number)=>f.world(u+x,z)
  pave(m,b.relief,[at(-half,-.16),at(-half,3.907),at(half,3.907),at(half,-.16)],.066,0xbeb6a9,Skin.paving)
  const [x,z]=at(0,0)
  m.at(x,sill,z,f.yaw,()=>{
    m.box(0,-.578,1.317,hotel?11.541:4.811,.776,2.733,slate,Skin.granite)
    m.box(0,-.418,2.84,4.667,.526,.377,0xbcb4a3,Skin.granite)
    m.slab(0,.215,1.349,1.803,2.651,carmine)
    m.box(0,.13,.154,3.067,2.836,.349,0x464646,Skin.panel)
    for(const t of [-1,1]){
      m.wall(t*.949,.206,.351,.957,2.598,0x426162,Skin.glass,1,1)
      m.box(t*.438,.191,.378,.054,2.577,.053,light,Skin.metal)
    }
    m.wall(0,.183,.346,.849,2.577,0x253534,Skin.panel)
    if(hotel)guest(m)
    else youth(m)
  })
}
