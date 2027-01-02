import { Model, Skin } from './mesh.ts'
import type { Relief } from './terrain.ts'
import { pave } from './pavement.ts'
import { planting } from './planting.ts'
import { aisle, east, firstBay, passage, urban, urbanBase, wing } from './urbanPlan.ts'
import { brace, brick, concrete, edge, lights, rail } from './urbanParts.ts'
import { rearStudios } from './urbanNorth.ts'
import { studios } from './urbanFront.ts'
import { urbanRoof } from './urbanRoof.ts'

function galleries(m:Model){
  const x=(wing+firstBay)/2,w=firstBay-wing
  // Leave the street at grade open. Three outdoor upper galleries face
  // both the camphor tree in the court and the road behind the studios.
  for(let i=1;i<=4;i++){
    const y=i*3.834
    m.box(x,y-.377,-7.382,w+.07,.378,7.805,concrete,Skin.panel)
    if(i===4){
      m.box(x,y,-7.39,w+.197,.149,8.031,edge)
      m.slab(x,y+.156,-7.71,w-.471,6.173,0x858d57,Skin.lawn)
    }else{
      m.box(x,y,-7.77,w,.998,.205,brick,Skin.bond)
      for(const j of [-1,1])m.at(x,y,-7.382,j===1?0:Math.PI,()=>{
        rail(m,0,0,3.831,w-.164,true)
        lights(m,0,1.023,1.098,w-.462,2.387,12)
      })
    }
  }
  for(const u of [wing+.263,firstBay-.279])for(const v of [-10.679,-4.014])
    m.box(u,-2.08,v,.609,17.416,.647,edge,Skin.panel,.814,true)
  for(const s of [-1,1]){
    const x=s===-1?wing:firstBay
    m.at(x,0,1.644,-s*Math.PI/2,()=>{
      m.box(0,-2.66,-.264,10.551,18.025,.519,brick,Skin.bond,.809,true)
      lights(m,-s*1.684,.26,.068,5.327,3.99,5)
      m.box(-s*1.137,4.375,.496,7.847,.291,1.284,edge)
      for(const h of [6,10.5]){
        lights(m,0,h+.615,.089,8.956,3.245,7)
        m.box(0,h-.382,.087,10.604,.417,.575,concrete)
      }
    })
  }
  // Brick return beside the ramp. The school name is read towards the
  // courtyard from the north, on the left wall of the passage.
  const side=passage+aisle+.184
  m.box((side+firstBay)*.5,-2.65,-8.058,firstBay-side,6.131,3.746,brick,Skin.bond,.73)
  m.at(side,-.063,-8.301,-Math.PI/2,()=>{
    m.box(0,.56,.067,3.623,.934,.074,0x3c4140,Skin.metal)
    m.label(0,1.071,.115,3.537,.629,'武汉大学城市设计学院','#e6dfc8','transparent')
    m.label(0,.731,.12,3.284,.194,'SCHOOL OF URBAN DESIGN','#d6ccb7','transparent')
  })
  m.at(-25.42,0,1.352,Math.PI/2,()=>{
    brace(m,-6.115,-1.25,-3.448,7.011,2.989,.431,.421)
  })
}

function court(m:Model,r:Relief){
  const world=(u:number,v:number)=>urban.world(u,v)
  const rect=(a:number,b:number,z:number,t:number)=>[world(a,z),world(a,t),world(b,t),world(b,z)]
  pave(m,r,rect(-69.43,-24.663,7.72,16.597),.056,0xb2a292,Skin.paving)
  pave(m,r,rect(-26.665,13.848,-6.122,16.682),.081,0xb68368,Skin.bond)
  pave(m,r,rect(-23.374,-15.102,-14.445,-4.669),.069,0xbf8164,Skin.bond)
  pave(m,r,rect(passage-aisle,passage+aisle,-14.641,24.951),.112,0xc9977a,Skin.bond)
  pave(m,r,rect(13.187,east+3.371,6.54,14.682),.064,0xb4ab9c,Skin.paving)
  pave(m,r,rect(east-1.16,east+5.464,-11.096,13.894),.078,0xb59782,Skin.paving)
  pave(m,r,rect(-31.756,10.691,16.624,23.756),.043,0xb8ac9b,Skin.plaza)
  pave(m,r,rect(-70.12,firstBay,-12.296,-10.027),.086,0xb8a999,Skin.paving)
  planting(m,r,rect(-16.542,-10.433,9.867,15.794),.899,0x667d43,0x9c6450)
  planting(m,r,rect(-28.637,-22.184,12.707,16.404),.745,0x637944,0x99614b)
  m.detail(()=>{
    const shrub=(u:number,v:number,d:number)=>{
      const [x,z]=world(u,v)
      m.ellipsoid(x,r.meshHeight(x,z)+1.049,z,d,d*.978,d*.936,0x648342,8,4,false,Skin.foliage)
    }
    for(let i=0;i<5;i++){
      shrub(-15.682+i*1.126,13.145,1.078+.135*(i%2))
      shrub(-27.793+i*1.179,14.283,.857+.166*(i%3))
    }
  })
  // Bonded side walls have a sloping coping on the approach. Each piece
  // follows both ends of the terrain strip, including the first riser.
  for(const s of [-1,1]){
    const u=passage+s*(aisle+.167),a=u-.145,b=u+.145
    const start=-11.923,finish=s===1?12.211:11.83,n=22
    const corner=(x:number,i:number,h:number):[number,number,number]=>{
      const [l,z]=world(x,start+(finish-start)*i/n)
      return [l,r.meshHeight(l,z)+h,z]
    }
    for(let i=0;i<n;i++){
      const h=s===1&&i<5?1.42:.924
      m.quad(corner(b,i+1,-.065),corner(b,i,-.065),corner(b,i,h),corner(b,i+1,h),brick,Skin.bond,1.1,h)
      m.quad(corner(a,i,-.065),corner(a,i+1,-.065),corner(a,i+1,h),corner(a,i,h),brick,Skin.bond,1.1,h)
      m.quad(corner(a,i+1,h),corner(b,i+1,h),corner(b,i,h),corner(a,i,h),0xb9775a,Skin.bond,.275,1.132)
    }
    const end=(i:number,l:number,r:number,lo:number,hi:number)=>
      m.quad(corner(l,i,lo),corner(r,i,lo),corner(r,i,hi),corner(l,i,hi),brick,Skin.bond,.29,hi-lo)
    end(0,b,a,-.065,s===1?1.42:.924)
    if(s===1)end(5,a,b,.924,1.42)
    end(n,a,b,-.065,.924)
  }
}

export function urbanSchool(m:Model,r:Relief){
  m.at(urban.x,urbanBase,urban.z,urban.yaw,()=>{
    studios(m)
    rearStudios(m)
    galleries(m)
    urbanRoof(m)
  })
  court(m,r)
}
