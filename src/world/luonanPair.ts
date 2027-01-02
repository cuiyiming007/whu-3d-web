import { Model, Skin } from './mesh.ts'
import { Frame, shade, type V3 } from './math.ts'
import type { Block } from './contextPlan.ts'

// 南三区七、八栋. The fronts meet at one surveyed vertex. Match the
// ridge and the abutment in that frame instead of fitting two rotated
// rectangles which would leave a tapered slot between the flats.
export const hipAxis=new Frame(99.7,1121,-Math.atan2(19.7,78))
const back=-15.616,front=1.696,side=32.379
const run=(front-back)/2,axis=back+run,end=side+run
const slope=.333,high=slope*run,roll=0x717579,roof=0x51555e

/** All polygons are convex, coplanar and meet at a common valley.
 * Project the tile joints along the actual slope of each face. */
function plane(m:Model,vertices:V3[]){
  const [a,b,c]=vertices
  const i=b[0]-a[0],j=b[1]-a[1],k=b[2]-a[2]
  const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
  const x=j*w-k*v,y=k*u-i*w,z=i*v-j*u
  const step=y<0?-1:1,scale=step/Math.hypot(x,y,z),side=step/Math.hypot(x,z)
  const n:V3=[x*scale,y*scale,z*scale],start=m.index()
  for(const p of vertices){
    const along=(z*p[0]-x*p[2])*side,across=(x*p[0]+z*p[2])*side
    m.vertex(p,n,roof,Skin.flatTile,along,-across/n[1])
  }
  for(let j=2;j<vertices.length;j++){
    if(step===1)m.face(start,start+j-1,start+j)
    else m.face(start,start+j,start+j-1)
  }
}

export function pairedHip(m:Model,b:Block,wall:number){
  const west=b.id==='229798122',sign=west?-1:1
  const point=(x:number,z:number,y=0):V3=>[sign*x,y,z]
  const ridge=(x:number)=>point(x,axis,high)
  const lip=(a:V3,b:V3,r=.091,paint=roll)=>m.beam(a,b,r,paint)
  const trim=shade(wall,.795)
  m.at(hipAxis.x,b.h+.723,hipAxis.z,hipAxis.yaw,()=>{
    m.box(sign*end/2,-.346,axis,end,.298,2*run,wall,Skin.render)
    m.box(sign*end/2,-.096,axis,end,.11,2*run+.052,0x616166)
    const top=ridge(side),north=point(end,back),south=point(end,front)
    plane(m,[point(0,front),south,top,ridge(0)])
    plane(m,[south,north,top])
    lip(ridge(0),top,.129)
    lip(top,south)
    lip(top,north)
    function projection(x:number,r:number){
      // Two short hips face the rear. The valley stops at the end of
      // each short ridge, before the main ridge.
      const z=-17.584
      const a=point(x-r,z),u=point(x+r,z),l=point(x-r,back),t=point(x+r,back)
      const toe=point(x,z+r,r*slope),head=point(x,back+r,r*slope)
      plane(m,[a,u,toe])
      plane(m,[a,l,head,toe])
      plane(m,[u,t,head,toe])
      lip(a,toe)
      lip(u,toe)
      lip(toe,head)
      lip(l,head,.076,0x393e42)
      lip(t,head,.076,0x393e42)
      m.box(sign*x,-.342,(back+z)*.5,2*r,.321,back-z,wall,Skin.render)
      m.box(sign*x,-.097,(back+z)*.5,2*r+.033,.107,back-z+.051,0x555357)
      return {l,t,head,cap:ridge(x)}
    }
    const near=projection(west?6.957:7.29,west?6.848:7.157)
    const far=projection(side,7.221)
    plane(m,[point(0,back),near.l,near.head,near.cap,ridge(0)])
    plane(m,[near.cap,near.head,near.t,far.l,far.head,top])
    plane(m,[top,far.head,far.t,north])
    // Flat cap cutting through the roof in each half. Keep narrow
    // transverse ribs visible above the darker slopes.
    const x=sign*(west?19.637:20.164)
    m.box(x,.73,axis+.21,5.419,high-.406,5.952,trim,Skin.render)
    m.platform(x,high+.255,axis+.21,5.821,.202,6.338,wall,Skin.panel,0xafa99b,Skin.membrane)
    for(let i=-1;i<=1;i++)m.box(x,high+.444,axis+.206+i*2.157,5.674,.123,.187,0xbebaba)
    for(const dir of [-1,1]){
      m.box(x+dir*8.112,.642,-12.536,.629,1.21,.633,0x95958f,Skin.render)
      m.box(x+dir*8.112,1.82,-12.536,.788,.129,.78,0xb9bbaf)
    }
    if(west){
      // One fire break, shared by the two addresses.
      m.box(0,-.179,axis,.264,.439,2*run+.136,trim,Skin.render)
      for(const sign of [-1,1]){
        const x=sign*.132
        m.tri([x,.244,axis+sign*run],[x,.244,axis-sign*run],[x,high+.252,axis],trim,Skin.render)
      }
      // Mitre the two halves in a single vertical plane. Inclined
      // round bars leave a V-shaped gap above the long ridge here.
      const cap=0xdad6cb,l=run+.127
      function section(z:number):[V3,V3,V3,V3]{
        const h=high+.4-Math.abs(z)*slope
        return [[-.183,h,axis+z],[.183,h,axis+z],[.183,h-.197,axis+z],[-.183,h-.197,axis+z]]
      }
      const start=section(-l),mid=section(0),end=section(l)
      for(const [a,b] of [[start,mid],[mid,end]]){
        for(let i=0;i<4;i++){
          const j=(i+1)%4
          m.quad(a[i],b[i],b[j],a[j],cap)
        }
      }
      m.quad(...start,cap)
      m.quad(end[3],end[2],end[1],end[0],cap)
    }
  })
}
