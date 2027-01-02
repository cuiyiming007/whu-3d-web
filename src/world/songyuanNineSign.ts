import type { Model } from './mesh.ts'
import { goldLetters } from './songyuanLettering.ts'

const title='动力与机械学院'
export function schoolBadge(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas
  c.save()
  c.translate(w/2,h/2)
  c.scale(w/2,h/2)
  const blue='#185682',white='#fffefa'
  const circle=(r:number,ink:string)=>{
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.fillStyle=ink
    c.fill()
  }
  circle(.996,blue)
  circle(.954,white)
  circle(.649,blue)
  for(let i=0;i<12;i++){
    c.fillRect(-.06,-.699,.12,.084)
    c.rotate(Math.PI/6)
  }
  circle(.553,white)
  circle(.459,blue)
  c.fillStyle='#12846f'
  c.beginPath()
  c.arc(0,0,.476,-Math.PI,0)
  c.lineTo(.012,.13)
  c.lineTo(-.473,-.04)
  c.fill()
  c.strokeStyle=white
  c.lineWidth=.049
  c.beginPath()
  c.arc(.027,-.104,.287,-.57,2.776)
  c.stroke()
  c.fillStyle=white
  c.fillRect(-.4,-.244,.143,.646)
  c.fillRect(.009,-.236,.052,.351)
  for(const x of [-.126,.041]){
    c.fillRect(x-.043,-.32,.075,.051)
    c.fillRect(x-.037,.245,.057,.058)
  }
  c.fillStyle=blue
  c.textAlign='center'
  c.textBaseline='middle'
  function arc(text:string,upper:boolean){
    c.font='bold '+(upper?.141:.074)+'px sans-serif'
    for(let i=0;i<text.length;i++){
      const a=(i/(text.length-1)-.5)*(upper?2.811:-2.992)
      c.save()
      c.rotate(a)
      c.fillText(text[i],0,upper?-.823:.837,upper?.213:.062)
      c.restore()
    }
  }
  arc('武汉大学'+title,true)
  arc('SCHOOL OF POWER AND MECHANICAL ENGINEERING',false)
  c.restore()
}

export function powerTitle(m:Model,y:number,z:number,step:number,h:number,long:boolean){
  const words=(long?'武汉大学':'')+title
  m.label(-step*words.length/2,y,z,h,h,'动力与机械学院院徽','#185682','transparent',undefined,schoolBadge)
  goldLetters(m,step*.5,y,z,step,h,words)
}
