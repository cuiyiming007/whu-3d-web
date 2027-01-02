import { Vector3 } from 'three'
import { Model, Skin } from './mesh.ts'
import { type V3, type V2 } from './math.ts'
import { atHeight, mix, span, plate, silver } from './museumMetal.ts'
import { rim } from './museumPlan.ts'
import { sides } from './details.ts'
import { visitor } from './grounds.ts'

// The two flights climb from the cafe toward the lake. Each pair of end
// points spans a complete landing. The two staircases are not parallel.
const lower=18.777, middle=20.577, upper=22.077, timber=0x87644e
const left:V3[]=[[-5.142,upper,-.436],[-7.356,upper,-9.48],[-8.227,middle,-13.43],
  [-12.329,middle,-42.912],[-11.049,lower,-49.671]]
const right:V3[]=[[7.356,upper,-5.782],[7.372,upper,-6.192],[7.458,middle,-9.668],
  [8.194,middle,-27.532],[8.449,lower,-35.943]]
const d:V3=[20.78,lower,-48.456],p:V3=[4.749,lower,-47.258],q:V3=[3.072,lower,-61.176]
const r:V3=[17.387,lower,-78.922],j:V3=[14.862,lower,-82.201],k:V3=[-5.149,lower,-68.578]
const plan=(points:V3[]):V2[]=>points.map(([x,,z])=>[x,z])
const raise=(a:V3,h:number)=>atHeight(a,a[1]+h)

function guard(m:Model,a:V3,b:V3) {
  const high=1.116
  m.beam(raise(a,.04),raise(b,.04),.083,0xc2b8a9,4)
  m.beam(raise(a,high),raise(b,high),.045,0xb9b3a4,5)
  const count=Math.ceil(span(a,b)/1.316)
  for(let i=0;i<=count;i++){
    const p=mix(a,b,i/count)
    m.beam(p,raise(p,high),.028,0x72807c,4)
  }
  // Glass is represented by the top reflection and the green edge of the
  // lower shoe. The clear centre preserves the view through the rail in WASM.
  for(const h of [.11,1.012])m.quad(raise(a,h),raise(b,h),raise(b,h+.042),raise(a,h+.042),0x91aca6)
}

function flight(m:Model,index:number) {
  const steps=index===1?10:12
  const l=left[index],r=right[index],lo=left[index+1],ro=right[index+1]
  for(let i=0;i<steps;i++){
    const a=mix(l,lo,i/steps),b=mix(r,ro,i/steps),c=mix(r,ro,(i+1)/steps),d=mix(l,lo,(i+1)/steps)
    const t=atHeight(c,a[1]),s=atHeight(d,a[1])
    m.polygon(plan([a,b,c,d]),a[1],i%2?0x947356:0x96775c,Skin.decking)
    m.quad(c,d,s,t,0x794a36,Skin.plain,1,1,.74)
    m.beam(s,t,.027,0xd2ad76,4)
    // Close the narrow triangular ends against the inclined side return.
    m.tri(a,d,s,0x835d44)
    m.tri(b,t,c,0x835d44)
  }
}

function side(m:Model,outerA:V3,outerB:V3,edge:V3[]) {
  const distance=span(edge[0],edge[edge.length-1])
  let a=outerA
  for(let i=1;i<edge.length;i++){
    const b=mix(outerA,outerB,span(edge[0],edge[i])/distance)
    const u=edge[i-1],v=edge[i]
    plate(m,[a,b,v,u],silver)
    guard(m,u,v)
    a=b
  }
}

function cafeGlass(m:Model,a:V3,b:V3,c:V3,d:V3,door=false){
  // The light band of clerestory glazing follows the sloping roof, while
  // the doors and the dark plinth have level heads.
  const n=Math.round(span(a,b)/1.37)
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    const l=mix(a,b,t),r=mix(a,b,u),p=mix(d,c,t),q=mix(d,c,u)
    const step=(v:V3,top:V3)=>atHeight(v,Math.max(lower,top[1]-.645))
    const L=step(l,p),R=step(r,q)
    const glass=i%4?0x364d47:0x31424a
    const entry=door&&i>=1&&i<=2
    m.quad(l,r,R,L,entry?0x1c2827:glass,Skin.curtain,1,1,.62)
    m.quad(L,R,q,p,0x8aa29a,Skin.curtain,1,1,.81)
    m.beam(L,R,.036,0x464e4a,4)
    m.beam(l,p,.047,0xb3aaa0,4)
    if(entry){
      const edge=i===1?r:l
      const h=mix(edge,i===1?l:r,.093)
      m.beam(raise(h,.713),raise(h,1.916),.034,0xd2cabc,5)
    }else{
      m.beam(raise(l,.09),raise(r,.09),.107,0x47433c,4)
      if(i%5!==0&&L[1]>lower+1.48)m.detail(()=>{
        const top=Math.min(L[1],R[1])-lower-.062
        const count=Math.floor(top/.127)
        for(let j=0;j<count;j++)m.beam(raise(l,top-.127*j),raise(r,top-.127*j),.023,0x908974,3)
      })
    }
  }
  m.beam(b,c,.052,0xb3aaa0,4)
  m.beam(d,c,.117,0xb2b2ac,5)
}

// Project the long axis into the actual pitched facet. The three lights
// by the steps are on opposite sides of one ridge. The fourth is across
// the terrace, directly above the return of the cafe.
function rooflight(m:Model,a:V3,b:V3,c:V3,x:number,z:number,dx:number,dz:number,cols:number,w:number,h:number) {
  const origin=new Vector3(...a)
  const n=new Vector3(...b).sub(origin).cross(new Vector3(...c).sub(origin)).normalize()
  const dy=-(n.x*dx+n.z*dz)/n.y
  const along=new Vector3(dx,dy,dz).normalize(),across=n.clone().cross(along)
  const y=a[1]-(n.x*(x-a[0])+n.z*(z-a[2]))/n.y
  const point=(u:number,v:number,level=.067):V3=>new Vector3(x,y,z)
    .addScaledVector(along,(u-.5)*w).addScaledVector(across,(v-.5)*h).addScaledVector(n,level).toArray()
  const trim=0xbebbb0
  m.quad(point(0,0),point(1,0),point(1,1),point(0,1),0x797e7e,Skin.skylight,cols,cols)
  for(let i=0;i<=cols;i++){
    const edge=i===0||i===cols
    const t=i/cols,r=edge?.056:.026
    m.beam(point(t,0),point(t,1),r,trim,4)
    m.beam(point(0,t),point(1,t),r,trim,4)
    if(edge){
      m.quad(point(t,0,0),point(t,1,0),point(t,1),point(t,0),0x5d605c)
      m.quad(point(0,t,0),point(1,t,0),point(1,t),point(0,t),0x5d605c)
    }
  }
}

function cafe(m:Model) {
  const [A,B,C,D,E,F,G,H]=rim
  const a=raise(r,.669),b=raise(j,2.059),c=raise(k,4.687),e=raise(left[4],2.718)
  cafeGlass(m,r,j,b,a)
  cafeGlass(m,k,j,b,c,true)
  cafeGlass(m,k,left[4],e,c)
  plate(m,[A,B,right[0],left[0]],silver)
  guard(m,left[0],right[0])
  side(m,B,C,[...right,d])
  // Continue the cafe roof to the perimeter in one plane. A fixed
  // fraction of HA bends the roof under the middle pair of skylights.
  const origin=new Vector3(...G),relative=(point:V3)=>new Vector3(...point).sub(origin)
  const normal=relative(c).cross(relative(left[3]))
  const sh=normal.dot(relative(H)),sa=normal.dot(relative(A))
  const ridge=mix(H,A,sh/(sh-sa))
  side(m,ridge,A,[...left.slice(0,4)].reverse())
  guard(m,left[4],left[3])

  // The diagonal runs from the low corner D to the top of the glass.
  // Its return to the deck folds down into a narrow triangular recess.
  const tip:V3=[7.476,17.305,-52.652],turn:V3=[6.702,lower,-59.8]
  const lip:V3=[7.513,lower,-50.612]
  plate(m,[C,D,tip],0x9e9fa0)
  plate(m,[C,tip,lip],0x96989a)
  plate(m,[C,lip,d],0xbebfbf)
  plate(m,[lip,p,d],silver)
  plate(m,[D,E,a],0xb9bbbb)
  plate(m,[D,a,turn,tip],silver)
  plate(m,[tip,turn,lip],0xb5b1aa)
  plate(m,[turn,a,r],0xbdbdbe)
  plate(m,[turn,r,q],0xbdbdbe)
  plate(m,[turn,q,p,lip],0xbfbeba)
  for(const [x,z] of [[d,p],[p,q],[q,r]])guard(m,x,z)
  plate(m,[E,F,b,a],silver)
  plate(m,[F,G,c,b],0xb6b9b8)
  plate(m,[G,H,ridge],0xb2b5b6)
  plate(m,[G,ridge,left[3],e,c],silver)
  m.tri(left[3],left[4],e,0x878887)
  rooflight(m,G,H,ridge,-17.331,-68.146,.903,-.17,3,3.337,1.63)
  rooflight(m,G,ridge,c,-15.551,-48.289,.927,.242,3,3.235,1.664)
  rooflight(m,G,ridge,c,-12.304,-54.308,.927,.242,4,4.31,2.218)
  rooflight(m,D,a,tip,17.194,-68.516,.966,-.123,4,4.636,2.384)
}

function terraceTable(m:Model,x:number,z:number,y:number,yaw:number){
  m.at(x,y,z,yaw,()=>{
    const black=0x393934
    m.column(0,0,0,.078,.746,black,6)
    m.column(0,.709,0,.587,.074,0x9b734c,12)
    m.column(0,.763,0,.592,.022,black,12)
    for(const a of [0,2.12,4.19])m.at(0,0,0,a,()=>{
      m.box(0,.441,.913,.518,.067,.431,0x9a693f)
      for(let i=0;i<3;i++)m.box(0,.556+i*.11,1.115,.49,.089,.047,0xbd8754)
      for(const s of sides){
        m.beam([s*.208,0,.724],[s*.208,.517,.802],.027,black,4)
        m.beam([s*.208,0,1.101],[s*.208,.91,1.131],.027,black,4)
      }
    })
  })
}

function seats(m:Model) {
  for(const [x,z,a] of [[-7.175,-55.38,0],[-3.28,-63.66,1],[.7,-57.81,1.1],[-5.7,-50,.8],
    [5.07,-43.414,.23],[8.419,-43.351,0],[10.168,-40.108,1.18],[3.51,-69.18,.59],[7.537,-73.92,.19],[11.95,-76.006,.72]])
    terraceTable(m,x,z,lower,a)
  for(const [x,z] of [[5.356,-23.795],[4.92,-19.95]])terraceTable(m,x,z,middle,1.792)
  for(const t of [.12,.35,.57,.714,.925]){
    const [x,y,z]=mix(k,left[4],t)
    m.column(x+.824,y,z+.115,.202,.492,0x694e3d,7,.331)
    m.ellipsoid(x+.824,y+.673,z+.115,.428,.467,.397,0x4c662e,7,4)
  }
  for(const [x,z] of [[-8.046,-51.277],[-5.425,-60.35],[6.494,-71.991]]){
    m.column(x,lower,z,.327,.134,0x4b453b,10)
    m.column(x,lower,z,.048,2.723,0x332e24,6)
    m.column(x,lower+.341,z,.291,1.379,0x614051,9,.152)
    m.column(x,lower+1.72,z,.193,.938,0x523446,9,.039)
    m.column(x,lower+1.048,z,.254,.083,0x3b2c33,9)
  }
  for(const t of [.103,.326,.561,.804]){
    const [x,y,z]=mix(left[4],right[4],t)
    m.at(x+.904,y,z-1.452,-.614,()=>{
      m.box(0,.052,0,1.532,.596,.751,0xb37639)
      m.box(0,.641,0,1.637,.09,.762,0xd89b51)
      for(const s of sides){
        m.box(.701*s,0,0,.088,.811,.795,0x744e33)
        m.ellipsoid(s*.313,.776,0,.422,.236,.322,0x586b36,7,3)
      }
    })
  }
}

export function roofTerrace(m:Model){
  const deck=[left[4],right[4],d,p,q,r,j,k]
  m.polygon(plan(deck),lower,0x765d4e,Skin.decking)
  for(const i of [0,2]){
    const l=left[i]
    m.polygon(plan([l,right[i],right[i+1],left[i+1]]),l[1],timber,Skin.decking)
    flight(m,i+1)
  }
  cafe(m)
  visitor(m,-.856,upper,-6.83,-.432,0xd3aa56)
  visitor(m,-1.739,upper,-6.78,-.19,0x49687c)
  m.detail(()=>seats(m))
}
