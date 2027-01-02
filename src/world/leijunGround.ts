import { Model, Skin } from './mesh.ts'
import { doors } from './collegeSites.ts'
import { openBook } from './leijunBook.ts'
import { bookBed, bookZ } from './leijunPlan.ts'
import { inside, shade, random, type V2 } from './math.ts'
import { planting, spray, surfaceArea } from './planting.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

export function technologySquare(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.leijun
  const world=([u,v]:V2)=>d.world(u,v)
  const drive:V2[]=[
    [-45,0],[80.6,0],[80.6,11.464],[18.581,12.83],[6.318,23.507],[4.636,25.331],[3.446,27.549],
    [2.881,30.745],[2.812,34.42],[-4.408,34.395],[-4.589,30.612],[-5.258,27.883],
    [-6.902,25.044],[-9.351,22.372],[-22.214,11.526],[-45,10.376],
  ]
  surfaceArea(m,r,drive.map(world),.132,0x70706b,Skin.road)
  surfaceArea(m,r,bookBed.map(([x,z])=>d.world(x*1.069,bookZ+1.083*(z-bookZ))),.149,0xede6d2,Skin.road)
  const island=bookBed.map(world)
  planting(m,r,island,.603,0x536836,0xc7c1af)
  m.detail(()=>{
    const ring:V2[]=bookBed.map(([x,z])=>d.world(.904*x,bookZ+.87*(z-bookZ)))
    const rng=random(9811)
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length]
      const n=Math.ceil(Math.hypot(a-x,b-z)/.384)
      for(let j=0;j<n;j++){
        const u=x+(a-x)*j/n,v=z+(b-z)*j/n,y=r.meshHeight(u,v)
        m.ellipsoid(u,y+.498,v,.479,.273+.087*rng(),.439,shade(rng()>.64?0x744832:0x445c30,.83+.33*rng()),6,3,true,Skin.foliage)
      }
    }
    // Spring groundcover sits below the cut edges of the stone pages.
    for(let j=12;j<20;j+=.481)for(let i=-5.82;i<5.85;i+=.519){
      const [x,z]=d.world(i+rng()*.231,j+rng()*.248)
      if(!inside(ring,x,z)||Math.hypot(i*.72,j-bookZ)<1.021)continue
      const y=r.meshHeight(x,z)+.773+.115*rng()
      m.ellipsoid(x,y-.358,z,.533,.358,.481,shade(0x698137,.69+.618*rng()),6,2,true,Skin.foliage)
      for(let k=0;k<3;k++)spray(m,[x+(rng()-.5)*.433,y-.038,z+(rng()-.5)*.442],.19,.177,0x819e4b,rng)
      if(rng()>.39)m.ellipsoid(x,y,z,.083,.081,.084,rng()>.6?0xd7c6ac:0xcc9d9a,5,3)
    }
  })
  const [x,z]=d.world(0,bookZ)
  m.at(x,r.meshHeight(x,z),z,d.yaw,()=>openBook(m))
  for(const [l,h] of [[-23.836,-12.34],[12.443,19.451],[22.198,75.889]]){
    const b=h>25?1.218:.246,k=h>25?2.832:3.358
    planting(m,r,[d.world(l,b),d.world(h,b),d.world(h,k),d.world(l,k)],.593,0x687f42)
    for(let u=l+.501;u<h-.402;u+=.79)surface.obstacle(...d.world(u,(b+k)*.5),.921)
  }
  // The path across the slope is paved with separated slabs. The
  // hedge follows the drive below it and stops before both crossings.
  const hedge:V2[]=[[20.052,11.827],[76.089,10.669],[76.089,11.783],[20.052,13.028]]
  planting(m,r,hedge.map(world),.597,0x556337)
  for(let i=0;i<=50;i++){
    const u=20.131+i*1.117
    surface.obstacle(...d.world(u,12.421-i*.024),.757)
  }
  m.detail(()=>{
    const rng=random(64032)
    for(let i=0;i<88;i++){
      const [x,z]=d.world(20.483+.631*i,12.461-.0137*i)
      m.ellipsoid(x,r.meshHeight(x,z)+.564,z,.566,.157+rng()*.21,.464,
        shade(0x50612f,.73+.58*rng()),6,3,true,Skin.foliage)
    }
    for(let i=0;i<62;i++){
      const u=38.621+i*.683,v=19.184-i*.011
      const p:V2[]=[[-.266,-.92],[.266,-.92],[.266,.92],[-.266,.92]]
      surfaceArea(m,r,p.map(([a,b])=>d.world(u+a,v+b)),.119,0xd6d0c0,Skin.granite)
    }
  })
  // A row of three red-banded spheres guards the entrance to the
  // curved access road. A walker can pass between any two.
  for(const u of [-2.862,-.819,1.391]){
    const [x,z]=d.world(u,30.398),y=r.meshHeight(x,z)+.133
    m.column(x,y,z,.296,.118,0xb1aea7,12)
    m.ellipsoid(x,y+.385,z,.282,.282,.282,0xd2cfc1,10,6,false,Skin.granite)
    m.column(x,y+.356,z,.286,.071,0xac5146,12)
    m.column(x,y+.045,z,.299,.052,0xaf4c41,12)
    surface.obstacle(x,z,.327)
  }
}
