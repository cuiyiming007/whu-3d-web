import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import type { V3 } from './math.ts'

const green=0x345e4f,black=0x2d3432,cream=0xd6c8b3

/** A flat-stone basement with high windows on either side of an
 * arched steel grille. The pavement climbs between stair landings. */
export function fanDoor(m:Model,b:Block,e:Block['edges'][number]){
  const ground=(x:number)=>b.relief.meshHeight(...e.frame.world(x,.425))
  const y=Math.max(ground(0),ground(-1.064),ground(1.064))+.057
  const top=y+3.07,z=.297,width=e.width-.074
  const landing=b.y+2*b.pitch+.166
  m.wall(0,b.low-1,.042,width,landing-b.low+1,cream,Skin.washed)
  m.wall(0,b.low-1,.058,width,y-b.low+1.842,0xbdb098,Skin.ashlar)
  for(const s of sides){
    const x=s*2.879
    m.wall(x,y+1.483,.094,1.981,.581,0x72614c)
    m.wall(x,y+1.53,.115,1.861,.474,0x465452,Skin.glass,3,1)
    m.box(x,y+1.39,.144,2.047,.089,.251,0xc6bda7)
    // The next landing crosses the line of the canopy. Its railings
    // sit in the same high opening on each side of the upper door.
    const rise=landing-y-2.617
    m.box(x,y+2.289,.363,2.811,.161,.751,0xb5a592)
    m.wall(x,y+2.45,.067,2.742,rise,0x526561,Skin.glass,3,1)
    m.detail(()=>{
      for(let j=-8;j<=8;j++)m.wall(x+j*.164,y+2.451,.681,.034,1.061,black)
      m.box(x,y+3.471,.688,2.714,.071,.084,black)
    })
    m.box(s*1.229,y-.874,.121,.339,3.968,.274,0xd2c4ac,Skin.render)
  }
  m.box(0,y-.572,.275,2.155,.607,.71,0xb6aa98,Skin.granite)
  m.box(0,top,.612,2.96,.142,1.303,0xa09789)
  m.box(0,top+.131,.21,2.834,.675,.523,cream,Skin.render)
  m.box(0,landing-.091,.137,width,.143,.356,0xc4b9a6)
  m.at(0,y,z,0,()=>{
    const spring=1.967,r=1.067
    m.wall(0,0,0,2*r,spring,black)
    const point=(i:number,rad:number,d:number):V3=>[rad*Math.cos(i*Math.PI/16),spring+rad*.833*Math.sin(i*Math.PI/16),d]
    for(let i=0;i<16;i++){
      m.tri([0,spring,0],point(i,r,0),point(i+1,r,0),black)
      m.quad(point(i,r+.024,.041),point(i+1,r+.024,.041),point(i+1,r-.042,.041),point(i,r-.042,.041),green)
    }
    m.wall(0,.816,.038,2.058,.454,green,Skin.metal)
    m.detail(()=>{
      for(let i=1;i<16;i+=2)m.beam([0,spring,.054],point(i,r-.016,.054),.021,green,5)
      for(const s of sides){
        for(const x of [1.039,.982,.618])m.box(s*x,.055,.058,.043,spring-.052,.055,green)
        for(let j=0;j<4;j++)m.wall(s*.839,1.714+j*.073,.069,.388,.032,green)
        for(let j=0;j<4;j++)m.wall(s*(.696+j*.08),.062,.071,.021,1.624,green)
      }
      for(let i=-6;i<=6;i++)m.wall(i*.094,.061,.073,.027,1.656,green)
      for(const y of [.082,.791,1.251,1.681,1.927])m.wall(0,y,.082,2.095,.043,green)
      for(let i=0;i<=8;i++){
        const a=i*Math.PI/8
        m.beam([0,1.671,.086],[.364*Math.cos(a),1.671+.286*Math.sin(a),.086],.017,green,5)
      }
      for(const k of [-1,1])m.beam([k*1.136,2.28,-.067],[k*1.136,3.08,.897],.03,0x655948,6)
    })
  })
}
