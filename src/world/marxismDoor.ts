import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { westPortal, westEntry } from './marxismPlan.ts'
import { facultyScript } from './marxismScript.ts'
import { paint, plaster, type Light } from './marxismWindows.ts'

const stone=0xd4c8b7,copper=0xc19079,glass=0x374c57
const {width,rise,apron,run,glass:face}=westPortal
const level=.087+rise

function entranceDoors(m:Model){
  line(3,westEntry.spacing*2,x=>{
    m.box(x,level,.027,1.516,3.382-level,.344,0x685844)
    m.wall(x,2.635,face,1.421,.695,glass,Skin.glass,1,1)
    for(const s of sides){
      const u=x+s*.373
      m.wall(u,level+.154,face,.696,1.621,0x34454e,Skin.glass,1,1,.642)
      m.detail(()=>{
        m.box(u,1.443,face+.017,.703,.063,.036,0x795146)
        m.box(x+s*.058,1.386,face+.079,.027,.624,.035,0xb79869)
        m.box(u,level+.023,face+.011,.708,.132,.043,0x7d7b73)
      })
    }
    m.box(x,2.492,face+.007,1.538,.146,.104,paint)
    m.box(x,3.352,face+.009,1.52,.049,.083,0x90806d)
  })
  line(4,westEntry.spacing*3,u=>m.box(u,level,.026,.376,11.407,.066,plaster,Skin.render))
  // The narrow plate above the middle door is in the shadow of the fascia.
  m.box(0,3.413,.191,1.514,.257,.062,0xa69785,Skin.render)
  m.label(0,3.53,.236,1.243,.157,'马克思主义学院','#54443c','transparent')
}

export function westDoor(m:Model,lights:Light[],wingCenter:number){
  const {center,spacing}=westEntry
  for(let i=0;i<3;i++){
    const x=center-wingCenter+(i-1)*spacing
    lights.push([x,5.113,1.731,2.076,[.583,.672,.553][i]])
    lights.push([x,8.992,1.731,2.079,i===2?-.527:.552])
  }
  m.at(westPortal.u-wingCenter,0,0,0,()=>westPorch(m))
}

function westPorch(m:Model){
  m.box(0,-.162,face+apron/2-.163,width,.162+level,apron+.372,stone,Skin.granite)
  for(let i=0;i<4;i++){
    const a=level-i*rise/4,z=face+apron+run*(i+.5)/4
    m.box(0,-.158,z,width,.158+a,run*.254,0xb1a698,Skin.granite)
    m.box(0,a-.051,z+run/8,width+.023,.054,.087,0xd1c6b2)
  }
  // The fascia meets the return wall on the left. The three doors and
  // the inscription are offset to the right of its centre.
  const {center,left,right,top,under,front}=westEntry
  const u=center-westPortal.u,c=(left+right)/2-westPortal.u,w=right-left
  m.at(u,0,0,0,()=>entranceDoors(m))
  m.box(c,under,front/2,w,.117,front,paint)
  m.box(c,under,front-.097,w,top-under,.21,copper,Skin.panel,.934)
  for(const s of sides)m.box(c+s*(w/2-.074),under,front/2,.153,top-under,front,copper,Skin.panel)
  m.box(c,top-.035,front/2,w+.04,.049,front+.065,0x8b7463)
  m.at(u-.112,(top+under)/2,front+.017,0,()=>facultyScript(m))
  m.detail(()=>{
    line(11,w-.081,x=>m.wall(c+x,under,front+.016,.011,top-under,0x855f4c))
    line(4,7.614,x=>{
      m.box(c+x,under-.046,front*.649,.394,.062,.177,0x756153)
      m.box(c+x,under-.058,front*.649,.345,.017,.141,0xe5deda)
    })
    m.box(c,under-.052,front-.013,w+.05,.053,.08,0x755d51)
  })
}
