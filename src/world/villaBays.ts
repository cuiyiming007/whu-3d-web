import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { facade, line, sides } from './details.ts'
import { piercedFace } from './villaMasonry.ts'
import { reveal, soldier } from './upperMasonry.ts'

const red=0x932332,oak=0x662320,ivory=0xebe5d6

/** The middle row has several two-leaf steel windows with one unbroken
 * transom. The frame is recessed, even where the lintel is flush. */
export interface Bay {
  x:number,y:number,w:number,h:number
  lights?:number
  transom?:boolean
  bars?:number
  screen?:boolean
  paint?:number
  sill?:boolean
  lintel?:boolean
}
/** Local origin at the mid-point of the front edge of the balcony.
 * The back face of the wide pier is seen through the side arch. Its
 * recessed brickwork is in shadow, even with contact shadows disabled. */
export function porchPier(m:Model,x:number,z:number,w:number,d:number,y:number,top:number,brick:number){
  const end=x>0?1:3,back=z< -d
  m.at(x,y,z,0,()=>{
    facade(m,w,d,(length,k)=>{
      const direct=k===end||(!back&&!k)
      const f=direct?1:k===(back?0:2)?.586:.811
      m.wall(0,0,0,length,top-y,shade(brick,f),Skin.bond,length,top-y,direct?.969:.844)
    })
    m.slab(0,top,0,w,d,brick,Skin.bond)
  })
}

type Gallery={court:number,deck:number,upper:number,roof:boolean}
type Opening=[number,number,number,number]

// The brick at the back of each loggia sees less sky. Split at the
// concealed slab edges so the relief of the joints still runs through.
export function porchBays(m:Model,half:number,top:number,brick:number,holes:Opening[],g:Gallery){
  const {court,deck,upper,roof}=g
  piercedFace(m,-court,court,top,brick,holes.filter(p=>Math.abs(p[0])<court))
  for(const s of sides){
    const l=s<0?-half:court,r=s>0?half:-court
    const part=holes.filter(p=>s*p[0]>court)
    for(const [a,b,f] of [[-.32,deck-.023,.644],[deck-.023,upper-.023,.739],[upper-.023,top,roof?.768:1]]){
      const row=part.filter(p=>p[1]>=a&&p[1]<b)
      piercedFace(m,l,r,b,shade(brick,f),row,[[l,a],[r,a],[r,b],[l,b]])
    }
  }
}
export function windowBays(m:Model,left:number,right:number,top:number,brick:number,windows:Bay[],gallery?:Gallery){
  const holes=windows.map<Opening>(p=>[p.x,p.y,p.w,p.h])
  if(gallery)porchBays(m,right,top,brick,holes,gallery)
  else piercedFace(m,left,right,top,brick,holes)
  for(const p of windows){
    const {x,y,w,h,lights=2,transom=false,bars=0,paint=red}=p
    m.at(x,y,0,0,()=>{
      reveal(m,w,h,.269,brick)
      if(!lights)return
      const cross=h-(transom?.443:.063),pane=y>3?0x434c55:0x3c4748,u=w-.115
      m.wall(0,.001,-.248,w,h-.001,shade(paint,.568))
      m.wall(0,.023,-.202,w-.048,h-.041,paint)
      m.wall(0,.061,-.174,u,cross-.067,pane,Skin.glass,lights,1,.746)
      if(transom)m.wall(0,cross+.051,-.183,u,h-cross-.109,pane,Skin.glass,1,1,.823)
      for(let i=1;i<lights;i++){
        m.box(u*(i/lights-.5),.042,-.163,.062,cross-.031,.053,paint)
      }
      m.detail(()=>{
        if(p.screen){
          line(lights,u-u/lights,x=>m.box(x,.078,-.105,.015,h-.152,.017,0x999589))
          for(let j=1;j<7;j++)m.box(0,.066+(h-.126)*j/7,-.103,u,.014,.017,0x999589)
        }
        if(transom)m.box(0,cross-.021,-.166,w-.047,.063,.057,paint)
        for(let j=1;j<=bars;j++){
          const y=.06+(cross-.063)*j/(bars+1)
          m.box(0,y,-.161,u,.029,.031,paint)
        }
      })
      if(p.sill!==false)m.box(0,-.124,.007,w+.163,.124,.203,ivory)
    })
    if(p.lintel!==false)soldier(m,x,y+h,w,.226,.008,shade(brick,1.086))
  }
}

/** The timber door at the back of the arcade. Four pairs of raised
 * panels, a narrow brass plate and a short horizontal lever. */
export function panelLeaf(m:Model,x:number,y:number,w:number,h:number,paint=oak,right=false,hardware=true){
  m.at(x,y,0,0,()=>{
    const v=h-.333,shadow=shade(paint,.593),handle=right?1:-1
    m.wall(0,.004,-.242,w,h-.004,shadow)
    m.box(0,.043,-.142,w-.093,h-.071,.096,paint)
    m.box(0,0,-.047,w+.027,.071,.397,0xb0a494,Skin.stone)
    for(const s of sides){
      m.box(s*(w/2-.047),.002,-.054,.105,h,.106,shadow)
      for(let i=0;i<4;i++){
        const u=s*w*.167,low=.209+i*v*.25,b=v*.25-.083
        m.wall(u,low,-.078,w*.27,b,shadow)
        m.wall(u,low+.034,-.052,w*.212,b-.069,paint)
        m.detail(()=>{
          m.box(u,low+.083,-.042,w*.162,b-.159,.041,shade(paint,1.143))
        })
      }
    }
    if(hardware)m.detail(()=>{
      m.box(handle*w*.333,h*.423,-.077,.081,.307,.041,0xa38a4f)
      m.box(handle*w*.274,h*.516,-.029,.175,.034,.101,0xe4bd73)
    })
  })
}

/** Two courses of dressed stone. The exposed plinth at each front door
 * stops at the jamb. The slab has its own finish under the vault. */
export function plinth(m:Model,l:number,r:number,top:number,height=.74) {
  const n=Math.max(1,Math.round((r-l)/.827)),w=(r-l)/n,dy=height/2
  m.box((l+r)/2,-1.186,-.017,r-l,top+1.186,.121,0x98948d,Skin.stone)
  m.detail(()=>{
    for(let j=0;j<2;j++)for(let i=0;i<n+j;i++){
      const u=Math.max(l,l+(i-j*.5)*w),v=Math.min(r,l+(i+1-j*.5)*w)
      m.wall((u+v)*.5,top-(1+j)*dy+.004,.048,v-u-.009,dy-.009,
        shade(0xbab6b2,.919+.031*((i*13+j)%6)),Skin.render)
    }
  })
}

/** A rendered concrete balcony with the soffit light centred over the
 * arcade. Corners belong to the brick piers, not the balustrade. */
export function soffit(m:Model,y:number,w:number,d:number,t:number,trim=ivory){
  m.box(0,y,-d/2,w+.009,t,d+.011,trim)
  m.detail(()=>{
    m.column(0,y-.031,-d/2,.172,.035,0x5d5347)
    m.column(0,y-.057,-d/2,.133,.03,0xe6e2d4)
  })
}

export function balusters(m:Model,clear:number,run:number,y:number,t:number,n:number,trim=ivory,offset=0,depth=.138){
  m.box(0,y,-.058,clear+.215,.126,.264,trim)
  m.box(offset,y+t-.118,-.056,run+.101,.118,.273,trim)
  const span=clear/n
  // Shade the deep sides separately. From an oblique street view the
  // fronts and the returns would otherwise read as a solid white wall.
  const width=span*.542
  line(n,clear-span,x=>{
    m.box(x,y+.123,.001-depth/2,width,t-.236,depth,shade(trim,.731))
    m.wall(x,y+.123,.003,width,t-.236,trim,Skin.render,width,t-.236,.86)
  })
}
