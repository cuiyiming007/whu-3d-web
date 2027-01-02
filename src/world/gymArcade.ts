import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { forecourt, gymSection, gymWall, hallFloor } from './gymPlan.ts'
import { cap, dado, gymWindow, parapet, plaster } from './gymJoinery.ts'

const {west,westHall,rail}=gymWall
const {bay,deck}=gymSection
const lower=forecourt-hallFloor,depth=rail-west,span=2*westHall
const pitch=bay*.987,gap=pitch-.863
const frame=0x7e4038,edge=0x552b25,bead=0x9b604b

/** The lower edge rises towards the field. Each cantilever ends flush
 * with the pale lip under the balcony, with a block at half span. */
function beam(m:Model,x:number){
  const w=.156
  const pt=(s:number,t:number,d=0):V3=>[x+s*w,-.871+.414*t+d,depth*t]
  for(const s of sides){
    m.quad(pt(s,0),pt(s,1),pt(s,1,.244),pt(s,0,.659),cement,Skin.render)
    for(let j=0;j<3;j++)
      m.box(x+s*.216,-.754+j*.116,.418,.129+.051*j,.119,.432+.112*j,cement)
  }
  m.quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),0x9d927e,Skin.render)
  m.quad(pt(-1,1),pt(1,1),pt(1,1,.244),pt(-1,1,.244),highlight,Skin.washed)
  m.box(x,-.469,depth-.282,.293,.256,.598,cap,Skin.washed,.753)
}

// Concave shoulders to the heads of the openings on both levels.
function quadrant(m:Model,x:number,y:number,s:number,r:number,light:boolean){
  const p=(i:number,z:number,a=r):V3=>[x+s*a*Math.cos(i*Math.PI/14),y-a*Math.sin(i*Math.PI/14),z]
  for(let i=0;i<7;i++){
    m.tri([x,y,.226],p(i,.226),p(i+1,.226),light?cap:dado)
    m.quad(p(i,.017),p(i,.227),p(i+1,.227),p(i+1,.017),light?limestone:plaster)
    m.detail(()=>m.beam(p(i,.235,r-.031),p(i+1,.235,r-.031),.018,light?highlight:plaster,4))
  }
}

// A shallow row of hoppers with curved end compartments is set above
// a four-part casement. Below the open door are two narrower leaves.
function lowerWindow(m:Model,door:boolean) {
  const w=gap*.25
  const sill=lower+.897,h=1.368
  m.wall(0,sill-.033,.021,gap+.061,h+.583,0x412c25)
  m.wall(0,sill,.039,gap,h+.475,0x693c34)
  line(4,3*w,(x,i)=>{
    const middle=door&&i>0&&i<3
    const nx=middle?2:3,a=w-.111
    m.wall(x,sill+.052,.053,a,h-.116,0x424c50,Skin.glass,nx,4,.713)
    m.wall(x,sill+h+.04,.054,a,.367,0x3e4b53,Skin.glass,1,2,.707)
    m.detail(()=>{
      for(let j=1;j<nx;j++)m.wall(x+a*(j/nx-.5),sill+.046,.078,.024,h-.097,frame)
      for(let j=1;j<4;j++)m.wall(x,sill+j*h*.25,.079,a,.026,frame)
      m.wall(x,sill+h+.225,.087,a,.027,edge)
      if(!middle)return
      m.box(x,sill-.761,.054,w-.01,.807,.079,frame,Skin.render)
      m.wall(x,sill-.684,.099,w-.138,.657,edge)
      m.wall(x,sill-.651,.109,w-.187,.603,0x66342c)
      m.box(Math.sign(x)*.083,sill+.089,.101,.033,.257,.047,0xbb9260)
    })
  })
  if(door){
    m.box(0,sill-.763,.015,2*w,1.032,.062,edge)
    m.box(0,lower,.217,2*w+.156,.143,.568,limestone,Skin.granite)
  }else m.box(0,sill-.067,.066,gap+.035,.069,.179,dado)
  line(5,gap,x=>m.box(x,sill,.065,.068,h+.526,.073,edge))
  m.box(0,sill+h-.02,.052,gap,.083,.129,edge)
  for(const s of sides)quadrant(m,s*gap*.5,sill+h+.519,-s,.453,false)
}

function galleryLeaf(m:Model,w:number){
  const a=w-.137,b=.741,h=1.756
  m.box(0,.015,0,w-.014,2.587,.067,frame,Skin.render,.768,true)
  for(const s of sides){
    m.wall(0,b,s*.039,a,h,0x4e6168,Skin.glass,1,4,.757)
    m.wall(0,.092,s*.04,a,b-.163,0x763729,Skin.render)
  }
  m.box(0,b-.052,.026,a+.022,.069,.078,frame)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*a*.289,.084,0,.031,2.41,.134,frame)
      m.wall(s*(w-.061)*.5,.087,.039,.024,2.401,edge)
    }
    for(let i=1;i<4;i++)
      m.box(0,b+h*i/4,0,a,.035,.129,frame)
    m.box(0,.434,0,a,.041,.126,frame)
    m.wall(0,b-.013,.069,a,.018,bead)
    m.box(0,2.492,.028,a+.052,.046,.058,edge)
  })
}

function galleryOpening(m:Model,open:boolean){
  const w=gap/4
  if(open){
    m.box(0,.012,-1.232,gap,2.644,.077,0x47392f)
    m.box(0,-.016,-.579,gap,.043,1.348,0x934e3f)
    m.box(0,.648,-1.17,2.814,1.73,.14,0x303a38)
    m.wall(0,.791,-1.094,2.671,1.362,0x708482,Skin.glass,10,5,.818)
    m.box(0,2.581,-.61,gap,.084,1.311,dado)
    for(const s of sides)m.box(s*gap*.5,0,-.589,.085,2.697,1.273,plaster)
  }
  line(4,3*w,(x,i)=>{
    if(i===1&&open)m.at(-w,.017,.147,-2.073,()=>m.at(w/2,0,0,0,()=>galleryLeaf(m,w)))
    else m.at(x,0,.057,0,()=>galleryLeaf(m,w))
  })
  m.box(0,2.573,.151,gap+.037,.068,.338,limestone)
  for(const s of sides)quadrant(m,gap*s/2,2.583,-s,.306,true)
}

function balcony(m:Model){
  m.box(0,-.255,depth/2,span,.242,depth,cement,Skin.render)
  m.box(0,-.126,depth-.055,span,.142,.149,0x9e9482,Skin.washed)
  m.slab(0,.002,depth/2,span,depth,0x9b8b7f,Skin.paving)
  for(const y of [.496,.967])m.box(0,y,depth-.062,span,.055,.057,0xb4937f,Skin.metal)
  line(13,span-.133,x=>m.box(x,.008,depth-.076,.053,1.021,.058,0xccc7b6))
  m.at(0,3.118,0,0,()=>tiledSlope(m,(t,u)=>[u*(westHall-.018),
    .436*t,depth+.137-(depth+.113)*t],[0,.271,.517,1],0x388481,18,highlight))
  m.box(0,2.641,.286,span,.201,.542,cement,Skin.render,.781)
  parapet(m,0,deck,.059,span)
  for(const s of sides)for(const y of [lower,0])
    gymWindow(m,s*13.676,y+.074,.027,1.636,2.481,2,'door')
}

export function gymArcade(m:Model){
  m.at(0,0,-west,Math.PI,()=>{
    m.box(0,lower-.392,-.396,span,-lower+.327,.792,plaster,Skin.render,.827)
    m.box(0,2.604,-.421,span,.918,.842,plaster,Skin.render)
    for(const s of sides){
      const x=(westHall+gap/2)/2
      m.box(s*x,-.219,-.404,westHall-gap/2,2.921,.808,plaster,Skin.render)
    }
    line(5,pitch*4,(x,i)=>m.at(x,0,0,0,()=>{
      galleryOpening(m,i===2)
      lowerWindow(m,i===2)
    }))
    line(6,pitch*5,x=>{
      m.box(x,lower,.094,.818,3.183,.334,plaster,Skin.render,.798)
      m.box(x,-.137,.087,.845,2.943,.357,plaster,Skin.render,.813)
      beam(m,x)
      m.box(x,2.583,.201,.32,.272,.552,cap)
      for(const s of sides)m.box(x+s*.236,2.618,.199,.223,.213,.474,limestone)
      m.detail(()=>{
        const p:V3=[x,2.627,.573]
        const q:V3[]=[[x-.119,2.429,.432],[x+.119,2.429,.432],[x+.119,2.801,.432],[x-.119,2.801,.432]]
        m.box(x,2.429,.32,.239,.276,.225,cap)
        for(let i=0;i<4;i++)m.tri(q[i],q[(i+1)%4],p,[highlight,cement,limestone,dado][i])
      })
    })
    balcony(m)
  })
}
