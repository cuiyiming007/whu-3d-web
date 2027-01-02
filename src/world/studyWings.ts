import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2 } from './math.ts'
import { studyNorth, studyWing, studyFacades, studyPassage, studyEntry, deckHeight as h, floors, soffit } from './advancedPlan.ts'
import { outer, studyCorner } from './studyWindows.ts'
import { channelGlass, curvedEnd, onLine } from './studyGlass.ts'

export const block=0xc2bfb6,cement=0xb1afa9
const slate=0x787570
function inner(m:Model,w:number,projection:number,count?:number){
  const n=count??Math.max(5,Math.round(w/1.267)),p=(w-.641)/n
  m.wall(0,soffit,.016,w,h-soffit,0x657077)
  for(let j=2;j<5;j++){
    const y=floors[j],height=floors[j+1]-y
    m.box(0,y-.278,projection*.46,w,.509,projection,block,Skin.render)
    line(n,(n-1)*p,(x,i)=>{
      const blind=count===20?((i+2+3*(j%2))%6<2):(i+3)%5<2
      m.wall(x,y+.178,.049,p-.268,height-.379,blind?0x867164:0x344f60,blind?Skin.louver:Skin.glass,1,1,.793)
      if(!blind)m.detail(()=>{
        m.wall(x,y+2.409,.078,p-.27,.082,0x303b41)
        m.wall(x-p*.207,y+.293,.091,.058,2.117,0x2a353b)
      })
    })
  }
  line(n+1,n*p,u=>m.box(u,soffit,projection*.435,.305,h-soffit,projection,block,Skin.render))
  m.box(0,h-.227,.316,w+.086,.351,1.012,block)
  m.box(0,soffit-.078,.316,w+.086,.845,1.078,block)
}
function frostGlass(m:Model,w:number,casements=true){
  for(let j=0;j<2;j++)channelGlass(m,w,j,casements)
  m.box(0,soffit-.34,0,w+.02,.351,.401,block,Skin.render)
}

function rearPassage(m:Model,w:number,front:boolean){
  const {left,right}=studyPassage
  const [,p,q]=studyEntry
  if(!front){
    // The inner side runs in the opposite direction.
    const east=Math.hypot(q[0]-studyFacades[1][4][0],q[1]-studyFacades[1][4][1])
    const west=Math.hypot(p[0]-studyFacades[1][5][0],p[1]-studyFacades[1][5][1])
    for(const [sign,size] of [[-1,east],[1,west]]){
      m.at(sign*(w-size)/2,0,0,0,()=>frostGlass(m,size))
    }
    return
  }
  m.at((left-w)/2,0,0,0,()=>outer(m,left,4,true))
  m.at(right/2,0,0,0,()=>frostGlass(m,w-right))
  m.box((left+right-w)/2,soffit-.162,-5.994,right-left,.185,12.05,0x817f7a)
  m.detail(()=>{
    line(6,right-left-.166,u=>m.box((left+right-w)/2+u,soffit-.187,-6.18,.032,.03,12.358,0x585750))
    for(const v of [-2,-9])for(const s of sides)m.column((left+right-w)/2+s*3.047,soffit-.214,v,.133,.042,0xe6d9b7,9)
  })
}

function passageWalls(m:Model){
  const [l,p,q,r]=studyEntry
  for(const [a,b] of [[l,p],[q,r]])onLine(m,a,b,w=>{
    m.wall(0,-.31,-.046,w,soffit+.325,0x797d76)
    m.wall(0,.405,.017,w,4.638,0x476270,Skin.curtain,8,5,.8)
    line(5,w-.43,u=>m.box(u,-.217,0,.461,5.57,.307,cement,Skin.granite))
    m.box(0,5.168,0,w,.327,.31,cement)
    channelGlass(m,w,1)
  })
}

function wing(m:Model,plan:V2[],north:boolean){
  studyCorner(m,plan)
  m.polygon(plan,h,slate)
  m.polygon(plan,soffit,0x888279)
  for(let i=0;i<6;i++){
    const a=plan[i],b=plan[(i+1)%6]
    onLine(m,a,b,w=>{
      const exposed=i<2,innerSide=i===3||i===4
      m.wall(0,soffit,.005,w,h-soffit,block,Skin.render)
      if(exposed)outer(m,w,north?(i===0?12:14):(i===0?15:11),false)
      if(innerSide){
        if(north&&i===4){
          // Tall end cheek at the glass stair and a shorter pier at the
          // left return. There are twenty slots between the end panels.
          const left=1.649,right=1.293
          m.at((left-right)/2,0,0,0,()=>inner(m,w-left-right,.683,20))
          for(const sign of sides){
            const t=sign===1?right:left
            m.box(sign*(w-t)/2,soffit-.065,.312,t,h-soffit+.148,.732,block,Skin.panel)
          }
        }else inner(m,w,i===3?.327:.683)
      }
      if(!north&&(i===0||i===4))return rearPassage(m,w,i===0)
      if(north&&(i===0||i===5)){
        if(i===0){
          const size=23.37
          m.at((w-size)/2,0,-.015,0,()=>frostGlass(m,size))
        }
        return
      }
      if(north&&i===4){
        m.at(-w/2+1.815,0,0,0,()=>frostGlass(m,3.637))
        return
      }
      m.wall(0,-.261,0,w,soffit+.261,cement,Skin.render)
      if(exposed&&north){
        m.at(-w*.149,0,.036,0,()=>frostGlass(m,w*.701))
        m.at(w*.35,0,.029,0,()=>outer(m,w*.301,4,true))
      }else if(exposed){
        const opaque=w*3/11
        m.at(-opaque/2,0,.026,0,()=>frostGlass(m,w-opaque))
        m.at((w-opaque)/2,0,.021,0,()=>outer(m,opaque,3,true))
      }else{
        m.wall(0,.429,.049,w-.594,7.998,0x4b6264,Skin.curtain,Math.max(2,Math.round(w/1.473)),6,.832)
        line(Math.ceil(w/4),w-.63,u=>m.box(u,.017,.194,.52,8.668,.421,block))
        m.box(0,5.163,.229,w+.231,.573,.632,block)
      }
    })
  }
  // The equipment deck sits below the taller inner edge of the tiled sunshade.
  const length=north?29:23
  m.at(north?-13.1:23.128,h,north?-30.71:-12.868,north?.095:.003,()=>{
    m.box(0,0,0,4.744,1.342,length,slate,Skin.grille)
    line(8,length-3,u=>m.box(0,1.27,u,4.641,1.724,2.187,0x9d9d94,Skin.louver))
  })
}

function gables(m:Model) {
  for(const [a,b] of [[studyNorth[0],studyNorth[1]],[studyWing[5],studyWing[0]],[studyWing[2],studyWing[3]]]){
    onLine(m,a,b,w=>{
      m.box(0,-.162,-.242,w,23.261,.532,block,Skin.slip)
      for(let j=0;j<5;j++){
        const y=.657+j*4.463
        m.wall(0,y,.137,w*.47,4.17,0x706d67,Skin.screen)
        m.wall(0,y-.144,.145,w*.493,.174,0x9e9e94)
      }
    })
  }
}

export function studyWings(m:Model){
  wing(m,studyFacades[0],true)
  wing(m,studyFacades[1],false)
  passageWalls(m)
  // Inner return of the glazed, two-storey ground floor.
  onLine(m,[-7.327,-63.961],[-7.194,-49.334],w=>frostGlass(m,w))
  curvedEnd(m)
  gables(m)
}
