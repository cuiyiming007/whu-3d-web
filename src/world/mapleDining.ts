import { type Model, Skin } from './mesh.ts'
import { line } from './details.ts'
import { tileBand } from './campusEaves.ts'
import { maple, court, shop, study, plinth, canteen, flavour, store, reading } from './mapleDiningPlan.ts'
import { readingEntry, studentEntry, flavourEntry } from './mapleDoors.ts'
import { mapleSteps } from './mapleSteps.ts'

const pale=0xdcd9cf,metal=0xadb3b2,gray=0xabaea6,glass=0x415964,blue=0x586469
const roof=0x585b56,dark=0x4e524d,trim=0xbdbdb4,stone=0xafa89e

function windows(m:Model,a:number,b:number,h:number,n:number){
  const w=(b-a)/n
  line(n,b-a-w,u=>{
    const x=u+(a+b)/2
    m.wall(x,h+.815,.041,w*.671,2.217,glass,Skin.glass,3,2)
    m.box(x,h+.729,.078,w*.72,.094,.192,trim)
    m.box(x-w*.5,h,.026,.269,3.86,.103,pale,Skin.panel)
  })
}

function skirt(m:Model,l:number,r:number,b:number,f:number,y:number,paint:number){
  const w=r-l,d=f-b
  m.at((l+r)/2,y,(b+f)/2,0,()=>{
    m.box(0,-.444,0,w,.464,d,trim,Skin.panel)
    m.box(0,-.061,0,w+.146,.119,d+.146,dark)
    tileBand(m,w+.146,d+.146,w-5.346,d-5.034,.938,paint,Skin.membrane)
    m.slab(0,.938,0,w-5.346,d-5.034,paint,Skin.membrane)
  })
}

function upperStreet(m:Model){
  m.box(22.867,2.091,-29.213,37.512,7.977,15.601,metal,Skin.panel)
  m.box(-2.932,1.896,-26.388,14.091,7.79,10.024,gray,Skin.slip)
  m.box(45.674,3.519,-26.003,8.143,5.981,9.173,pale,Skin.panel)
  m.box(45.674,9.446,-26.003,8.863,.17,9.868,blue,Skin.sheet)
  m.box(-2.928,9.596,-26.039,14.093,.224,11.423,metal,Skin.sheet)
  m.at(22.891,study,-37.016,Math.PI,()=>{
    m.box(0,3.721,.742,38.57,.504,1.869,trim,Skin.panel)
    m.box(0,3.324,.269,37.529,.531,.691,0x71614a,Skin.louver)
    m.platform(0,-.876,1.384,37.683,.908,2.794,stone,Skin.granite,trim,Skin.paving)
    line(7,31.824,x=>{
      m.wall(x,.156,.014,5.212,3.135,glass,Skin.glass,5,1)
      m.box(x-2.623,0,.136,.134,3.396,.301,pale,Skin.panel)
      m.wall(x+1.098,.038,.061,1.816,2.427,glass,Skin.glass,2,1)
      m.wall(x,1.46,.082,4.986,.093,0x9f6549)
    })
  })
  m.at(-2.912,study,-31.402,Math.PI,()=>windows(m,-6.88,6.88,0,4))
  m.at(49.75,study,-25.962,Math.PI/2,()=>windows(m,-4.51,4.51,0,3))
  skirt(m,3.571,42.153,-37.834,-20.906,9.981,blue)
}

// The supermarket shares the lower fascia with the small shop entrances.
// Above it the window wall returns onto the north-facing terrace.
function lowerStreet(m:Model){
  m.box(-25.425,shop-.912,24.884,48.63,4.981,24.216,stone,Skin.panel)
  m.box(-25.425,shop+3.72,24.92,48.746,.774,24.416,trim,Skin.render)
  m.at(store.x,shop,store.z,0,()=>{
    m.box(.31,.051,.028,9.848,2.626,.082,0xa39c8e,Skin.panel)
    m.wall(3.68,.435,.074,3.091,.807,0x656461,Skin.granite)
    m.wall(.046,.447,.076,4.202,1.945,0x403f3a,Skin.glass,4,1)
    m.wall(-1.218,.467,.096,1.431,1.893,0x293739,Skin.glass,2,1)
    m.wall(1.155,.472,.097,1.929,1.905,0x66655f,Skin.channelGlass)
    line(7,1.941,x=>m.box(x+1.153,.466,.131,.026,1.91,.043,metal))
    m.box(-.155,.446,.12,.705,1.937,.173,0x978f83,Skin.panel)
    m.box(-2.529,.446,.12,1.094,1.937,.173,0x958e86,Skin.panel)
    m.box(-3.872,.446,.107,1.564,1.937,.147,0x787777,Skin.metal)
    m.box(-1.225,.48,.118,.043,1.891,.093,0x3d3837)
    m.box(-.885,2.374,.207,6.114,.295,.279,0x413b38)
    m.detail(()=>{
      for(const x of [-4.201,-3.527,-2.467,-.157]){
        m.wall(x,1.496,.221,.571,.659,0xe4dcc6,Skin.render)
        m.wall(x,2.058,.232,.496,.049,x< -1.5?0x455159:0xc58d4e)
        for(let i=0;i<5;i++)m.wall(x,1.543+.083*i,.231,.403,.029,0x796f60)
      }
      for(const x of [-1.608,-.86])m.wall(x,1.093,.186,.291,.442,0x8d8481,Skin.glass,1,1)
      for(const u of [-1.175,-1.275])m.box(u,.987,.18,.016,.486,.038,metal)
    })
    m.box(0,2.668,.091,12.4,.922,.233,0x5f6261,Skin.louver)
    line(11,12.284,x=>m.box(x,2.68,.208,.032,.894,.047,0x958988))
    m.label(0,3.154,.252,4.582,.66,'珞珈自强超市','#ee4540','transparent',undefined,c=>{
      c.scale(c.canvas.width/700,c.canvas.height/100)
      c.font='900 78px "Noto Sans CJK SC", sans-serif'
      c.textAlign='center'
      c.textBaseline='middle'
      const words=[...'珞珈自强超市']
      for(const [i,x] of words.entries()){
        c.fillStyle='#311e21'
        c.fillText(x,63+114*i,56)
        c.fillStyle='#da2838'
        c.fillText(x,59+114*i,52)
      }
    })
    m.detail(()=>line(15,12.257,x=>m.wall(x,3.597,.183,.019,.887,0x877c70)))
    line(11,11.779,x=>m.box(x,4.232,.099,.052,.843,.048,metal))
    for(const y of [4.646,4.89,5.049])m.box(0,y,.099,11.799,.057,.064,metal)
  })
  m.at(-19.248,shop,36.992,0,()=>{
    line(8,31.41,(x,i)=>{
      m.wall(x,.161,.027,4.256,2.829,glass,Skin.glass,5,1)
      m.wall(x-.918,.063,.05,1.904,2.237,glass,Skin.glass,2,1)
      m.box(x,2.724,.208,4.391,.894,.501,[0x897963,0xa54433,0x856956,0x557368][i%4],Skin.panel)
      m.box(x+2.178,.036,.062,.238,3.552,.163,gray)
    })
  })
  m.box(-15.154,-.51,23.611,28.088,6.532,26.762,pale,Skin.panel)
  m.at(-15.154,0,36.994,0,()=>{
    m.wall(-.48,plinth+.172,.032,26.851,4.619,glass,Skin.glass,23,2)
    m.box(0,5.221,.484,28.873,1.197,1.517,pale,Skin.panel)
    m.box(0,.09,.401,28.1,.319,.88,pale,Skin.panel)
  })
  skirt(m,-29.829,-.582,9.924,37.738,6.376,roof)
  m.box(-39.47,-.46,25.019,20.54,5.187,23.334,trim,Skin.panel)
  m.box(-39.438,4.656,25.025,20.927,.153,23.577,pale,Skin.sheet)
  m.at(-39.471,.354,36.69,0,()=>windows(m,-9.911,9.911,0,6))
  m.at(-49.745,0,24.986,-Math.PI/2,()=>{
    windows(m,-11.619,11.619,.611,7)
    windows(m,-11.619,11.619,shop,7)
  })
}

function heatPump(m:Model,x:number,y:number,z:number){
  m.box(x,y,z,3.271,.853,3.461,gray,Skin.metal)
  m.box(x,y+.353,z,3.29,.412,3.49,blue,Skin.louver)
  m.column(x,y+.883,z,1.137,.158,0x455056,12)
  m.column(x,y+1.021,z,.473,.126,metal,10)
}

export function mapleDining(m:Model){
  m.at(maple.x,court,maple.z,maple.yaw,()=>{
    mapleSteps(m)
    m.box(11.177,shop-.709,-5.657,42.306,14.024,31.518,pale,Skin.panel,.87)
    m.at(canteen.x,0,canteen.z,0,()=>studentEntry(m))
    m.at(32.333,0,-5.646,Math.PI/2,()=>{
      windows(m,-14.994,14.993,.508,9)
      windows(m,-14.994,14.993,study,9)
    })
    skirt(m,-10.475,32.836,-21.937,10.748,8.967,roof)
    m.box(-26.353,shop-.634,-3.841,32.754,14.531,33.363,0xbdbdbc,Skin.panel)
    m.at(reading.x,0,reading.z,reading.yaw,()=>{
      readingEntry(m)
      windows(m,-10.134,9.981,.63,6)
    })
    m.at(-26.314,study,-20.528,Math.PI,()=>windows(m,-15.534,16.128,.052,9))
    m.at(-26.314,study,12.847,0,()=>windows(m,-15.534,16.128,.031,9))
    m.box(-26.319,9.332,-3.845,33.343,.196,33.633,gray,Skin.membrane)
    for(const x of [-42.844,-9.795])m.box(x,9.433,-3.854,.189,.53,33.577,trim)
    for(const z of [12.931,-20.555])m.box(-26.293,9.43,z,33.214,.53,.213,trim)
    for(const x of [-31.625,-25.771,-19.554])heatPump(m,x,9.518,6.523)
    m.box(-36.831,9.473,-6.952,6.748,1.746,6.561,gray,Skin.panel)
    m.box(-36.831,11.059,-6.952,7.261,.359,7.195,blue,Skin.sheet)
    upperStreet(m)
    lowerStreet(m)
    m.at(flavour.x,0,flavour.z,flavour.yaw,()=>flavourEntry(m))
  })
}
