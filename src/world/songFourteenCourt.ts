import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'
import { front, inner, outer, end, laneEdge, song14, ground14, path14, plaza14, plazaZ, lobby14,
  frontStep, tread14, steps14, riser14, wander } from './songFourteenPlan.ts'

const stone=0xc1bfb9,white=0xdedbd3,steel=0x545551,apron=0xb5b3ae

function court(m:Model){
  m.box(0,-.451,0,58.64,.533,18.74,0xa8a7a6,Skin.plaza)
  line(6,40.88,x=>m.at(x,0,0,0,()=>{
    m.slab(0,.098,0,8.103,15.691,0xc67052,Skin.court)
    for(const s of sides){
      m.slab(0,.109,6.7*s,6.14,.048,white)
      m.slab(s*3.05,.109,0,.048,13.426,white)
      m.box(s*3.1,.098,0,.074,1.551,.076,steel)
    }
    m.box(0,1.611,0,6.21,.052,.061,white)
    m.wall(0,.892,0,6.169,.028,steel)
    m.detail(()=>{
      line(37,5.996,x=>m.wall(x,.901,.007,.013,.718,steel))
      for(let j=1;j<=5;j++)m.wall(0,.904+j*.118,.012,6.158,.011,steel)
      for(const s of sides){
        for(const z of [1.98,5.94])m.slab(0,.108,s*z,6.14,.046,white)
        m.slab(0,.107,s*4.34,.047,4.72,white)
        m.slab(2.59*s,.109,0,.044,13.319,white)
      }
    })
  }))
}

function forecourt(m:Model){
  // A low curb wraps the turf, with just one sinuous crossing in each bed.
  const path=(l:number,r:number,a:number,b:number)=>
    m.box((l+r)/2,-.13,(a+b)/2,r-l,.13+path14,b-a,stone,Skin.paving)
  path(-inner,inner,front,3.34)
  path(-inner,inner,19.966,21.514)
  path(-4.46,4.46,3.34,19.966)
  m.slab(0,path14+.011,11.653,5.894,17.481,0xaea9a4,Skin.paving)
  for(const s of sides){
    path(s<0?-inner:31.94,s<0?-31.94:inner,3.34,19.966)
    m.slab(s*18.2,.071,11.653,27.48,16.626,0x92ac5b,Skin.lawn)
    for(let i=0;i<28;i++){
      const a=4.46+i*27.48/28,b=4.46+(i+1)*27.48/28
      const l=s<0?-b:a,r=s<0?-a:b
      const u=wander(Math.abs(l),s),v=wander(Math.abs(r),s),y=path14-.01
      m.quad([l,y,u+.679],[r,y,v+.679],[r,y,v-.679],[l,y,u-.679],apron,Skin.paving,r-l,1.358)
    }
  }
  m.box(0,0,(front+frontStep)/2,17.316,lobby14,frontStep-front,stone,Skin.granite)
  for(let i=1;i<steps14;i++){
    const t=frontStep+(i-.5)*tread14,h=lobby14-i*riser14
    m.box(0,0,t,17.316,h,tread14,apron,Skin.granite)
    m.box(0,h-.041,t+tread14*.472,17.321,.047,.079,white)
  }
}

export function songFourteenCourt(m:Model,r:Relief){
  m.at(song14.x,ground14,song14.z,song14.yaw,()=>forecourt(m))
  m.at(song14.x,plaza14,song14.z,song14.yaw,()=>m.at(0,0,plazaZ,0,()=>court(m)))
  for(const s of sides){
    for(const [l,x,b,f] of [[inner,56.324,end,21.514],[outer,56.324,-22.14,end]]){
      const ring=[[l,b],[x,b],[x,f],[l,f]].map(([u,v])=>song14.world(u*s,v))
      pave(m,r,ring,path14,stone,Skin.paving)
    }
  }
  const pts=[[-4.46,21.514],[-4.46,laneEdge(-4.46)],[1.38,laneEdge(1.38)],[4.46,laneEdge(4.46)],[4.46,21.514]]
  // Split at the bend so both pieces stay convex for terrain clipping.
  for(const poly of [[pts[0],pts[1],pts[2],[1.38,21.514]],[[1.38,21.514],pts[2],pts[3],pts[4]]])
    pave(m,r,poly.map(([x,z])=>song14.world(x,z)),path14,apron,Skin.paving)
}
