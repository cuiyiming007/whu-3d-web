import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { cement, limestone } from './heritage.ts'
import { sides } from './details.ts'
import { bridge, corbelPitch, deckFront, diagonal, gate, ground, mouth, rim, upper } from './fieldStairPlan.ts'

const paint=0xf6f2f0,red=0x8b3f43,metal=0x422e2d,stud=0xc97c5c
const radius=2.694,ring=3.164

// The crown has a small inward cusp. Each springing has a deeper one.
// Keep the outer arch and the fine bead just inside it circular.
function archPoint(a:number,r:number,z:number):V3{
  const t=Math.abs(Math.PI*.5-a)
  const notch=(depth:number,u:number)=>depth*Math.pow(Math.max(0,1-u),2.54)
  const q=r===radius?r-notch(.104,t/.125)-notch(.182,Math.abs(t-Math.PI/4)/.164):r
  return [q*Math.cos(a),q*Math.sin(a)-.012,z]
}

function doors(m:Model){
  const count=104
  for(let i=0;i<count;i++){
    const l=i*Math.PI/count,r=(i+1)*Math.PI/count
    const at=(a:number,z:number)=>archPoint(a,radius,z)
    const a=at(l,.167),b=at(r,.167),c=at(r,.036),d=at(l,.036)
    const col=i<count/2?red:0x843c3d
    m.quad([c[0],-.043,c[2]],[d[0],-.043,d[2]],d,c,col,Skin.lacquer,d[0]-c[0],(c[1]+d[1])/2)
    m.quad(a,b,c,d,0xd9c9b9,Skin.stone,radius*(r-l),.131)
    const u=archPoint(l,ring,.167),v=archPoint(r,ring,.167)
    m.quad(b,a,u,v,paint,Skin.render,.114,ring-radius)
    m.quad(u,archPoint(l,ring,-.024),archPoint(r,ring,-.024),v,cement,Skin.granite)
    m.detail(()=>{
      m.beam(archPoint(l,radius+.069,.171),archPoint(r,radius+.069,.171),.022,0xfffbf7,5)
      if(i%8===4)m.beam(archPoint(l,radius+.087,.169),u,.005,0xc9bdaf,4)
    })
  }
  m.box(0,0,.047,.024,2.559,.023,0x49262a)
  for(const s of sides){
    const x=s*1.377
    m.box(x,-.044,.081,.379,2.214,.089,paint,Skin.render)
    m.box(x,.444,.118,.342,.046,.109,limestone)
    m.box(x,.504,.118,.342,.019,.097,cement)
    for(let j=0;j<6;j++){
      const h=.568+.253*j
      m.wall(x,h-.014,.134,.222,.229,0x897462)
      m.wall(x,h+.004,.143,.185,.193,0x232025,Skin.glass,1,1)
      m.detail(()=>{
        for(const t of sides)m.box(x+t*.126,h-.04,.141,.035,.258,.039,0xe7e0d9,Skin.stone)
        m.box(x,h-.037,.145,.233,.038,.043,paint)
      })
    }
    // Four columns per leaf. Cut the two outer leaves to the arch.
    for(const x0 of [.152,1.681])for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      const u=x0+i*.307,y=.085+j*.308
      if(Math.hypot(u,y)>radius-.084)continue
      m.ellipsoid(s*u,y,.045,.038,.038,.034,stud,7,4)
    }
    m.box(s*.052,1.304,.068,.063,.159,.057,metal,Skin.metal)
    m.beam([s*.064,1.452,.081],[s*.042,1.349,.136],.019,metal,6)
  }
  m.box(.009,1.361,.139,.196,.041,.04,metal)
  m.box(.017,1.256,.156,.081,.115,.065,0x855846,Skin.metal)
}

// The vents sit flush with the sloping masonry below the short flights.
function vents(m:Model){
  const {a,l,f}=diagonal
  for(const s of sides)m.at(s*(l[0]+a[0])*.5,ground+2.701,(l[1]+a[1])*.5,s*(f.yaw-Math.PI*.5),()=>{
    m.box(0,0,.017,.673,.531,.046,0x524539,Skin.metal)
    m.wall(0,.042,.045,.588,.452,0x211f21)
    for(let i=0;i<7;i++)m.box(0,.062+i*.064,.059,.58,.018,.033,0x443f3d,Skin.metal)
    m.box(0,.034,.059,.037,.46,.034,0x554c42,Skin.metal)
  })
  // The small tablet is visible from the track. Its inscription cannot
  // be read reliably in the available images, so leave the face blank.
  m.box(-4.178,-3.708,rim+.083,.808,1.102,.147,0x54433b,Skin.granite)
  m.box(-4.178,-3.647,rim+.161,.699,.973,.043,0xe6dcd0,Skin.stone)
}

function services(m:Model){
  const x=-mouth+.284
  m.box(x,.032,.558,.769,.769,.674,0xc9c2b5,Skin.metal)
  m.box(x-.039,.062,.898,.576,.693,.028,0x5a544c)
  for(let j=0;j<10;j++)m.box(x-.036,.086+.072*j,.931,.578,.013,.022,0xe0d9c9,Skin.metal)
  for(const s of sides)m.box(x-.036+s*.118,.063,.934,.019,.689,.021,0xccc8b9,Skin.metal)
  const conduit:V3[]=[[2.648,4.145,.023],[2.944,3.967,.061],[3.061,3.692,.038],
    [3.117,3.081,.029],[3.079,1.733,.049],[3.167,.965,.092],[3.142,.331,.206]]
  for(let i=1;i<conduit.length;i++)m.beam(conduit[i-1],conduit[i],.013,0x5a5043,5)
}

export function fieldGate(m:Model){
  const z=deckFront-gate,h=upper-ground,w=2*mouth
  m.detail(()=>vents(m))
  m.at(0,ground,gate,0,()=>{
    m.wall(0,-.147,0,w,h-.096,0xe6d6be,Skin.ashlar,w*.991,h*1.374,.909)
    for(const s of sides){
      const u=(mouth+bridge)/2
      m.platform(s*u,-.332,z*.5,bridge-mouth,h+.092,z,0x987d70,Skin.pointedRubble,cement,Skin.stone,.773)
    }
    m.box(0,h-.258,z*.5,2*bridge+.105,.243,z+.156,0x988b79,Skin.granite)
    for(const j of [-1.5,-.5,.5,1.5]){
      const x=j*corbelPitch
      m.box(x,h-.485,z*.543,.313,.239,z+.085,limestone,Skin.granite)
      m.box(x,h-.347,z*.53,.369,.103,z+.176,cement,Skin.granite)
      m.detail(()=>m.box(x,h-.522,z*.571,.29,.057,z-.106,0xbcb4a6,Skin.stone))
    }
    doors(m)
    m.detail(()=>services(m))
  })
}
