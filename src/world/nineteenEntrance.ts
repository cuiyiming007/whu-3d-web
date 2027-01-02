import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { sill, threshold } from './nineteenPlan.ts'

// Read across the court in the March photo and head-on at both entries
// later that year. The east leaf is open. The step lies in the reveal.
export function porchDoor(m:Model,w:number,h:number,east:boolean){
  const wood=0x612323,edge=0x412124,stone=0x8d7961
  const riser=threshold-sill
  m.box(0,-riser,-.169,w,riser,.367,stone,Skin.render)
  m.box(0,-.037,-.172,w,.041,.382,0xb29978,Skin.render)
  for(const s of sides)m.box(s*(w/2-.027),0,-.16,.061,h,.226,edge)
  m.box(0,h-.079,-.15,w,.079,.223,wood)
  m.box(east?w/2+.187:-w/2-.195,1.274,.031,.091,.103,.055,0xd1c9b7)
  if(east){
    // A lit strip along the left return can be seen through this door.
    // The depth beyond the sill is only a backdrop to the outside tour.
    m.wall(0,-.013,-1.454,w,h,0x201e20)
    m.slab(0,.002,-.86,w,1.203,0x453531)
    for(const s of sides)m.box(s*w/2,0,-.835,.063,h,1.263,s<0?0x5d4b42:0x341e20)
    m.box(0,h-.107,-.848,w,.127,1.238,0x352a27)
    m.detail(()=>{
      m.box(-w/2+.048,.407,-.836,.041,1.391,.536,0xb69070)
      m.box(-w/2+.069,.462,-.828,.016,1.301,.445,0xe1bf95)
      m.box(w/2-.067,.013,-.737,.077,h-.038,.893,wood)
      m.box(w/2-.109,.81,-1.056,.041,.231,.051,0xa88d5a)
    })
    return
  }
  m.box(0,0,-.193,w-.083,h-.048,.089,wood)
  m.detail(()=>{
    for(const s of sides)for(const y of [.145,.974,1.732]){
      const a=y<.2?.712:y<1?.65:.239
      m.wall(s*.183,y,-.146,.292,a,edge)
      m.wall(s*.183,y+.025,-.143,.248,a-.046,0x813929)
      m.box(s*.183,y+.044,-.129,.214,a-.083,.036,wood)
    }
    m.box(-.366,.79,-.126,.042,.244,.034,0x987049,Skin.metal)
    m.box(-.363,.921,-.089,.037,.033,.098,0xbca78e,Skin.metal)
    m.box(-.315,.923,-.047,.137,.026,.034,0xcdb292,Skin.metal)
  })
}
