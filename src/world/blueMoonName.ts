import { Model,Skin } from './mesh.ts'
import { universitySeal } from './universitySeal.ts'
import { door,front } from './blueMoonPlan.ts'

const title='蓝月亮尖端科技楼',latin='Blue Moon Hi-Tech Building'
export const sealX=-25.267

function name(c:CanvasRenderingContext2D,words:string,vertical:boolean){
  const {width:w,height:h}=c.canvas
  const size=vertical?w*.909:h*.831
  c.font='800 '+size+'px "Helvetica Neue",Arial,"Noto Sans CJK SC",sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.shadowColor='#514b47'
  c.shadowOffsetY=size*.109
  c.shadowOffsetX=-size*.046
  c.shadowBlur=size*.047
  const letters=vertical?Array.from(words):[words]
  for(let i=0;i<letters.length;i++){
    const y=h*(i+.497)/letters.length
    c.fillStyle='#a49f99'
    const limit=vertical?w*.789:w*.981
    c.fillText(letters[i],w/2,y+.047*size,limit)
    c.shadowColor='transparent'
    c.fillStyle='#fcfaf5'
    c.fillText(letters[i],w/2,y,limit)
    c.shadowColor='#514b47'
  }
}

export function blueName(m:Model){
  const x=sealX,y=door+7.873,z=front+.049
  // The Chinese characters are upright. The single English line reads
  // down the wall, rotated as a whole.
  m.beam([x,y,z-.047],[x,y,z+.034],.398,0x635f58,27,.393,Skin.metal)
  m.label(x,y,z+.049,.789,.789,'武汉大学校徽','#147266','transparent',undefined,universitySeal)
  m.label(x+.151,door+5.372,z+.071,.574,4.034,title,'#fcfaf5','transparent',undefined,c=>name(c,title,true))
  m.label(x-.284,door+5.366,z+.066,4.018,.237,latin,'#fcfaf5','transparent',
    [[0,-1,0],[1,0,0]],c=>name(c,latin,false))
}
