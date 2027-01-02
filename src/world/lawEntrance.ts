import { Model, Skin } from './mesh.ts'
import { sides, stairs } from './details.ts'
import { brassPlate } from './protectionTablet.ts'
import { lawSteps } from './lionPlan.ts'

const left='湖北省刘道玉教育基金会',right='武汉大学数学与统计学院'
const english='LIU DAO YU EDUCATION FOUNDATION'

// The name of the university over the block type on the right jamb is
// in a looser hand. The English text on the other jamb runs top to bottom.
const school=[
  'M20 29L41 22 M12 48Q35 39 73 30 M25 55L27 75 M41 46L40 73 M40 59L55 53 M15 82L59 66 M52 10Q49 47 80 83L82 70 M70 12L79 20',
  'M23 17L33 23 M11 41L23 46 M18 64L26 76L38 48 M43 33Q65 28 76 22Q69 64 32 86 M48 43Q75 80 88 79',
  'M16 48Q37 41 78 34 M53 12Q51 59 15 86 M51 47Q70 80 89 81',
  'M30 21L36 29 M45 15L48 24 M69 10Q65 24 53 30 M20 36L16 48 M21 39Q50 28 82 31L74 42 M35 50L60 43L46 58Q62 76 47 86L36 79 M20 69L78 56',
]
function nameplate(c:CanvasRenderingContext2D,east:boolean) {
  c.scale(c.canvas.width/152,c.canvas.height/930)
  c.fillStyle=c.strokeStyle='#393839'
  c.textAlign='center'
  c.textBaseline='middle'
  if(east){
    c.lineCap='round'
    c.lineJoin='round'
    school.forEach((d,j)=>{
      c.save()
      c.translate(41,51+62*j)
      c.transform(.74,-.067,-.038,.716,0,0)
      c.lineWidth=7.1
      c.stroke(new Path2D(d))
      c.restore()
    })
    c.font='bold 68px "Noto Sans CJK SC","PingFang SC",sans-serif'
    Array.from(right.slice(4)).forEach((v,j)=>c.fillText(v,76,355+j*81))
    return
  }
  c.font='bold 61px "Noto Sans CJK SC","PingFang SC",sans-serif'
  Array.from(left).forEach((v,j)=>c.fillText(v,98,95+j*73))
  c.rotate(Math.PI/2)
  c.font='bold 35px Arial,sans-serif'
  c.fillText(english,463,-42,785)
}

// In the west elevation, facing the student club, the opening under
// the recessed lintel is filled in with light render.
export function westRecess(m:Model) {
  const surround=0xa28d7c
  for(const s of sides){
    m.box(1.309*s,.037,.157,.824,3.557,.415,surround,Skin.granite)
    m.box(1.677*s,.041,.183,.177,3.326,.271,0x96806f)
  }
  m.box(0,3.091,.165,3.3,.619,.402,surround,Skin.granite)
  m.box(0,.073,.116,1.812,3.043,.189,0x65544a)
  m.box(0,.245,.167,1.694,2.421,.141,0xddd0ad,Skin.render,.833)
  m.box(0,2.707,.19,1.614,.298,.097,0xbda387,Skin.granite)
  m.detail(()=>m.box(0,2.648,.205,1.712,.058,.097,0x8f7863))
  stairs(m,0,.037,1.313,2.128,.218,1.235,2)
}
export function lawEntrance(m:Model) {
  const brown=0x9c7e6c,light=0xb0927f,wood=0x552824
  const {height,front,inner,width}=lawSteps
  m.box(0,.011,(front+.128)/2,width,height-.011,front-.128,0xcebba2,Skin.granite,.8)
  m.box(0,height-.042,inner/2,1.934,height+.042,inner,0xd6c1a4,Skin.granite,.82)
  for(const s of sides){
    m.box(s*1.374,.015,.171,.882,3.554,.409,brown,Skin.render)
    m.box(s*1.367,.175,.061,.924,3.354,.205,0x806656,Skin.render)
    m.box(s*.812,.296,.145,.134,2.247,.203,0x896b58,Skin.render)
    m.box(s*.755,.297,.084,.067,2.251,.156,0x522f23)
  }
  m.box(0,3.129,.194,3.189,.666,.364,brown,Skin.render)
  m.box(0,2.529,.086,1.899,.618,.172,0x82634a,Skin.render)
  m.box(0,2.705,.189,1.547,.295,.083,light,Skin.render)
  m.wall(0,.314,.029,1.569,2.281,0x35221f)
  for(const s of sides){
    const x=s*.369
    m.box(x,.323,.054,.732,2.167,.052,wood,Skin.lacquer)
    m.detail(()=>{
      for(const [y,h] of [[.565,1.182],[1.805,.495]]){
        m.wall(x,y,.089,.518,h,0x391b19)
        m.wall(x,y+.025,.096,.476,h-.051,0x6b332c,Skin.render)
      }
      m.box(s*.066,1.371,.133,.022,.162,.042,0x96765a,Skin.metal)
    })
    const sign=s>0?right:left
    m.box(s*1.366,.571,.409,.469,2.656,.072,0xe1dbce)
    m.label(s*1.366,1.899,.451,.455,2.632,sign,'#33312f','#f0ece5',undefined,c=>nameplate(c,s>0))
  }
  m.detail(()=>{
    for(const s of sides){
      m.box(0,2.838+s*.126,.241,1.559,.025,.061,0x826855)
      m.box(0,2.839+s*.095,.246,1.447,.019,.027,0xc3a589)
      m.box(s*.766,2.712,.242,.029,.272,.063,0x816550)
    }
    m.box(0,5.421,.206,.179,.147,.228,0x625144)
    m.beam([0,5.459,.305],[0,5.459,.357],.09,0xdfceb0,8)
    m.box(0,5.524,.315,.273,.033,.177,0x554534)
  })
  brassPlate(m,-.041,3.404,.409,'法　学　院')
  m.box(-.353,1.791,.131,.601,.417,.027,0x244266)
  m.label(-.353,2.003,.148,.556,.376,'教学重地\n闲人免进','#f2efea','#203b62')
}
