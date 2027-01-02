import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { highlight, limestone, reveal, weathered } from './heritage.ts'
import { libraryTablet } from './libraryArts.ts'
import { moulding, panel } from './stoneRelief.ts'
import { diamondCeiling } from './libraryDoor.ts'
import { libraryPlan as plan } from './lionPlan.ts'

export const clear=6.239
const lower=.492,glass=.516,upper=.552,brackets=clear+lower+glass+upper

function consoleStone(m:Model,s:number){
  // Stepped key pattern above a scalloped lower edge, mirrored across
  // each bay. The soffit is expressed by the side faces of the relief.
  const outline:V2[]=[[0,0],[1.173,0],[1.133,-.081],[1.074,-.092],[1.039,-.151],[.97,-.13],
    [.897,-.166],[.741,-.313],[.68,-.344],[.614,-.342],[.539,-.287],[.456,-.352],
    [.349,-.48],[.282,-.508],[.228,-.5],[.146,-.442],[.099,-.476],[.054,-.616],[0,-.636]]
  panel(m,outline.map(([x,y])=>[s*x,y]),-.598,-.212,limestone)
  m.detail(()=>{
    const cut=(p:V2[])=>moulding(m,p.map(([x,y])=>[x*s,y]),-.21,.013,.022,highlight,0x7d6b55)
    cut(outline.slice(2).map(([u,v])=>[u*.955,v*.87]))
    cut([[.055,-.342],[.055,-.076],[.346,-.076],[.346,-.116],[.117,-.116],[.117,-.321],
      [.241,-.321],[.241,-.411],[.349,-.411],[.349,-.292],[.182,-.292],[.182,-.161],
      [.29,-.161],[.29,-.254],[.233,-.254],[.233,-.201]])
    cut([[.415,-.069],[.925,-.069],[.925,-.109],[.787,-.109],[.783,-.182],[.678,-.182],
      [.678,-.124],[.42,-.124],[.42,-.2],[.332,-.2],[.332,-.151]])
    cut([[.43,-.243],[.538,-.243],[.538,-.188],[.62,-.188],[.62,-.257],[.706,-.257],[.859,-.137]])
  })
}

function cloud(m:Model,x:number,y:number,s:number,z:number,w:number) {
  const arc:V2[]=[[0,1],[.135,.77],[.479,.63],[.68,.382],[.909,.326],[1,0],[.917,-.333],
    [.689,-.41],[.453,-.69],[.168,-.74],[0,-1]]
  const ring=[...arc,...arc.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  const list:V2[]=ring.map(([u,v])=>[x+s*(w*.5-.47+u*.247),y+v*.137])
  panel(m,list,z,z+.024,0xc7b89e,0x897960)
  moulding(m,[...list,list[0]],z+.023,.021,.013,highlight,0x8c7d65)
}

export function libraryBand(m:Model,x:number,y:number,z:number,w:number,h:number){
  const mid=y+h/2
  m.box(x,y,z-.149,w,h,.291,0xc9b99f,Skin.granite)
  if(w<1.1){
    m.detail(()=>{
      for(const s of sides){
        m.box(x,mid+s*(h/2-.021),z-.015,w,.043,.162,s>0?weathered:highlight)
        const p=(t:number)=>[x+s*(.078+t*.064),mid+t*.141] as V2
        moulding(m,[[x-s*.118,mid+.138],p(1),p(0),p(-1),[x-s*.118,mid-.141]],z+.012,.026,.036)
      }
    })
    return
  }
  m.detail(()=>{
    for(const s of sides){
      m.box(x,mid+s*(h/2-.021),z-.015,w,.043,.162,s>0?weathered:highlight)
      const run=w*.5-1.304
      for(const [end,start] of [[run,0],[run+.263,run+.138]]){
        const a=(u:number,v:number):V2=>[x+s*(end+u),mid+v]
        const edge=h*.379
        const half=[a(start-end,edge),a(0,edge),a(.106,edge*.47),a(0,0),a(.106,-edge*.47),
          a(0,-edge),a(start-end,-edge)]
        moulding(m,s<0?half.reverse():half,z+.012,.028,.026,highlight,0x85715a)
      }
      for(const u of [.092,.841,.94])m.box(x+s*(w*.5-u),y+.025,z+.007,.046,h-.053,.086,limestone)
      m.box(x+s*(w*.5-.995),mid-.041,z+.006,.184,.073,.079,limestone)
      cloud(m,x,mid,s,z,w)
    }
  })
}

function clerestory(m:Model,x:number,y:number,w:number){
  m.box(x,y,-.491,w,glass,.111,reveal)
  for(const s of [-1,0,1]){
    const width=w*(s?.221:.406)
    const u=x+s*w*.359
    m.wall(u,y+.041,-.398,width,glass-.091,0x75878c,Skin.glass,1,1)
    m.detail(()=>{
      for(const d of sides){
        m.box(u+d*(width/2+.053),y,-.289,.113,glass,.211,limestone,Skin.granite)
        m.wall(u+d*(width/2+.054),y+.093,-.175,.086,glass-.151,0xb6a890,Skin.render)
        m.wall(u+d*width*.351,y+.041,-.373,.015,glass-.094,0x3d3934)
        m.wall(u+d*width*.42,y+.17,-.363,width*.139,.016,0x3d3934)
      }
      m.wall(u,y+.357,-.371,width-.016,.014,0x4b443e)
      m.wall(u,y+.357,-.37,.014,.111,0x4b443e)
    })
  }
}

// A flared stone block with a narrow neck below a square cap.
export function bracketBlock(m:Model,x:number,y:number,z:number,w:number,h:number,b:number) {
  const q=(i:number,t:number):V3=>[x+w*(i===0||i===3?-.5:.5)*(.64+.36*t),
    y+t*h*.597,z+(i<2?.5:-.5)*b*(.62+.38*t)]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    m.quad(q(i,0),q(j,0),q(j,1),q(i,1),0xb4a083,Skin.render,1,1,.721)
  }
  m.box(x,y+h*.568,z,w,h*.432,b,0xbfac91,Skin.granite,.877)
}

export function bracket(m:Model,x:number,width:number){
  const y=brackets
  m.box(x,y,-.301,.168,.415,.364,0x9e896f)
  m.box(x,y+.322,-.158,width*.881,.119,.327,0xb09d81)
  m.detail(()=>{
    m.box(x,y+.004,-.217,.174,.115,.362,0x938065)
    bracketBlock(m,x,y+.008,-.182,.176,.104,.449)
    // A through arm and two shorter arms end under separate blocks.
    m.box(x,y+.088,-.106,.124,.131,.673,0x9d856c)
    m.box(x,y+.111,-.119,width*.565,.127,.201,0xb3a185)
    bracketBlock(m,x,y+.167,.151,.159,.137,.176)
    for(const s of sides){
      const a=x+s*width*.246,b=x+s*width*.39
      bracketBlock(m,a,y+.216,-.057,.171,.121,.265)
      m.box(b,y+.285,-.16,.131,.155,.212,0x9e8468)
      bracketBlock(m,b,y+.411,-.121,.216,.157,.339)
    }
    m.box(x,y+.286,.04,.108,.211,.506,0xa9967b)
    bracketBlock(m,x,y+.369,.201,.163,.144,.198)
    m.box(x,y+.489,.033,.107,.125,.546,0xb8a483)
    bracketBlock(m,x,y+.536,.221,.206,.169,.217)
  })
}

export function halfMoon(m:Model,x:number,r:number,cy:number,z:number) {
  const p=(i:number,k:number,z:number):V3=>[x+r*k*Math.cos(i*Math.PI/14),cy+r*k*Math.sin(i*Math.PI/14),z]
  for(let i=0;i<14;i++){
    m.tri([x,cy,z],p(i,1,z),p(i+1,1,z),0x32281f)
    m.quad(p(i,.956,z+.002),p(i,.956,z+.058),p(i+1,.956,z+.058),p(i+1,.956,z+.002),0x584c3e)
    m.quad(p(i,.956,z+.058),p(i,1.113,z+.058),p(i+1,1.113,z+.058),p(i+1,.956,z+.058),0x807158)
  }
  for(let j=-4;j<=4;j++){
    const a=j*r*.202
    m.box(x+a,cy,z+.012,.019,Math.sqrt(.921*r*r-a*a),.033,0x66533e)
  }
}

export function lintel(m:Model,x:number,w:number){
  libraryBand(m,x,clear,-.196,w,lower)
  clerestory(m,x,clear+lower,w)
  libraryBand(m,x,clear+lower+glass,-.196,w,upper)
  for(const s of sides)m.at(x-s*w/2,clear,0,0,()=>consoleStone(m,s))
  diamondCeiling(m,x,w+plan.pierWidth,clear+.018)
  const pitch=w*.227
  line(5,4*pitch,u=>{if(x||Math.abs(u)>.05)bracket(m,x+u,pitch)})
  line(4,3*pitch,u=>m.detail(()=>halfMoon(m,x+u,Math.min(.311,pitch*.257),brackets+.004,-.394)))
}

export function flute(m:Model,x:number) {
  const y=brackets
  m.box(x,y-.423,-.131,.212,.207,.176,0xbdab90,Skin.granite)
  m.box(x,y-.363,-.027,.174,.149,.089,limestone,Skin.granite)
  m.box(x,y-.009,-.132,.397,.762,.222,0x887660)
  m.detail(()=>{
    for(const s of [-1,0,1]){
      m.box(x+s*.117,y+.027,-.019,.098,.609,.122,0xb3a184,Skin.granite)
      for(const t of [.034,.185,.573]){
        m.box(x+s*.117,y+t,.037,.113,.041,.062,limestone)
        m.box(x+s*.117,y+t+.044,.032,.104,.014,.064,0x786249)
      }
    }
  })
}

export function frontBeam(m:Model){
  const y=brackets
  m.box(0,y,-.695,20.719,.991,.513,0x73604a)
  for(const s of sides)for(const x of plan.piers)flute(m,x*s)
  m.beam([-10.481,y+.571,-.079],[10.481,y+.571,-.079],.136,0xa89476,12)
  m.box(0,y+.696,.084,20.946,.17,.669,0x94806a)
  m.box(0,y+.892,.277,20.784,.091,1.199,0x877157)
  // The second row of rafters projects well past the first.
  m.detail(()=>line(87,20.627,x=>{
    m.box(x,y+.681,.089,.116,.139,.896,0xc4b398)
    m.box(x,y+.816,.459,.119,.131,.91,0xcfbd9d)
  }))
  m.at(0,y+.091,.273,0,()=>libraryTablet(m))
}
