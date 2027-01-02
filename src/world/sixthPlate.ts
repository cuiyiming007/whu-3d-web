import type { V2, V3 } from './math.ts'
import { type Model, Skin } from './mesh.ts'
import { sides } from './details.ts'

// The brush forms on the curved plate are narrower than the characters
// on the square plaques at the first and second classroom buildings.
const ink=[
  'M79 68Q90 70 87 85L91 94L83 100L80 116L91 100L98 114Q92 115 82 129L78 144L75 129Q57 155 43 161L40 149Q58 140 75 114L63 108L60 98Q71 99 76 90L75 73Z',
  'M48 192Q55 165 69 143L78 143L61 174L51 195Z',
  'M66 169Q66 153 81 141L78 133Q92 133 91 144L84 157L85 186L80 210Q68 206 61 192L72 174L79 172L70 194L76 196L79 163Q70 170 66 169Z',
  'M97 95Q101 71 112 86Q118 95 105 126Q122 111 129 124Q127 131 113 133L101 145Q98 130 109 102Q113 76 97 95Z',
  'M90 159Q108 153 129 180Q142 184 144 196Q133 204 121 191Q101 166 85 169Z',
  'M106 138Q122 146 113 172Q104 200 85 188L85 180Q111 184 109 153Z',
  'M202 70Q222 84 213 109Q226 99 236 117Q236 124 223 129Q211 139 190 146Q173 149 175 168Q185 173 205 163L178 193Q164 181 172 159Q176 146 195 140Q188 120 194 107Q205 85 202 70Z',
  'M240 149Q261 165 249 191L226 173L241 172Q246 162 240 149Z',
  'M306 76Q319 84 316 105L321 117L314 125L310 157L307 196L311 213Q300 204 302 167L290 180L287 166L304 139L305 124Q294 140 285 145L278 129Q295 125 306 112Q311 89 306 76Z',
  'M324 101L329 96L327 111L341 93L344 83L335 80Q335 68 346 72Q355 77 348 95L360 90Q371 95 361 105Q349 113 342 131L353 127Q365 124 366 136L341 140L335 155L331 166L326 171L332 143L318 148L320 137L338 129L344 108L328 124L323 119Z',
  'M305 148Q316 134 324 144L320 157L311 162Z',
  'M330 177Q344 166 345 154Q349 146 355 158Q363 163 370 166Q384 168 385 180Q364 172 358 173Q357 183 353 187Q369 199 369 210L349 198Q336 212 318 199L338 198L343 192L329 191L335 180L310 182L310 169L343 167Z',
  'M350 180L351 173L344 173L342 180Z',
]
function paint(ctx:CanvasRenderingContext2D){
  ctx.scale(ctx.canvas.width/422,ctx.canvas.height/277)
  const metal=ctx.createLinearGradient(0,0,422,0)
  for(const [i,col] of ['#797b82','#a8a9ae','#d4d6d9','#f4f6f8','#dce0e5','#b9b9bd','#868488'].entries())
    metal.addColorStop(i/6,col)
  ctx.fillStyle=metal
  ctx.fillRect(0,0,422,277)
  ctx.fillStyle='#807a7980'
  for(const dy of [11,262])ctx.fillRect(0,dy,422,3)
  for(const i of sides)for(const j of sides){
    ctx.save()
    ctx.translate(i<0?35:387,j<0?43:234)
    ctx.scale(-i,-j)
    ctx.fillStyle='#922f37'
    for(let p=0;p<5;p++){
      ctx.rotate(2*Math.PI/5)
      ctx.fill(new Path2D('M0 3C-18 11 -7 27 0 19C8 25 16 11 0 3M0 7Q-6 13 0 17Q7 13 0 7'),'evenodd')
    }
    ctx.fillRect(-3,-3,6,6)
    ctx.restore()
  }
  ctx.fillStyle='#222731'
  for(const d of ink)ctx.fill(new Path2D(d),'evenodd')
}

export function sixthPlate(m:Model,z:number){
  const y=3.756,w=1.211,h=.759
  // Sample the same section for the enamel and the metal shell. The
  // centre stands proud of both ends, including from below the portico.
  const row:V2[]=Array.from({length:21},(_,i)=>[0,.036+.074*(1-(i/10-1)**2)])
  const at=(i:number,side:number,lip:number,depth:number):V3=>
    [(i/20-.5)*w,y+side*(h/2+lip),z+row[i][1]+depth]
  for(let i=0;i<20;i++){
    m.quad(at(i,-1,0,-.006),at(i+1,-1,0,-.006),at(i+1,1,0,-.006),at(i,1,0,-.006),0xaba9a5)
    for(const s of sides){
      m.quad(at(i,s,.008,.005),at(i+1,s,.008,.005),at(i+1,s,.008,-.069),at(i,s,.008,-.069),0xa09f99)
      m.beam(at(i,s,.002,0),at(i+1,s,.002,0),.009,0xbfbdb8,5)
    }
  }
  for(const i of [0,20])m.quad(at(i,-1,0,0),at(i,1,0,0),at(i,1,0,-.081),at(i,-1,0,-.081),0x78716d,Skin.patina)
  m.label(0,y,z,w,h,'教六楼','#24292e','transparent',undefined,paint,row)
}
