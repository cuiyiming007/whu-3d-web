import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { sides, line } from './details.ts'
import { roundLight } from './villaHoods.ts'
import { panelLeaf } from './villaBays.ts'
import { landingZ, third, eaves } from './eighteenPlan.ts'

const cream=0xe8e3d6

/** No. 18 has a narrow, open pair above the white arch. The north
 * window has a fixed top light and just the south leaf ajar. */
export function westSashes(m:Model,red:number){
  const y=third+1.341,x=landingZ-.398
  const leaf=(hinge:number,base:number,w:number,h:number,turn:number)=>{
    const s=Math.sign(turn),v=-s*w/2,c=0xa32a30
    m.at(hinge,base,-.039,turn,()=>{
      for(const t of sides){
        m.box(v+t*(w-.046)/2,0,0,.046,h,.045,c)
        m.box(v,h/2+t*(h-.054)/2-.026,0,w-.089,.052,.045,c)
      }
      m.wall(v,.038,0,w-.075,h-.077,0x5e6e73,Skin.glass,1,1,.717)
      m.detail(()=>{
        for(const a of [.227,h-.249])m.column(0,a,.027,.018,.133,0xa97954,7)
        m.box(-s*(w-.033),h*.468,.024,.024,.152,.061,0x4d3930)
      })
    })
  }
  for(const s of sides)leaf(x+s*.408,y+.031,.387,1.229,s<0?-.599:.617)
  leaf(-3.813+.546,third+1.185,.523,1.194,.453)
  m.detail(()=>{
    // The strip of pale replacement brick is toothed into the jamb.
    for(let i=0;i<18;i++){
      const w=i%2?.453:.334
      m.wall(x+.442+w/2,y-.003+.075*i,.005,w,.0751,shade(0xc9c7b9,1-.045*(i%3)),Skin.bond)
    }
    for(const s of sides)m.box(x+.416*s,y+.013,-.077,.051,1.26,.089,red)
    m.box(x,y,-.057,.04,1.281,.06,0x4f3330)
  })
}

export function southDoor(m:Model,w:number,h:number){
  m.wall(0,0,-.224,w,h,cream)
  m.at(0,0,.026,0,()=>panelLeaf(m,0,0,w-.151,h,0x50201e,false,false))
  for(const s of sides)m.box(s*(w/2-.036),.543,-.027,.084,h-.529,.124,cream)
  m.box(0,h-.059,-.017,w,.074,.126,cream)
  m.box(-.403,.971,.039,.094,.487,.064,0x221f24)
  m.box(-.402,1.059,.093,.028,.334,.039,0x302e29)
  m.box(-w/2-.116,.958,.03,.071,.113,.06,0xd9cfbb)
  m.detail(()=>{
    m.column(0,1.715,-.011,.023,.017,0xd1b589,7)
    m.box(-w/2-.116,1.225,.029,.032,.081,.044,0xf8efde)
    m.box(.006,.014,.107,w-.184,.053,.051,0xad8157,Skin.metal)
  })
}

export const pitch=.547
function stack(m:Model,grey:number,x:number,z:number){
  const top=11.818,foot=eaves+pitch*(6.506-Math.abs(x))
  m.box(x,eaves-.029,z,.565,top-eaves,1.55,grey,Skin.bond)
  m.box(x,top-.085,z,.651,.089,1.616,0xc5bfae,Skin.stone)
  m.box(x,top+.004,z,.655,.017,1.635,0x806b58)
  line(4,1.077,v=>{
    m.column(x,top+.012,z+v,.108,.654,0xded1b1,12,.093)
    m.column(x,top+.663,z+v,.065,.012,0x635440,12)
  })
  m.detail(()=>{
    m.at(x,foot,z,Math.sign(x)*Math.PI/2,()=>{
      const a=.826,l=.045-.364*pitch,r=.045+.359*pitch,c=0x827869
      m.quad([-a,l,.364],[a,l,.364],[a,r,-.359],[-a,r,-.359],c,Skin.metal)
      m.box(0,l-.025,.287,1.542,.185,.037,0x867d72,Skin.metal)
      for(const s of sides)m.quad([s*.784,l,.312],[s*.784,r,-.301],[s*.784,r+.127,-.301],[s*.784,l+.127,.312],c,Skin.metal)
    })
  })
}

/** The two narrow rectangular lights lie flush with the roof. The
 * three red barrel hoods stand lower down the same courses of tile. */
function pane(m:Model){
  const w=.781,d=.243
  const p=(x:number,z:number,h=0):V3=>[x,.06+h-z*pitch,z]
  m.quad(p(-w,d),p(w,d),p(w,-d),p(-w,-d),0x625e5a,Skin.metal)
  m.quad(p(-w+.053,d-.032,.008),p(w-.053,d-.032,.008),p(w-.053,-d+.032,.008),p(-w+.053,-d+.032,.008),
    0x5a686b,Skin.glass)
  for(const s of sides){
    m.quad(p(-w,s*d,-.08),p(w,s*d,-.08),p(w,s*d),p(-w,s*d),0x8d8173,Skin.metal)
    m.quad(p(s*w,d,-.08),p(s*w,-d,-.08),p(s*w,-d),p(s*w,d),0x958774,Skin.metal)
    m.beam(p(-w,s*d),p(w,s*d),.047,0xd1c7b5,5)
    m.beam(p(s*w,-d),p(s*w,d),.049,0xe1d4c0,5)
  }
}

export function attic18(m:Model,grey:number){
  stack(m,grey,-5.468,.113)
  // The second stack sits almost a whole room further north. Only its
  // footprint and the line of pots can be seen from above.
  stack(m,grey,5.468,-3.125)
  const r=.683,cover=0x973e34
  for(const s of sides){
    const a=s<0?4.619:4.242,b=1.396
    m.at(s*a,eaves+pitch*(6.506-a)+.039,.067,s*Math.PI/2,()=>roundLight(m,cover,pitch,r))
    m.at(s*b,eaves+pitch*(6.506-b),.067,s*Math.PI/2,()=>pane(m))
  }
  m.at(-1.439,eaves+pitch*2.086+.039,5.879,0,()=>roundLight(m,cover,pitch,r))
}
