import { blockLetters } from './blockLetters.ts'
import type { Model } from './mesh.ts'
import { letter } from './campusLettering.ts'
import { universitySeal } from './universitySeal.ts'

// Block lettering on separate dark returns, viewed from the pavement.
// The bottom edge of each character nearly touches the coping.
export function sociologyName(m:Model,apex:number,y:number) {
  const bx=-1.883,half=.356
  m.ellipsoid(bx,y,apex+.029,half,half,.081,0x33565b,24,8)
  m.label(bx,y,apex+.117,half*2,half*2,'武汉大学校徽','#1a726a','transparent',undefined,universitySeal)
  m.at(0,y,apex+.015,0,()=>{
    for(const [i,char] of [...'社会学院'].entries()){
      const x=-.872+i*.97
      for(const s of [-1,1])m.box(x+.205*s,-.45,-.088,.031,.63,.048,0x50362b)
      m.box(x,.049,-.073,.482,.041,.131,0x544139)
      letter(m,blockLetters[char],x,0,100,100,.0071,.102,0xeeb482,.00738)
    }
    m.box(bx,-.418,-.132,.103,.814,.122,0x5b4c41)
  })
}
