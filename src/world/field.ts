import { sides } from './details.ts'
import { cement } from './heritage.ts'
import { Model, Skin } from './mesh.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { ADMIN, ATHLETICS, type CampusData } from './terrain.ts'
import { ballCourt } from './courts.ts'
import { courts, lightPoles, stands } from './fieldPlan.ts'
export { retainingWall } from './fieldStairs.ts'

const rubble=0x9b7e6c,iron=0x505e64

function bleachers(m:Model){
  for(const {points,outer} of stands){
    const at=(i:number,t:number,h:number):V3=>[lerp(points[i][0],outer[i][0],t),h,lerp(points[i][1],outer[i][1],t)]
    for(let i=1;i<points.length;i++){
      const w=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
      for(let j=0;j<5;j++){
        const y=.142+.286*j,h=y+.286,t=j/5
        m.quad(at(i-1,t,j?y:-.22),at(i,t,j?y:-.22),at(i,t,h),at(i-1,t,h),0x9c8b7d,Skin.rubble,w,.286,.78)
        m.quad(at(i-1,t,h),at(i,t,h),at(i,t+.2,h),at(i-1,t+.2,h),cement,Skin.paving,w,.721)
      }
      m.quad(at(i,1,-.26),at(i-1,1,-.26),at(i-1,1,1.572),at(i,1,1.572),rubble,Skin.rubble,w,1.832)
    }
    for(const i of [0,points.length-1])for(let j=0;j<5;j++){
      const h=.428+.286*j,t=j/5
      const a=i?t+.2:t,b=i?t:t+.2
      m.quad(at(i,a,-.264),at(i,b,-.264),at(i,b,h),at(i,a,h),rubble,Skin.rubble,.721,h)
    }
  }
  for(const [x,z] of lightPoles)m.at(x,.112,z,-Math.sign(x)*Math.PI/2,()=>{
    m.column(0,0,0,.183,15.3,0x808e91,7,.108)
    m.box(0,15.03,0,2.96,.614,.136,iron)
    for(let j=-2;j<=2;j++)m.box(j*.571,15.086,.073,.49,.522,.203,0xe9e7d9)
  })
  for(const s of sides)m.at(.616+s*2.811,.137,231.641,Math.PI,()=>{
    for(const u of [-1.18,1.18])m.box(u,0,0,.064,1.22,.074,iron)
    m.box(0,.984,0,2.371,.06,.067,iron)
    m.box(0,.201,0,2.166,.612,.075,iron)
    m.label(0,.516,.052,2.037,.545,'九一二体育场','#d6ad64','transparent')
  })
}

const paint=0xf7efe0,red=0xce5442,rubber=0x529992,grass=0x5a923c

/** 2023 layout. Six lanes on the bends. The 100 m straight continues
 * past the tangent points. Two throwing sectors flank the south axis. */
export function athleticField(m:Model,data:CampusData){
  m.at(ADMIN.x,ATHLETICS,ADMIN.z,ADMIN.yaw,()=>{
    // Both outlines are star-shaped. A centre fan avoids the very thin
    // triangles across the field which lose depth precision at eye level.
    const fill=(points:V2[],cx:number,cz:number,y:number,color:number,skin:number)=>{
      const start=m.index()
      const [firstX,firstZ]=points[0],[lastX,lastZ]=points[points.length-1]
      const n=points.length-(firstX===lastX&&firstZ===lastZ?1:0)
      m.vertex([cx,y,cz],[0,1,0],color,skin,cx,cz)
      for(let i=0;i<n;i++){
        const [x,z]=points[i]
        m.vertex([x,y,z],[0,1,0],color,skin,x,z)
        m.face(start,start+(i+1)%n+1,start+i+1)
      }
    }
    for(const {kind,x,z,poly} of courts(data)){
      // Only the south-east corner sees both sides of the projecting
      // apron between the two grandstands. A fan from midfield overlaps it.
      if(kind==='九一二操场')fill(poly,55,191,.085,rubber,Skin.court)
      else if(kind==='athletics'){
        if(z<90)m.polygon(poly,.179,grass,Skin.court)
        else {
          m.polygon(poly,.16,0xd6bc8f,Skin.court)
          m.slab(x,.126,142.69,3.667,58.38,red,Skin.court)
          for(const s of sides)m.slab(x+s*1.7,.142,142.69,.091,58.38,paint)
        }
      }else m.at(x,0,z,0,()=>ballCourt(m,kind==='basketball'))
    }
    m.at(-.33,0,140,.013,()=>{
      const r=36.5,a=42.195,lane=1.22,w=6*lane
      const oval=(radius:number)=>{
        const p:V2[]=[]
        for(const s of sides)for(let i=0;i<=64;i++){
          const t=i*Math.PI/64
          p.push([s*radius*Math.cos(t),s*(a+radius*Math.sin(t))])
        }
        return p
      }
      // Keep the paint in the same plane as the rubber. At walking
      // height, pixel-filtered lines remain continuous across each bend.
      fill(oval(r+w+.56),0,0,.125,red,Skin.track)
      m.polygon([[r-.55,-62.93],[r+w+.55,-62.93],[r+w+.55,53.925],[r-.55,53.925]],.133,red,Skin.track)
      for(const z of [-60,-50,40,50])m.slab(r+w/2,.158,z,w,.087,paint)
      for(let j=0;j<6;j++)m.slab(r+lane*(j+.5),.161,-a+6.52*j,lane,.102,paint)
      // The turf has gently rounded corners following the inner track.
      const p:V2[]=[]
      for(const s of sides)for(let i=-10;i<=10;i++){
        const t=i*.0379
        p.push([s*(r-.95)*Math.cos(t),s*(Math.sign(t)*a+(r-.95)*Math.sin(t))])
      }
      fill(p,0,0,.169,grass,Skin.court)
      for(const s of sides)m.slab(0,.168,s*55.58,66.12,.499,rubber,Skin.court)
    })
    bleachers(m)
  })
}
