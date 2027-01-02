import { goldLetters } from './songyuanLettering.ts'
import { Model } from './mesh.ts'

const title='电气工程学院'
function badge(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas
  c.save()
  c.translate(w/2,h/2)
  c.scale(w/2,h/2)
  const blue='#145382',orange='#e7782f',gold='#edce87'
  function ring(r:number,color:string){
    c.fillStyle=color
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.fill()
  }
  ring(.992,gold)
  ring(.955,orange)
  c.fillStyle=blue
  c.beginPath()
  c.arc(0,0,.955,Math.PI,2*Math.PI)
  c.fill()
  ring(.666,'#f8edcd')
  c.strokeStyle=blue
  c.lineCap='butt'
  c.lineWidth=.092
  // The lightning bolt is the common diagonal of the two letters.
  c.beginPath()
  c.moveTo(-.075,.249)
  c.lineTo(-.407,.249)
  c.lineTo(-.407,-.226)
  c.lineTo(-.041,-.226)
  c.moveTo(-.407,.007)
  c.lineTo(-.193,.007)
  c.moveTo(.086,-.226)
  c.lineTo(.415,-.226)
  c.lineTo(.415,.249)
  c.lineTo(.139,.249)
  c.lineTo(.264,.041)
  c.lineTo(.407,.041)
  c.stroke()
  c.fillStyle=orange
  c.beginPath()
  c.moveTo(.255,-.493)
  for(const [x,y] of [[-.142,.016],[.018,.016],[-.226,.498],[.181,-.068],[.011,-.068]])c.lineTo(x,y)
  c.fill()
  c.fillStyle='#fff5cb'
  c.textAlign='center'
  c.textBaseline='middle'
  function arc(words:string,top:boolean){
    const f=top?.203:.076
    c.font='bold '+Math.round(f*w/2)+'px sans-serif'
    c.save()
    c.scale(2/w,2/h)
    const r=w*.405
    for(let i=0;i<words.length;i++){
      const a=(i/(words.length-1)-.5)*(top?2.632:2.768)
      c.save()
      c.translate(r*Math.sin(a),r*(top?-1:1)*Math.cos(a))
      c.rotate(top?a:-a)
      c.fillText(words[i],0,0,r*(top?.243:.071))
      c.restore()
    }
    c.restore()
  }
  arc('武汉大学'+title,true)
  arc('SCHOOL OF ELECTRICAL ENGINEERING',false)
  c.restore()
}

export function schoolName(m:Model,x:number,y:number,z:number){
  const gap=1.341,h=1.036
  m.label(x-3*gap,y+.564,z,h,h,'武汉大学电气工程学院院徽','#185783','transparent',undefined,badge)
  goldLetters(m,x+.5*gap,y+.573,z,gap,1.142,title)
  m.detail(()=>{
    for(let i=-3;i<=3;i++){
      m.box(x+i*gap,y,z-.068,.037,.747,.055,0x886a3c)
      m.box(x+i*gap,y,z-.215,.036,.058,.381,0x886a3c)
    }
  })
}
