import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { universityPrint } from './campusLettering.ts'
import { weathering } from './villaWeather.ts'
import { balcony, low } from './sixteenPlan.ts'

function institute(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/607,c.canvas.height/388)
  const sheen=c.createLinearGradient(309,0,341,388)
  for(const [x,v] of [[0,'#e0dfbb'],[.22,'#fbf3da'],[.4,'#c7bb95'],[.8,'#a39f69'],[1,'#797957']] as const)
    sheen.addColorStop(x,v)
  c.fillStyle=sheen
  c.fillRect(0,0,607,388)
  c.fillStyle='#1a1819'
  c.save()
  c.translate(65,83)
  universityPrint(c,245)
  c.restore()
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 86px "Noto Sans CJK SC",sans-serif'
  Array.from('台湾研究所').forEach((k,i)=>c.fillText(k,101+i*101,215))
}

// Institute plaque, bell and the clear porch light above the doorway.
export function westSign(m:Model){
  const x=-2.547,y=4.223
  m.box(x,y-.208,.018,.637,.416,.064,0x413b2d)
  m.label(x,y,.054,.607,.388,'武汉大学\n台湾研究所','#1a1819','transparent',undefined,institute)
  m.detail(()=>{
    m.box(-2.052,3.837,.02,.128,.132,.055,0x363435)
    m.box(-2.052,3.848,.052,.107,.109,.036,0xe3dbc6)
    m.box(-2.052,3.899,.071,.077,.008,.008,0xa59878)
    m.box(-1.445,4.827,.011,.263,.048,.037,0x702829)
    line(4,.197,u=>m.box(-1.445+u,4.836,.032,.015,.026,.014,0xe0a790))
  })
}

// The maroon steel door has a narrow inactive leaf, peephole and small
// groups of pressed grooves, quite distinct from a panelled timber door.
export function steelDoor(m:Model,w:number,h:number,trim:number){
  const red=0x7f1727,silver=0xb2afa2,back=0x4a1c21
  m.box(0,.03,-.126,w-.034,h-.036,.114,back)
  m.box(0,.064,-.099,w-.111,h-.131,.086,red)
  for(const s of sides)m.box(s*(w-.017)/2,0,-.043,.073,h,.123,trim)
  m.box(0,h-.037,-.044,w+.056,.062,.121,trim)
  m.box(0,0,-.061,w+.064,.069,.299,0xa2988b,Skin.stone)
  m.detail(()=>{
    m.box(-.268,.069,-.051,.017,h-.146,.014,back)
    for(const [x,n] of [[-.374,4],[.193,3]])line(n,(n-1)*.048,u=>{
      m.box(x+u,h-.663,-.049,.014,.381,.015,0x591626)
      m.box(x+u+.012,h-.649,-.049,.009,.347,.012,0x992f38)
    })
    m.ellipsoid(.094,h-.738,-.048,.028,.028,.02,silver,9,6)
    m.ellipsoid(.094,h-.738,-.031,.014,.014,.011,back,8,5)
    m.box(-.178,.886,-.034,.079,.278,.054,silver,Skin.metal)
    m.box(-.119,1.069,.009,.168,.036,.053,silver,Skin.metal)
    m.box(-.176,.973,-.004,.024,.039,.016,back)
  })
}

export function glassDoor(m:Model,w:number,h:number,trim:number){
  m.box(0,.016,-.119,w,h-.027,.112,0x90252f)
  for(const s of sides){
    m.box(s*(w-.022)/2,0,-.038,.083,h,.128,trim)
    m.wall(s*w*.216,.689,-.059,w*.342,h-.868,0x49606e,Skin.glass,1,1)
  }
  m.box(0,h-.047,-.032,w+.055,.079,.133,trim)
}

export function runoff(m:Model,w:number,d:number,clear:number,trim:number){
  const trail=weathering(m,1636)
  const moss=0x515346
  trail(.115,balcony-.013,.009,w-.478,.126,trim,0x77756c,Skin.render)
  for(const x of [.22,.548,.67,.764,1.071])trail(x,balcony-.008,.011,.217,.299,trim,moss,Skin.render)
  trail(-.316,low+.892,.084,1.715,.145,trim,0x79765a,Skin.render)
  trail(.061,balcony+.943,.084,w-.04,.128,trim,0x656655,Skin.render)
  trail(.094,balcony+.008,.078,clear+.18,.145,trim,0x575844,Skin.render,-1)
  for(let j=-4;j<=5;j++){
    const height=j<0?.213:(j%3===0?.564:.406)
    trail(j*clear/11,balcony+.131,.009,clear/11*.531,height,trim,0x696849,Skin.render,-1)
  }
  m.at(w/2,0,-(d+.328)/2,Math.PI/2,()=>{
    trail(.13,balcony-.009,.008,d-.105,.163,trim,moss,Skin.render)
    trail(.13,balcony+.939,.085,d-.106,.114,trim,moss,Skin.render)
  })
}
