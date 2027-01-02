import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { roofRoom } from './estate.ts'
import { windowBays } from './hillsideWalls.ts'
import { hotelFront, hotelRoof } from './ruian.ts'

type Edge=Block['edges'][number]
const frames=0xdcdcd5,smoke=0x576978

function offices(m:Model,b:Block,w:number,end:boolean,turn:number){
  const {h,y,pitch,floors}=b
  const strip=h-y,step=w/4
  if(end){
    // Pale gable with an L return around a vertical bank of small lights.
    m.box(turn*step*.76,y,.104,step*.928,strip-1.704,.316,0x586575,Skin.panel)
    m.wall(-turn*step*.96,y,.029,step*1.688,strip-8.632,0xb2afaa,Skin.panel)
    m.wall(-turn*step*.469,h-8.245,.041,step*2.651,4.106,smoke,Skin.curtain,7,2)
    for(let j=0;j<floors-1;j++)
      m.wall(turn*step*.756,y+1.032+j*pitch,.293,1.458,1.622,0x8caaaf,Skin.glass,2,1)
  }else{
    m.wall(0,y+.412,.054,w-.691,strip-1.146,smoke,Skin.curtain,35,2*floors)
    for(let j=1;j<floors;j++){
      m.wall(0,y+j*pitch-.315,.095,w,.676,0x86939a,Skin.panel)
    }
    for(const t of [-1,1]){
      m.box(t*(w/2-1.17),y,.117,2.372,strip,.347,frames,Skin.panel)
      m.box(t*(w/2-8.374),y,.095,1.186,strip,.263,0x65717b,Skin.panel)
    }
  }
  m.box(0,h-.337,.205,w+.129,.586,.521,frames,Skin.panel)
}

function row(m:Model,b:Block,e:Edge,wall:number,front:boolean){
  const {y,h,pitch,floors}=b,w=e.width
  if(w<9)return
  const step=w/15
  if(!front)return windowBays(m,b,e,15,Skin.facade,wall,0,.031)
  for(let j=-1;j<=1;j++){
    const x=j*step*5
    windowBays(m,b,e,1,Skin.facade,wall,x,.055,step)
    for(const t of [-1,1]){
      const u=x+t*step*1.5
      windowBays(m,b,e,2,Skin.loggia,wall,u,.021,step*2-.365)
      m.box(u+t*(step-.173),y,.388,.264,h-y,.885,wall,Skin.render)
      for(let k=1;k<floors;k++){
        const v=y+k*pitch
        m.box(u,v-.11,.406,step*2-.356,.212,1.054,0xbfb2a6,Skin.render)
        m.detail(()=>{
          m.wall(u,v+.033,.867,step*2-.411,.854,0x655c56,Skin.grille)
          m.box(u,v+.902,.873,step*2-.405,.077,.13,0x63605d,Skin.metal)
        })
      }
    }
    m.wall(x,y+.109,.094,2.118,2.566,0x565d5b,Skin.glass,2,1)
    m.box(x,y+2.636,.733,2.737,.184,1.677,0x978883,Skin.render)
  }
}

function trade(m:Model,b:Block,w:number,front:boolean){
  if(!front)return
  const {h,y,pitch}=b
  for(let k=0;k<b.floors;k++){
    const v=y+k*pitch
    m.wall(0,v+.312,.036,w-.565,pitch-.917,k?0x69828a:0x746659,Skin.curtain,26,2)
    m.box(0,v+pitch-.711,.223,w+.119,.767,.542,k?0xc0b6a1:0x67594a,Skin.panel)
  }
  const step=(w-.402)/8
  for(let k=-4;k<=4;k++)m.box(k*step,y,.369,.347,h-y+.33,.784,frames,Skin.ashlar)
  m.box(0,h-.363,.619,w+.594,.423,1.418,0xe1dbcd,Skin.panel)
}

// Ground-level facades are in individual wall frames, roof details use
// the building envelope. This keeps both returns of the shop wing plain.
export function junctionWall(m:Model,b:Block,e:Edge,s:District){
  const {frame:f,width:w}=e,{frame:a,h,y,low}=b
  const sign=a.c<0?-1:1
  const c=(f.c*a.c+f.s*a.s)*sign,t=(f.s*a.c-f.c*a.s)*sign
  m.wall(0,low-1.47,0,w,y-low+1.47,shade(s.wall,.684),Skin.ashlar)
  m.wall(0,y,0,w,h+.51-y,s.wall,s.kind==='oldRow'?Skin.render:Skin.panel)
  switch(s.kind){
    case 'oldRow':return row(m,b,e,s.wall,c>.927)
    case 'sideOffice':return offices(m,b,w,Math.abs(c)<.29,Math.sign(t))
    case 'shops':return trade(m,b,w,c>.971)
    case 'ruian':return hotelFront(m,b,e,c,t)
  }
}
export function junctionRoof(m:Model,s:District){
  const {wall,deck}=s
  const room=(x:number,z:number,w:number,d:number,h:number,cap=deck)=>roofRoom(m,x,z,w,d,h,wall,cap)
  switch(s.kind){
    case 'oldRow':
      for(const x of [-18.89,0,18.89])room(x,2.721,3.649,1.671,.756,0xb6a598)
      return
    case 'shops':
      room(-16.508,-1.979,9.76,5.58,1.268)
      room(-9.591,-1.371,3.748,6.811,1.116)
      room(1.775,-2.66,6.966,3.679,1.237)
      return
    case 'ruian':return hotelRoof(m)
    case 'sideOffice':
      for(const t of [-1,1]){
        room(t*25.418,.047,3.377,13.746,3.256,0xd6d1c9)
        m.box(0,.021,t*6.999,53.714,3.186,.697,frames,Skin.panel)
        m.box(0,3.201,t*6.978,54.348,.263,.923,0xebebe5)
        room(t*14.763,2.629,5.361,3.347,1.824)
      }
      m.slab(-.511,.125,-1.752,41.552,6.702,0x899471,Skin.lawn)
      room(-8.142,4.986,3.422,2.366,1.073)
      room(3.711,3.881,5.578,4.281,2.027)
  }
}
