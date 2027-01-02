import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { cement, highlight } from './heritage.ts'

// Brush lettering above the old literature school's south entrance.
// Coordinates run along the frame. Use the same outline twice for 学.
const study='M222 92Q221 111 235 111L253 90Q260 74 254 73 M235 84L239 102 M211 109Q204 120 209 133 M219 116Q243 105 256 103Q265 102 268 109L253 117 M227 128L251 118L235 135Q262 135 259 141 M253 138Q245 145 227 145L239 135Q253 139 244 162Q213 158 227 146'
const title=[
  [4.1,'M126 101L132 108 M145 84L136 116 M130 107L151 94 M149 95Q151 105 119 132 M149 111Q138 105 124 127 M145 119Q123 145 125 152L147 148 M143 125L121 138 M151 128Q145 143 116 157 M147 131Q151 154 135 155Q130 154 132 147 M165 90Q176 98 164 115L176 124Q177 144 151 148 M150 135Q166 144 176 143L183 154'],
  [5.4,study],
  [5.7,'M319 90Q329 77 345 97L326 106 M324 90Q323 117 321 126Q351 112 355 127Q356 142 344 157Q333 158 321 151 M303 148Q313 139 338 137'],
  [5.6,'M406 96L393 113L405 112L392 134L405 130L395 158 M416 108L440 98 M428 87L439 93 M435 109L415 128L440 121L430 111 M442 113L414 151 M439 125Q425 154 432 157Q445 165 461 155L460 143'],
  [6.4,'M496 98L506 103L484 114 M478 126L498 120L497 156L506 133 M512 127L544 115 M530 90L530 162'],
  [5.4,study],
  [5.8,'M670 100L683 90L677 107L684 120 M671 111Q665 145 671 157L674 149 M700 89L709 95 M692 104L687 114 M697 104Q719 94 727 101L712 111 M696 121L710 115 M706 119L693 136L716 125L688 151 M713 135Q707 148 707 157Q715 165 733 157L733 147'],
] as const

function lettering(c:CanvasRenderingContext2D) {
  c.scale(c.canvas.width/740,c.canvas.height/197)
  c.translate(-55,-20)
  c.lineJoin='round'
  c.lineCap='round'
  for(const [i,[width,path]] of title.entries()){
    c.save()
    if(i===5)c.translate(367,0)
    const pen=new Path2D(path)
    c.translate(0,2)
    c.strokeStyle='#855944'
    c.lineWidth=width+1.7
    c.stroke(pen)
    c.translate(0,-2)
    c.strokeStyle='#b26d46'
    c.lineWidth=width
    c.stroke(pen)
    c.restore()
  }
}

export function artsSign(m:Model) {
  m.box(0,3.388,.317,2.653,.752,.318,cement,Skin.render)
  m.box(0,3.423,.457,2.606,.686,.064,highlight)
  m.label(0,3.761,.497,2.556,.636,'数学与统计学院','#99512c','#dfded9',undefined,lettering)
  for(const t of sides){
    m.box(0,3.748+t*.346,.492,2.675,.043,.048,0xe6e6df)
    m.box(t*1.307,3.409,.492,.044,.711,.048,0xe6e6df)
  }
  m.box(-1.193,.618,.474,.429,2.627,.062,0xe1dbcb)
  m.label(-1.193,1.929,.512,.413,2.599,'湖北国家应用数学中心'.split('').join('\n'),'#303737','#eee9dd')
}
