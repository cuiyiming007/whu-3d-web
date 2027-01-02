import { panel } from './stoneRelief.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'

export const ochre=0xbc915d, lime=0xedead9, chestnut=0x74312a
const rail=0x694139

/** Pale frames leave a cross of exposed brick between the two storeys.
 * The four corner squares sit above the ground coat and below their rim. */
export function reliefPanel(m:Model,x:number,w:number,bottom:number,top:number){
  const h=top-bottom,a=w/2,b=h/2
  m.at(x,bottom+b,0,0,()=>{
    const inner=.267*w,gap=.145*h
    for(const s of sides){
      m.box(s*(a+.049),-b,.031,.116,h,.095,lime)
      m.box(0,s*b-.043,.043,w,.086,.092,lime)
      for(const u of sides){
        const k=(inner+a)/2,y=(gap+b)/2,l=a-inner,v=b-gap
        m.wall(s*k,u*y-v/2,.033,l,v,lime)
        m.box(s*inner,u*y-v/2,.054,.038,v,.062,lime)
        m.box(s*k,u*gap-.017,.054,l,.034,.062,lime)
        if(l<.21)continue
        m.detail(()=>{
          m.wall(s*k,u*y-v*.331,.042,l-.089,v*.662,0xd7d1c1)
          for(const t of sides){
            m.box(s*k+t*(l-.089)/2,u*y-v*.331,.071,.031,v*.662,.046,lime)
            m.box(s*k,u*y+t*v*.331-.015,.071,l-.059,.03,.046,lime)
          }
        })
      }
    }
  })
}

// The balusters at No. 2 curve out from the front and side elevations.
// The narrow cross-strap is behind the balusters, below the planter ledge.
export function bowRail(m:Model,w:number,y:number,trim:number,height:number){
  m.box(0,y+height-.114,0,w,.114,.207,trim,Skin.render)
  m.box(0,y+.071,0,w,.052,.102,0x795038)
  m.detail(()=>{
    m.box(0,y+height-.246,-.012,w,.024,.031,rail)
    line(Math.round(w/.118),w-.106,x=>{
      const bend=[.105,.242,.345,.476,.588,.701,.827,.969]
      const profile=[0,.057,.084,.096,.087,.059,.009,0]
      for(let j=1;j<bend.length;j++){
        m.beam([x,y+bend[j-1],profile[j-1]],[x,y+bend[j],profile[j]],.014,rail,4)
      }
    })
  })
}

/** A recessed panelled door without a glazed fanlight. */
export function leaf(m:Model,x:number,y:number,w=1.051,color=chestnut,right=false){
  const shadow=shade(color,.68)
  m.wall(x,y,.024,w+.167,2.236,shadow)
  m.box(x,y,.048,w,2.149,.071,color)
  m.detail(()=>{
    for(const s of sides)for(const [low,h] of [[.127,.427],[.694,1.352]]){
      m.wall(x+s*w*.213,y+low,.091,w*.352,h,shadow)
      m.wall(x+s*w*.213,y+low+.036,.104,w*.291,h-.074,color)
    }
    const dx=right?w:-w
    m.box(x+dx*.377,y+.946,.115,.049,.226,.068,right?0x969693:0xcbad73)
    m.box(x+dx*.297,y+1.076,.142,.192,.037,.049,right?0xc9c6b9:0xe6d5a5)
  })
}

/** Three glazed lights under white ogee-shaped corner brackets at No. 1. */
export function closedPorch(m:Model,w:number,y:number,front:boolean){
  const span=w/3
  m.box(0,y-.053,.057,w+.345,.113,.342,lime)
  m.box(0,y-.094,.049,w+.236,.042,.314,0xcfc7b5)
  m.box(0,y,-.051,w,2.466,.151,0xc4bdae)
  for(let i=-1;i<=1;i++){
    const x=i*span
    // The meeting rail is below mid-height. A repeated window atlas
    // would leave a second dark transom halfway up the upper lights.
    for(const [v,h] of [[.063,.857],[.958,1.413]]){
      if(front&&i===0){
        const pitch=(span-.178)/14
        line(14,13*pitch,(t,j)=>m.wall(x+t,y+v,.058,pitch,h,[0xbbb3a1,0xb3a88e,0xada18a,0xb8a990][j%4]))
      }else m.wall(x,y+v,.058,span-.178,h,0x868681,Skin.glass,1,1)
    }
    m.box(x,y+.901,.079,span-.107,.059,.069,lime)
    m.box(x,y+.071,.073,.048,2.278,.057,lime)
    m.detail(()=>{
      m.box(x,y+.888,.098,span-.152,.012,.041,0xa39f91)
      for(const s of sides)m.box(x+s*(span/2-.124),y+.042,.066,.047,2.273,.065,0xe3dfd4)
    })
    const points=[[0,.313],[.051,.302],[.084,.273],[.096,.225],[.099,.192],[.116,.158],
      [.143,.138],[.168,.132],[.193,.116],[.209,.094],[.214,.063],[.216,0]]
    for(const s of sides){
      const p=(j:number,z:number):V3=>[x+s*(span/2-.075-points[j][0]),y+2.339-points[j][1],z]
      for(let j=1;j<points.length;j++){
        m.tri(p(j-1,.171),p(j,.171),[x+s*(span/2-.091),y+2.353,.171],lime)
        m.quad(p(j-1,.027),p(j,.027),p(j,.171),p(j-1,.171),0xc8bea7)
      }
    }
  }
  line(4,w,x=>m.box(x,y,0,.191,2.53,.348,lime))
  m.box(0,y+2.331,.028,w+.264,.337,.31,lime)
  if(front)for(const s of sides){
    const t=y+2.659
    panel(m,[[0,t],[s*w*.424,t],[s*w*.424,t+.047],[s*w*.388,t+.047],[s*w*.354,t+.068],
      [s*w*.332,t+.109],[s*.327,t+.109],[s*.255,t+.117],[s*.177,t+.138],[s*.117,t+.172],
      [s*.071,t+.221],[s*.037,t+.263],[0,t+.327]],-.05,.149,lime,0xcec4b4,undefined,Skin.render)
  }
}
