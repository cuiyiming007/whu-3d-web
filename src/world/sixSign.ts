import { Model } from './mesh.ts'
import { badge } from './villaMasonry.ts'
import { span } from './pairedPlan.ts'

// Three individually spaced characters on the central, right-to-left
// panel. Follow the outlines and the continuous key fret of the frame.
const script=[
  [11,'M95 132L125 116L124 184L107 169M106 129L103 253M170 92Q200 98 190 111L176 115M147 138Q140 152 144 172M149 149L208 125L222 133L197 152'],
  [10,'M167 176L191 165M165 180Q134 226 169 211L199 189L151 262M184 212L197 261Q226 266 246 258L237 247'],
  [9,'M321 116L324 172M304 137L311 171M338 144L338 164M341 86L335 126L351 136Q361 164 352 166M347 95L360 94M351 116Q372 96 379 103L375 151L364 146M361 133L365 137'],
  [12,'M295 181L282 211M300 181Q340 175 360 168Q382 158 395 171L381 180M337 208Q351 194 365 195L346 221L359 237Q361 268 338 269Q316 267 329 248L369 236L384 242'],
  [11,'M447 194Q449 225 446 247M465 119L476 123Q545 95 559 94Q578 94 575 112Q568 172 572 209Q576 269 560 267L546 263'],
  [8,'M477 143L536 122M497 127Q512 181 547 226L543 204M500 146L485 184Q523 146 530 157Q521 180 482 218L513 208L476 251Q514 233 530 239M534 167L550 155L546 146'],
] as const
function brush(c:CanvasRenderingContext2D,paths:readonly (readonly [number,string])[]){
  c.lineJoin=c.lineCap='round'
  for(const [dy,extra,ink] of [[5,2,'#140d0b'],[2,2,'#3c594b'],[0,0,'#7db9aa'],[-2,-5,'#bbd9bf']] as const){
    c.save()
    c.translate(0,dy)
    c.strokeStyle=ink
    for(const [w,d] of paths){
      c.lineWidth=w+extra
      c.stroke(new Path2D(d))
    }
    c.restore()
  }
}
export function inscription(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/670,c.canvas.height/283)
  const g=c.createLinearGradient(0,0,670,0)
  g.addColorStop(0,'#271820')
  g.addColorStop(.53,'#351f1e')
  g.addColorStop(1,'#502625')
  c.fillStyle=g
  c.fillRect(0,0,670,283)
  c.strokeStyle='#c69b64'
  c.lineWidth=3.5
  const fret=new Path2D('M0 0H19V12H5V5H13M21 0H42V12H25V6H36')
  for(let i=0;i<4;i++){
    c.save()
    c.translate(i===1||i===2?658:12,i>=2?273:10)
    c.rotate(i*Math.PI/2)
    const n=i%2?6:16
    c.scale((i%2?263:646)/(42*n),1)
    for(let j=0;j<n;j++){
      c.stroke(fret)
      c.translate(42,0)
    }
    c.restore()
  }
  c.translate(0,-37)
  brush(c,script)
}

export function academySign(m:Model){
  m.box(0,5.427,.083,2.437,1.043,.166,0x452726)
  m.box(0,5.459,.167,2.411,.998,.042,0x94633e)
  m.label(0,5.957,.197,2.388,.964,'院學國','#8ad1b7','transparent',undefined,inscription)
  badge(m,0,5.25,.008,6)
}

// Trace visible ink on the oblique view of the right-hand loggia. The
// fourth character and the small signature cannot be reliably transcribed.
const rightScroll=[
  [8,'M38 23L46 37 M15 59L69 43 M39 57Q55 91 19 108 M38 74Q65 102 72 98'],
  [7,'M40 132L46 146 M28 157L58 151 M30 167L37 179 M53 162L45 177 M15 186L70 174 M29 193L30 220L56 214L58 189L30 194 M36 205L48 203 M22 232L65 225 M43 217L44 251'],
  [8,'M53 278L25 294 M14 313L46 304 M34 298L33 367 M27 320L8 350 M36 322L47 339 M54 312L57 347 M54 313L79 307L75 339L58 343'],
  [6,'M31 412L36 431 M62 405L46 441 M17 444L69 424 M18 458L29 469 M13 477L35 469 M14 491L33 483 M19 500L20 520L36 517L34 497L20 501 M47 448L48 473L67 467L67 442L49 448 M53 458L61 455 M42 487L51 473 M48 481L75 472L72 522L64 516 M55 484L44 501 M48 499L58 491L52 509L63 504'],
  [8,'M43 553L48 594 M16 584L70 569 M27 598L61 591 M23 617L28 644 M25 616L67 603L62 633L30 638'],
  [7,'M20 679L30 694 M10 716L36 701L13 747 M27 724L29 764 M28 727L42 741 M45 682L50 698 M72 673L60 697 M43 708L77 698 M49 724L70 717 M40 744L76 734 M59 702L59 775'],
  [8,'M31 814L36 842 M59 810L49 843 M14 842L70 828 M35 853L14 892 M28 869L29 919 M48 856L49 900Q56 922 74 909 M50 882L69 862'],
] as const
function scroll(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/92,c.canvas.height/952)
  c.translate(2,0)
  brush(c,rightScroll)
}

export function academyScrolls(m:Model,s:number){
  const a=span/2-.475
  for(const t of [-1,1]){
    const x=t*a
    m.box(x,.952,.041,.403,2.59,.081,0x471d20)
    if(s<0){
      const words=t<0?'業精於勤行成於思':'春發其華秋結其實'
      m.label(x,2.249,.087,.384,2.471,[...words].join('\n'),'#aed7bd','transparent')
    }else if(t<0)m.label(x,2.244,.089,.34,2.467,'文章和…吉祥花','#98cbb4','transparent',undefined,scroll)
    else m.detail(()=>{
      // Only the position and pale vertical marks can be seen here.
      for(let i=0;i<7;i++){
        const y=1.166+i*.36
        m.wall(x,y-.094,.083,.073,.178,0x6f7d6c)
        m.wall(x+.018,y-.023,.085,.163,.047,0x8a9c87)
      }
    })
  }
}
