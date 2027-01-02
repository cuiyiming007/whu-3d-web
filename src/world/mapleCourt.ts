import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { laundry } from './dormLaundry.ts'
import { line, sides } from './details.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { mapleCourt as court, courtRecess as front, stackHalf as half, stackSpacing as bay, stairStart, forecourt, rampEdge, eastStair } from './mapleDormPlan.ts'
import { tileBand } from './campusEaves.ts'
import { pave } from './pavement.ts'

const warm=0xe2e2db,slip=0xd9dbd8,white=0xf0f1ec,stone=0x96938c,grey=0x797a76
const lower=0x999796
const sash=0x4a4946,glass=0x48616d,metal=0x434443,green=0x667873
type Edge=Block['edges'][number]

/** No. 14. The tall frames surround two rooms. Floors 3 and 5 have
 * opaque spandrels instead of open rails, the lowest rooms have grilles. */
function balcony(m:Model,b:Block,e:Edge,x:number,middle:boolean){
  const {y,pitch:p,h}=b
  for(const s of [-1,0,1]){
    const base=s*x<=0&&middle?y+p-.184:y-1.716
    const middleLine=y+2*p+.994
    m.box(x+s*half,base,front-.122,s?.274:.177,middleLine-base,.365,lower,Skin.smallSlip)
    m.box(x+s*half,middleLine,front-.122,s?.274:.177,h-middleLine+.206,.365,slip,Skin.smallSlip)
  }
  for(let j=0;j<7;j++){
    const v=y+j*p
    const closed=j===2||j===4
    for(const s of sides){
      if(!j&&middle&&s*x<0)continue
      const a=x+s*half/2
      if(closed){
        m.box(a,v-.088,front-.07,half,1.17,.184,j===2?lower:warm,Skin.smallSlip)
      }else if(j){
        m.wall(a,v+.976,front-.168,half-.204,.065,metal)
      }
      const low=j?.192:Math.max(.871,highestGround(b,e,a,.688)-v+.18)
      m.wall(a,v+low,.033,1.306,2.422-low,glass,Skin.glass,2,1)
    }
    if(j!==1||!middle)m.box(x,v-.161,front*.5,2*half,.212,front,j<=2?lower:slip,Skin.smallSlip)
  }
  m.detail(()=>{
    m.box(x,h+.013,front-.054,2*half+.521,.19,.486,white,Skin.smallSlip)
    for(let j=0;j<7;j++){
      const v=y+j*p
      for(const s of sides){
        if(!j&&middle&&s*x<0)continue
        const a=x+s*half/2
        const seed=Math.round(x*7+j*5+s+1003)
        if(j&&(seed%5===1||j===5&&seed%3))
          laundry(m,a,v+2.463,front-.302,seed,1.714)
        else if(j)m.box(a,v+2.472,front-.302,1.687,.024,.019,metal)
        m.wall(a,v+2.382,.065,1.478,.123,sash)
        m.wall(a,v+1.856,.065,1.332,.06,sash)
        if(!j){
          line(10,1.517,u=>m.wall(a+u,v+.056,front-.07,.039,p-.302,grey))
          for(const k of [1.131,2.144])m.wall(a,v+k,front-.059,1.812,.045,metal)
        }else if(j===2||j===4){
          m.box(a,v+1.036,front-.047,half,.061,.263,grey)
        }else{
          line(10,1.494,u=>m.wall(a+u,v+.047,front-.154,.034,.959,metal))
          m.wall(a,v+.153,front-.156,1.736,.038,metal)
        }
      }
    }
  })
}

function services(m:Model,b:Block,e:Edge,x:number,centre:boolean){
  const gap=bay-2*half
  for(let j=centre?1:0;j<7;j++){
    const v=b.y+b.pitch*j
    if(j){
      m.box(x,v-.127,.593,gap,.169,1.241,j<=2?lower:slip,Skin.smallSlip)
      m.box(x,v-.171,1.204,gap,.234,.159,j<=2?lower:warm,Skin.smallSlip)
    }
    for(const s of sides){
      const low=j?1.107:Math.max(1.107,highestGround(b,e,x+s*.971,.36)-v+.165)
      m.wall(x+s*.971,v+low,.039,.646,2.418-low,glass,Skin.glass,1,2)
      if(j)m.wall(x+s*1.018,v+.079,1.143,.757,.487,0xcecabd,Skin.compressor,1,1)
    }
  }
  m.detail(()=>{
    for(const s of sides){
      m.box(x+s*(gap*.5-.071),b.y+.076,.728,.16,b.h-b.y-.195,1.458,slip,Skin.smallSlip)
      m.column(x+s*1.351,b.y+.077,.471,.034,b.h-b.y-.074,white,6)
      for(let j=1;j<7;j++){
        const v=b.y+b.pitch*j
        m.box(x+s*1.018,v+.043,.914,.778,.518,.437,0xc9c7bc,Skin.render)
        m.wall(x+s*.984,v+2.383,.105,.763,.098,grey)
      }
    }
  })
}

function courtSide(m:Model,b:Block,e:Edge){
  const {width:w,frame:f}=e
  const span=f.c>.8,dir=f.s>0?-1:1
  const centres=span?Array.from({length:6},(_,i)=>(i-2.5)*bay):
    [6.556,6.556+bay].map(u=>dir*(u-w/2))
  for(let i=0;i<centres.length;i++){
    const x=centres[i]
    balcony(m,b,e,x,span&&(i===2||i===3))
    if(i)services(m,b,e,(x+centres[i-1])*.5,span&&i===3)
  }
  const q=w/2
  if(!span){
    // The upper window of the stair is a storey above the balcony sill.
    // The shorter east return stops before the forecourt driveway.
    const depth=w>26?12.675:14.928,a=w-stairStart,c=dir*(q-a/2)
    const tower=b.h+2.446,face=front+.852
    m.box(c,b.low-1.113,(face-.064)/2,a,tower-b.low+1.113,face+.064,slip,Skin.smallSlip)
    m.box(c,b.h-.66,face-depth/2,a,3.106,depth,warm,Skin.smallSlip)
    const u=dir*(stairStart+1.462-q)
    for(let j=1;j<=7;j++){
      const v=b.y+b.pitch*j+.486
      m.wall(u,v-.078,face+.024,1.692,1.891,sash)
      m.wall(u,v,face+.041,1.562,1.693,glass,Skin.glass,2,2)
      m.box(u,v-.203,face+.102,1.924,.201,.262,stone)
    }
    m.at(c,tower,face-depth/2,0,()=>{
      m.box(0,-.368,0,a+1.522,.384,depth+1.752,white,Skin.smallSlip)
      tileBand(m,a+1.694,depth+1.889,a-2.761,depth-2.567,.961,green)
      m.box(0,.914,0,a-2.628,.124,depth-2.421,0xb6b3a7,Skin.render)
      m.box(0,.937,(depth-2.46)*.5,a-2.648,.196,.214,white)
    })
    m.box(c,b.y+3.01,face-.028,a+.04,.194,.222,stone)
    m.box(c,b.low-.91,face-.046,a,2*b.pitch+1.911+b.y-b.low,.099,lower,Skin.smallSlip)
    for(let j=0;j<7;j++){
      m.wall(-dir*(q-1.488),b.y+b.pitch*j+1.159,.046,1.137,1.433,glass,Skin.glass,2,1)
    }
  }
  const width=span?w:stairStart
  const centre=span?0:dir*(width-w)/2
  m.box(centre,b.h-.04,front*.5,width+.23,.506,front+1.425,white,Skin.smallSlip)
  m.box(centre,b.h+.409,front+.726,width+.252,.126,.238,stone)
  m.box(centre,b.h+.529,front+.69,width+.307,.121,.281,white)
  // The short roof strip turns in at each corner, leaving a flat deck behind it.
  m.quad([centre-width/2,b.h+.671,front+.72],[centre+width/2,b.h+.671,front+.72],
    [centre+width/2,b.h+1.296,.38],[centre-width/2,b.h+1.296,.38],green,Skin.flatTile,width,1.907)
  m.box(centre,b.h+.553,.371,width,.749,.113,stone)
  m.box(centre,b.h+1.247,.381,width+.109,.123,.279,white)
  m.detail(()=>line(Math.round(width/.719),width-.454,u=>
    m.box(centre+u,b.h-.216,front+.128,.107,.18,1.019,0xbcb7ac)))
  if(span)for(const s of sides)m.wall(s*(q-1.346),b.y+1.087,.028,.936,1.395,glass,Skin.glass,1,2)
}

export function towerWall(m:Model,b:Block,e:Edge){
  const {h,y,low}=b
  const {width:w,frame:f}=e
  const [u,v]=court.local(f.x,f.z)
  const inner=Math.abs(u)<23.5&&v> -1&&v<16.7
  m.wall(0,low-1.47,0,w,y-low+1.47,grey,Skin.ashlar,w,y-low+1.47,.746)
  m.wall(0,h,0,w,.518,slip,Skin.smallSlip)
  if(inner){
    m.wall(0,y,0,w,h-y,0xc3beb2,Skin.smallSlip,w,h-y,.763)
    m.wall(0,y,.021,w,2*b.pitch+.994,lower,Skin.smallSlip)
    courtSide(m,b,e)
    return
  }
  const n=w>23?Math.round(w/bay)*2:Math.max(1,Math.round(w/6.791))
  if(w<5.481)m.wall(0,y,0,w,h-y,warm,Skin.smallSlip)
  else windowBays(m,b,e,n,w>23?Skin.loggia:Skin.facade,warm)
  if(w>23){
    const end=w*.5-.17
    line(n/2+1,2*end,x=>m.box(x,low-.391,.167,.325,h-low+.43,.432,slip,Skin.smallSlip))
    for(const j of [2,4])m.box(0,y+j*b.pitch-.051,.071,w,1.01,.171,slip,Skin.smallSlip)
  }
  m.box(0,h-.138,.264,w+.846,.353,.988,white,Skin.smallSlip)
}

// The first landing is already above the lower courtyard. Its windows
// face out of the court, half a storey above the dormitory sills.
function eastLanding(m:Model,b:Block){
  const [l,r,z]=eastStair,w=r-l,d=z-22.294,h=b.h-b.y+2.405
  const [x,v]=court.world(l,z),foot=b.low-b.y-1.18
  m.at(x,b.y,v,court.yaw,()=>{
    m.box(w/2,foot,-d/2,w,h-foot,d,0xbcb7b1,Skin.smallSlip)
    m.box(w/2,h-.294,-d/2,w+1.558,.329,d+1.523,white,Skin.smallSlip)
    m.quad([-.832,h,.836],[w+.832,h,.836],[w+.569,h+.922,-1.156],
      [-.569,h+.922,-1.156],green,Skin.flatTile,w+1.611,2.103)
    m.box(w/2,h+.89,-1.199,w+1.162,.122,.19,white)
    for(let j=0;j<7;j++){
      const y=j*b.pitch+2.109
      for(const u of [1.923,4.762]){
        m.wall(u,y,.051,1.916,1.457,sash)
        m.wall(u,y+.038,.064,1.833,1.354,0x344248,Skin.glass,2,1)
        m.box(u,y-.556,.109,2.039,.565,.273,stone,Skin.smallSlip)
        m.box(u,y+1.63,.093,2.058,.125,.391,stone,Skin.granite)
        m.detail(()=>{
          m.wall(u,y+.063,.075,.046,1.363,sash)
          m.box(u,y-.037,.113,2.056,.056,.29,0xc7bfb5,Skin.smallSlip)
        })
      }
    }
  })
}
export function towerEntry(m:Model,b:Block){
  const {level}=b.doors[0]
  const paveArea=(l:number,r:number,n:number,s:number,c:number)=>{
    pave(m,b.relief,[court.world(l,n),court.world(r,n),court.world(r,s),court.world(l,s)],.106,c,Skin.paving)
  }
  paveArea(-21.188,20.774,0,forecourt[0],0xbbb4a6)
  pave(m,b.relief,[[-1,0],[1,0],[1,1],[-1,1]].map(([s,t])=>court.world(...rampEdge(s,t))),.098,0xc9c2b2,Skin.paving)
  // A second paved area and the blue patch of the court sit below
  // the outside of the west railing.
  for(const side of sides){
    const u=side<0?-16.34:20.867
    pave(m,b.relief,[court.world(u,forecourt[0]),court.world(...rampEdge(side,0)),
      court.world(...rampEdge(side,1)),court.world(u,forecourt[1])],.097,0xb8aea1,Skin.paving)
  }
  pave(m,b.relief,[court.world(-14.031,14.682),court.world(3.597,14.682),
    court.world(3.597,24.163),court.world(-14.031,24.163)],.132,0x527893,Skin.court)
  for(const s of sides){
    const f=(t:number,h:number):[number,number,number]=>{
      const [x,z]=court.world(...rampEdge(s,t))
      return [x,b.relief.meshHeight(x,z)+h,z]
    }
    for(let i=0;i<8;i++){
      const a=i/8,c=(i+1)/8
      for(const h of [.232,1.077])m.beam(f(a,h),f(c,h),.042,metal,5)
      m.column(...f(a,.042),.052,1.071,metal,6)
      m.detail(()=>{
        for(let k=1;k<11;k++)m.column(...f(a+k/88,.226),.018,.844,metal,4)
      })
    }
    m.column(...f(1,.042),.052,1.071,metal,6)
  }
  m.detail(()=>{
    // Textiles hang from the handrail. The folds follow the rise of
    // the ramp, keeping the space down the centre completely open.
    for(const side of sides){
      for(const [t,w,c] of [[.032,.66,0xe1c3b6],[.163,.843,0xc1b9d2],[.774,.87,0xe3dacc]]){
        const [x,z]=court.world(...rampEdge(side,t))
        const y=b.relief.meshHeight(x,z)
        m.at(x,y,z,court.yaw+Math.PI/2-.018,()=>{
          m.box(0,1.086,0,w,.068,.163,c)
          for(const s of sides){
            line(7,w-.113,(u,i)=>{
              const h=.558+.025*Math.cos(i*.876)+.12*t
              m.box(u,1.104-h,s*(.061+i%2*.018),w/7,h,.029,c,Skin.render)
            })
          }
        })
      }
    }
  })
  eastLanding(m,b)
  m.at(court.x,level,court.z,court.yaw,()=>{
    const high=b.y+b.pitch-level-.194
    m.box(0,-.363,.751,bay,.568,1.53,stone,Skin.granite)
    m.wall(0,.12,.09,bay,high-.12,0x1a2022,Skin.glass,6,1)
    m.box(0,high,.669,bay+2*half,.254,1.564,stone,Skin.smallSlip)
    for(const s of sides){
      m.box(s*bay/2,-.343,.675,.263,high+.363,1.516,stone,Skin.smallSlip)
      m.wall(s*2.931,.261,.122,.052,high-.394,metal)
    }
    m.detail(()=>{
      m.box(0,high-.217,.422,bay,.217,.893,0x554f47,Skin.render)
      line(5,bay-.34,x=>m.wall(x,.227,.131,.081,high-.364,metal))
      for(const s of sides){
        m.wall(s*.159,1.066,.159,.045,.662,0xccc4a7)
        m.box(s*(bay*.5-.11),.108,.151,.064,high-.123,.212,grey)
      }
    })
  })
}

export function towerRoof(m:Model,b:Block){
  m.at(court.x,b.h+.071,court.z,court.yaw,()=>{
    for(const x of [-24.189,22.874]){
      m.box(x,0,-4.215,6.973,2.414,6.512,warm,Skin.smallSlip)
      m.box(x,2.328,-4.215,7.743,.293,7.251,white)
      m.at(x,2.579,-4.215,0,()=>tileBand(m,7.853,7.36,2.188,1.693,1.151,green))
      m.box(x,3.685,-4.215,2.27,.115,1.812,stone)
    }
    m.box(.013,0,-8.36,45.255,.756,6.964,0xc4bfb1,Skin.panel)
    line(5,15.26,x=>m.column(x-8.22,.702,-7.642,.151,1.568,stone,6))
    for(const z of [-10.58,-5.715])for(const x of [-18.43,-15.57,-12.732])
      m.box(x,.722,z,1.83,.665,1.03,0xafaea4,Skin.metal)
  })
}
