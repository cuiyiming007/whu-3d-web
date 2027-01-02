import { TAU } from './math.ts'
import { universityArc } from './campusLettering.ts'

/** Face of the blue and white badge. Measurements follow the lake-side
 * photograph, with perspective removed. The library stands on an open book. */
export function universitySeal(c:CanvasRenderingContext2D,band='#147266',navy='#203e7a',cream='#fcf9ee') {
  c.save()
  c.scale(c.canvas.width/384,c.canvas.height/384)
  c.translate(-35,-51)
  const disk=(radius:number,color:string)=>{
    c.beginPath()
    c.arc(227,243,radius,0,TAU)
    c.fillStyle=color
    c.fill()
  }
  disk(191.6,cream)
  disk(189,band)
  disk(184,cream)
  disk(179,band)
  disk(129,cream)

  c.font='32px Georgia, "DejaVu Serif", serif'
  c.textAlign='center'
  c.textBaseline='middle'
  const text='WUHAN UNIVERSITY'
  const weights=Array.from(text,ch=>c.measureText(ch).width+1.3)
  const unit=2.559/weights.reduce((a,b)=>a+b)
  let angle=-1.2795
  for(const [i,ch] of [...text].entries()){
    const arc=weights[i]*unit
    c.save()
    c.translate(227,243)
    c.rotate(angle+arc/2)
    c.fillText(ch,0,-151)
    c.restore()
    angle+=arc
  }

  const fill=(color:string,path:string)=>{
    c.fillStyle=color
    c.fill(new Path2D(path))
  }
  // Lantern, ridge ornaments, upturned eaves and the narrow attic.
  fill(navy,'M223 157L226 154L226 151H229V154L232 157L230 160L231 172L227 175L223 172L224 160Z')
  fill(navy,'M154 202Q168 212 180 203L176 186Q182 201 201 192V183L198 180V174H205V177H250V174H256V180L253 183V192Q272 201 278 186L275 203Q287 212 301 202Q294 217 286 218L266 210H188L168 218Q161 217 154 202Z')
  fill(navy,'M178 225V221L186 217V220ZM270 217L278 221V225L270 220Z')
  for(let i=0;i<5;i++)c.fillRect(190+i*15,216,11,3.5)
  fill(navy,'M138 229H317L313 233H142Z')
  for(let i=0;i<18;i++)c.fillRect(147+i*9.13,237,6,4)
  for(let i=0;i<11;i++)c.fillRect(173+i*10.31,237,5.9,20)

  // Both hip roofs turn up beyond the silhouette of the inner circle.
  fill(cream,'M75 223Q101 244 127 229L173 259H281L328 229Q354 244 379 223Q376 253 363 264V318L383 319L359 343H95L72 315H92V262Q79 251 75 223Z')
  c.fillStyle=cream
  c.fillRect(164,253,128,13)
  fill(navy,'M85 241Q109 259 127 219Q152 264 169 237L166 253H289L285 237Q304 265 328 220Q347 259 370 241Q368 253 358 259L96 257Q90 255 85 241Z')
  for(const x of [98,299]){
    c.fillRect(x,263,58,54)
    c.fillStyle=cream
    for(let j=0;j<3;j++)c.fillRect(x+11+13.66*j,273,9.4,10)
    c.fillStyle=navy
  }
  c.fillRect(164,263,126,39)
  c.fillStyle=cream
  c.fillRect(169,267,116,3)
  for(let i=0;i<3;i++) {
    const x=170+42*i
    c.fillRect(x-2,269,3,30)
    c.fillRect(x+31,269,3,30)
    c.beginPath()
    c.moveTo(x+3,299)
    c.lineTo(x+3,278)
    c.quadraticCurveTo(x+3,274,x+8,274)
    c.lineTo(x+22,274)
    c.quadraticCurveTo(x+28,274,x+28,278)
    c.lineTo(x+28,299)
    c.fill()
  }
  c.fillStyle=navy
  c.fillRect(217,281,20,20)
  c.fillRect(223,260,8,9)
  for(let i=0;i<3;i++)c.fillRect(166-i,305+5.34*i,122+i*2,2.8)
  fill(navy,'M85 321L369 324L364 329H90ZM93 332H361L356 337H98Z')
  c.font='23px Georgia, "DejaVu Serif", serif'
  for(const [i,ch] of [...'1893'].entries())c.fillText(ch,193+i*22.7,353)
  c.fillStyle=cream
  c.translate(227,243)
  universityArc(c)
  c.restore()
}
