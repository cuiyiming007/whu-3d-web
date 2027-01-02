import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'

// The rear dormers of No. 7 have an almost semicircular folded hood.
// Three verticals frame a pair of rectangular lights under the arch.
// Origin is on the pitch below the sill. Trim the back to the same slope.
export function sashHood(m:Model,w:number,h:number,slope:number,paint:number,cover=0x79716c){
  const n=18,r=w/2
  const frame=cover===0x79716c?0xbeb9aa:shade(cover,1.22),seal=0x3f3936
  const inner=r*.761
  function p(i:number,k:number,z:number,dy=0):V3{
    const a=i*Math.PI/n
    return [r*k*Math.cos(a),.052+(h-.052)*k*Math.sin(a)+dy,z]
  }
  function back(i:number):V3{
    const [x,y]=p(i,1,0,.045)
    return [x,y,-(y+.009)/slope]
  }
  archedPane(m,.052,.002,r*.846,(h-.052)*.846,n,0x29363a)
  for(let i=0;i<n;i++){
    m.quad(p(i+1,.846,0),p(i,.846,0),p(i,.846,.084),p(i+1,.846,.084),seal)
    m.quad(p(i+1,.846,.084),p(i,.846,.084),p(i,.973,.084),p(i+1,.973,.084),frame)
    m.quad(p(i+1,.973,.084),p(i,.973,.084),p(i,1,.084),p(i+1,1,.084),seal)
    m.quad(p(i+1,1,.084),p(i,1,.084),back(i),back(i+1),cover,Skin.render)
    m.detail(()=>{
      m.beam(p(i,1,.083),p(i+1,1,.083),.022,shade(frame,1.1),5)
      m.beam(back(i),back(i+1),.028,0x524236,4)
    })
  }
  for(const i of [-1,0,1]){
    const t=i*.523
    const y=(h-.052)*Math.sqrt(.846**2-t*t)
    m.box(t*r,.049,.029,.062,y,.048,paint)
  }
  m.box(0,.064,.027,r*1.095,.068,.054,paint)
  m.box(0,-.053,.032,2*inner+.246,.116,.206,0x908b83)
  m.detail(()=>{
    m.box(0,.016,.062,w-.117,.051,.218,frame)
    m.box(0,-.067,.184,w-.069,.049,.097,0x776355)
  })
}

// A single sheet behind the muntins. Giving every triangle a full pane
// would paint extra radial bars across the glass, including the centre.
export function archedPane(m:Model,y:number,z:number,r:number,h:number,n:number,col:number){
  const k=m.index()
  m.vertex([0,y,z],[0,0,1],col,Skin.glass,.5,.071)
  for(let i=0;i<=n;i++){
    const a=i*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
    m.vertex([r*c,y+h*s,z],[0,0,1],col,Skin.glass,.5+.429*c,.071+.858*s)
    if(i)m.face(k,k+i,k+i+1)
  }
}

/** Rolled metal hoods on the upper row. A rectangular pair of sashes
 * sits inside the red semicircle. The pale flashing follows the curve
 * where the sheet metal meets the pitch. Set the sill 39 mm above it. */
export function roundLight(m:Model,tile:number,slope:number,r=.892){
  const red=0x83322b,n=22
  const p=(j:number,d:number,z:number):V3=>{
    const t=j*Math.PI/n
    return [(r+d)*Math.cos(t),.079+(r+d)*Math.sin(t)*.954,z]
  }
  const edge=(j:number):V3=>{
    const [x,y]=p(j,.045,0)
    return [x,y,-(y+.021)/slope]
  }
  for(let j=0;j<n;j++){
    m.tri([0,.073,0],p(j,0,0),p(j+1,0,0),0x362527)
    m.quad(p(j+1,-.081,.019),p(j,-.081,.019),p(j,.002,.019),p(j+1,.002,.019),red)
    m.quad(p(j+1,0,.072),p(j,0,.072),p(j,.045,.072),p(j+1,.045,.072),shade(tile,1.31))
    m.quad(p(j+1,.046,.078),p(j,.046,.078),edge(j),edge(j+1),tile,Skin.weathered)
    m.detail(()=>{
      m.beam(edge(j),edge(j+1),.064,0xd3c2ab,6)
      if(j%2===1)m.beam(p(j,.051,.068),edge(j),.015,shade(tile,.78),4)
    })
  }
  const a=r*.491,h=r*.795
  m.wall(0,.066,.007,2*a,h-.066,0x3b3131,Skin.glass,2,2,.72)
  for(const x of [-a,0,a])m.box(x,.061,.048,x===0?.047:.073,h-.061,.063,red)
  for(const y of [.357,h])m.box(0,y,.051,a*2,.053,.062,red)
  m.box(0,-.031,.017,r*2+.095,.157,.211,red)
  m.box(0,-.044,.047,r*2+.138,.067,.216,0xbda88e,Skin.render)
}
