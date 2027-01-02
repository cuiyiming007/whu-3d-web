import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { periodRoof } from './heritageRoof.ts'
import { hippedTiles } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'

const ivory=0xe7e3d8,rim=0xcfcbbe,shadow=0x807970,gray=0x66686a
const glass=0x495d65,rail=0x515752

/** A side view from the lawn separates the three Meiyuan roof types.
 * Nos. 1–3 have grey tiles and lime ridges like the lecture hall. The
 * pale stripe on No. 6 is level with the deck, below its tall vents. */
export function meiRoof(m:Model,b:Block) {
  const {w,d,frame:f,h,style:{meiOld,meiPair}}=b
  m.at(f.x,h+.074,f.z,f.yaw,()=>{
    if(meiOld){
      const rise=d*.213
      m.at(0,.723,0,0,()=>periodRoof(m,w+1.641,d+1.745,rise,
        {cut:.515,lift:.318,flat:true,color:gray,gable:'plain',limeRidge:true}))
      return
    }
    // The adjoining pair at the bend has four small green caps in the
    // view up the hill. The end gable is visible above the parapet.
    if(meiPair){
      for(const s of sides){
        const z=s*(d/2-4.137)
        m.box(0,0,z,5.436,2.211,4.518,ivory,Skin.render)
        m.wall(0,.473,z+2.278,1.636,1.237,glass,Skin.glass,3,2)
        m.at(0,2.136,z,0,()=>hippedTiles(m,6.442,5.474,1.111,0x435f56,ivory))
        m.detail(()=>{
          for(const e of sides){
            const x=e*(w/2-.879)
            m.box(x,0,z,.381,1.766,.376,ivory)
            m.box(x,1.714,z,.423,.155,.423,shadow)
            m.box(x,1.859,z,.046,1.293,.043,rail)
          }
        })
      }
    }else{
      for(const x of [-w/2+.83,-14.24,6.343,w/2-.75]){
        for(const sign of sides){
          m.box(x,0,sign*5.73,.334,1.936,.302,0xe3dac7)
          m.box(x,1.877,sign*5.73,.435,.123,.368,0xcfc8b5)
        }
      }
      m.slab(0,.017,-.335,w-2.384,.364,0xb9b5a9)
      m.detail(()=>{
        m.box(10.682,0,-3.694,8.525,.453,4.096,0x6f716f,Skin.metal)
        for(const x of [-w/2+.96,-14.24,6.343,w/2-1.25])
          m.box(x,.143,1.432,.067,3.128,.068,0xb2b5a8,Skin.metal)
      })
    }
    m.detail(()=>{
      line(11,w-2.214,x=>m.box(x,.015,0,.037,.042,d-1.022,0x838381))
      for(const s of sides)for(let j=0;j<4;j++){
        const x=(j+2)*s*2.637
        m.box(x,0,-1.021,.263,.436,.263,rim)
        m.box(x,.411,-1.021,.356,.106,.359,rail)
      }
    })
  })
}

type Wall=Block['edges'][number]

// No. 4 and 5 have private balconies. Leave the landing, exit canopies
// and pairs of narrow stair windows clear between the two banks of rooms.
function paired(m:Model,b:Block,edge:Wall){
  const {width}=edge
  const {y,pitch,floors,h}=b
  const centre=5.216
  m.wall(0,y,0,width,h+.51-y,0xe4d5ba,Skin.render,width,h+.51-y,.826)
  if(width<20){
    const ground=highestGround(b,edge,0,.83)
    for(let j=0;j<floors;j++){
      if(y+j*pitch+.73<ground)continue
      m.wall(0,y+j*pitch+.89,.02,1.641,1.871,glass,Skin.glass,3,2)
      m.wall(0,y+j*pitch+.817,.035,1.864,.081,rim)
    }
    m.detail(()=>{
      for(const s of sides)m.box(s*(width/2-1.246),y,.019,.092,h-y,.143,0xb9b5ab)
    })
    return
  }
  m.wall(0,y,.015,centre,h+.444-y,0xe6ddcc,Skin.render)
  for(let j=1;j<floors;j++){
    const level=y+j*pitch
    for(const s of sides)m.wall(s*.948,level+.523,.043,1.671,2.188,glass,Skin.glass,3,2)
    m.box(0,level+2.748,.191,centre,.13,.428,rim)
  }
  for(const s of sides){
    const w=(width-centre)/2-.387,x=(w+centre)/2*s
    const n=5,p=w/n
    windowBays(m,b,edge,n,Skin.loggia,ivory,x,.021,w)
    for(let j=0;j<floors;j++){
      const level=y+j*pitch
      m.box(x,level-.009,.421,w,.175,.932,ivory,Skin.render,.832)
      m.wall(x,level+.146,.874,w,.714,0xd3ccbe,Skin.render)
      m.box(x,level+.989,.839,w,.072,.09,rail)
    }
    line(n+1,w,u=>m.box(u+x,y,.406,.113,h-y,.823,rim,Skin.render))
    m.detail(()=>{
      for(let j=0;j<floors;j++){
        const v=y+j*pitch
        line(n,w-p,u=>{
          m.wall(x+u,v+.2,.889,p-.197,.574,0xd9d5cb,Skin.render)
          for(const side of sides)m.wall(x+u+side*p*.289,v+.811,.875,.038,.236,rail)
        })
      }
    })
  }
  m.box(0,h-.092,.382,width+.134,.283,1.168,ivory)
}

export function meiWall(m:Model,b:Block,edge:Wall){
  const {width}=edge
  const {y,h,low,style,pitch,floors}=b
  m.wall(0,low-1.47,0,width,y-low+1.47,0xa59e90,Skin.ashlar,width,y-low+1.47,.776)
  if(style.meiPair)return paired(m,b,edge)
  const end=width<21,n=end?2:15
  m.wall(0,y,0,width,h+.51-y,style.meiOld?ivory:0xdddacc,Skin.render)
  if(!end){
    windowBays(m,b,edge,n,Skin.facade,style.meiOld?ivory:0xe1ded4,0,.019,width-.394)
  }else{
    const ground=highestGround(b,edge,0,.843)
    for(let j=0;j<floors;j++){
      const level=y+j*pitch
      if(level+.694<ground)continue
      m.wall(0,level+.823,.02,1.686,1.863,glass,Skin.glass,3,1)
      m.wall(0,level+2.134,.041,1.712,.067,ivory)
    }
  }
  m.box(0,h-.057,.168,width+.089,.22,.512,ivory,Skin.render,.835)
  m.detail(()=>{
    if(end)for(const sign of sides)m.box(sign*(width/2-.624),y,.081,.095,h-y,.097,rim)
    for(let j=0;j<floors;j++){
      m.wall(0,y+j*pitch+.096,.072,width,.037,shadow)
      if(end)continue
      const bay=(width-.394)/n
      for(let i=1;i<n;i+=2){
        const x=(i-n/2)*bay,v=y+j*pitch
        if(v+1.047<highestGround(b,edge,x,.848))continue
        if(b.entries.some(e=>e.wall===edge&&e.level+3.325>v&&Math.abs(e.u-x)<2.83))continue
        m.box(x,v,.083,.079,pitch,.094,0xb4b4aa)
        m.box(x,v+1.052,.275,1.634,.083,.54,rail)
        for(const s of sides){
          m.box(x+s*.412,v+1.133,.218,.721,.546,.386,rim)
          m.wall(x+s*.412,v+1.145,.419,.711,.515,ivory,Skin.compressor,1,1)
        }
      }
    }
  })
}
