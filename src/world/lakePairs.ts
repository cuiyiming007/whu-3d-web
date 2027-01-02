import type { Block } from './contextPlan.ts'
import { line, sides } from './details.ts'
import { stairBays } from './lakeDormPlan.ts'
import { highestGround } from './hillsideWalls.ts'
import { Model, Skin } from './mesh.ts'

type Edge=Block['edges'][number]
const greyBar=0x737579,white=0xdddcd7,sill=0xc2c3c0,glass=0x576976,pink=0xc6766b,iron=0x686460

function clear(b:Block,e:Edge,x:number,w:number,y:number){
  return y>highestGround(b,e,x,w*.5)+.143&&
    !b.entries.some(d=>d.wall===e&&Math.abs(d.center-x)<(d.width+w)/2+.197&&y<d.sill+3.452)
}

function light(m:Model,x:number,y:number,z:number,w:number,n:number){
  m.wall(x,y-.082,z,w+.144,1.901,0xf2f0e7)
  m.wall(x,y,z+.023,w,1.736,glass,Skin.glass,n,1)
  m.detail(()=>{
    m.wall(x,y+1.271,z+.028,w,.072,white)
    m.box(x,y-.096,z+.053,w+.131,.127,.202,sill)
  })
}

function air(m:Model,x:number,y:number,z:number){
  m.box(x,y-.111,z,.943,.135,.593,iron)
  m.box(x,y,z,.816,.638,.441,white)
  m.wall(x,y+.029,z+.229,.763,.569,0xc8c6c2,Skin.compressor,1,1)
}

/** The block overlooking the construction site of No. 14. Two adjacent
 * rooms share a projecting white surround. The cheek faces are pierced
 * by smaller windows alternating with the recessed wide panes. */
export function secondWall(m:Model,b:Block,e:Edge){
  const {width:w}=e,h=b.h-b.y
  m.wall(0,b.y,0,w,h+.51,white,Skin.smallSlip,w,h+.51,.865)
  const end=w<23
  if(end){
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch+1.104
      if(clear(b,e,1.602,1.329,y))light(m,1.602,y,.036,1.329,2)
    }
    return
  }
  const n=12,p=(w-.621)/n
  line(n,(n-1)*p,(x,i)=>{
    const s=i%2?1:-1
    const u=x+s*p*.329,v=x-s*p*.191
    const offset=b.doors.some(d=>d.wall===e&&Math.abs(d.center-u)<d.width*.5+p*.162)?.976*b.pitch:0
    m.box(u,b.y+offset,.166,p*.324,h-offset,.422,white,Skin.smallSlip)
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch
      if(clear(b,e,v,p*.612,y+.964)){
        light(m,v,y+.964,.039,p*.57,2)
        m.box(v,y+.901,.089,p*.593,.083,.241,sill)
        m.detail(()=>{
          // The brackets point away from the drain between two rooms.
          air(m,v+s*p*.193,y+.292,.269)
          if(j<2)line(15,p*.553,x=>m.wall(v+x,y+.961,.197,.024,1.721,greyBar))
          if(i%2===0)m.box(x+p*.5,y+.078,.224,.104,b.pitch,.177,white)
        })
      }
      if(clear(b,e,u,.737,y+1.28)){
        m.wall(u,y+1.214,.385,.767,1.444,0xf3efe6)
        m.wall(u,y+1.28,.393,.622,1.307,glass,Skin.glass,1,1)
        m.detail(()=>m.wall(u,y+2.138,.405,.62,.043,white))
      }
    }
  })
  for(let j=1;j<b.floors;j++){
    const y=b.y+j*b.pitch
    m.box(0,y-.096,.224,w,j===1?.249:.147,.525,white,Skin.smallSlip)
    m.detail(()=>m.wall(0,y-.107,.493,w,.034,sill))
  }
  m.box(0,b.y-.071,.224,w,.12,.546,white)
  m.box(0,b.h-.067,.253,w+.395,.423,.712,sill)
}

function endFace(m:Model,b:Block,e:Edge){
  const x=e.width*.084
  for(let j=0;j<b.floors;j++){
    const y=b.y+j*b.pitch
    m.wall(0,y+.289,.026,e.width,.076,sill)
    if(clear(b,e,x,1.318,y+1.048))light(m,x,y+1.048,.036,1.318,2)
  }
  m.detail(()=>m.box(x+1.13,b.y,.086,.088,b.h-b.y,.136,0x98978f))
}

// The arched head is set between two straight runs of the eaves.
// Double lights mark successive half landings. The last pair lights
// the return below the curve, just under the louvred attic.
function stair(m:Model,b:Block,e:Edge,x:number,w:number){
  const h=b.h-b.y,d=.238,s=w*.484
  m.box(x,b.y,d/2,w,h+.583,d+.027,white,Skin.render)
  for(let j=0;j<=b.floors;j++){
    const y=b.y+j*b.pitch
    for(const dy of [-.649,.586]){
      if(j===0&&dy<0||j===b.floors&&dy>0||!clear(b,e,x,w*.669,y+dy-.055))continue
      for(const k of sides){
        const u=x+k*w*.167
        m.wall(u,y+dy-.068,d+.022,w*.247,1.073,0xc9bfae)
        m.wall(u,y+dy,d+.041,w*.197,.914,glass,Skin.glass,1,1)
        m.detail(()=>{
          m.box(u,y+dy-.075,d+.039,w*.269,.09,.179,white)
          m.box(u,y+dy+.923,d+.069,w*.212,.037,.077,sill)
        })
      }
    }
    if(j>0&&j<b.floors)m.box(x,y-.961,d+.002,w,.023,.068,sill)
  }
  const t=(u:number)=>b.h+.198+1.089*(1-u*u)
  m.box(x,b.h+.51,-1.792,w,2.613,5.094,white,Skin.render)
  m.box(x,b.h+3.012,-1.62,w+.142,.184,5.147,sill)
  m.wall(x,b.h+1.117,.771,w-.396,1.347,0x453f3c,Skin.louver,w-.396,1.347)
  for(const k of sides)m.box(x+k*s,b.h+.242,.789,.229,3.218,.322,white)
  // The raised head springs from the two end posts and has a much
  // smaller central panel above the curve. Keep the soffit visible.
  for(let i=0;i<18;i++){
    const u=i/9-1,v=(i+1)/9-1
    const point=(a:number,y:number,z:number):[number,number,number]=>[x+a*s,t(a)+y,z]
    m.quad(point(u,0,1.041),point(v,0,1.041),point(v,.318,1.041),point(u,.318,1.041),white)
    m.quad(point(u,0,.169),point(v,0,.169),point(v,0,1.041),point(u,0,1.041),sill)
    m.quad(point(u,.318,1.041),point(v,.318,1.041),point(v,.318,.266),point(u,.318,.266),sill)
    m.detail(()=>m.beam(point(u,.337,1.05),point(v,.337,1.05),.037,white,5))
  }
  m.detail(()=>{
    m.box(x,b.h+1.411,1.067,.449,.673,.193,white)
    m.box(x,b.h+1.982,1.075,.516,.126,.217,sill)
    for(const k of sides)for(const y of [.106,.384,2.451])
      m.box(x+k*s,b.h+y,.851,.312,.148,.492,sill)
  })
}

/** Four adjacent pink half-bays in the site photographs belong to two
 * pairs of rooms. A narrow casement and a wide enclosed balcony form
 * one unit. Keep the top floor and the band below it continuous. */
export function pairedWall(m:Model,b:Block,e:Edge){
  const {width:w}=e,h=b.h-b.y
  const i=b.edges.indexOf(e)
  m.wall(0,b.y,0,w,h+.51,white,Skin.render,w,h+.51,.848)
  if(b.id==='103947045'&&i===2||b.id==='103947049'&&i===3||b.id==='953298296'&&i===1||w<11)return
  if(w<20)return endFace(m,b,e)
  const arch=stairBays(b.id,i,w)
  const link=b.id==='953298296'&&i===5?17.9:b.id==='306379145'&&i===1?9.531:0
  const len=w-link,dx=(i===5?-link:link)*.5
  const n=arch?.n??Math.max(4,Math.round((len-.743)/7.646)*2),p=arch?.p??(len-.743)/n
  if(arch)for(const s of sides)stair(m,b,e,dx+s*arch.a,2*arch.d)
  line(n,(n-1)*p,(u,k)=>{
    if(arch&&(k===1||k===n-2))return
    const s=arch&&k===0?1:arch&&k===n-1?-1:k%2?1:-1,x=u+dx
    const a=x+s*p*.312,v=x-s*p*.183
    const top=b.h-b.pitch+.651
    const apronZ=arch?.243:.022
    if(arch)m.box(x,b.y,.113,p-.009,h,.246,white,Skin.render)
    m.wall(a,b.y+.162,apronZ+.015,p*.369,top-b.y-.162,arch?0xda8173:pink,Skin.smallSlip)
    const D=p*.527
    for(let j=0;j<b.floors;j++){
      const y=b.y+j*b.pitch
      const sillHeight=y+(arch?1.334:1.139)
      if(clear(b,e,a,p*.276,sillHeight)){
        m.wall(a,sillHeight-.065,apronZ+.027,p*.31,1.462,0xf4e9d9)
        m.wall(a,sillHeight,apronZ+.043,p*.27,1.327,glass,Skin.glass,2,1)
      }
      if(!clear(b,e,v,D,y+.876))continue
      light(m,v,y+.876,apronZ+.016,D,2)
      m.box(v,y+(arch?.174:.561),apronZ+.065,p*.616,arch?.689:.31,.226,white,Skin.render)
      if(y+.312>highestGround(b,e,v,D*.5))
        m.detail(()=>air(m,v+s*D*.389,y+.531,apronZ+.267))
    }
    if(k%2===1&&k+1<n)m.detail(()=>m.box(x+p/2,b.y+.034,apronZ+.099,.083,h-.108,.164,0xe5d6c4))
  })
  const v=b.h-b.pitch+.519
  const front=arch?.367:.081
  if(!arch)m.box(dx,v,front,len,.238,.193,white)
  if(arch){
    for(const [x0,x1] of arch.spans){
      const x=dx+(x0+x1)/2,w=x1-x0
      m.box(x,b.h-.278,.631,w,.245,1.635,white,Skin.render)
      m.box(x,b.h-.281,1.441,w,.087,.118,sill)
      m.box(x,b.h-.047,1.423,w,.028,.116,white)
      m.box(x,v,front,w,.238,.193,white)
      m.box(x,v+.19,front,w,.516,.169,white,Skin.render)
    }
  }else m.box(dx,b.h-.348,.314,len,.293,.658,sill)
  m.detail(()=>{
    const bays=Math.ceil(len/1.218)
    line(bays,len-len/bays,u=>{
      const x=u+dx
      if(arch&&Math.abs(Math.abs(u)-arch.a)<p*.594)return
      const z=front+(arch?.096:.007)
      for(const s of sides)m.wall(x+s*.385,v+.274,z,.057,.334,sill)
      m.wall(x,v+.543,z+.007,.803,.07,sill)
      m.wall(x-.195,v+.333,z+.007,.382,.071,sill)
      if(arch)m.wall(x+.082,v+.281,z+.011,.057,.163,sill)
    })
  })
}
