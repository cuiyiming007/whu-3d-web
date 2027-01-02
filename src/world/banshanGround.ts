import { Model, Skin } from './mesh.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { courts, doors } from './collegeSites.ts'
import { bs } from './banshanPlan.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

// The two painted edges are visible in the lower left of the oblique
// view. Open concrete paving lies outside the edge opposite the flower tubs.
export function banshanCourt(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.banshan,[w]=courts.banshan,near=bs.drive-2.1,far=bs.drive+2.1
  const strip=(x0:number,x1:number,z0:number,z1:number,y:number,color:number,skin:number)=>{
    pave(m,r,[d.world(x0,z0),d.world(x1,z0),d.world(x1,z1),d.world(x0,z1)],y,color,skin)
  }
  // This pad is level within 2 mm. Align the paving joints with the
  // threshold. Beyond the kerb each narrow strip follows the hillside.
  const back=-3.086,edge=near+.156
  m.at(d.x,d.base,d.z,d.yaw,()=>m.slab(0,.041,(edge+back)/2,2*w,edge-back,0xb8b1a1,Skin.flagstone))
  strip(-w,w,near-.197,near+.019,.059,0xbebbb1,Skin.granite)
  strip(-14.139,15.882,far+.09,far+2.581,.064,0x839790,Skin.grassPaver)
  strip(-14.342,16.11,far-.064,far+.193,.077,0xbebdb5,Skin.granite)
  m.detail(()=>{
    strip(-15.473,15.779,near+.078,near+.181,.11,0xede9de,Skin.plain)
    strip(-15.568,15.844,far-.222,far-.126,.11,0xf1efe7,Skin.plain)
  })
  forecourtTubs(m,r,surface)
}

// Individual wooden tubs. The spacing and even the number of boxes
// differ between photographs. Keep the way up the steps clear.
function forecourtTubs(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.banshan
  function box(u:number,v:number,w:number,low=false){
    const [px,pz]=d.world(u,v)
    const rand=random(34701+Math.round(1201*u))
    const h=low?.355:.662,n=Math.ceil(w/.293)
    m.at(px,r.meshHeight(px,pz)+.049,pz,d.yaw,()=>{
      m.box(0,-.045,0,w-.041,h+.026,.571,0x593529)
      const red=shade(0x934f3c,.887+rand()*.229),count=low?4:6
      for(let i=0;i<count;i++)
        m.box(0,h*i/count,0,w,h/count-.009,.614,shade(red,.94+rand()*.168),Skin.render,.804)
      m.box(0,h-.026,0,w-.029,.017,.589,0x574631)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5),z=rand()*.156-.078
        const y=h+(low?.091:.145)+rand()*.116
        m.ellipsoid(x,y,z,.311,low?.162:.211,.329,i%2?0x375232:0x365126,7,4,true)
        m.detail(()=>{
          const rand=random(8193+Math.round(1769*u)+i*7919)
          m.beam([x,h-.034,z],[x+.027,y,z+.014],.031,0x584530,5)
          for(const s of [-1,1])m.beam([x,h+.028,z],[x+s*.163,y+.05,z-.154*s],.014,0x594633,4)
          for(let j=0;j<9;j++){
            const a=TAU*(j+rand())/9
            const tx=Math.sin(a),tz=Math.cos(a),height=y+rand()*.237-.098
            const ox=x+.233*tx,oz=z+.291*tz
            const col=shade(j%3?0x59743a:0x446334,.889+.362*rand())
            m.ellipsoid(ox,height,oz,.157,.151,.167,col,5,3,true)
            for(let k=0;k<4;k++){
              const t=a+k*2.387,dx=Math.cos(t),dz=Math.sin(t)
              const hy=height+.102*rand(),mx=ox+.142*dx,mz=oz+.142*dz
              const tip:V3=[mx+.093*dx,hy+.13,mz+.093*dz]
              const leaf=shade(col,.858+rand()*.569)
              m.quad([ox,hy,oz],[mx-.048*dz,hy+.067,mz+.048*dx],tip,
                [mx+.048*dz,hy+.067,mz-.048*dx],leaf,Skin.foliage)
            }
          }
        })
      }
    })
    const count=Math.ceil(w/.474)
    for(let j=0;j<count;j++)surface.obstacle(...d.world(u+(j+.5-count/2)*w/count,v),.43)
  }
  for(const s of [-1,1]){
    const x=s<0?2.991:2.863
    for(const [p,w] of [[x,.634],[x+1.243,1.22],[x+2.221,.683],
      [8.743,.675],[9.813,1.387],[10.883,.657],[12.237,.632]])box(s*p,6.368+.068*Math.sin(p),w)
  }
  box(2.246,1.211,.987,true)
}
