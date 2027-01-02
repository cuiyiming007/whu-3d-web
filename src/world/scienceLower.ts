import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { lowerEntry as door, stairCourt as p } from './scienceTerrace.ts'
import type { V3 } from './math.ts'

const stone=0xb8ab94,metal=0x414647,red=0x6e3630
const sill=p.low+door.height,deep=.336
const head=-.398,foot=-1.842,step=1.129

function panelDoor(m:Model) {
  m.wall(0,sill,-.301,1.549,2.583,0x4e3831)
  m.box(0,sill-.151,-.155,1.56,.163,.337,weathered,Skin.granite)
  for(const s of sides){
    const x=s*.357
    m.box(x,sill+.036,-.257,.707,2.461,.079,red,Skin.render)
    m.detail(()=>{
      for(const h of [.289,1.469,1.907]){
        const a=h<1?1.008:.262
        m.wall(x,sill+h,-.211,.497,a,0x582e2b)
        m.wall(x,sill+h+.027,-.202,.441,a-.054,0x804039,Skin.render)
      }
    })
  }
  m.detail(()=>{
    m.box(0,sill+2.465,-.198,1.495,.059,.074,0x68382c)
    m.box(.091,sill+1.042,-.155,.069,.251,.053,0x947751)
    m.box(.052,sill+1.166,-.107,.161,.042,.079,metal)
    m.ellipsoid(-.27,sill+1.842,-.216,.022,.022,.026,metal,7,4)
  })
}

function light(m:Model) {
  m.wall(0,foot,-.291,.644,head-foot,0x463d36)
  m.wall(0,foot+.033,-.26,.599,head-foot-.069,red)
  m.wall(0,foot+.114,-.245,.464,head-foot-.209,0x47575b,Skin.glass,2,2,.653)
  m.detail(()=>{
    m.wall(0,foot+.085,-.227,.024,head-foot-.141,metal)
    m.wall(0,foot+.774,-.222,.561,.028,metal)
    for(const s of sides)m.box(s*.277,foot+.02,-.238,.059,head-foot-.061,.041,red)
    m.box(0,foot-.025,-.136,.646,.051,.297,cement,Skin.granite)
  })
}

function downpipe(m:Model){
  const c=0x47515a
  m.column(0,p.low+.015,.13,.074,-p.low-.742,c,12)
  m.detail(()=>{
    for(const h of [-3.506,-2.101,-.869,-.771])m.column(0,h,.13,.089,.052,metal,12)
    const q=(u:number):V3=>[0,-.734+.173*Math.sin(u),-.043+.173*Math.cos(u)]
    for(let i=0;i<5;i++)m.beam(q(i*Math.PI/10),q((i+1)*Math.PI/10),.076,c,10)
    m.beam(q(1.071),q(1.364),.092,metal,10)
  })
}

// The upper terrace is cut back at its two ends. These six openings go
// into that recess. All returns and lintels stop short of the back wall.
export function lowerWall(m:Model,s:number) {
  const z=p.side-door.z
  let from=-z
  const block=(a:number,b:number,l=p.low-.356,h=p.high)=>{
    m.box(s*(a+b)/2,l,-deep/2,b-a,h-l,deep,stone,Skin.ashlar,.756)
  }
  const opening=(x:number,w:number,y:number,top:number,draw:(m:Model)=>void)=>{
    block(from,x-w/2)
    block(x-w/2,x+w/2,p.low-.356,y)
    block(x-w/2,x+w/2,top,p.high)
    m.at(s*x,0,0,0,()=>draw(m))
    from=x+w/2
  }
  opening(0,1.551,sill,sill+2.579,panelDoor)
  const first=1.571
  line(5,4*step,u=>opening(first+step*2+u,.637,foot,head,light))
  block(from,door.z-p.lab)
  m.at(s*(first+step*.5),0,0,0,()=>downpipe(m))
  m.detail(()=>{
    const l=p.side-p.lab-p.curve
    m.box(s*(l/2-z),-.164,.011,l,.135,.118,weathered,Skin.granite)
    m.box(s*(l/2-z),-.058,.041,l,.042,.11,limestone)
  })
}
