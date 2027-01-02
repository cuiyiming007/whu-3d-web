import { Model, Skin, unit } from './mesh.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { sides } from './details.ts'

// The taller words on the two leaves are raised separately, with the
// short lines of fine print broken up by the much larger characters.
type Cut=[x:number,y:number,w:number,h:number,words:string]
const left:Cut[]=[
  [1,1,69,7,'我们今天正处于这样'],[70,1,29,12,'一个时代'],
  [1,9,10,10,'的'],[12,8,55,4,'人们发现他们获得了他们曾经'],[13,13,7,5,'并且'],
  [21,12,47,11,'我们的世界'],[68,13,24,7,'梦想'],[1,19,19,5,'可以利用'],
  [70,21,28,10,'这是'],[1,25,26,12,'时代'],[28,24,41,10,'跨国公司'],
  [67,32,31,6,'失了发展方向'],[27,34,39,4,'计算机革命的大旗'],
  [1,38,17,5,'时代里'],[1,44,17,7,'胸怀'],[18,38,53,15,'计算机奇才'],
  [72,40,26,13,'先'],[1,52,57,5,'大志者成了富有理想的人'],
  [1,57,51,7,'这是一场真正的革命'],[53,54,36,10,'理想'],
  [1,64,34,7,'促使人们变得'],[34,65,28,13,'伟大'],[63,65,30,5,'变得富有'],
  [1,72,24,12,'努力'],[25,72,11,6,'实现'],[26,79,35,6,'前人从未达到的'],
  [62,73,31,13,'目标'],[1,85,69,8,'我们今天正处于这样'],[70,87,28,10,'一个时代'],
  [1,94,59,6,'的人们发现他们获得了他们曾经'],[1,100,30,14,'改造'],
  [32,101,24,6,'我们的世界'],[56,99,26,12,'梦想'],[31,108,12,6,'失去'],
  [44,111,23,10,'发展'],[68,116,26,12,'以来'],
  [1,114,38,5,'时代 跨国公司'],[1,120,34,5,'计算机革命的大旗'],[34,121,29,8,'成了开拓'],
  [1,126,25,12,'未来'],[28,129,49,6,'在这个时代里计算机奇才'],[26,135,24,11,'微笑'],
  [51,136,21,5,'胸怀大志'],[1,139,24,5,'这是一场真正的'],[1,145,15,7,'革命'],
  [16,146,24,6,'它促使人们变得'],[41,145,20,11,'伟大'],[72,139,26,8,'富有'],
  [73,147,25,11,'理想'],[1,153,37,8,'自豪而富于爱心'],
  [1,162,39,9,'实现前人从'],[40,157,29,15,'理想'],[70,160,27,9,'争取'],
  [1,172,50,11,'未达到的目标'],[51,172,10,5,'乘风'],[51,178,10,5,'破浪'],[62,170,36,13,'去计算'],
]
const right:Cut[]=[
  [36,1,27,12,'时代'],[64,1,34,6,'充满幻想'],[3,3,30,5,'正处于这样一个'],
  [20,11,18,11,'未来'],[39,14,25,5,'的力量 并且'],[64,9,33,8,'可以利用'],
  [42,19,18,5,'而企业家'],[61,18,30,6,'这个世界'],[74,24,24,12,'开拓'],
  [18,23,22,12,'以来'],[40,25,29,6,'却失去了'],[33,32,24,7,'计算机奇才'],
  [54,37,36,7,'的人们所'],[70,42,28,14,'亿万'],[32,44,27,11,'富有'],
  [19,55,29,11,'理想'],[45,51,9,6,'努'],[46,57,10,10,'力'],
  [78,56,19,10,'富翁'],[1,63,30,10,'的力量'],[32,73,34,15,'计算机'],
  [66,66,29,9,'革命'],[67,77,28,6,'的胜利'],[41,88,23,11,'时代'],
  [76,85,21,6,'幻想'],[64,93,33,14,'力量'],[9,99,26,10,'的世界'],
  [36,101,24,9,'这是个'],[62,108,34,11,'转折的'],[5,111,27,11,'公司'],
  [34,113,25,7,'发展方向'],[26,121,66,6,'开拓未来的先锋 在这个时代里'],
  [34,127,26,11,'大志'],[61,125,34,5,'富有理想的人'],[19,135,16,9,'革命'],
  [59,134,39,12,'崇高理想'],[56,146,38,8,'努力实现前人'],
  [33,144,22,12,'爱心'],[59,155,35,9,'从未达到'],[2,159,21,6,'乘风'],
  [3,165,21,16,'破浪'],[32,175,25,6,'的胜利'],[57,165,39,16,'革命'],
]

function engraving(ctx:CanvasRenderingContext2D,cuts:Cut[]){
  ctx.scale(ctx.canvas.width/100,ctx.canvas.height/184)
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  // A low broken texture fills the narrow spaces between the legible lines.
  ctx.fillStyle='#25221983'
  for(let row=1;row<60;row++){
    for(let i=0;i<33;i++){
      const x=i*2.969+1.671,y=row*3.045
      if(cuts.some(([a,b,w,h])=>x>a-.71&&x<a+w+.713&&y>b-.75&&y<b+h+.75))continue
      for(let j=0;j<4;j++){
        const v=(i+row*3+j*2)%7
        ctx.fillRect(x-1,y-1+.49*j,.874+v*.22,.337)
        if(j%2)ctx.fillRect(x+v*.324-1.014,y-1,.3,1.91)
      }
    }
  }
  for(const [x,y,w,h,t] of cuts){
    ctx.save()
    ctx.translate(x+w/2,y+h/2)
    ctx.scale(w/t.length/100,h/100)
    ctx.font='900 106px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
    for(const k of [2,1,0]){
      ctx.fillStyle=k===2?'#27241ec2':k===1?'#4f473d':'#c3b8a3'
      ctx.fillText(t,-k*2,7+k*4,w*100/(w/t.length))
    }
    ctx.restore()
  }
}

const bias=.224,span=.97,leaf=1.976
const lineAt=(t:number):V2=>{
  const bend=(1-Math.exp(-4.912*t))/.99264
  return [.174*(.35*t+.65*bend),.758*t+.042*t*(1-t)]
}
const up=unit(0,1,-bias),len=Math.hypot(1,bias)
function page(m:Model,s:number) {
  const cuts=s<0?left:right
  const profile:V2[]=[]
  const base=0x908577
  const point=(x:number,y:number,z:number):V3=>[s*x,y,z-bias*y]
  // Both the bottom edge and the top edge climb out of the fold.
  const section=(a:V3,b:V3,color:number)=>{
    const top=([x,y,z]:V3):V3=>[x,y+leaf,z-leaf*bias]
    const c=top(a),d=top(b),p:V3=[0,0,-.418],q=top(p)
    m.quad(a,b,d,c,color,Skin.granite,Math.hypot(a[0]-b[0],a[2]-b[2]),leaf,.917)
    if(b[0]!==0){
      m.tri(c,d,q,0xbdb3a2,Skin.granite)
      m.tri(a,p,b,0x5b574d,Skin.granite)
    }
  }
  let a=point(0,0,0)
  for(let i=0;i<=14;i++){
    const t=i/14,[y,z]=lineAt(t)
    const b=point(span*t,y,z)
    if(i)section(a,b,base)
    a=b
    // Coordinates in the plane of the leaning book. Use exactly the
    // sections of the stone below the texture, including at the spine.
    profile.push([(y*(1+bias*bias)-bias*z)/len,z/len+.008])
  }
  const words=cuts.map(q=>q[4]).join('\n')
  m.label(span*.5*s,leaf*.5,-leaf*.5*bias,span,leaf*len,words,'#c3b8a3','transparent',
    [[1,0,0],up],ctx=>engraving(ctx,cuts),s===1?profile:profile.reverse())
  // Fan of narrow stepped page ends, then the projecting cover.
  const edge=(x:number,y:number,z:number,col:number)=>{
    const b=point(x,y,z)
    section(a,b,col)
    a=b
  }
  edge(.984,.171,.739,0xbeb19d)
  for(let i=1;i<=14;i++){
    const f=i/14
    edge(lerp(.984,1.317,f),lerp(.171,.143,f),lerp(.729,.654,f)+i%2*.012,i%2?0xb2a894:0x8a8277)
  }
  edge(1.333,.091,.649,0x8f867a)
  edge(1.398,.084,.611,0xb0a392)
  edge(1.419,.062,.501,0x7a7165)
  edge(.035,0,-.433,0x887e6e)
  edge(0,0,-.418,base)
}

export function openBook(m:Model){
  // A low, splayed stone support under the spine, almost hidden by shrubs.
  for(let i=0;i<12;i++){
    const p=(k:number,top:boolean):V3=>{
      const a=k*Math.PI/6
      return [Math.sin(a)*(top?.967:2.07),top?.992:.233,Math.cos(a)*(top?.625:1.362)-.114]
    }
    m.quad(p(i,false),p(i+1,false),p(i+1,true),p(i,true),0x7c7465,Skin.granite)
    m.tri(p(i,true),p(i+1,true),[0,.992,-.114],0x867966,Skin.granite)
  }
  for(const s of sides)m.at(0,.961,0,0,()=>page(m,s))
}
