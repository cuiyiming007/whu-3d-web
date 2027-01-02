import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { hippedTiles } from './campusEaves.ts'
import { officeWindow } from './campusFittings.ts'
import { labTower } from './chemistryPlan.ts'

const wall=0xcac7be,ivory=0xd7d1c4,rail=0x737168

/** Set back from the low end of the west wing. The glass shaft stops below
 * the four-sided colonnade. You can see right through it under the hip. */
export function lantern(m:Model) {
  const {x,z,w,d,deck,lip}=labTower
  m.at(x,0,z,Math.PI,()=>{
    m.box(0,-2.29,0,w,deck+2.188,d,ivory,Skin.slip)
    m.box(0,deck-.474,0,w+.342,.444,d+.343,0xb9ad9b,Skin.ashlar)
    m.box(0,deck-.13,0,w+.69,.134,d+.618,0xc2b7a9)
    m.at(0,lip,0,0,()=>hippedTiles(m,w+.872,d+.864,2.356,0x246369,0xcebeaa))
    facade(m,w,d,(a,i)=>{
      const b=i%2?2.892:5.718
      m.wall(0,.036,.031,b+.193,deck-2.387,0x555c59)
      m.wall(0,.08,.054,b,deck-2.623,0x354d57,Skin.curtain,i%2?2:4,11)
      m.box(0,lip-.813,-.182,a,.358,.603,ivory,Skin.slip)
      m.detail(()=>{
        for(const y of [.316,.542,.778,1.083])
          m.wall(0,deck+y,-.117,a-.643,.046,rail)
      })
      line(4,a-.645,(u,j)=>{
        if(j===3)return
        m.box(u,deck,-.319,.616,lip-deck-.452,.616,ivory,Skin.slip)
        m.box(u,deck,-.319,.66,.198,.661,0xb6ad9a)
        m.detail(()=>{
          m.box(u+(a-.645)/6,deck,-.104,.043,1.107,.06,rail)
        })
      })
    })
  })
}

/** Two windows per bay at the top and open equipment balconies below.
 * The exterior is clad in small, pale horizontal tiles. */
export function labWall(m:Model,length:number,top:number,n:number,outer:boolean) {
  const pitch=length/n,height=(top-1.069)/5
  for(let level=0;level<5;level++){
    const high=level===4,y=.462+level*height
    m.at(0,y,0,0,()=>{
      m.box(0,-.096,.427,length+.053,.237,.942,ivory)
      const b=high?n*2:n
      line(b,length-length/b,(x,i)=>{
        for(const s of sides){
          const width=pitch*(high?.154:.239)
          const t=x+s*pitch*(high?.116:.236)
          m.wall(t,.895,.043,width,1.927,0x4a6068,Skin.glass,1,1)
          m.detail(()=>{
            m.wall(t,.833,.058,width+.117,.077,0xcec9bf)
            m.wall(t,2.308,.058,width,.053,0xdad7cb)
            m.wall(t,.872,.059,.057,1.953,0xcac9bf)
          })
        }
        if(i%2===1||outer)m.detail(()=>{
          const a=x+(i%2?-1.032:.927)
          m.box(a,.141,.386,.942,.658,.599,0xc9c4b5)
          m.wall(a,.143,.699,.923,.616,0xede6d4,Skin.compressor)
        })
      })
      line(n+1,length-.448,x=>{
        m.box(x,0,.236,high?.204:.796,height,.549,ivory,Skin.slip)
        m.detail(()=>m.box(x,0,.894,.052,.959,.052,rail))
      })
      m.box(0,.939,.887,length,.066,.06,rail)
      m.detail(()=>{
        for(const h of [.307,.531,.722])m.wall(0,h,.901,length,.041,rail)
        line(4*n,length,x=>m.wall(x,.133,.903,.042,.844,rail))
      })
    })
  }
  if(outer)m.at(-.23,0,.849,0,()=>{
    m.box(0,-1.24,-.196,6.672,4.828,.538,0x9e9b92,Skin.ashlar)
    officeWindow(m,0,.074,5.041,2.896,6)
    m.box(0,3.37,.857,8.191,.351,3.724,0xb0a794,Skin.render)
    m.box(0,3.638,.8,8.317,.133,3.98,0xc7c4b9)
  })
}

export function labSide(m:Model,l:number,r:number,b:number,f:number,y:number){
  const x=(l+r)/2,z=(f+b)/2,d=f-b,w=r-l
  m.box(x,-1.846,z,w,y+1.846,d,wall,Skin.slip)
  for(const s of sides)m.at(s>0?r:l,0,z,s*Math.PI*.5,()=>labWall(m,d,y,8,s*x>0))
  m.at(x,.582,b,Math.PI,()=>{
    m.wall(0,0,.057,w-.716,y-1.369,wall,Skin.academic,6,5)
  })
}
