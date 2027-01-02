import type { V3 } from './math.ts'
import { TAU } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { dial } from './humanitiesPlan.ts'

const metal=0x252b31
const at=(angle:number)=>(r:number,t:number,z:number):V3=>[
  Math.sin(angle)*r+Math.cos(angle)*t,Math.cos(angle)*r-Math.sin(angle)*t,z,
]

// The quarter hours use broader black frames with a pale painted centre.
// Give each a return and a bevel so the thickness is visible from the bridge.
function tick(m:Model,j:number){
  const q=at(TAU*j/12),w=j%3?.066:.114,h=j%3?.396:.459
  const face=(z:number,cut:number)=>[
    q(dial.radius-h+cut,-w+cut,z),q(dial.radius-h+cut,w-cut,z),
    q(dial.radius-cut,w-cut,z),q(dial.radius-cut,-w+cut,z),
  ] as const
  const rim=face(.234,0)
  m.quad(...rim,metal)
  m.detail(()=>{
    const back=face(.177,0)
    for(let i=0;i<4;i++){
      const n=(i+1)%4
      m.quad(back[i],back[n],rim[n],rim[i],0x333435)
    }
    m.quad(...face(.237,.032),j%3?0x91979b:0xbabbb6)
  })
}

function hand(m:Model,a:number,end:number,w:number,z:number){
  const q=at(a),outline=[q(-.238,-w,z),q(.26,-w,z),q(end,-w*.53,z),
    q(end,w*.53,z),q(.26,w,z),q(-.238,w,z)]
  m.quad(outline[0],outline[5],outline[4],outline[1],metal)
  m.quad(outline[1],outline[4],outline[3],outline[2],metal)
  m.detail(()=>{
    for(let i=0;i<outline.length;i++){
      const n=(i+1)%outline.length
      const b=outline[n],c=outline[i]
      m.quad([b[0],b[1],z-.028],[c[0],c[1],z-.028],c,b,0x171b1d)
    }
    m.quad(q(.267,-w*.35,z+.004),q(.267,w*.35,z+.004),q(end-.048,w*.188,z+.004),q(end-.048,-w*.188,z+.004),0x87969d)
  })
}

export function clock(m:Model) {
  const {side:w}=dial
  m.box(0,-w/2,.066,w,w,.144,0x8d9297,Skin.granite)
  m.box(0,-1.402,.15,2.804,2.804,.042,metal)
  m.wall(0,-1.353,.175,2.706,2.706,0xfffef5,Skin.render)
  for(let i=0;i<12;i++)tick(m,i)
  // Fixed to the 05:03 reading in the older west elevation photograph.
  hand(m,TAU*5.05/12,.733,.077,.275)
  hand(m,TAU*3/60,1.13,.054,.326)
  m.beam([0,0,.358],[0,0,.166],.126,metal,12,.126)
  m.beam([0,0,.358],[0,0,.383],.126,0x33383a,12,0)
  m.detail(()=>{
    for(const s of [-1,1]){
      m.box(s*1.478,-.012,.143,.142,.023,.02,0x555e64)
      m.box(0,s*1.456,.143,.022,.117,.02,0x555e64)
    }
  })
}
