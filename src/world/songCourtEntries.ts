import { Model, Skin } from './mesh.ts'
import type { Block } from './contextPlan.ts'
import { palm, sides } from './details.ts'
import { room, white, deep } from './songDormWalls.ts'
import { slate, soffit, tile } from './songCourtWalls.ts'
import { rake } from './songCourtRoofs.ts'
import { going, ninthShop, type Entry } from './songCourtsPlan.ts'
import { tileBand } from './campusEaves.ts'
import { pave } from './pavement.ts'

const sillStone=0xc5bdad, cement=0xa19c91

function stepsAt(m:Model,p:Entry){
  const {sill,grade,steps,depth,width,rise}=p
  const h=sill-grade
  m.box(0,-.277,depth/2-.312,width,h+.277,depth+.624,sillStone,Skin.washed)
  for(let i=1;i<=steps;i++){
    const z=depth+going*(i-.5)
    m.box(0,-.154,z,width,h+.154-i*rise,going,cement,Skin.washed)
    m.box(0,h-i*rise-.057,z,width+.007,.057,going-.007,sillStone,Skin.plaza)
  }
  if(!steps)return
  const shop=p===ninthShop,a=shop?.134:.337
  for(const s of sides){
    const x=s*(width/2+a/2)
    const top=h+(shop?.193:.341),toe=depth+steps*going
    m.box(x,-.174,depth/2,a,top+.174,depth,soffit,Skin.washed)
    for(let i=0;i<steps;i++)m.box(x,-.184,depth+going*(i+.5),a,top+.148-(i+1)*rise,going,cement)
    rake(m,x,top-.088,depth,x,top-.088-steps*rise,toe,a+.024,.143,sillStone)
    if(shop||steps>6)m.detail(()=>{
      for(let i=0;i<=steps;i+=shop?steps:2)m.column(x,top-i*rise,depth+i*going,.031,.647,slate)
      m.beam([x,top+.638,depth],[x,top+.638-steps*rise,toe],.043,slate)
    })
  }
}

function doors(m:Model,w:number,h:number){
  m.wall(0,0,.034,w,h,deep)
  m.wall(0,.068,.071,w-.218,h-.196,0x374349,Skin.glass,2,1,.684)
  m.wall(0,.053,.095,.036,h-.131,slate)
  for(const s of sides){
    const x=s*.121
    m.beam([x,.803,.197],[x,1.278,.197],.022,0xc1c4bc,5)
    for(const y of [.803,1.278])m.beam([x,y,.143],[x,y,.203],.022,0xc1c4bc,5)
  }
}

function flatPorch(m:Model,n:number){
  if(n===4){
    m.box(0,.014,-.228,6.293,3.168,.549,0xbeb29b,Skin.washed)
    m.at(0,0,.067,0,()=>doors(m,4.64,2.987))
    m.box(0,3.208,1.479,8.873,.326,4.013,0xcbbaa9,Skin.render)
    m.box(0,3.41,1.51,8.961,.268,4.095,0xb38077,Skin.smallSlip)
    for(const s of sides)for(const v of [.732,2.776])
      m.box(s*(v>1?3.308:2.108),0,v,.392,3.278,.44,0xc2b8a7,Skin.washed)
    return
  }
  if(n===6){
    // Open side with a blue grille underneath a slender concrete canopy.
    m.box(0,2.902,1.191,4.584,.241,3.534,0xc9c2b3,Skin.render)
    m.box(0,.005,2.21,4.344,2.857,.099,0x26537c,Skin.grille)
    m.wall(0,.244,2.285,1.853,2.621,0x244870,Skin.grille)
    m.wall(0,2.148,2.317,4.361,.493,0x4482a9,Skin.sheet)
    for(const s of sides)m.box(s*2.131,0,1.219,.244,2.933,2.559,white,Skin.render)
    return
  }
  doors(m,n===5?2.846:3.322,2.757)
  m.box(0,2.809,.921,4.672,.255,2.634,n===5?0xd0bc97:cement,Skin.washed)
  if(n!==5)for(const s of sides)m.box(s*2.134,-.178,1.523,.297,3.074,.31,soffit,Skin.render)
}

function underGable(m:Model,h:number){
  for(const s of sides){
    const x=s*2.337
    m.box(s*.928,h+.152,1.213,.114,.147,2.863,0x9e9885)
    rake(m,x,h-.041,2.566,0,h+.816,2.566,.158,.167,white)
    const l=s<0?x:0,r=s<0?0:x
    const a=s<0?h:h+.857,b=s<0?h+.857:h
    m.quad([l,a,2.484],[r,b,2.484],[r,b,-.746],[l,a,-.746],slate,Skin.flatTile,2.479,3.228)
  }
  m.tri([-2.311,h,2.49],[2.311,h,2.49],[0,h+.862,2.49],0xb2a991,Skin.render)
}

function eastBay(m:Model,b:Block){
  m.box(0,0,-.633,3.638,2.788,1.272,soffit,Skin.washed)
  doors(m,2.612,2.656)
  m.box(0,2.748,.936,4.012,.183,2.855,soffit)
  underGable(m,2.774)
  for(const s of sides)m.box(s*1.711,0,1.885,.224,2.782,.239,0xbaaea0,Skin.washed)
  for(const e of b.edges){
    const {frame:f,width}=e,[u,v]=b.style.song!.entry.frame.local(f.x,f.z)
    if(Math.abs(u)>3||Math.abs(v)>2)continue
    const y=b.style.song!.entry.sill
    // Place the returns on the two oblique walls that meet behind the canopy.
    const a=f.yaw-b.style.song!.entry.frame.yaw
    m.at(u,0,v,a,()=>{
      for(let i=1;i<b.floors;i++){
        const h=b.y+i*b.pitch-y
        room(m,0,h+.694,width-.276,1.784,4,0x74878c)
        m.box(0,h-.216,.126,width+.079,.641,.317,0xd9d0bf,Skin.smallSlip)
        m.box(0,h+.405,.166,width+.147,.119,.352,0xc6bfad)
      }
    })
  }
}

function shopFront(m:Model){
  m.box(0,-.707,-.029,4.681,4.706,.259,0xb2aea1,Skin.limeBrick)
  m.at(0,0,.109,0,()=>doors(m,1.993,2.332))
  m.box(0,2.298,.174,1.956,.701,.093,0xe0e1d6,Skin.panel)
  m.box(.153,2.271,.227,1.627,.74,.096,0xa23c42)
  m.label(.159,2.765,.29,1.495,.247,'珞珈自强超市','#fff7ee','#a23c42')
  m.label(.148,2.448,.288,1.009,.168,'第九连锁店','#fff7ee','#a23c42')
  m.detail(()=>{
    for(let i=0;i<4;i++)m.column(-1.228-.144*i,-.598,.177,.058,4.233,0xc7c5bb,7)
    m.box(-1.482,.946,.331,.678,.456,.083,slate)
    m.wall(-1.482,1.02,.384,.56,.32,0xbbcac2)
    m.box(1.216,.574,.652,.378,1.976,1.064,0xbbbaaa,Skin.metal)
    m.wall(1.216,.681,1.196,.336,1.694,slate,Skin.grille)
    for(const y of [.503,2.622])m.box(1.253,y,.686,.454,.084,1.241,0x828888)
  })
}

function southernPorch(m:Model,n:number){
  const w=n===15?5.869:8.722
  m.box(0,-.273,-.089,w-.845,3.435,.361,slate,Skin.washed)
  m.at(0,0,.118,0,()=>doors(m,4.569,2.765))
  m.box(0,2.841,1.48,w,.259,4.004,soffit,Skin.render)
  m.at(0,3.098,1.48,0,()=>{
    tileBand(m,w+.341,4.225,w-2.983,1.217,.675,tile,Skin.sheet)
    m.box(0,.116,0,w-3.025,.581,1.214,tile)
  })
  for(const s of sides)for(const v of [.667,2.617]){
    m.box(s*(w/2-.663),0,v,.316,2.912,.361,white,Skin.render)
    m.box(s*(w/2-.663),0,v,.394,.256,.462,sillStone,Skin.washed)
  }
}

// Distance from the door to the near edge of the lane. No. 15 opens up
// the other way, with a turn to the shop at the west end.
const approach:Record<number,number>={4:17.122,5:14.887,6:22.204,9:22.081,10:20.198,
  12:14.456,15:8.629,16:9.527,17:9.218}

export function courtApproach(m:Model,b:Block){
  const {n,entry}=b.style.song!
  for(const p of n===15?[entry,ninthShop]:[entry]){
    const {frame:f,toe,width,grade,sill}=p
    const length=p===ninthShop?6.813:approach[n]
    const x=width*.5+.411,w=Math.min(1.743,x)
    pave(m,b.relief,[f.world(-x,toe-.148),f.world(-x,toe+1.442),f.world(-w,length),
      f.world(w,length),f.world(x,toe+1.442),f.world(x,toe-.148)],.093,sillStone,Skin.paving)
    if(p===ninthShop)pave(m,b.relief,[f.world(.63,4.891),f.world(.63,6.809),
      f.world(13.518,6.809),f.world(13.748,4.891)],.091,sillStone,Skin.paving)
    if(n===12)for(const s of sides){
      const [u,v]=f.world(s*5.173,3.821)
      palm(m,u,v,s<0?5.023:5.946,b.relief.meshHeight(u,v)-.115)
    }
    m.at(f.x,grade,f.z,f.yaw,()=>{
      stepsAt(m,p)
      m.at(0,sill-grade,0,0,()=>{
        if(p===ninthShop)shopFront(m)
        else if(n===12)eastBay(m,b)
        else if(n>=15)southernPorch(m,n)
        else flatPorch(m,n)
      })
    })
  }
}
