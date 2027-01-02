import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { TAU, type V2, type V3 } from './math.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { glaze } from './heritageRoof.ts'
import { tileDrip, tileEnd } from './roofOrnaments.ts'
import { moulding, panel } from './stoneRelief.ts'
import { clubName } from './clubName.ts'

const red=0x803034,cut=0x582224,rim=0x963d40
const inscription=['一九三七年至一九三八','年周恩来董必武同志先','后多次在此讲演宣传我',
  '党抗日主张宣讲党的抗','日救国十大纲领','一九八三年十一月','武汉大学立']

function tablet(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/384,c.canvas.height/537)
  c.textAlign='center'
  c.textBaseline='middle'
  for(const [i,v] of inscription.entries()) {
    const large=i<5
    c.font='bold '+(large?31:21)+'px "KaiTi","STKaiti","Noto Serif CJK SC",serif'
    c.fillStyle='#463a32'
    const x=large?303-i*43:52
    for(const [j,t] of [...v].entries())
      c.fillText(t,x,large?62+j*45:(i===5?127:297)+j*(i===5?22:27))
  }
}

// The leaf is solid outside the circular light. Set the dark backing
// well behind the fretwork so the side faces are visible from the bridge.
function roundLight(m:Model){
  const n=40
  const p=(j:number,r:number,z:number):V3=>[r*Math.cos(j*TAU/n),r*Math.sin(j*TAU/n),z]
  m.wall(0,-.326,-.049,.652,.652,0x291817)
  for(let j=0;j<n;j++){
    // Intersect the radial line with the square cut-out in the door leaf.
    const square=(j:number)=>p(j,.327/Math.max(Math.abs(Math.cos(j*TAU/n)),Math.abs(Math.sin(j*TAU/n))),.001)
    m.quad(square(j),square(j+1),p(j+1,.215,.001),p(j,.215,.001),red,Skin.lacquer)
    m.quad(p(j,.215,.001),p(j+1,.215,.001),p(j+1,.215,-.05),p(j,.215,-.05),cut)
  }
  m.detail(()=>{
    const rimProfile=[
      [.316,0,red],[.311,.011,cut],[.292,.027,red],[.251,.031,rim],
      [.243,.019,cut],[.226,.02,red],[.214,.028,rim],[.209,.012,cut],[.21,-.029,cut],
    ]
    for(let j=0;j<n;j++)for(let i=1;i<rimProfile.length;i++){
      const [a,b]=rimProfile[i-1],[r,z,col]=rimProfile[i]
      m.quad(p(j,a,b),p(j+1,a,b),p(j+1,r,z),p(j,r,z),col)
    }
    for(const s of sides){
      m.box(s*.108,-.023,-.009,.032,.046,.028,red)
      m.box(0,s*.098-.017,-.009,.045,.034,.028,red)
      for(const t of sides){
        // The narrow centre line, the two square elbows and the return
        // into a pointed hook are all cut from one piece.
        const shape:V2[]=[
          [.215,.012],[.011,.012],[.011,.184],[.066,.174],[.108,.145],[.146,.081],
          [.067,.081],[.067,.119],[.095,.118],[.078,.129],[.066,.135],[.046,.14],[.046,.05],[.18,.05],
        ]
        const arris:V2[]=[
          [.209,.029],[.029,.029],[.029,.164],[.064,.153],[.094,.132],[.124,.1],
          [.082,.1],[.083,.102],[.117,.1],[.094,.132],[.064,.153],[.029,.164],[.029,.029],[.19,.029],
        ]
        const point=([x,y]:V2,z:number):V3=>[s*x,t*y,z]
        panel(m,shape.map(([x,y])=>[s*x,t*y]),-.013,.01,red,cut,p=>p,0)
        shape.forEach((a,i)=>{
          const j=(i+1)%shape.length,b=shape[j]
          m.quad(point(a,.011),point(b,.011),point(arris[j],.027),point(arris[i],.027),i<5?red:rim)
        })
        m.ellipsoid(s*.119,t*.137,.02,.014,.014,.014,rim,8,4)
        // The triangle outside the circular moulding contains a tiny
        // flower flanked by two curls, repeated in all four corners.
        const corner:V2[]=[[.318,.112],[.318,.316],[.114,.316],[.182,.281],[.249,.219]]
        panel(m,corner.map(([x,y])=>[x*s,y*t]),.002,.006,0x652822,cut,p=>p,0)
        for(const l of sides){
          const q:V2[]=[[.318,.137],[.298,.184],[.298,.227],[.278,.252],[.284,.264],[.296,.244]]
          moulding(m,q.map(([a,b])=>[(l>0?a:b)*s,(l>0?b:a)*t]),.008,.006,.007,rim,red)
        }
        for(let j=0;j<5;j++){
          const a=TAU*j/5
          m.ellipsoid(s*(.262+.021*Math.cos(a)),t*(.267+.022*Math.sin(a)),.011,.013,.014,.012,red,5,3)
        }
        m.ellipsoid(s*.262,t*.267,.018,.014,.014,.009,rim,6,3)
      }
    }
  })
}

function doorLeaf(m:Model) {
  m.box(0,.017,.075,.856,1.42,.082,red,Skin.lacquer)
  m.box(0,2.087,.075,.856,.134,.082,red,Skin.lacquer)
  for(const s of sides)m.box(s*.377,1.437,.075,.102,.65,.082,red,Skin.lacquer)
  m.at(0,1.762,.116,0,()=>roundLight(m))
  m.detail(()=>{
    // Six long reeds run up to the roundel. The small lower panel
    // is set into the leaf with a bevelled frame and two curled leaves.
    line(7,.584,x=>{
      const y=1.762-Math.sqrt(.315**2-x*x)
      m.wall(x,.629,.119,.009,y-.629,0x69222b)
      m.quad([x+.006,.629,.12],[x+.015,.641,.117],[x+.015,y,.117],[x+.006,y,.12],rim)
    })
    for(let j=0;j<6;j++){
      const x=(j-3)*.584/6
      m.quad([x+.003,.629,.118],[x+.094,.629,.118],[x+.084,.653,.129],[x+.014,.653,.129],rim)
    }
    for(const k of [0,.061]){
      const w=.3-k,b=.034+k,h=.434-k
      moulding(m,[[-w,b],[w,b],[w,h],[-w,h],[-w,b]],.117,k?.007:.012,.012,rim,cut)
    }
    for(const s of sides){
      const p:V2[]=[]
      for(let j=0;j<21;j++){
        const k=.113-.0047*j
        p.push([(k*Math.cos(j*.339)-.084)*s,.206+k*Math.sin(j*.339)])
      }
      moulding(m,p,.122,.015,.014,rim,cut)
      moulding(m,[[0,.229],[.069*s,.286],[.114*s,.303],[.143*s,.29],[.158*s,.269]],.131,.014,.013,rim,red)
    }
    m.ellipsoid(0,.21,.137,.036,.028,.022,rim,9,4)
  })
}

// Five full-size text columns and two narrower lines sharing one margin.
function memorial(m:Model) {
  m.at(2.086,1.481,.025,0,()=>{
    m.box(0,-.539,0,.769,1.078,.074,weathered,Skin.granite)
    m.box(0,-.464,.037,.612,.928,.025,0xece5d6,Skin.lime)
    m.label(0,.001,.055,.597,.902,inscription.join('\n'),'#423832','transparent',undefined,tablet)
    m.detail(()=>{
      for(const s of sides){
        m.wall(s*.312,-.471,.056,.012,.942,limestone)
        m.wall(0,s*.464-.006,.056,.641,.012,cement)
      }
      // Fine diagonal crack visible at the lower right, clear of the inscription.
      moulding(m,[[.043,-.46],[.104,-.42],[.145,-.411],[.18,-.368],[.214,-.347],
        [.236,-.307],[.307,-.268]],.051,.0019,.001,0x908477,0xb9b2a3)
    })
  })
}

// Eleven small keys occupy the strip immediately above the west door.
// Unlike the inclined board on the hill side this band lies flush.
function westLintel(m:Model){
  m.box(0,2.449,.057,2.147,.299,.168,0xb7a894,Skin.render)
  m.box(0,2.477,.141,2.057,.225,.016,0x988778)
  for(const y of [2.445,2.699])m.box(0,y,.159,2.165,.047,.069,highlight)
  m.detail(()=>{
    const key:V2[]=[[-.092,.047],[-.09,.208],[.065,.208],[.065,.031],[-.039,.031],
      [-.039,.151],[.011,.151],[.011,.093]]
    line(11,1.868,x=>moulding(m,key.map(([a,b])=>[a+x,2.463+b]),.157,.032,.022,limestone,cement))
  })
}

export function clubUpperDoor(m:Model,east:boolean) {
  m.box(0,-.021,.004,2.224,2.487,.089,limestone,Skin.ashlar)
  m.wall(0,0,.056,1.927,2.318,0x532422)
  for(const s of sides){
    m.box(s*.93,.003,.092,.116,2.314,.189,red)
    m.box(s*1.055,.005,.044,.126,2.341,.178,highlight,Skin.render)
    m.at(s*.433,0,.021,0,()=>doorLeaf(m))
  }
  m.box(0,2.227,.121,1.921,.101,.141,red)
  m.box(0,2.328,.058,2.27,.121,.192,cement,Skin.ashlar)
  if(east){ clubName(m); memorial(m) }
  else {
    m.box(0,2.447,.048,2.226,.138,.174,limestone,Skin.ashlar)
    m.at(0,.107,-.047,0,()=>westLintel(m))
  }
  if(east)m.box(0,2.781,.167,2.447,.102,.381,weathered,Skin.render)
  m.box(0,2.849,.17,2.541,.076,.477,cement)
  m.at(0,3.107,0,0,()=>hood(m))
}

// Eleven blue rolls terminate above the sloping board. The two edge
// stones turn up into a thin lip with a raised oval below the point.
function hood(m:Model) {
  const pitch=.248
  const p=(i:number,t:number,v=0):V3=>[i*pitch,.309*t+.051*(i/5.5)**12*(1-t)+v,.768*(1-t)]
  for(let i=-6;i<6;i++){
    const a=Math.max(i,-5.55),b=-Math.max(-i-1,-5.55)
    m.quad(p(a,0,-.116),p(b,0,-.116),p(b,0),p(a,0),0x1c5759)
    m.quad(p(a,0),p(b,0),p(b,1),p(a,1),glaze)
    m.quad(p(a,0,-.129),p(b,0,-.129),p(b,.18,-.196),p(a,.18,-.196),weathered,Skin.render)
    m.quad(p(a,.18,-.196),p(b,.18,-.196),p(b,1,-.516),p(a,1,-.516),cement,Skin.render)
    if(i< -5)continue
    m.detail(()=>{
      const q=p(i,0)
      tileEnd(m,q,p(i-.5,0),null,.082,glaze)
      m.beam([q[0],q[1],q[2]+.016],p(i,1),.082,glaze,10,.077)
      for(const t of [.29,.674])m.beam(p(i,t),p(i,t+.038),.085,0x326f73,10,.082)
      if(i===5)tileDrip(m,p(5.5,0),.082,glaze)
    })
  }
  for(const s of sides)m.at(s*1.427,0,0,0,()=>{
    const at=([z,y,d]:V3):V3=>[d,y,z]
    panel(m,[[0,.154],[0,.451],[.316,.343],[.607,.264],[.764,.294],[.923,.452],
      [.964,.416],[.951,.311],[.842,.178],[.857,.086],[.931,.041],[.842,.008],[.475,.058]],
      -.069,.068,cement,limestone,at)
    m.detail(()=>{
      m.ellipsoid(0,.172,.867,.071,.093,.039,weathered,11,4)
      m.ellipsoid(0,.168,.885,.049,.079,.043,limestone,9,4)
      m.beam([-.078,.102,.864],[.087,.102,.863],.026,highlight,4)
      m.beam([0,.41,.934],[0,.435,.974],.067,limestone,6,.049)
    })
  })
}
