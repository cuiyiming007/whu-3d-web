import { Model, Skin } from './mesh.ts'
import { boundsOf, inside, random, shade, type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { planting, spray, strip, surfaceArea } from './planting.ts'
import { Road } from './streets.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

const plaster=0xb4a993
const porcelain=0xe2ddbd
const half=1.318, head=2.497, seat=.457, lintel=.346

/** The full path extends past both ends of the tiled arcade. The two central
 * bays are open laterally, with small pyramidal roofs in place of the slats. */
export function flowerWalk(m:Model,r:Relief,path:Road,surface:WalkingSurface) {
  // Four seated bays on the south arm and five to the north. The two
  // transverse passages are slightly south of the midpoint of the curve.
  const n=11,step=(path.length-3.442)/n
  const s=(i:number)=>1.683+i*step
  const base=(i:number)=>r.meshHeight(...path.point(s(i)))+.143
  const point=(i:number,v:number,h:number):V3=>{
    const [x,z]=path.point(s(i),v)
    return [x,base(i)+h,z]
  }
  const yaw=(i:number)=>{
    const [x,z]=path.point(s(i)),[a,b]=path.point(s(i),1)
    return Math.atan2(a-x,b-z)
  }
  // Connect both ends of the stepped walk to the apron around the island.
  const arc=new Road('',[path.point(s(0)),...path.pts.slice(1,-1),path.point(s(n))],0,false)
  const edge=arc.pts.map((_,j)=>arc.point(arc.along[j],-.9))
  surfaceArea(m,r,[...edge,[-295.31,444.28],[-297.5,444.02],[-303.4,447.54],
    [-309.5,457],[-311.44,469.65],[-309.43,472.54],[-308.4,477.13]],.074,0xd2c9ba)
  strip(m,r,arc,-1.789,1.789,.143,0xc8bba7)
  for(const side of sides)strip(m,r,arc,side*.923,side*1.042,.151,0x918471,Skin.granite)

  // Side beams and seats taper in plan. All four corners are shared across
  // adjacent sections, including where the colonnade follows the uphill bend.
  function slab(i:number,j:number,v:number,width:number,h:number,depth:number,tint:number,skin:number) {
    const a=point(i,v-width/2,h),b=point(i,v+width/2,h)
    const c=point(j,v+width/2,h),d=point(j,v-width/2,h)
    const up=([x,y,z]:V3):V3=>[x,y+depth,z]
    m.quad(up(b),up(c),up(d),up(a),tint,skin,(j-i)*step,width)
    m.quad(a,d,c,b,shade(tint,.73),skin)
    m.quad(b,c,up(c),up(b),tint,skin,step*(j-i),depth,.79)
    m.quad(d,a,up(a),up(d),tint,skin,step*(j-i),depth,.79)
    for(const [l,r] of [[a,b],[c,d]])m.quad(l,r,up(r),up(l),tint,skin,width,depth,.76)
  }

  function pier(z:number){
    // Five narrow strips on each face. The wider, darker cross joints are
    // still distinct under the slatted roof and continue behind the seats.
    const w=.302
    m.at(0,0,z,0,()=>{
      m.box(0,-.185,0,w-.01,head+.2,w-.01,0x8d866f,Skin.weathered)
      for(let side=0;side<4;side++)m.at(0,0,0,side*Math.PI/2,()=>{
        m.wall(0,-.186,w/2,w,head+.22,porcelain,Skin.ceramic,5/17,11/3.4,.81)
        m.detail(()=>{
          for(let j=0;j<10;j++)m.wall(0,.192+j*.25,w/2+.003,w,.013,0x827d6c)
          for(let j=1;j<5;j++)m.wall(w*(j/5-.5),-.134,w/2+.005,.007,head+.17,0xa09b81)
        })
      })
    })
  }
  for(let i=0;i<=n;i++) {
    const [x,y,z]=point(i,0,0)
    m.at(x,y,z,yaw(i),()=>{
      for(const side of sides)pier(side*half)
      m.box(0,head,0,.313,lintel,3.146,plaster,Skin.weathered,.73)
      m.box(0,head-.028,0,.321,.033,3.153,0xc3bba7,Skin.render)
    })
    for(const side of sides)surface.obstacle(...path.point(s(i),side*half),.207)
    if(i===n)break
    const skylight=i===4||i===5
    for(const side of sides){
      const v=side*half
      slab(i,i+1,v,.292,head,.342,plaster,Skin.weathered)
      slab(i,i+1,v,.306,head-.028,.035,0xccc2ac,Skin.render)
      if(skylight)continue
      for(let k=0;k<3;k++){
        const t=i+k/3
        const start=t+(k===0?.045:.001),end=t+1/3-(k===2?.045:.001)
        slab(start,end,v,.356,seat-.068,.068,0xa6503e,Skin.granite)
        if(k){
          const [a,b,c]=point(t,v,0)
          m.at(a,b,c,yaw(t),()=>{
            m.box(0,-.206,0,.106,seat+.145,.323,porcelain,Skin.ceramic,.71)
            m.box(0,seat-.098,0,.124,.033,.334,0x776d59)
          })
        }
      }
      for(let k=1;k<12;k++)surface.obstacle(...path.point(s(i+k/12),v),.204)
    }
    if(skylight) {
      slab(i,i+1,0,3.294,2.841,.113,0xddd6be,Skin.render)
      const peak=point(i+.5,0,3.846)
      const cornice=[point(i+.024,1.536,2.948),point(i+.976,1.536,2.948),
        point(i+.976,-1.536,2.948),point(i+.024,-1.536,2.948)]
      for(const [k,a] of cornice.entries()){
        const b=cornice[(k+1)%4]
        m.tri(a,b,peak,0x368c88,Skin.metal)
        m.beam(a,peak,.036,0x8fb8ad,5)
        m.beam(a,b,.047,0x3b696a,5)
      }
      m.ellipsoid(...peak,.087,.105,.087,0xd6ceb5,7,4)
    }else{
      for(let k=1;k<=9;k++){
        const t=i+k/10
        const [a,b,c]=point(t,0,2.644)
        m.at(a,b,c,yaw(t),()=>{
          m.box(0,0,0,.092,.204,3.293,0xa69f8b,Skin.weathered,.74)
          m.box(0,-.012,0,.095,.014,3.284,0xcfc3ad,Skin.render)
        })
      }
    }
  }
  // Spring foliage: woody stems still visible through the trellis.
  const rand=random(4532)
  for(let i=0;i<n;i++)if(i<4||i>5) {
    for(const side of sides)for(let k=0;k<4;k++){
      const t=i+(k+.5)/4,v=side*(1.22+.317*rand())
      const tint=shade(side<0?0x5d763d:0x4b6338,.9+rand()*.26)
      m.ellipsoid(...point(t,v,3.153),.717,.282+rand()*.294,.697,tint,7,4,false,Skin.foliage)
      if(side===1)m.ellipsoid(...point(t,.087,3.238),.927,.351,1.013,0x617841,6,3,false,Skin.foliage)
    }
  }
  m.detail(()=>{
    const twig=random(3473),leaves=random(4574)
    for(let i=0;i<=n;i++)for(const side of sides) {
      if(i===5||side<0&&i%3!==0)continue
      const v=side*1.547
      const wood=0x624b33
      let a=point(i,v+.116*side,-.075)
      for(let j=1;j<=9;j++){
        const t=i+.032*Math.sin(j*.93)
        const b=point(t,v+side*twig()*.092,j*.329)
        m.beam(a,b,.087-j*.004,wood,5,.083-j*.004,Skin.bark)
        if(j>2){
          const tip=point(t+.121*(twig()-.5),v+.117*side,j*.33+.296)
          m.beam(a,tip,.033,wood,4,.017)
          for(let k=0;k<4;k++)spray(m,tip,.238,.29,0x597035,leaves)
        }
        a=b
      }
    }
    for(let i=0;i<n;i++)if(i<4||i>5)for(const side of sides)for(let k=0;k<21;k++){
      const t=i+(k+twig())/21,v=side*(1.659+.432*twig()),fall=.129+.964*twig()
      const col=shade(0x617c38,.74+twig()*.62)
      let a=point(t,side*1.502,3.248)
      for(let j=1;j<=3;j++){
        const b=point(t+.037*Math.sin(j+t*8),v,3.211-j*fall/3)
        m.beam(a,b,.01,0x646633,3)
        for(let k=0;k<3;k++)spray(m,b,.434-j*.046,.429-j*.041,col,leaves)
        a=b
      }
    }
    // The orange flowers in the summer photograph form small hanging
    // clusters. Keep each throat open with a flared, pentagonal rim.
    const bloom=random(158)
    for(let i=0;i<n;i++)if(i<4||i>5)for(const side of sides){
      for(let k=0;k<12;k++){
        const t=i+(.5+k)/12
        const [x,y,z]=point(t,side*(1.985+.237*bloom()),2.584+.552*bloom())
        m.at(x,y,z,yaw(t)+(side<0?Math.PI:0),()=>{
          m.beam([0,.136,-.523],[0,0,0],.008,0x595b28,3)
          for(let j=0;j<4;j++){
            const a=bloom()*6.28,b=Math.sin(a),c=Math.cos(a)
            const x=.105*c,y=.124*b,h=.016+.036*bloom()
            const petal=(k:number,r:number,v:number):V3=>{
              const t=a+k*Math.PI*.4
              return [x+v*c*.346+r*Math.cos(t),y-v*.673+r*Math.sin(t),h+v+r*Math.sin(t)*.656]
            }
            m.beam([0,0,0],petal(0,0,0),.009,0x775b2a,4,.016,Skin.trumpetVine)
            const hue=shade(j%3?0xf5561f:0xfe8421,.835+.224*bloom())
            for(let p=0;p<5;p++)m.quad(petal(p,.014,0),petal(p+1,.014,0),
              petal(p+1,.056,.081),petal(p,.056,.081),hue,Skin.trumpetVine,1,1,.61)
          }
        })
      }
    }
  })
}

/** Dark red clipped shrubs curve around patches of turf. These three
 * outlines sit inside the two mapped kerbs, not across the path. */
export function clippedBeds(m:Model,r:Relief,beds:V2[][]) {
  const [east,centre]=[beds[1],beds[2]]
  const outlines:V2[][]=[
    [...east.slice(2,11),[-303.9,467.27],[-303.8,465.13],[-303.32,461.8],
      [-302.47,459.97],[-300.45,458.19],[-299.98,456.64],[-300.63,455.597]],
    [...east.slice(12,19),[-295.1,454.4],[-296.87,455.15],[-298.65,456.77],
      [-300.12,459.17],[-300.92,461.58],[-301.18,465.06]],
    [...centre.slice(0,8),[-348.59,480.6],[-350.28,479.44],[-351.43,478.49],
      [-351.23,477.09],[-349.82,475.92],[-347.45,475.64],[-345.01,475.74],
      [-337.98,477.45],...centre.slice(10)],
  ]
  for(const p of [east,centre])planting(m,r,p,.174,0x758448,0xb6a897)
  for(const [i,p] of outlines.entries()){
    const h=[.86,.949,1.019][i],c=[0x693940,0x6b373e,0x693143][i]
    const rim=new Road('',[...p,p[0]],0,false)
    const top=([x,z]:V2):V3=>[x,r.meshHeight(x,z)+h,z]
    surfaceArea(m,r,p,h,c,Skin.foliage)
    for(let j=0;j<p.length;j++){
      const a=top(p[j]),b=top(rim.pts[j+1])
      m.quad([a[0],a[1]-h+.126,a[2]],[b[0],b[1]-h+.126,b[2]],b,a,c,Skin.foliage,1,1,.74)
    }
    m.detail(()=>{
      const rand=random(3841+i)
      for(let t=.19;t<rim.length;t+=.27){
        const [x,y,z]=top(rim.point(t,-.051))
        spray(m,[x,y-.31,z],.34,.29,c,rand)
        spray(m,[x,y-.09,z],.41,.26,c,rand)
      }
      const box=boundsOf(p)
      for(let z=box.n;z<box.s;z+=.48)for(let x=box.l;x<box.r;x+=.48) {
        const q:V2=[x+rand()*.473,z+rand()*.483]
        if(!inside(p,...q))continue
        const [,y]=top(q)
        spray(m,[q[0],y-.09,q[1]],.451,.239,c,rand)
      }
    })
  }
}
