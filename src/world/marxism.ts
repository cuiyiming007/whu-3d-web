import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { line, sides } from './details.ts'
import { casements } from './heritage.ts'
import { condenser } from './campusFittings.ts'
import { periodRoof } from './heritageRoof.ts'
import type { Context } from './collegeParts.ts'
import { westDoor } from './marxismDoor.ts'
import { facade, row, wallDepth as inset, plaster, paint, type Light } from './marxismWindows.ts'
import { flanks, hallFront, hallL, hallR, hallRear, innerRoom,
  hallBays, highEave as high, lowEave as low, hallRise, vents } from './marxismPlan.ts'

const ivory=0xe9e0c9,shadow=0xb9ac95
const cap=0xf1e9d6,tile=0x696459
// Cut the seven openings in the square insert once. Each insert is then
// recessed into the wall, with a short return to the back of the vent.
const panel=[[-.457,-.413],[.457,-.413],[.457,.413],[-.457,.413]].map(([x,y])=>new Vector2(x,y))
const holes=Array.from({length:7},(_,i)=>{
  const u=i===6?0:.309*Math.sin(i*Math.PI/3)
  const v=i===6?0:.287*Math.cos(i*Math.PI/3)
  const r=i===6?.141:.119
  return Array.from({length:8},(_,j)=>new Vector2(
    u+r*Math.cos(j*Math.PI/4),v+r*Math.sin(j*Math.PI/4)))
})
const faces=ShapeUtils.triangulateShape(panel,holes)
const corners=panel.concat(...holes)
const place=({x,y}:Vector2,z=.053):V3=>[x,y,z]
function rosette(m:Model){
  const rim=0xfff2dc
  m.wall(0,-.403,-.143,.897,.806,0x28241d)
  for(const [i,j,k] of faces)m.tri(place(corners[i]),place(corners[j]),place(corners[k]),rim)
  for(const loop of [panel,...holes])for(const [i,p] of loop.entries()){
    const q=loop[(i+1)%loop.length]
    const [back,c]=loop===panel?[-.009,rim]:[-.144,0x584432]
    m.quad(place(p),place(q),place(q,back),place(p,back),c)
  }
}

function centralHall(m:Model) {
  const w=hallR-hallL,d=hallFront-hallRear
  m.at((hallL+hallR)/2,0,(hallFront+hallRear)/2,0,()=>{
    m.box(0,-.977,0,w-2*inset,high+.719,d-2*inset,plaster,Skin.lime,.829)
    m.box(0,-.976,0,w+.286,1.751,d+.284,shadow,Skin.granite)
    m.box(0,.745,0,w+.359,.167,d+.356,ivory)
    m.box(0,high-.617,0,w+.317,.342,d+.371,ivory)
    m.box(0,high-.427,0,w+.527,.192,d+.539,cap)
    m.box(0,11.446,0,w+.423,.154,d+.463,cap)
    m.box(0,11.593,0,w+.659,.096,d+.693,0xf1e9d5)
    for(const s of sides){
      m.at(0,0,s*d/2,s>0?0:Math.PI,()=>{
        // Work from the corner alongside the west door. There is room
        // for the rosettes and a blank bay past the last window.
        const lights:Light[]=[]
        const {first,spacing,count}=hallBays
        const end=s*(first-(hallL+hallR)/2)
        for(let i=0;i<count;i++){
          const x=end-i*spacing*s
          row(lights,x,1.641,0,4)
          if(i!==0)m.box(x+spacing*s/2,.887,.023,.314,10.565,.067,plaster,Skin.render)
        }
        const flowers:Light[]=[]
        for(const t of sides)for(const y of vents){
          const x=t*(w*.5-1.793)
          flowers.push([x,y-.397,.878,.794])
          m.at(x,y,0,0,()=>rosette(m))
        }
        facade(m,w,high-.32,lights,flowers)
        for(const [bay,h] of [[1,11.715],[2,7.994],[7,4.043]])
          condenser(m,end-s*spacing*bay-.267,h)
      })
      m.at(w*.5*s,0,0,s*Math.PI/2,()=>{
        const lights:Light[]=[]
        for(const z of [19.312,15.721,12.13])row(lights,s*((hallRear+hallFront)/2-z),1.596,3,4)
        facade(m,d,high-.32,lights)
      })
    }
    // The ridge and both rakes are pale. Only the field of the roof is grey.
    m.at(0,high,0,0,()=>periodRoof(m,w+2.247,d+2.499,hallRise,
      {gable:'plain',cut:.269,flat:true,color:tile,lift:.369,vented:true}))
  })
}

function flatWings(m:Model){
  for(const [i,{x,w,b,z}] of flanks.entries()){
    const s=i?1:-1,d=z-b
    m.at(x,0,(z+b)/2,0,()=>{
      m.box(0,-1.118,0,w-2*inset,low+.541,d-2*inset,plaster,Skin.lime,.796)
      m.box(0,-.773,0,w+.175,1.409,d+.177,shadow,Skin.granite)
      m.box(0,low-.786,0,w+.631,.303,d+.579,ivory)
      m.box(0,low-.555,0,w+.739,.107,d+.661,cap)
      m.slab(0,low-.441,0,w-.251,d-.323,0x656c59,Skin.paving)
      for(const t of sides){
        m.at(w*t/2,0,0,t*Math.PI/2,()=>{
          const lo=t===s?b+2.168:b+2.016,end=t===s?z-2.279:hallRear-1.947
          const n=Math.round((end-lo)/3.69)+1
          const lights:Light[]=[]
          line(n,end-lo,(u,k)=>{
            const v=-t*(u+(end+lo-z-b)/2)
            row(lights,v,1.626)
            if((k+i)%4===1)condenser(m,v,4.21)
          })
          facade(m,d,low-.622,lights)
          parapet(m,d)
        })
        m.at(0,0,t*d/2,t<0?Math.PI:0,()=>{
          const lights:Light[]=[]
          if(i===1&&t>0){
            westDoor(m,lights,x)
            for(const u of [3.131,5.644])row(lights,u,1.437)
          }else line(4,w-5.096,u=>row(lights,u,1.761))
          facade(m,w,low-.622,lights)
          parapet(m,w)
        })
      }
      line(i?4:1,d*.619,v=>{
        const y=low-.446
        m.box(0,y,v,1.257,.521,1.091,0x959588,Skin.grille)
        m.box(0,y+.522,v,1.405,.141,1.273,0xb3b2a1)
      })
    })
  }
}
function parapet(m:Model,w:number){
  const n=Math.round(w/1.726)
  m.box(0,low-.497,-.097,w,.611,.233,0xdfd7c5,Skin.lime)
  line(n+1,w-.131,x=>m.box(x,low-.454,-.096,.161,.687,.451,cap))
  m.box(0,low+.166,-.087,w+.207,.089,.326,0xd3ccba)
}

function annex(m:Model){
  // The low block across the courtyard is mapped independently.
  m.polygon(innerRoom,4.363,0x99988f,Skin.paving)
  for(const [i,[l,n]] of innerRoom.entries()){
    const [r,s]=innerRoom[(i+1)%innerRoom.length],w=Math.hypot(r-l,s-n)
    m.at((l+r)/2,0,(s+n)/2,Math.atan2(n-s,r-l),()=>{
      m.wall(0,-.729,0,w,5.103,0xd3cbb8,Skin.render,w,5.103,.742)
      m.box(0,4.287,-.06,w+.136,.31,.207,ivory)
      if(w>5)line(Math.floor(w/3.116),w-3.396,x=>casements(m,x,1.237,.021,1.761,2.211,2,paint,0x495b61))
    })
  }
}

export function marxism({m}:Context){
  centralHall(m)
  flatWings(m)
  annex(m)
}
