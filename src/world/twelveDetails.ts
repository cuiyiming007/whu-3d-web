import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { weathering } from './villaWeather.ts'
import { type V3 } from './math.ts'
import { universityPrint } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'
import { deck, belt, low, upper, cap, toe, span, inset, sideOpening, pier, projection } from './twelvePlan.ts'

// Reflections on the two satin plates run vertically. Keep the upper
// signature separate from the much larger name of the institute.
function metal(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/750,c.canvas.height/530)
  const tone=c.createLinearGradient(0,0,746,70)
  for(const [x,v] of [[0,'#b9b9b3'],[.22,'#efeee9'],[.4,'#cdcdc6'],[.69,'#f7f6f4'],[1,'#d9d8d5']] as const)
    tone.addColorStop(x,v)
  c.fillStyle=tone
  c.fillRect(0,0,750,530)
  c.fillStyle='#262932'
  c.textBaseline='middle'
  c.textAlign='center'
}
export function westPlate(c:CanvasRenderingContext2D){
  metal(c)
  c.save()
  c.translate(66,78)
  c.scale(86/c.canvas.width,86/c.canvas.height)
  universitySeal(c,'#38504f','#33434e','#e1e2de')
  c.restore()
  c.save()
  c.translate(174,113)
  universityPrint(c,211)
  c.restore()
  c.font='600 17px serif'
  c.fillText('WUHAN UNIVERSITY',279,157)
  c.font='600 76px "Noto Serif CJK SC",serif'
  c.fillText('国家文化发展研究院',375,299,678)
  c.font='35px serif'
  c.fillText('Institute of National Cultural Development',375,370,661)
}

export function eastPlate(c:CanvasRenderingContext2D){
  metal(c)
  const blue='#36507a'
  c.save()
  c.translate(287,109)
  c.scale(176/c.canvas.width,176/c.canvas.height)
  universitySeal(c,blue,blue,'#f2f2ef')
  c.restore()
  c.fillStyle='#555b65'
  // Resolve the two rows of strokes without guessing their wording.
  for(const y of [354,381])line(y===354?22:54,619,(x,i)=>{
    const w=y===354?19:8
    c.fillRect(x+372-w*.5,y,w,i%3===1?w*.5:w*.739)
  })
}

// Continuous moulding with short flat shoulders and a shallow segment
// of arch above the upper field. Three small rails below the latch.
export function doorTrim(m:Model,s:number,red:number){
  const dark=0x562022,glint=0xa0523f
  for(const t of sides){
    m.box(t*.307,.172,-.084,.034,1.559,.05,dark)
    m.box(t*.292,.18,-.067,.011,1.55,.021,glint)
  }
  for(const h of [.174,.508,.661,.814,.967]){
    m.box(0,h,-.083,.614,.034,.042,dark)
    m.box(0,h+.015,-.065,.598,.013,.021,glint)
  }
  function top(x:number):V3{
    const f=Math.min(1,Math.abs(x)/.211)
    return [x,1.738+.077*(1-f*f),-.074]
  }
  line(17,.62,(x,i)=>{
    if(i)m.beam(top(x-.62/16),top(x),.022,dark,5)
  })
  const silver=0xb3aa94
  m.box(s*.367,.807,-.064,.063,.253,.055,silver,Skin.metal)
  m.box(s*.367,.939,-.021,.043,.043,.108,0xe1dccc,Skin.metal)
  m.box(s*.297,.939,.032,.159,.029,.029,0xddd8c6,Skin.metal)
  for(const y of [.172,1.671])m.column(-s*.439,y,-.032,.017,.154,silver,6)
  m.box(s*.793,1.133,.042,.296,.429,.084,red)
  m.wall(s*.793,1.197,.089,.266,.284,0xeae5d4)
  line(4,.188,y=>m.wall(s*.793,1.336+y,.091,.223,.008,0xb5a999))
  m.wall(s*.593,.957,.017,.086,.089,0xe9e4d9)
  m.box(s*.739,.894,.021,.083,.17,.057,0x302c2b)
  m.wall(s*.739,.989,.052,.026,.012,0xa6cd86)
}

// The dark tide mark stops at the edge of the projecting slab. Modulate
// the original brick colour with the same metric UVs beneath the runoff.
export function streaks(m:Model,s:number,brick:number,ivory:number){
  const trail=weathering(m,s===1?4363:9212),mid=toe+sideOpening/2
  // Cover the concrete slab ends with the surrounding brickwork. Leave
  // the lighter returns visible from underneath and from inside the loggia.
  function band(w:number,clear:number,outer:boolean,offset=0){
    const damp=s>0&&outer
    m.wall(offset,low,.012,w,deck-low,brick,Skin.bond)
    for(const [y,h] of [[deck,belt],[upper,cap]]){
      const width=clear+.173
      const limit=damp?.088:.041
      trail(0,y+.003,.079,width,limit,ivory,damp?0x787253:0xaeada5,Skin.render,-1)
      trail(0,y+.122,.08,width,limit*.631,ivory,damp?0x8d8c69:0xb3ac99,Skin.render)
      if(damp)trail(-.347,h-.116,.087,1.271,.103,ivory,0x979270,Skin.render,-1)
    }
    if(damp)trail(0,deck-.007,.018,clear+.133,.105,brick,0x625951,Skin.bond)
  }
  band(span,span-2*pier,true)
  for(const t of sides)m.at(t*span/2,0,-mid,t*Math.PI/2,()=>{
    band(projection,sideOpening,t===s,t*(projection/2-mid))
    if(t===s&&s>0){
      for(const u of [-.592,-.295,.273,.561])
        trail(u,3.259,.008,.136,.441,ivory,0x928c68,Skin.render,-1)
      trail(.974,low,.015,.591,.674,brick,0x73735a,Skin.bond)
    }
  })
  if(s<0)return
  trail(inset-.153,deck-.053,.022,.577,.246,brick,0x5e6041,Skin.bond)
  trail(inset-.093,low+.041,.023,.239,.188,brick,0x505333,Skin.bond)
  trail(inset-.029,2.755,.045,.153,.207,0x97948c,0x546022,Skin.render)
  trail(inset-.025,2.528,.046,.131,.148,0x97948c,0x586329,Skin.render,-1)
  trail(-1.472,low,.014,.34,.386,brick,0x727649,Skin.bond)
  for(const i of [1,2,3,4]){
    const u=(i-5)*(span-2*pier)/11
    trail(u,3.251,.008,.136,.198+i*.031,ivory,0xaba37b,Skin.render,-1)
  }
}
