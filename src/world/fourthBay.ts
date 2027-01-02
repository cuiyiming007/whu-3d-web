import { type Model, Skin } from './mesh.ts'
import { type V3, TAU, shade } from './math.ts'
import { sides, line } from './details.ts'
import { octagonBay } from './fourthPlan.ts'

const granite=0xbeb6a8,shadow=0x776c60,steel=0x334044

// On the lower light a small pivoted sash is propped open. The rectangular
// centre is framed by four diagonals, not spokes radiating from the middle.
function octagon(m:Model,h:number,open:boolean){
  const {r}=octagonBay,corner=r*(Math.SQRT2-1)
  const p=(i:number,radius:number,z:number):V3=>{
    const a=(i+.5)*TAU/8
    return [radius*Math.sin(a)/Math.cos(Math.PI/8),h+radius*Math.cos(a)/Math.cos(Math.PI/8),z]
  }
  const step=(i:number,a:number,z:number,b:number,w:number,col:number)=>{
    m.quad(p(i,a,z),p(i+1,a,z),p(i+1,b,w),p(i,b,w),col,Skin.render,.467,.189)
  }
  // A continuous pane behind the reveals keeps the reflection and
  // the UVs intact across all eight sides, without radial seams.
  m.wall(0,h-r,-.232,2*r,2*r,open?0x1f3034:0x35494c,Skin.glass,1,1)
  for(let i=0;i<8;i++){
    // Fill the chamfered corners of the opening but leave the reveal
    // clear all the way to the recessed metalwork.
    if(!(i%2)){
      const v=p(i+.5,r,-.001)
      m.tri([Math.sign(v[0])*r,h+Math.sign(v[1]-h)*r,0],p(i,r,0),p(i+1,r,0),granite,Skin.render)
    }
    step(i,r,0,r-.019,-.029,0xd0c7b8)
    step(i,r-.019,-.029,r-.026,-.211,i===3?0xaaa194:shadow)
    step(i,r-.026,-.211,r-.068,-.203,steel)
    m.beam(p(i,r-.039,-.196),p(i+1,r-.039,-.196),.021,steel,5)
  }
  for(const s of sides){
    m.box(s*corner,h-r+.051,-.172,.039,2*r-.102,.041,steel)
    m.box(0,h+s*corner-.022,-.165,2*r-.086,.044,.039,steel)
    for(const t of sides){
      m.beam([s*corner,h+t*corner,-.176],[s*.353,h+t*.341,-.176],.018,steel,5)
    }
  }
  if(!open)return
  const pt=(s:number,t:number):V3=>[s*corner,h+corner-.337*t,-.131+.317*t]
  m.quad(pt(-1,0),pt(-1,1),pt(1,1),pt(1,0),0x788386,Skin.glass,1,1)
  for(const s of sides){
    m.beam(pt(s,0),pt(s,1),.029,0x8b8f87,5)
    m.beam([s*corner,h-.154,-.154],pt(s,.853),.011,0xaba692,5)
  }
  for(const t of [0,1])m.beam(pt(-1,t),pt(1,t),.03,0xaba296,5)
}

export function fourthBay(m:Model){
  const {frame:f,half,lower,upper,r}=octagonBay
  const front=f.world(-half,0)[1]
  m.at(f.x,0,f.z,f.yaw,()=>{
    const band=(a:number,b:number,w=half*2)=>{
      m.wall(0,a,0,w,b-a,granite,Skin.render,w,b-a,.83)
    }
    band(-.328,lower-r)
    band(lower+r,upper-r)
    band(upper+r,7.465)
    for(const y of [lower,upper]){
      for(const s of sides)m.wall(s*(half+r)/2,y-r,0,half-r,2*r,granite,Skin.render,half-r,2*r,.9)
      octagon(m,y,y===lower)
    }
    line(5,5.413,y=>m.wall(0,3.431+y,.011,half*2,.016,0x8c7f72))
    m.detail(()=>{
      // Fine dormant stems over the joints leave the aperture clear.
      for(let i=0;i<16;i++){
        const s=i%2?1:-1,w=.734+.077*(i%8)
        const stem=(j:number):V3=>{
          const t=j/11
          const x=s*w+.142*Math.sin(5.621*t+i*7.06)+.067*Math.cos(i*3.49-j)
          return [x,1.17+(5.628-.117*(i%4))*t,.057+.008*(i%3)]
        }
        for(let j=i%5;j<11;j++){
          const a=stem(j),b=stem(j+1)
          m.beam(a,b,.011,0x5d5540,4)
          if((i+j)%4===0)m.beam(a,[a[0]-.152*s,a[1]+.241,a[2]],.008,0x79684e,3)
        }
      }
    })
  })
  // Narrow slit vents below the outer cornice.
  for(const s of sides){
    const x=4.168+s*.46
    m.wall(x,6.584,front+.026,.25,.496,0x3b3b35)
    m.box(x,6.577,front+.036,.038,.504,.046,shade(granite,.714))
    m.box(x,6.779,front+.038,.242,.036,.041,granite)
  }
}
