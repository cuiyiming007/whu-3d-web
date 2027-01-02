import { Model, Skin } from './mesh.ts'
import { universityPrint } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'
import { express, ground, front, edge, apron } from './meiExpressPlan.ts'
import type { Block } from './contextPlan.ts'

// Coordinates on the fascia, including the red script and the small
// English line. This fascia uses the silver university seal.
function fascia(c:CanvasRenderingContext2D){
  const w=c.canvas.width,h=c.canvas.height
  c.save()
  c.translate(w*.01,h*.133)
  c.scale(.677*h/w,.677)
  universitySeal(c,'#52606b','#445463','#eae8df')
  c.restore()
  c.scale(w/1000,h/98)
  c.save()
  c.translate(117,37)
  c.fillStyle='#ed5260'
  universityPrint(c,216)
  c.restore()
  c.fillStyle='#f6f5ea'
  c.textBaseline='middle'
  c.font='600 43px "Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  const name='（梅园）快递服务中心'
  for(const [i,ch] of [...name].entries())c.fillText(ch,342+i*64,37)
  c.font='500 22px Arial,sans-serif'
  c.textAlign='center'
  c.fillText('Wuhan University (MeiYuan) Express Service Center',518,81,797)
}

const blue=0x3279bb,steel=0x50575c,glass=0x415759
const rail=2.364,head=2.947

function bay(m:Model,x:number,w:number,door:boolean){
  // Fixed lights and the transom stay in the plane of the jamb. The
  // leaves sit slightly further out and meet at a pair of dark pulls.
  for(let i=0;i<4;i++){
    const u=x+w*(i-1.5)/4
    const leaf=door&&(i===1||i===2)
    m.wall(u,apron,leaf?.064:.037,w/4,rail-apron,glass,Skin.glass,1,1,.938)
    m.wall(u,rail,.039,w/4,head-rail,0x526462,Skin.glass,1,1,.747)
    if(i)m.box(u-w/8,apron,.064,.058,head-apron,.084,steel,Skin.metal)
  }
  m.box(x,rail-.037,.064,w,.074,.097,steel,Skin.metal)
  m.box(x,apron,.075,w,.074,.086,steel,Skin.metal)
  if(!door)return
  m.detail(()=>{
    for(const s of [-1,1]){
      for(const d of [.032,w/4-.036])
        m.box(x+s*d,apron,.112,.063,rail-apron,.064,steel,Skin.metal)
      const u=x+s*.139
      for(const h of [.915,1.383])m.box(u,h,.148,.035,.036,.128,0x8a9292,Skin.metal)
      m.box(u,.863,.217,.036,.599,.038,0x212d34,Skin.metal)
    }
    m.box(x,apron,.134,w*.5,.022,.191,0x969187,Skin.metal)
  })
}

export function meiExpress(m:Model,b:Block){
  const s=b.w/2
  m.at(express.x,ground,express.z,express.yaw,()=>{
    const base=b.low-ground-.586
    m.platform(0,base,0,b.w-.007,apron-base,front*2+.009,0xa69d88,Skin.render,0xc7b8a7,Skin.granite)
    m.platform(0,-.301,(front+edge)/2,38.084,.301+apron,edge-front,0x967969,Skin.stone,0xc4af94,Skin.paving)
    // The right pair in the photograph sets the mullion spacing. Continue
    // it to the two mapped entrances. The unseen returns use plain panels.
    const west=b.entries.find(e=>e.role==='yes')!.u
    const centre=b.entries.find(e=>e.role==='main')!.u
    const pitch=(centre-west)/4
    const end=centre+pitch*.5+.113
    const limits=[-s+.117,...Array.from({length:5},(_,i)=>centre+pitch*(i-3.5))]
    const x=(end-s)/2,w=end+s
    m.box(x,apron,-.049,w,head-apron,front*2-.094,0x9aabae,Skin.panel)
    m.box(x,head,0,w,.68,front*2+.004,0x73858a,Skin.metal)
    m.box(x,3.627,0,w+.103,.158,front*2+.216,0x879694,Skin.standingSeam)
    // Beyond the last blue post the roof turns back. Retain the mapped
    // service area, with a low shaded wall behind the public doors.
    const service=(s+end)/2
    m.box(service,apron,-.891,s-end,2.492,front*2-1.784,0x53645e,Skin.panel)
    m.box(service,2.597,-.885,s-end+.143,.136,front*2-1.644,0x626a62,Skin.standingSeam)
    // The lower lean-to ends in front of the ridge. The full-height
    // return still meets the surveyed east gable and the long back wall.
    m.box(service,2.73,-1.828,s-end,.897,front*2-3.658,0x647575,Skin.panel)
    m.box(service,3.627,-1.828,s-end+.121,.131,front*2-3.516,0x879694,Skin.standingSeam)
    m.wall((s+end)/2,.996,front-1.771,s-end-.38,.862,0x414d4d,Skin.glass,14,1)
    m.at(0,0,front,0,()=>{
      for(const [i,a] of limits.entries()){
        m.box(a,apron,.061,.215,head-apron+.023,.195,blue,Skin.lacquer)
        if(i){
          const l=limits[i-1]
          bay(m,(a+l)/2,a-l-.135,i===1||i===4||i===5)
        }
      }
      m.box(x+.075,head-.014,.213,w+.289,.881,.924,blue,Skin.lacquer)
      m.box(x+.075,head-.032,.231,w+.284,.028,.874,0x264963,Skin.metal)
      m.detail(()=>{
        for(const u of limits)m.box(u,head+.005,.677,.013,.859,.012,0x204f77,Skin.metal)
        const name='武汉大学（梅园）快递服务中心'
        m.label(centre-pitch*.5,3.394,.691,6.577,.645,name,'#f5f5e9','transparent',undefined,fascia)
      })
    })
  })
}
