import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { sides } from './details.ts'
import { reveal, soldier } from './upperMasonry.ts'
import { stair, dw, dh, step, paving } from './tenPlan.ts'

// Two light stone risers flanked by the dark nosing returns.
// The metal weather strip is above these, part of the door frame.
function threshold(m:Model){
  const {back,toe,width,rise}=stair
  const dark=0x545c60
  for(const [y,z] of [[paving-step,toe],[paving-step+rise,back]]){
    m.box(0,y,z/2-.01,width,rise,z+.019,dark,Skin.stone)
    m.wall(0,y,z+.001,width-.339,rise-.011,0xb4ac9e,Skin.granite)
    m.slab(0,y+rise+.001,z/2,width-.339,z,0xc6bfae,Skin.granite)
    m.detail(()=>{
      m.box(0,y+rise-.016,z,width+.009,.014,.018,0x61676b,Skin.stone)
      m.box(0,y+rise-.016,z+.001,width-.339,.014,.019,0xd0c8b8,Skin.granite)
    })
  }
  m.box(0,0,.044,dw-.125,.043,.099,0x9b9187,Skin.metal)
}

function panel(m:Model,x:number,y:number,w:number,h:number,c:number){
  // A raised outside arris and a recessed field. The return actually
  // catches the light, even when viewed edge-on from the garden.
  const pt=(s:number,t:number,a:number,z:number):V3=>
    [x+s*(w/2-a),y+h/2+t*(h/2-a),z]
  function bead(a:number,b:number,d:number,e:number,paint:number){
    for(const s of sides){
      m.quad(pt(s,s,a,d),pt(-s,s,a,d),pt(-s,s,b,e),pt(s,s,b,e),paint,Skin.lacquer)
      m.quad(pt(s,-s,a,d),pt(s,s,a,d),pt(s,s,b,e),pt(s,-s,b,e),paint,Skin.lacquer)
    }
  }
  bead(0,.014,.047,.068,c)
  bead(.014,.033,.068,.054,shade(c,.775))
  bead(.033,.042,.054,.061,c)
  m.wall(x,y+.042,.061,w-.084,h-.084,c,Skin.lacquer)
}

export function doorway(m:Model,museum:boolean){
  const c=museum?0x66282a:0x8a292c
  reveal(m,dw,dh,.089,0x898d89)
  m.box(0,0,-.042,dw,dh-.002,.135,0x412221)
  m.box(0,.035,.017,dw-.093,dh-.105,.057,c,Skin.lacquer)
  threshold(m)
  if(!museum)soldier(m,0,dh,dw+.054,.228,.007,0x969086)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*(dw/2-.028),0,.038,.056,dh-.028,.068,shade(c,1.092),Skin.lacquer)
      m.box(s*(dw/2-.067),.034,.046,.015,dh-.092,.023,shade(c,1.349),Skin.lacquer)
      for(const y of [.319,1.51])m.column(.576*s,y,.061,.016,.153,0x684338,7)
    }
    m.box(0,dh-.058,.039,dw-.056,.048,.073,shade(c,1.072),Skin.lacquer)
    // One panel across the inactive leaf, two across the wider one.
    m.wall(-.264,.043,.048,.011,dh-.122,0x311d1d)
    for(const x of [-.414,-.009,.327]){
      const w=x<-.26?.217:.201
      for(const [y,h] of [[.183,.627],[.971,.548],[1.623,.175]])panel(m,x,y,w,h,c)
    }
    m.ellipsoid(.143,1.51,.064,.037,.037,.024,0xb1997f,10,4)
    m.ellipsoid(.143,1.51,.087,.023,.023,.008,0x342226,8,4)
    m.box(-.178,.928,.071,.072,.285,.048,0x786559,Skin.metal)
    m.box(-.178,1.082,.128,.031,.039,.084,0x6f5646)
    m.box(-.126,1.089,.164,.134,.023,.033,0xc5bcae,Skin.metal)
    m.wall(-.178,1.009,.098,.019,.033,0x47352f)
    m.ellipsoid(.432,dh-.169,.061,.036,.021,.019,0x8e8078,8,4)
  })
}
