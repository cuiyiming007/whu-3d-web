import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin, unit } from './mesh.ts'
import { sides, line } from './details.ts'
import { pressedEave } from './villaTiles.ts'
import { TAU, type V2, type V3 } from './math.ts'

export const lime=0xeee6d9,plinth=0xd7cdbc,red=0x98382c,oxblood=0x742722
export const glass=0x3c4549,shade=0x554238
const tile=0x686765,edge=0x792825,soffit=0xe3ded2

/** Tiled slopes with a boxed soffit. A zero setback gives a gable,
 * a positive setback a hip. Arguments run along the ridge, left to right. */
export function houseRoof(m:Model,w:number,d:number,y:number,h:number,e:number,start:number,end:number,join=false,light?:'west'|'front'|'round'){
  const a=w/2+e,b=d/2+e,l=-a+start,r=a-end
  const length=Math.hypot(b,h)
  const surface=(x0:number,x1:number,x2:number,x3:number,run:number)=>{
    const i=m.index(),n=unit(0,run,h),dy=Math.hypot(run,h)
    m.vertex([x0,0,run],n,0x595759,Skin.pressedTile,x0,0)
    m.vertex([x1,0,run],n,0x595759,Skin.pressedTile,x1,0)
    m.vertex([x2,h,0],n,tile,Skin.pressedTile,x2,dy)
    m.face(i,i+1,i+2)
    if(x3<x2){
      m.vertex([x3,h,0],n,tile,Skin.pressedTile,x3,dy)
      m.face(i,i+2,i+3)
    }
    m.box(0,-.253,run-.117,x1-x0,.248,.247,edge)
    if(light||start>2.7)m.at(0,0,run,0,()=>pressedEave(m,x1-x0,h/run,tile))
    m.box(0,-.062,run-.045,x1-x0+.033,.076,.179,0x534e4d)
    m.detail(()=>m.box(0,-.225,run+.016,x1-x0,.039,.026,0xa54539))
  }
  m.at(0,y,0,0,()=>{
    const left=start>0||join?-a+.024:-a+e+.018,right=end>0?a-.024:a-e-.018
    m.box((left+right)*.5,-.318,0,right-left,.275,2*b-.041,soffit,Skin.render)
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>surface(-a,a,s>0?r:-l,s>0?l:-r,b))
      const cut=s>0?end:start
      if(cut>0){
        m.at(s*(a-cut),0,0,s*Math.PI/2,()=>{
          surface(-b,b,0,0,cut)
          for(const t of sides)m.beam([t*b,.032,cut],[0,h+.043,0],.082,0x79736d)
        })
        continue
      }
      if(s<0&&join)continue
      m.at(s*a,0,0,s*Math.PI/2,()=>{
        // Close the triangle behind the overhang. The red bargeboard and
        // pale tongue-and-groove ceiling continue down to both returns.
        const opening=light&&(s>0?light!=='west':light==='west')
        m.at(0,0,-e,0,()=>gable(m,b-e,h*e/b-.104,h-.092,opening?light:undefined))
        for(const q of sides){
          const pt=(u:number,dy:number,z:number):V3=>[q*b*u,h*(1-u)+dy,z]
          m.quad(pt(1,0,.022),pt(0,0,.022),pt(0,-.203,.022),pt(1,-.203,.022),red,Skin.lacquer)
          m.quad(pt(1,-.207,.026),pt(0,-.207,.026),pt(0,-.207,-e-.11),pt(1,-.207,-e-.11),soffit,Skin.panel,length,e)
          m.quad(pt(1,.077,.034),pt(0,.077,.034),pt(0,-.036,.034),pt(1,-.036,.034),plinth,Skin.render)
          m.box(q*(b-.34),-.261,-.311,.689,.136,.689,soffit)
          m.detail(()=>line(Math.round(length*7),.913,t=>{
            const u=t+.499
            m.beam(pt(u,-.211,0),pt(u,-.211,-e),.006,0xbfbaac,4)
          }))
        }
      })
    }
    m.beam([l-.046,h+.032,0],[r+.046,h+.032,0],.091,0x777371,7)
    m.detail(()=>line(Math.max(2,Math.round((r-l)/.519)),r-l,t=>
      m.beam([t-.021,h+.032,0],[t+.021,h+.032,0],.104,0x777171,7)))
  })
}

// The reveal goes back into the white render. Stop the solid wall behind
// the rebates and build the jambs, head and sill from the measured openings.
type Opening=[x:number,width:number,y:number,h:number,n?:number]
export function windows(m:Model,l:number,r:number,b:number,f:number,y:number,top:number,lights:Opening[],guard=false){
  const depth=.248
  const strip=(a:number,k:number,z:number,t:number)=>{
    if(k>a)m.box((k+a)/2,z,f-depth/2,k-a,t-z,depth,lime,Skin.render,.873,true)
  }
  m.box((r+l)/2,y,(f+b-depth)/2,r-l,top-y,f-b-depth,lime,Skin.render,.822,true)
  let a=l
  for(const [x,w,base,h,count=4] of lights){
    const left=x-w/2-.021,right=x+w/2+.021
    strip(a,left,y,top)
    strip(left,right,y,base)
    strip(left,right,base+h,top)
    m.slab(x,base+h,f-depth/2,w+.042,depth,0xd0c5b9,Skin.render)
    m.box(x,base-.091,f-.049,w+.304,.094,.383,0xe6ded2,Skin.render)
    m.box(x,base-.112,f+.046,w+.292,.039,.171,0xb6a99a,Skin.render)
    if(guard)guardSash(m,x,f-.164,w,base,h)
    else sash(m,x,f-.204,w,base,h,count,true)
    a=right
  }
  strip(a,r,y,top)
}

// Four lower casements, each divided by thin iron bars. The fanlights
// above them form two broad frames, with a finer three-by-two grid.
function guardSash(m:Model,x:number,z:number,w:number,y:number,h:number){
  const bar=h*.659
  m.wall(x,y,z+.017,w+.042,h,0x4b2920)
  m.wall(x,y+.014,z+.033,w,h-.028,oxblood)
  const lower=y+.052,upper=y+bar+.033
  m.wall(x,lower,z+.041,w-.099,bar-.082,0x788582,Skin.glass,4,1,.78)
  m.wall(x,upper,z+.041,w-.082,h-bar-.074,0x5f706f,Skin.glass,2,1,.85)
  m.detail(()=>{
    const iron=0x3c3230
    for(const [v,len,count] of [[lower,bar-.082,5],[upper,h-bar-.074,2]]){
      line(count-1,len*(count-2)/count,t=>m.box(x,v+len/2+t,z+.055,w-.085,.012,.017,iron))
    }
    for(const sign of sides){
      const wing=x+sign*(w-.086)*.25
      for(const i of sides)m.box(wing+i*(w-.086)/12,upper,z+.055,.012,h-bar-.077,.017,iron)
    }
    line(5,w-.043,(u,i)=>{
      const height=i%2===0?h:bar
      m.box(x+u,y+.006,z+.062,i%2?.074:i===2?.066:.047,height-.012,.091,red)
      if(i%2)m.wall(x+u,y+.021,z+.109,.011,bar-.04,0x4d281e)
    })
    m.box(x,y+bar-.032,z+.06,w,.066,.087,red)
    m.box(x,y+.008,z+.059,w,.044,.084,red)
    m.box(x,y+h-.032,z+.061,w,.028,.085,oxblood)
  })
}

// A row of top lights, with six narrow panes below each one. Rails and
// projecting beads follow the wood instead of the reflection in the glass.
export function sash(m:Model,x:number,z:number,w:number,y=1.534,h=2.062,n=4,inset=false){
  const bar=h*.739,pitch=(w-.108)/n
  m.wall(x,y+.001,z+.013,w+.042,h-.002,0x553730)
  m.wall(x,y+.012,z+.029,w,h-.024,red)
  for(const dy of [0,bar]){
    const a=y+dy+(dy?.054:.086),b=dy?h-bar-.123:bar-.139,count=dy?2:6
    m.wall(x,a,z+.046,w-.166,b,glass,Skin.glass,n,count,.687)
    m.detail(()=>{
      line(count-1,b*(1-2/count),t=>m.box(x,a+b*.5+t,z+.067,w-.146,.028,.034,oxblood))
      for(const h of [a-.008,a+b+.01])m.box(x,h,z+.077,w-.127,.024,.027,0xb34938)
    })
  }
  m.detail(()=>{
    if(!inset)m.box(x,y-.091,z+.076,w+.284,.093,.234,plinth,Skin.render)
    line(n+1,pitch*n,(u,i)=>{
      m.box(x+u,y+.01,z+.062,.094,h-.024,.089,red)
      if(i&&i<n)m.wall(x+u,y+.023,z+.108,.014,h-.046,0x6f271e)
    })
    m.box(x,y+bar-.055,z+.075,w,.11,.086,red)
    m.box(x,y+bar-.018,z+.118,w,.026,.018,0xa84435)
  })
}

// A true opening through the gable, above the horizontal soffit.
function gable(m:Model,a:number,y:number,h:number,light?:'west'|'front'|'round'){
  const profile:V2[]=[[-a,-.378],[a,-.378],[a,y],[0,h],[-a,y]]
  const round=light==='round',west=light==='west'
  const w=west?.243:.258,b=west?-.003:.12,d=west?.598:.644
  const ring=(i:number,r:number):V2=>[r*Math.cos(i*TAU/28),.303+r*Math.sin(i*TAU/28)]
  const hole:V2[]=!light?[]:round?Array.from({length:28},(_,i)=>ring(i,.276)):
    [[-w,b],[w,b],[w,b+d],[-w,b+d]]
  const vec=([u,v]:V2)=>new Vector2(u,v),all=profile.concat(hole)
  const point=(p:V2,z=0):V3=>[...p,z]
  for(const [i,j,k] of ShapeUtils.triangulateShape(profile.map(vec),hole.length?[hole.map(vec)]:[]))
    m.tri(point(all[i]),point(all[j]),point(all[k]),lime,Skin.render)
  if(!light)return
  const depth=round?.235:.199
  for(let i=0;i<hole.length;i++){
    const p=hole[i],q=hole[(i+1)%hole.length]
    m.quad(point(p),point(q),point(q,-depth),point(p,-depth),0xcfc5b7,Skin.render)
    if(round){
      m.quad(point(p,.041),point(p),point(q),point(q,.041),0xc4bcae)
      m.quad(point(p,.041),point(ring(i,.343),.041),point(ring(i+1,.343),.041),point(q,.041),plinth)
      m.quad(point(ring(i,.343),.041),point(ring(i,.343)),point(ring(i+1,.343)),point(ring(i+1,.343),.041),lime)
      m.tri([0,.303,-depth],point(p,-depth),point(q,-depth),0x493a34)
    }
  }
  if(round)return
  m.wall(0,b,-depth,w*2+.003,d,shade,Skin.louver)
  m.detail(()=>line(7,d-.071,t=>{
    const y=b+.493*d+t
    m.quad([-w,y-.029,-.087],[w,y-.029,-.087],[w,y+.031,-.165],[-w,y+.031,-.165],oxblood)
    m.wall(0,y-.046,-.086,2*w,.018,0xad4941)
  }))
}

export function air(m:Model,x:number,z:number){
  m.wall(x,.261,z+.03,.327,.206,0xa49a8a)
  m.wall(x,.283,z+.042,.262,.166,0x483833,Skin.grille,3,2)
}
