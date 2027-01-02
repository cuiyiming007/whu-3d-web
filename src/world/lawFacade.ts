import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lawFittings } from './hallFittings.ts'
import { lawEntrance, westRecess } from './lawEntrance.ts'
import { lawGallery } from './lawGallery.ts'
import { lawCorner } from './lawMasonry.ts'
import { hallDoor } from './sisterDoor.ts'

const plaster=0xe8ca91,iron=0x514c45
const size=1.032,height=1.044
function square(m:Model,x:number,y:number,upper:boolean) {
  m.wall(x,y,.013,size,height,0x453a30)
  m.wall(x,y+.062,.033,size-.115,height-.134,0x68757c,Skin.glass,2,1,.669)
  m.detail(()=>{
    m.box(x,y-.014,.11,size+.023,.022,.153,0x8b7d67)
    for(const t of sides){
      m.box(x+t*(size/2-.031),y,.057,.039,height,.055,iron)
      m.box(x+t*.344,y+.042,.071,.026,height-.088,.028,0x888476)
      if(upper)m.wall(x+t*.412,y+.038,.063,.022,height-.077,0x665e55)
    }
    // The shallow upper grilles have four thin rods between two broad
    // rails. Below, the sash tilts about its top hinge behind the bars.
    if(upper){
      m.wall(x,y+.055,.062,.035,height-.112,iron)
      for(const k of [0,1,2,3])m.wall(x,y+.274+k*.131,.095,.704,.013,0x969386)
    }else{
      for(const s of sides)m.box(x+s*.347,y+.145,.12,.028,.691,.102,iron)
      if(x<0){
        const high=y+.779,low=y+.296,rise=.084
        m.quad([x-.312,low,rise+.062],[x+.312,low,rise+.062],[x+.312,high,.062],[x-.312,high,.062],
          0x49515a,Skin.glass,1,1,.694)
        m.box(x,low,.147,.639,.021,.029,iron)
        for(const t of sides)m.beam([x+t*.31,low,.147],[x+t*.31,high,.062],.012,iron,5)
      }
      for(const k of [0,1,2])m.wall(x,y+.442+k*.133,.164,.682,.016,0xa19d8c)
    }
    for(const v of [.163,.809])m.box(x,y+v,.094,size-.06,.027,.03,0x918d80)
  })
}

// In the south photograph the doorway sits between two groups of
// three lower windows. A pair above the door completes the row of eight.
// On the long west side there are five low windows on either side.
export function lawFacade(m:Model,span:number,i:number) {
  const long=!!(i%2),south=i===0,north=i===2,n=long?6:4
  const pitch=long?1.756:1.813,limit=long?10.683:7.689
  const gap=south?1.813:north?0:1.729
  const face=(a:number,b:number,y:number,h:number)=>{
    if(b>a+.001&&h>0)m.box((a+b)*.5,y,.073,b-a,h,.169,plaster,Skin.render)
  }
  for(const side of sides){
    const count=south||long&&side===(i===1?1:-1)?4:3
    lawCorner(m,side,span,limit,long?14.919:12.353,count,north)
    m.box(side*(span+gap-.41)/2,-.463,.049,span-gap-.41,.985,.166,0x887565,Skin.ashlar)
    m.box(side*(limit+gap)/2,1.398,.103,limit-gap,.423,.211,0xd7ba85,Skin.render)
    if(!north)face(side<0?-limit:n*pitch,side<0?-n*pitch:limit,.517,8.177)
  }
  if(!north){
    line(n*2,(2*n-1)*pitch,(x,j)=>{
      const a=x-pitch/2,b=x+pitch/2,entry=j===n||j===n-1
      let base=entry?3.019:.517
      for(const [k,y] of [2.286,4.118,5.841].entries()){
        if(!k&&entry)continue
        face(a,b,base,y-base)
        for(const s of sides){
          const u=x+s*size/2
          face(s<0?a:u,s<0?u:b,y,height)
        }
        square(m,x,y,k>0)
        base=y+height
      }
      face(a,b,base,8.691-base)
    })
    if(south)lawEntrance(m)
    else if(i===3)westRecess(m)
    else hallDoor(m,false,false)
  }else{
    // The northern return terminates in two slender pairs against
    // the lower flat-roofed extension.
    for(const s of sides){
      const mid=6.839*s
      for(const u of [-.474,.474]){
        const x=mid+u
        for(const [y,h] of [[1.973,1.331],[5.167,1.665]]){
          m.wall(x,y,.032,.508,h,0x514d46)
          m.wall(x,y+.06,.064,.437,h-.104,0x546468,Skin.glass)
          m.detail(()=>line(3,.309,v=>m.wall(x+v,y,.093,.021,h,iron)))
        }
        m.wall(x,3.298,.095,.516,1.873,0xc4c4bf,Skin.render)
      }
    }
  }
  lawGallery(m,span,long,north)
  m.detail(()=>lawFittings(m,i))
}
