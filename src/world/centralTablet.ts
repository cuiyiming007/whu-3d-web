import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'

/** Both tablets read right to left. The proportions below use the
 * rectangular stone in the E portico as a 538 by 164 drawing surface.
 * Preserve the broad diagonal across 書 and the breaks in the outer 圖. */
const strokes=[
  // 館
  'M192 165Q197 139 211 113Q216 102 222 103Q227 107 222 116L211 143Q201 166 192 165Z M226 123L229 110Q238 109 235 118Z',
  'M211 142Q227 130 231 137Q233 141 225 147L219 150Q241 156 224 171L219 175L214 166Q229 160 213 153L212 147L222 141Z',
  'M210 178Q221 168 231 175Q236 181 227 195Q222 200 220 191L226 181Q220 178 215 184L217 190Q212 193 210 178Z',
  'M250 138L253 107Q255 98 258 106L260 128Q273 120 276 128Q278 137 262 149L268 133Q252 139 244 152Q238 154 238 145L243 135L245 141Z',
  'M251 141L258 140L257 161Q269 151 274 162L272 180L277 187Q278 195 274 192L262 181L258 175L267 178L267 164Q256 164 257 176L257 185L262 183L252 195Q248 195 250 174Z',
  // 書
  'M362 102C373 102 391 128 403 156L410 160L402 167Q393 150 381 137Q367 116 362 102Z',
  'M355 176Q351 172 365 158Q385 138 406 127Q422 121 407 135L385 153Q364 180 355 176Z',
  'M414 135C429 121 422 147 403 165L390 186Q399 184 406 172L401 186L391 195Q375 196 386 178Q397 161 414 140Z',
  'M406 197Q423 184 416 172Q431 177 426 186Q416 200 406 197Z',
  // 圖
  'M516 116Q527 127 519 146Q513 169 527 196L550 193Q528 203 519 202Q503 177 516 116Z',
  'M533 107Q551 100 562 100L568 106Q570 112 543 117Q535 118 533 107Z',
  'M571 111Q585 115 583 128L583 183Q583 207 566 200Q576 195 573 173Q574 138 571 111Z',
  'M559 118Q565 122 555 146L550 163L555 173Q559 183 552 182L546 176Q539 184 535 182L530 174L538 164L545 162L546 153C536 152 531 140 532 128L538 133L541 130L546 144L552 128Z M537 172L543 168L540 175Z',
  'M558 161Q565 153 568 165Q568 175 560 170L563 167Z',
].join(' ')

function inscription(c:CanvasRenderingContext2D) {
  c.save()
  c.scale(c.canvas.width/538,c.canvas.height/164)
  // Three stone panels framed by a fine meander.
  c.fillStyle='#f4efe1'
  c.fillRect(0,0,538,164)
  c.fillStyle='#d5cdbb'
  for(const x of [187,347])c.fillRect(x,19,1.65,126)
  c.strokeStyle='#b39a63'
  c.lineWidth=1.7
  for(const d of [6,18])c.strokeRect(d,d,538-2*d,164-2*d)
  for(let i=0;i<4;i++){
    const n=i%2?13:48,len=i%2?164:538
    c.save()
    c.translate(10,10)
    c.scale((len-20)/(n*11),1)
    for(let j=0;j<n;j++){
      c.stroke(new Path2D('M0 7H9V0H2V4H6V3'))
      c.translate(11,0)
    }
    c.restore()
    c.translate(len,0)
    c.rotate(Math.PI/2)
  }
  c.translate(-120,-66)
  const gilt=new Path2D(strokes)
  const g=c.createLinearGradient(0,98,0,204)
  for(const [at,col] of [[0,'#906223'],[.23,'#ba8d31'],[.52,'#e7c257'],[.64,'#cca03c'],[1,'#9b691c']] as const)
    g.addColorStop(at,col)
  c.fillStyle='#997442'
  c.translate(1.6,1.6)
  c.fill(gilt,'evenodd')
  c.translate(-1.6,-1.6)
  c.fillStyle=g
  c.fill(gilt,'evenodd')
  c.lineWidth=1.25
  c.strokeStyle='#986e26'
  c.stroke(gilt)
  // Small vertical dedication on the left, too fine for a transcription.
  c.strokeStyle='#c5b59b'
  c.lineWidth=2
  for(let j=0;j<5;j++){
    c.save()
    c.translate(165,133+j*12)
    c.stroke(new Path2D(j%2?'M0 3L8 1L5 5L9 8M3 1V9':'M0 5L8 2M2 1L5 9L8 6'))
    c.restore()
  }
  c.restore()
}

export function tablet(m:Model,old:boolean,y:number){
  const w=old?2.928:5.322,h=old?.91:1.39
  m.box(0,y,.244,w+.163,h+.092,.847,0xece5d6,Skin.render)
  for(const s of sides){
    m.box(0,y+h/2+s*(h/2+.017)-.03,.686,w+.093,.06,.084,0xe0d2b9)
    m.box(s*(w/2+.022),y,.686,.051,h,.084,0xe0d2b9)
  }
  m.label(0,y+h/2,.693,w,h,'館   書   圖','#a6761d','#f4efe1',undefined,inscription)
}
