import type { Model } from './mesh.ts'

// Individually spaced, gilded door signs shared along Songyuan North Road.
export function goldLetters(m:Model,x:number,y:number,z:number,gap:number,h:number,title:string){
  m.label(x,y,z,title.length*gap,h,title,'#f3cc78','transparent',undefined,c=>{
    const {width:w,height:t}=c.canvas
    c.textAlign='center'
    c.textBaseline='middle'
    c.font='bold '+Math.round(t*.866)+'px "Kaiti SC",KaiTi,STKaiti,"Noto Serif CJK SC",serif'
    const gold=c.createLinearGradient(0,0,0,t)
    gold.addColorStop(0,'#c59844')
    gold.addColorStop(.28,'#fff2a8')
    gold.addColorStop(.59,'#f8d775')
    gold.addColorStop(.73,'#d0a243')
    gold.addColorStop(1,'#fff4b1')
    c.fillStyle=gold
    c.shadowColor='#735428'
    c.shadowOffsetX=-t*.023
    c.shadowOffsetY=t*.028
    c.shadowBlur=1
    for(let i=0;i<title.length;i++)c.fillText(title[i],w*(i+.5)/title.length,t*.524,.948*w/title.length)
  })
}
