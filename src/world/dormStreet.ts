import { Model, Skin } from './mesh.ts'
import { recessedWindow } from './dormSash.ts'
import { line, sides } from './details.ts'
import { fret } from './dormHall.ts'
import { aisle, archFront, archBack, dormStone } from './dormArch.ts'
import { AVENUE, DORM, LIBRARY, RISER } from './terrain.ts'

const dark=0x53282f
const cap=0xd4c9b4, stone=0xcebfaa, plinth=0xafa18f
const brick=0x948777,concrete=0xc8b697
const {storey,wellWidth:width,sunEnd}=DORM
const low=-4*storey,street=AVENUE-LIBRARY

// Five posts, each with a transverse head and a ring on each end.
// The lines run parallel to the avenue with a shallow sag in each span.
function lines(m:Model,y:number,z:number) {
  const half=width/2-1.132,pitch=half/2
  const bar=0x873b36
  const height=low+1.406
  line(5,2*half,(x,j)=>{
    m.column(x,y,z,.026,height-y,bar,6)
    m.beam([x,height,z-.513],[x,height,z+.513],.024,bar)
    for(const s of sides){
      const end=z+.483*s
      m.beam([x-.026,height+.026,end],[x+.026,height+.026,end],.033,dark)
      if(j===4)continue
      const at=(t:number):[number,number,number]=>[x+pitch*t,height+.043-.33*t*(1-t),end]
      for(let i=0;i<4;i++)m.beam(at(i/4),at((i+1)/4),.008,0x5b4a41,4)
    }
  })
}

export const avenueFace=64.562

// The three rows share ten axes. Each opening is cut out of the brick
// skin. The lintels and the sill courses project beyond the plaster grid.
export function streetFront(m:Model,index:number) {
  const face=avenueFace,outer=66.619,back=face-.408
  const sill=.814,head=1.53,span=1.128,top=-storey+.027
  const count=10,pitch=width/count
  const topWall=low+.473
  m.box(0,street-.63,(back+sunEnd)/2,width,top-street+.63,back-sunEnd,concrete,Skin.render,.79,true)
  m.box(0,street,(outer+back)/2,width,low-street,outer-back,0xb8af9d,Skin.lime,.714)
  // Raised coping, wide dressed panels, dark chamfer and lower string course.
  m.box(0,low-.989,outer,width,.177,.319,0x9f907c,Skin.granite)
  m.box(0,low-.818,outer,width,.084,.411,0x857563,Skin.granite)
  m.box(0,low-.74,outer,width,.386,.332,0xb4a28a,Skin.granite)
  m.box(0,low-.358,outer,width,.694,.296,0xbfb3a0,Skin.render,.872)
  m.box(0,topWall-.146,outer,width,.146,.438,cap,Skin.granite)
  m.detail(()=>{
    line(17,width-.08,x=>m.wall(x,low-.362,outer+.154,.018,.691,0x94826e))
    lines(m,topWall,outer)
  })
  const fill=(x:number,y:number,w:number,h:number)=>m.wall(x,y,face,w,h,brick,Skin.limeBrick,w,h,.916)
  line(count+1,width,(x,j)=>{
    const dir=j===0?1:j===count?-1:0
    const step=(pitch-span)/(dir?2:1)
    fill(x+dir*step/2,low,step,top-low)
    m.box(x+dir*.087,low,face-.003,dir?.176:.342,top-low,.054,concrete,Skin.render,.836)
  })
  line(count,width-pitch,(x,j)=>{
    let prev=low
    for(let i=0;i<3;i++) {
      const y=low+sill+i*storey
      fill(x,prev,span,y-prev)
      const seed=index*29+i*13+j*7
      const angle=!i?0:([0,0,1.331,0,2.436,0,-1.967,0,0,1.684,0,0,0][seed%13])
      m.at(x,y,face,0,()=>recessedWindow(m,span,head,angle,i?'brick':'lower',seed))
      prev=y+head
    }
    fill(x,prev,span,top-prev)
  })
  for(let i=0;i<3;i++){
    const y=low+sill-.976+i*storey
    m.box(0,y,face+.003,width,.388,.062,concrete,Skin.render,.901)
  }
  m.box(0,top-.371,face+.049,width,.451,.183,0xab967c,Skin.render,.796)
  m.detail(()=>{
    for(let j=0;j<3;j++)m.box(0,top-.421+j*.066,face+.104,width,.061,.11+j*.037,0xb39d80,Skin.render)
  })
}

// Each pier has a shallow, full-height recessed strip. Keep its four
// openings behind the lip of the side masonry, even at the top floor.
export function gatePier(m:Model,s:number,index:number) {
  const face=archFront+.342,limit=27-width/2,span=limit-aisle
  const centre=s*(limit+aisle)/2
  const spring=4.292,cornice=15.763,deep=face-.476,recess=face-.069
  const strip=1.269,flank=(span-strip)/2,clear=1.047
  m.box(s*(8.051+aisle)/2,-.115,(deep+archBack)/2,8.051-aisle,16.12,deep-archBack,dormStone,Skin.ashlar,.793,true)
  m.box(centre,-.041,deep-.079,span,16.035,.166,0xb8a690,Skin.render,.775,true)
  // The moulding at the planted bank stops short of the window strip.
  m.box(centre,0,face-.262,span,4.307,.553,plinth,Skin.granite)
  const foot=s*(aisle+1.128)
  m.box(foot,0,face-.192,2.256,3.938,.526,plinth,Skin.granite)
  m.box(foot,3.933,face+.031,2.27,.149,.298,stone,Skin.granite)
  m.box(foot,4.074,face+.023,2.29,.081,.411,plinth,Skin.granite)
  m.box(foot,4.153,face+.032,2.311,.139,.476,cap,Skin.granite)
  m.box(centre,cornice,face-.195,span,.274,.673,stone,Skin.granite)
  m.box(centre,16.017,face-.211,span,.828,.697,stone,Skin.render,.96)
  for(const dir of sides){
    const x=centre+dir*(strip+flank)/2
    m.box(x,spring,(face+deep)/2,flank,cornice-spring,face-deep,dormStone,Skin.render,.875,true)
    m.wall(centre+dir*(strip+clear)/4,spring,recess,(strip-clear)/2,cornice-spring,0xb3a590,Skin.render)
    m.detail(()=>{
      // Seventeen courses between the string course and the top slab.
      // Vertical joints alternate by half a block on successive rows.
      const step=(cornice-spring)/17
      for(let i=0;i<17;i++){
        const y=spring+i*step
        m.wall(x,y,face+.006,flank,.012,0x94836d)
        m.wall(x,y+.012,face+.006,flank,.011,0xe4d5c0)
        line(i%2?3:2,flank*(i%2?2:1)/3,u=>m.wall(x+u,y+.023,face+.006,.012,step-.023,0xa69782))
      }
      fret(m,x,cornice-.631,face+.013,flank-.091,6)
    })
  }
  const clearHeight=1.463
  const first=27*RISER+.737
  let prev=spring
  for(let i=0;i<4;i++){
    const y=first+i*storey+[0,.104,-.071,.151][i]
    const h=i?clearHeight:1.505
    m.wall(centre,prev,recess,clear,y-prev,0xb9ac99,Skin.render,1,1,.889)
    const seed=index*11+5*s+i+6
    const angle=seed%3===1?1.441:seed%5===2?-2.064:0
    m.at(centre,y,recess,0,()=>recessedWindow(m,clear,h,angle,'pier',seed))
    prev=y+h
  }
  m.wall(centre,prev,recess,clear,cornice-prev,0xb9ab94,Skin.render)
  m.detail(()=>{
    m.box(foot,2.849,face+.121,1.371,.828,.174,stone,Skin.granite)
    m.wall(foot,2.907,face+.212,1.181,.716,0xe2dccb,Skin.granite)
  })
}
