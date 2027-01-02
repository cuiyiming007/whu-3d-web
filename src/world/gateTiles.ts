import { Model, Skin, unit } from './mesh.ts'
import { line } from './details.ts'
import { shade, TAU, type V3 } from './math.ts'

const stone=0xc6c1b7, white=0xf4efe5
const jade=0x167b7e, teal=0x268688, pale=0x64aaa0, deep=0x1b595b
const pitch=.286
const y0=.075, front=.667, back=.145, rise=.354

// Cross-sections perpendicular to the eave. The two end rolls turn towards
// the pier. Their caps meet the same line of centres as the straight ones.
function roll(m:Model,turn:number,col:number) {
  const a=Math.atan2(-turn,front-back),sin=Math.sin(a),cos=Math.cos(a)
  const at=(x:number,y:number,z:number):V3=>[x*cos+z*sin,y0+y,front+z*cos-x*sin]
  const axis:V3=[sin,0,cos]
  const normal=(x:number,y:number,z:number)=>unit(x*cos+z*sin,y,z*cos-x*sin)
  const ring=(theta:number,r:number,z:number):V3=>at(r*Math.cos(theta),r*Math.sin(theta),z)
  const n=16,k=m.index()
  // The glazed end is recessed inside a thick round rim. The local
  // medallion coordinates are shared with the other glazed tile ends.
  m.vertex(at(0,0,.022),axis,0x348f87,Skin.tileEnd,0,0)
  for(let i=0;i<n;i++){
    const t=i*TAU/n,x=Math.cos(t),y=Math.sin(t)
    m.vertex(ring(t,.069,.014),normal(.116*x,.116*y,1),0x267a73,Skin.tileEnd,x,y)
    m.face(k,k+1+i,k+1+(i+1)%n)
  }
  // A continuous shoulder overlaps the wall cap. Angled rolls have a
  // longer diagonal but exactly the same course heights as their neighbours.
  const depth=Math.hypot(front-back,turn)
  const origin=(f:number):V3=>[turn*f,y0+rise*f,front+(back-front)*f]
  function barrel(f:number,r:number,tint:number,dr:number) {
    const [x,h,z]=origin(f)
    for(let i=0;i<n;i++){
      const u=i*TAU/n,s=Math.sin(u),c=Math.cos(u)
      // Vertical circular sections allow the lip of one piece to overlap
      // the next, even at the hipped end where it turns over the pier.
      const norm=normal(c,s,(s*rise+dr)/depth)
      m.vertex([x+c*r*cos,h+s*r,z-c*r*sin],norm,tint,Skin.lacquer)
    }
  }
  function join() {
    const base=m.index()-2*n
    for(let i=0;i<n;i++){
      const j=base+i,e=base+(i+1)%n
      m.face(j,j+n,e)
      m.face(j+n,e+n,e)
    }
  }
  // Turn the glaze from the inside of the bead over its raised edge.
  // The radial component changes sign at the crown of the profile.
  for(const [r,z,tint,u,v] of [[.069,.014,deep,-.976,.218],[.071,.027,teal,-.59,.808],
    [.078,.026,teal,.595,.804],[.082,.017,jade,.976,.217]]){
    for(let i=0;i<n;i++){
      const t=i*TAU/n
      m.vertex(ring(t,r,z),normal(u*Math.cos(t),u*Math.sin(t),v),tint,Skin.lacquer)
    }
    if(r>.069)join()
  }
  barrel(.048,.081,col,-.043);join()
  for(let j=1;j<=4;j++){
    const f=j*.25
    barrel(f,.072,col,-.039);join()
    if(j===4)break
    // A short, forward-facing step, with a hard edge on either side.
    barrel(f,.072,col,2)
    barrel(f+.004,.08,shade(col,.78),2);join()
    barrel(f+.004,.08,shade(col,.78),.067)
    barrel(f+.019,.081,col,.013);join()
  }
  const [x,h,z]=origin(1)
  const cap=Array.from({length:n},(_,i):V3=>{
    const t=TAU*i/n,c=.072*Math.cos(t)
    return [x+c*cos,h+.072*Math.sin(t),z-c*sin]
  })
  m.cap(cap.reverse(),col,Skin.lacquer)
}

// The pan ends are lighter, leaf-shaped and slightly behind the round ends.
// Stack four separate courses, with a lip and a shadow below each joint.
function pan(m:Model,left:number,right:number) {
  const at=(i:number,t:number,offset=0):V3=>{
    const u=i/6,arc=Math.sin(Math.PI*u)
    return [(u-.5)*pitch+t*(left*(1-u)+right*u),
      .047-.054*arc+t*rise+offset,.647-.497*t]
  }
  for(let i=0;i<6;i++){
    for(let j=0;j<4;j++){
      const t=j*.25,v=t+.25
      const a=at(i,t,.017),b=at(i+1,t,.017)
      m.quad(a,b,at(i+1,v),at(i,v),j%2?0x488f88:0x4e9b92,Skin.lacquer)
      m.quad(at(i,t,-.008),at(i+1,t,-.008),b,a,j?deep:jade)
    }
  }
  const k=m.index()
  for(let i=0;i<=8;i++){
    const t=(i-4)*.25,u=Math.abs(t)
    const y=.064-.054*Math.cos(t*Math.PI*.315)
    const tip=-.065+.031*u+.052*u*u*u
    const x=t*.09
    m.vertex([x,y,.647],[0,.17,.985],pale,Skin.tileEnd,t+3,1.05)
    m.vertex([x,tip,.658],[0,-.083,.997],0x7abaac,Skin.tileEnd,t+3,-1)
    if(i){
      const j=k+2*i
      m.face(j-2,j-1,j)
      m.face(j,j-1,j+1)
    }
  }
}

// The pale rafter ends are centred under the rolls.
export function gateAwning(m:Model,n:number) {
  const length=pitch*(n-1)
  const turn=(i:number)=>i===0?.281:i===n-1?-.281:0
  // Clip the corners of both fascia and bedding to the line of the hips.
  const slope=(x:number,z:number)=>(length*.5+.031)-Math.max(0,.628-z)*x
  const side=(s:number,z:number,y:number,x:number):V3=>[s*slope(x,z),y,z]
  const fill=(low:number,high:number,far:number,near:number,hip:number,tint:number)=>{
    const a=(s:number,y:number)=>side(s,far,y,hip)
    const b=(s:number,y:number)=>side(s,near,y,hip)
    m.quad(b(-1,low),b(1,low),b(1,high),b(-1,high),tint,Skin.carving)
    m.quad(b(1,low),a(1,low),a(1,high),b(1,high),tint,Skin.carving)
    m.quad(a(-1,low),b(-1,low),b(-1,high),a(-1,high),tint,Skin.carving)
    m.quad(a(-1,low),a(1,low),b(1,low),b(-1,low),shade(tint,.79),Skin.carving)
    m.quad(b(-1,high),b(1,high),a(1,high),a(-1,high),white,Skin.carving)
  }
  fill(-.087,.005,.147,.626,.571,0xd6d2c7)
  m.box(0,-.158,.338,length-.49,.086,.376,0x968f83,Skin.carving)
  m.box(0,-.117,.381,length-.415,.041,.439,stone,Skin.carving)
  // Continuous stone bedding prevents daylight showing through the
  // junction of the pans and barrels when viewed from above.
  for(const s of [-1,1]){
    const toe=side(s,.626,-.026,.571),edge=side(s,.15,.302,.571)
    const inside=side(s,.15,-.046,.571)
    m.tri(toe,inside,edge,stone)
  }
  m.quad(side(-1,.626,-.026,.571),side(1,.626,-.026,.571),
    side(1,.15,.302,.571),side(-1,.15,.302,.571),teal)
  line(n,length,(x,i)=>{
    const t=turn(i)
    // The green bedding and low half-round backs retain the silhouette
    // beyond the distance at which the individual glazed courses load.
    m.beam([x,y0+.019,.628],[x+t,y0+rise,.147],.054,jade,6)
    m.at(x+t*.43,0,.444,Math.atan2(-t,.51),()=>m.box(0,-.154,0,.135,.067,.397,white,Skin.carving))
  })
  m.detail(()=>{
    line(n,length,(x,i)=>m.at(x,0,0,0,()=>roll(m,turn(i),i%3===1?teal:jade)))
    line(n-1,length-pitch,(x,i)=>m.at(x,0,0,0,()=>pan(m,turn(i),turn(i+1))))
  })
}
