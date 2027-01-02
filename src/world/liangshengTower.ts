import { Model, Skin, unit } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import { tower, stairCore, fascia, towerBay } from './liangshengPlan.ts'
import { pane, cap, edge, pearl, chalk, stone, tile } from './fengyuanWings.ts'
import { mark, emblem, goldName } from './liangshengName.ts'
import { condenser, officeWindow } from './campusFittings.ts'

export const name='武汉大学经济与管理学院'
export const en='Economics and Management School',under='of Wuhan University'
export const ink='#183651'

// The roundel reads E&M in the canopy and lecture hall photographs.
export function ems(m:Model,r:number){
  const edge=(i:number,z:number):V3=>[r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16),z]
  for(let i=0;i<32;i++){
    m.quad(edge(i,-.061),edge(i+1,-.061),edge(i+1,.052),edge(i,.052),0x203f65)
    m.tri([0,0,.052],edge(i,.052),edge(i+1,.052),0x1e3c64)
  }
  m.label(0,0,.067,r*2,r*2,'E&M','#20426a','transparent',undefined,emblem)
}

// The glazing is set between two narrower strips of cast glass brick.
// From the court the four opaque bands read only on the outer strips.
// The two centre lights carry straight through to the projecting sill.
export function spine(m:Model,top:number,w=6.596){
  const base=fascia+.718,clear=w-2.348,h=top-base
  const floors=Math.round((h-2.405)/towerBay),pitch=(h-2.405)/floors,rows=5*floors+6
  const rail=0x93a5a2
  m.wall(0,base-.074,.022,w+.097,h+.154,0x656d69)
  m.wall(0,base,.046,clear,h,0x236678,Skin.curtain,2,rows,.774)
  m.box(0,top+.017,.056,w+.391,.173,.234,pearl,Skin.longSlip)
  for(const s of sides){
    const x=(w+clear)*.25*s
    m.wall(x,base,.038,1.182,h,0x758595,Skin.glassBlock,6,Math.round(h/.193))
    m.box(s*(w*.5+.082),base-.165,.062,.17,h+.383,.212,edge,Skin.longSlip)
    for(let k=0;k<floors;k++){
      const y=base+2.497+k*pitch
      m.box(x,y,.063,1.178,.964,.13,pearl,Skin.longSlip)
    }
  }
  m.box(0,base-.116,.156,clear+.152,.125,.428,cap)
  m.detail(()=>{
    // The mullion at the centre is wider than the horizontal glazing bars.
    // Only the thin top-hung opening lights have a vertical divider.
    const unit=h/rows
    for(let k=0;k<rows;k++){
      const y=base+k*unit
      if(k%5===3){
        for(const s of sides){
          m.wall(s*clear/4,y,.072,clear*.5,unit,0x295060,Skin.glass,2,1)
          m.wall(s*clear/4,y,.088,.051,unit,rail)
        }
      }else if(k%5===0||k%5===4){
        m.wall(0,y,.057,clear,unit,k===0?0x163a48:0x2f666c,Skin.glass,2,1)
      }
      m.box(0,y,.113,clear,.05,.109,k%5===4?0x778d90:rail)
    }
    line(3,clear,x=>m.box(x,base,.11,.067,h,.153,rail))
    line(9,clear*.467,x=>m.wall(x-clear*.25,base+.043,.081,.031,.428,0x859391))
    m.wall(-clear*.25,base+.426,.083,clear*.488,.044,rail)
  })
}

// The blue skirt ends in a square ring. Through the open centre both
// the two crossing girders and the undersides of the slats are visible.
function sunshade(m:Model,w:number,rise:number){
  const r=w/2,length=Math.hypot(rise,r),q=.351,tip=r*(1-q)
  facade(m,w,w,()=>{
    const n=unit(0,r,rise)
    const k=m.index()
    for(const [x,t] of [[-r,0],[r,0],[tip,q],[-tip,q]])
      m.vertex([x,rise*t,-r*t],n,tile,Skin.roof,x,length*t)
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
    m.box(0,-.354,-.96,w,.353,1.987,edge,Skin.smallSlip)
    m.box(0,-.395,-.012,w,.077,.132,cap)
    m.box(0,-.032,0,w,.074,.103,shade(tile,.65))
    m.beam([-r,.034,0],[0,rise+.034,-r],.114,0x789dad,6)
    m.beam([-r+1.954,-.538,-1.954],[0,rise-.207,-r],.208,0xd5d4cb,6)
    m.beam([-tip,rise*q,-r*q],[tip,rise*q,-r*q],.116,tile)
    for(let i=-17;i<=17;i++){
      const x=i*tip/17.64,t=1-Math.abs(x/r)
      m.beam([x,rise*q,-r*q],[x,rise*t,-r*t],.097,tile,5)
    }
    m.detail(()=>{
      for(const t of [.536,.741]){
        const d=r*(1-t)
        m.beam([-d,rise*t-.101,-r*t],[d,rise*t-.101,-r*t],.069,0x274657)
      }
      line(42,2*r-.4,x=>{
        const t=Math.min(1-Math.abs(x/r),q)
        m.beam([x,.032,0],[x,rise*t+.032,-r*t],.036,0x507b8b,4)
      })
    })
  })
  m.at(0,0,0,Math.PI/4,()=>{
    const diag=(tower.w-1.159)*Math.SQRT2
    m.box(0,-.651,0,diag,.39,.325,chalk)
    m.box(0,-.65,0,.325,.384,diag,chalk)
  })
}

function westWindows(m:Model,side:number,h:number) {
  // Looking up from the forecourt, a wide and a narrow sash share each
  // level. The right jamb of the narrow recess is the edge of the tablet.
  const pier=side-4.138
  m.box(pier,fascia,.102,1.256,h-fascia-.126,.413,pearl,Skin.longSlip)
  m.box(side-1.107,fascia,.109,2.214,h-fascia-.119,.38,pearl,Skin.longSlip)
  m.box(side-2.861,h-4.913,.102,1.313,4.818,.381,pearl,Skin.longSlip)
  m.box(side-6.183,h-2.131,.071,3.17,2.083,.369,pearl,Skin.longSlip)
  for(let k=0;k<4;k++){
    const y=fascia+.886+k*towerBay
    for(const [x,w,n] of [[side-2.865,1.285,2],[side-6.177,2.825,4]]){
      officeWindow(m,x,y,w,2.264,n,k===2?0x4f8183:0x47717a,0xaea88d)
      m.box(x,y-.87,.091,w,.869,.315,pearl,Skin.longSlip)
      m.box(x,y+2.265,.098,w,.996,.311,pearl,Skin.longSlip)
      m.box(x,y+3.181,.103,w,.061,.33,cap)
      m.detail(()=>{
        for(const t of sides)m.wall(x+t*w*.334,y+.027,.073,w*.148,1.569,
          (k+t)%2?0x34798a:0x649eac,Skin.curtain,3,1)
      })
    }
  }
  m.at(0,0,.302,0,()=>goldName(m,side-1.077,17.878,3.211))
}

export function squareTower(m:Model){
  const {x,z,w,deck:h,eave,rise}=tower
  m.at(x,0,z,0,()=>{
    m.box(0,-2.115,0,w,h+2.146,w,pearl,Skin.longSlip,.803,true)
    m.box(0,-1.948,0,w+.041,fascia+1.959,w+.037,stone,Skin.granite)
    m.box(0,fascia-.244,0,w+.621,.237,w+.648,0x8a8172)
    m.box(0,h-.185,0,w+.218,.29,w+.218,cap)
    m.box(0,h+.091,0,w+.363,.105,w+.363,pearl)
    facade(m,w,w,(width,i)=>{
      // Four clear openings between five squared piers on each face.
      line(5,w-.783,u=>{
        m.box(u,h,-.363,.654,eave-h-.327,.721,pearl,Skin.longSlip)
        m.detail(()=>m.box(u,h+.182,-.024,.318,eave-h-.522,.082,chalk,Skin.longSlip))
      })
      m.box(0,eave-.891,-.382,w-.59,.593,.668,edge,Skin.longSlip)
      m.box(0,h+1.239,-.183,width-.546,.108,.094,0x374046)
      m.detail(()=>{
        m.box(0,h+.944,-.183,width-.546,.046,.075,0x45474a)
        line(48,width-.8,u=>m.wall(u,h+.189,-.186,.038,1.064,0x424547))
      })
      if(i%2===0){
        spine(m,h-1.811)
        const y=1.866
        officeWindow(m,0,y,6.504,3.287,7,0x366674,0xb2a589,.628)
        m.wall(0,4.41,.069,6.492,.056,0xaaa791)
        m.detail(()=>line(7,5.577,(x,j)=>{
          const tint=[0x39758a,0x316479,0x437477][j%3]
          m.wall(x-.11,y+.084,.071,.399,1.882,tint,Skin.curtain,4,1)
          m.box(x+.404,y,.088,.071,3.288,.109,0xb0a583)
        }))
        for(const s of sides)officeWindow(m,5.782*s,y,1.257,3.287,2,0x29505b,0xb2a589)
      }else if(i===3){
        westWindows(m,w/2,h)
      }else{
        for(let k=0;k<4;k++){
          for(let j=0;j<3;j++)pane(m,j*3.692-3.437,fascia+k*towerBay+.821,
            j===0?1.241:2.614,2.335)
        }
      }
      if(i===0){
        m.at(-5.898,h-2.681,.063,0,()=>ems(m,.851))
        for(let j=0;j<name.length;j++)m.at(-5.898,22.136-1.354*j,.011,0,
          ()=>mark(m,j,j===2?1.561:j===0||j===1?1.353:1.218))
        condenser(m,-5.782,1.088)
      }
    })
    // A low equipment room and the round tank stand behind the middle
    // railing. The gaps on both sides are open to the sky.
    m.box(-3.451,h+.137,-2.885,3.915,2.975,4.043,0x939a99,Skin.metal)
    m.at(-3.451,h,-.754,0,()=>{
      for(const s of sides)condenser(m,s*.954,.266,1,true)
    })
    m.column(3.243,h+.132,-1.934,2.424,3.515,0x707677,24)
    m.detail(()=>{
      for(const y of [.38,1.508,2.836,3.5])
        m.column(3.243,h+y,-1.934,2.472,.074,0x565e64,24)
      for(const s of sides)m.beam([3.243+s*1.53,h+.235,.025],
        [3.243+s*1.53,h+3.039,.025],.121,0x9ba7a0)
    })
    m.at(0,eave,0,0,()=>sunshade(m,w+3.774,rise))
  })
}

// In front of the east wing a second, shorter stair tower turns the
// corner. Three separate blocks of translucent masonry sit within
// recessed frames. The two narrow strips on either side are blue glass.
export function stair(m:Model){
  const {x,z,w,d,h}=stairCore
  m.at(x,0,z,0,()=>{
    m.box(0,-2.15,0,w,h+2.15,d,pearl,Skin.longSlip,.709,true)
    m.box(0,-2.012,0,w+.028,7.748,d+.031,stone,Skin.granite)
    m.box(0,h-.054,0,w+.194,.169,d+.19,cap)
    m.slab(0,h+.122,0,w-.365,d-.365,0x696b67)
    facade(m,w,d,(width,i)=>{
      if(i===1)return
      const light=width-1.364,b=light-1.935
      m.wall(0,1.102,.039,light+.128,14.616,0x524e46)
      for(const s of sides){
        m.box((width/2-.319)*s,0,.083,.672,5.737,.328,stone,Skin.granite)
        m.box((width/2-.319)*s,5.737,.081,.672,h-5.784,.332,pearl,Skin.longSlip)
      }
      for(let j=0;j<3;j++){
        const y=1.357+j*4.617
        m.wall(0,y,.063,light,4.117,0x175162,Skin.glass,3,2)
        m.wall(0,y,.093,b,4.117,0x879395,Skin.glassBlock,Math.round(b/.217),20)
        m.box(0,y+4.137,.108,light+.052,.469,.2,j===0?stone:chalk,Skin.longSlip)
        m.detail(()=>{
          for(const s of sides){
            m.box(s*(b/2+.06),y,.116,.147,4.194,.157,0xc5c2b6)
            m.box(s*(light/2-.064),y,.091,.107,4.226,.167,0x605b53)
          }
          m.wall(0,y+2.028,.139,light,.118,0x918f82)
          m.box(0,y-.078,.122,light+.045,.082,.194,cap)
        })
      }
      const a=h-2.082
      m.box(0,15.721,.047,light+.064,h-15.813,.388,pearl,Skin.longSlip)
      const ring=(r:number,z:number,col:number)=>
        m.quad([-r,a,z],[0,a-r,z],[r,a,z],[0,a+r,z],col)
      ring(.873,.246,0xb3ac9c)
      ring(.738,.252,0x18373c)
      ring(.594,.258,0x225567)
      for(const s of sides)for(const t of sides)
        m.beam([s*.744,a,.276],[0,a+.744*t,.276],.079,0x89867c,5)
    })
  })
}
