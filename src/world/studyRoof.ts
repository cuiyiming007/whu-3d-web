import { Model, Skin } from './mesh.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { studyNorth, studyWing, eaveHeight, ridgeHeight } from './advancedPlan.ts'

const tile=0x21969e,beam=0xb9b8af,shadow=0x555e60
// Circular arc tangent to the street eave. The exposed edge above the
// court is higher and reveals the metal rafters and the service deck.
const section=(t:number)=>lerp(eaveHeight,ridgeHeight,(1-Math.sqrt(1-.51*t*t))/.3)
const divisions=18

/** The section rises towards the courtyard. Join adjacent slopes along
 * the line from the outer L corner to the inner one, without a hipped end. */
function sheet(m:Model,a:V2,b:V2,c:V2,d:V2,first:boolean){
  const point=(t:number,u:number,h=0):V3=>[
    lerp(lerp(a[0],d[0],t),lerp(b[0],c[0],t),u),section(t)+h,
    lerp(lerp(a[1],d[1],t),lerp(b[1],c[1],t),u),
  ]
  const side=first?0:1
  const w=Math.hypot(b[0]-a[0],b[1]-a[1])
  let v=0
  for(let i=0;i<divisions;i++){
    const lo=i/divisions,hi=(i+1)/divisions
    const p=point(lo,0),q=point(lo,1),r=point(hi,1),s=point(hi,0)
    const dx=q[0]-p[0],dz=q[2]-p[2],dy=s[1]-p[1]
    const nx=-dz*dy,nz=dx*dy,ny=dz*(s[0]-p[0])-dx*(s[2]-p[2])
    const len=Math.hypot(nx,ny,nz),n:V3=[nx/len,ny/len,nz/len]
    const k=m.index(),end=v+Math.hypot(s[0]-p[0],dy,s[2]-p[2])
    m.vertex(p,n,tile,Skin.roof,0,v)
    m.vertex(q,n,tile,Skin.roof,w,v)
    m.vertex(r,n,tile,Skin.roof,w,end)
    m.vertex(s,n,tile,Skin.roof,0,end)
    m.face(k,k+1,k+2);m.face(k,k+2,k+3)
    m.quad(point(hi,0,-.788),point(hi,1,-.788),point(lo,1,-.788),point(lo,0,-.788),shadow,Skin.grille,w*1.315,end-v)
    v=end
    for(const u of first?[0,1]:[1]){
      const l=point(lo,u,.212),r=point(hi,u,.212)
      m.beam(l,r,.225,beam,4)
      m.beam([l[0],l[1]-.535,l[2]],[r[0],r[1]-.535,r[2]],.478,beam,4)
    }
    const u=first?hi:lo,j=first?lo:hi
    const gable=(t:number):V3=>point(t,side,-section(t)-.492)
    m.quad(gable(u),gable(j),point(j,side,.131),point(u,side,.131),beam,Skin.slip,1,23,.79)
  }
  for(const t of [0,1]){
    const width=Math.hypot(point(t,1)[0]-point(t,0)[0],point(t,1)[2]-point(t,0)[2])
    const a=t?1:0,b=1-a
    m.quad(point(t,a,-.869),point(t,b,-.869),point(t,b,.145),point(t,a,.145),beam,Skin.render,width,1)
    m.beam(point(t,a,.134),point(t,b,.134),.151,0xcacac5,4)
    m.detail(()=>{
      const count=Math.round(width/.32)
      for(let j=0;j<count;j++){
        const u=(j+.5)/count
        m.beam(point(t,u,-.882),point(t+(t?-.172:.156),u,-.898),.091,0x60676a,4)
      }
      for(let j=1;j<width/5.539;j++){
        const u=j/Math.ceil(width/5.539)
        m.beam(point(t,u,-.949),point(t+(t?-.316:.252),u,-1.138),.197,0x8b918d,4)
      }
    })
  }
}

export function studyRoof(m:Model){
  const n=studyNorth,w=studyWing
  sheet(m,n[4],n[5],n[2],n[3],true)
  sheet(m,n[5],n[0],n[1],n[2],false)
  sheet(m,w[0],w[1],w[4],w[5],true)
  sheet(m,w[1],w[2],w[3],w[4],false)
}
