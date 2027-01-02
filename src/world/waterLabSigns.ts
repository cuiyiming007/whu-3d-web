import { Model, Skin } from './mesh.ts'
import { hall, stage, wallLip, wallRun, wallStep, wallW } from './waterLabPlan.ts'

const title='水资源工程与调度全国重点实验室'
const english='State Key Laboratory of Water Resources Engineering and Management'
type Brush=CanvasRenderingContext2D

// The two signs use the same water drop and offset pair of wings.
// Paint in a 1000-unit space so the inscription can be reused offline.
function inscription(c:Brush,bronze:boolean){
  c.save()
  c.shadowColor=bronze?'#3d1e13':'#b6bbbe'
  c.shadowBlur=1.6
  c.shadowOffsetX=1
  c.shadowOffsetY=2
  const paint=c.createLinearGradient(0,11,0,83)
  paint.addColorStop(0,bronze?'#fff3ba':'#456293')
  paint.addColorStop(.36,bronze?'#f3c770':'#152d65')
  paint.addColorStop(.79,bronze?'#e9af54':'#2c4c7d')
  paint.addColorStop(1,bronze?'#ffdc83':'#5474a9')
  c.fillStyle=paint
  c.fill(new Path2D('M6 8 H39 Q8 33 22 38 Z M20 44 Q46 30 53 8 H96 L31 78 Z M102 8 H143 L62 82 Q48 79 47 64 Z'))
  c.fill(new Path2D('M42 9 Q16 28 24 35 C37 43 49 23 42 9'))
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='900 53px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif'
  const pitch=828/title.length
  for(let i=0;i<title.length;i++)c.fillText(title[i],159+(i+.5)*pitch,33,54)
  if(!bronze){
    c.fillStyle='#5286b4'
    c.fillRect(161,65,828,22)
    c.fillStyle='#fff'
  }
  c.shadowOffsetY=1
  c.font=(bronze?'bold 22':'17')+'px Arial,sans-serif'
  c.fillText(bronze?english:english.toUpperCase(),574,76,814)
  c.restore()
}

export function slantedSign(m:Model){
  const w=6.766,y=1.103,h=1.407,z=10.088,t=.602,r=.421,a=y+h,b=z-t,H=Math.hypot(h,t)
  const red=0x8c3c2e
  m.box(0,y-.054,z-.407,w*2+.067,.102,.824,0x5a3931,Skin.granite)
  m.quad([-w,y,z],[w,y,z],[w,a,b],[-w,a,b],red,Skin.granite,w*2,H)
  m.quad([w,y,z-t-r],[-w,y,z-t-r],[-w,a,b-r],[w,a,b-r],0x693732,Skin.granite,w*2,h)
  m.quad([-w,a,b],[w,a,b],[w,a,b-r],[-w,a,b-r],0xa35a43,Skin.granite,w*2,r)
  m.quad([w,y,z],[w,y,b-r],[w,a,b-r],[w,a,b],0x773e30,Skin.granite,t+r,h)
  m.quad([-w,y,b-r],[-w,y,z],[-w,a,b],[-w,a,b-r],0x773e30,Skin.granite,t+r,h)
  m.label(0,y+h/2+.013,z-t/2+.033,w*1.765,1.143,title,'#e8c277','transparent',[[1,0,0],[0,h/H,-t/H]],c=>{
    c.scale(c.canvas.width/1000,c.canvas.height/95)
    inscription(c,true)
  })
}

// Group photos show the separate green and blue ribbons above the
// university gates. The mural stands on the raised blue photo steps.
function mural(c:Brush){
  c.scale(c.canvas.width/1000,c.canvas.height/432)
  c.shadowColor='#3d455155'
  c.shadowBlur=1.9
  c.shadowOffsetY=2
  const green=c.createLinearGradient(194,23,461,186)
  green.addColorStop(0,'#55d6a0')
  green.addColorStop(1,'#3f93e3')
  c.fillStyle=green
  c.fill(new Path2D('M186 156 C377 -57 360 184 595 177 C404 284 388 10 186 156'))
  c.fillStyle='#558dde'
  c.fill(new Path2D('M478 134 C650 127 592 9 905 130 Q901 152 862 162 L860 210 C675 20 642 218 478 134 M12 136 C87 287 164 138 160 163 Q28 254 0 217 L0 116 Z M170 173 Q78 152 118 119 Q146 120 170 173'))
  const wave=c.createLinearGradient(0,184,0,431)
  wave.addColorStop(0,'#5688dd')
  wave.addColorStop(1,'#2059af')
  c.fillStyle=wave
  c.fill(new Path2D('M0 214 C168 286 200 5 390 190 C604 362 635 0 814 208 Q862 268 1000 239 V432 H0 Z'))
  c.fillStyle='#d1e8eb'
  c.fillRect(0,340,1000,9)
  c.fillStyle='#fffce3'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 16px sans-serif'
  for(const [u,name] of [[294,'自强弘毅求是拓新'],[702,'开放流动联合竞争']] as const){
    for(let i=-21;i<=21;i++){
      const y=246+.246*i*i
      c.fillRect(u+8*i,y,4,432-y)
    }
    for(let i=0;i<name.length;i++){
      c.save()
      const t=i-3.5
      c.translate(u+25*t,225+2.473*t*t)
      c.rotate(t*.186)
      c.fillText(name[i],0,0)
      c.restore()
    }
  }
  c.fillStyle='#24ab81'
  c.fill(new Path2D('M0 333 Q82 421 209 304 Q332 199 518 402 V432 H0 Z'))
  c.fillStyle='#51a5df'
  c.fill(new Path2D('M406 432 Q580 288 710 351 T1000 308 V432 Z'))
  c.fillStyle='#e5e7ec'
  for(const u of [94,503,857]){
    c.fillRect(u-72,313,144,16)
    for(const x of [-63,-31,31,63])c.fillRect(u+x-4,302,8,58)
  }
}
export function courtSign(m:Model){
  const h=wallStep*.126,H=stage+h
  m.box(0,stage,wallLip-.523,2*wallW,h,1.064,0x2c66bb,Skin.panel)
  for(let i=0;i<wallStep;i++)m.box(0,stage,wallLip+wallRun*(i+.5),
    2*wallW,.126*(wallStep-i),wallRun,0x417ccb,Skin.panel)
  m.box(0,H+4.128,hall+.046,2*wallW,.093,.223,0xd8d6d0,Skin.panel)
  m.label(0,H+4.813,hall+.169,9.819,.943,title,'#334a68','transparent',undefined,c=>{
    c.scale(c.canvas.width/1000,c.canvas.height/94)
    inscription(c,false)
  })
  m.label(0,H+2.087,hall+.201,10.558,4.191,'自强弘毅 求是拓新','#2468bd','transparent',undefined,mural)
}
