import { Model } from './mesh.ts'
import { sides } from './details.ts'
import { TAU, type V2, type V3 } from './math.ts'
import { cement, limestone, highlight } from './heritage.ts'

import { panel, moulding } from './stoneRelief.ts'

// Seal script 圖書館. The vertical continuous strokes and stacked rounded
// enclosures are taken from the relief, including the asymmetric 食 radical.
function sealScript(ctx:CanvasRenderingContext2D) {
  ctx.scale(ctx.canvas.width/88,ctx.canvas.height/286)
  const text=new Path2D(
    'M41 6C66 6 69 6 69 24L70 66Q71 82 66 87L20 88Q14 87 15 69L14 25Q13 6 26 6Z '+
    'M30 18Q53 15 55 21Q57 30 50 30H27Q23 29 25 22Q26 20 30 18Z M42 31V39 '+
    'M21 46Q40 30 63 45 M28 78Q22 50 32 50Q58 44 58 61V77Q55 69 28 78Z '+
    'M35 64Q31 55 41 55Q52 54 50 63Q49 69 40 68Q35 68 35 64Z '+
    'M18 109Q66 101 66 112Q65 133 73 168L67 177L72 176 M20 118Q41 115 65 116 M19 126Q37 123 66 124 '+
    'M41 97V169 M18 142Q38 122 60 139 M22 148Q39 135 58 143 M28 146Q26 154 30 159L36 158V148 M49 146Q54 155 48 159 '+
    'M17 177Q37 151 68 175 M26 173L27 190Q28 196 56 192L57 171 M34 181L56 180 M29 176H54 '+
    'M25 204L25 212 M12 226Q23 204 39 222 M14 228Q24 226 32 229 M24 229L24 236 '+
    'M17 249Q13 236 25 235Q38 234 35 249Z M17 242H31 M24 250Q23 254 19 256Q14 259 23 278 M23 258L31 273 '+
    'M54 203V210 M37 273Q43 267 42 228Q39 210 49 210L65 210Q69 211 68 225L69 265L73 273 '+
    'M52 280V228Q52 220 60 219 M52 231H63L62 240H52 M52 248H64V259H52')
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.lineWidth=3.4
  ctx.strokeStyle='#ede1c4'
  ctx.save()
  ctx.translate(-.7,2)
  ctx.stroke(text)
  ctx.restore()
  ctx.lineWidth=3.05
  ctx.strokeStyle='#394744'
  ctx.stroke(text)
}

const volute=(x:number,y:number,w:number,h:number,phase:number,reverse=1):V2[]=>
  Array.from({length:23},(_,j)=>{
    const r=1-.883*j/22,t=phase+j*.577*reverse
    return [x+w*r*Math.cos(t),y+h*r*Math.sin(t)]
  })

// The top leans out under the rafters. The same inclination applies
// to the carved outline, lettering, central field and the return faces.
export const tabletTilt=.412
export function libraryTablet(m:Model,blank=false){
  const c=Math.cos(tabletTilt),s=Math.sin(tabletTilt)
  const at=([x,y,z]:V3):V3=>[x,c*y-s*z,s*y+c*z]
  const shape:V2[]=Array.from({length:164},(_,i)=>{
    const t=i*TAU/164,u=Math.cos(t),v=Math.sin(t)
    const q=1/(Math.abs(u)**16+Math.abs(v)**16)**(1/16)
    const x=u*q,y=v*q
    return [x*(.379+.018*Math.cos(5.94*Math.PI*y)+.012*y*y),y*(.635+.017*Math.cos(3.62*Math.PI*x)+.02*x*x)]
  })
  const rectangle=(x:number,y:number):V2[]=>[[-x,-y],[x,-y],[x,y],[-x,y]]
  panel(m,shape,-.133,.002,0xb19d80,0x8e775f,at)
  panel(m,rectangle(.184,.433),0,.028,0xd4c2a0,cement,at)
  panel(m,rectangle(.16,.409),.025,.033,0xc4b192,0x7b6853,at)
  if(!blank)m.label(...at([0,0,.038]),.243,.753,'圖\n書\n館','#394744','transparent',[[1,0,0],[0,c,s]],sealScript)
  m.detail(()=>{
    const band=(p:V2[],w=.018,z=.014,h=.029,ink=0xdac49f)=>{
      moulding(m,p,z,w,h,ink,0x7a644c,at)
    }
    const rect=rectangle(.17,.414)
    band([...rect,rect[0]],.011,.028,.014,highlight)
    for(const d of sides){
      const wave:V2[]=Array.from({length:46},(_,i)=>[d*(.199+.009*Math.cos(i*Math.PI/4.5)),.434-i*.0193])
      band(wave,.017,.009)
      for(let i=-2;i<=2;i++){
        const x=d*(.288-.009*Math.cos(Math.PI*i))
        band(volute(x,.194*i,.083,.108,d*1.502,-d),.024,.007,.033)
      }
      for(const t of sides){
        const p=(x:number,y:number):V2=>[x*d,y*t]
        band(volute(.132*t,.538*d,.118,.077,d*.216,t),.023,.009,.034)
        band([p(.203,.43),p(.269,.502),p(.318,.574),p(.352,.582)],.023)
        band([p(.357,.389),p(.363,.451),p(.337,.509),p(.374,.571),p(.339,.611),p(.278,.581),p(.258,.526)])
        band([p(.018,.441),p(.079,.474),p(.136,.441),p(.174,.454),p(.2,.43)])
      }
      band(volute(0,.556*d,.076,.053,1.57*d),.021,.015,.029)
    }
    band([...shape,shape[0]],.015,.001,.029,limestone)
  })
}

/** The two transoms have a bronze scroll grille around clear octagonal
 * glass and a small lattice at the crown. Keep the centre transparent. */
// Brass set in a wooden surround. Draw the openwork over the actual
// glazing. A dark bevel and a narrow reflected edge follow each wire.
function filigree(ctx:CanvasRenderingContext2D,path:Path2D,w:number){
  ctx.lineCap=ctx.lineJoin='round'
  for(const [i,c] of ['#443528','#b79a69','#efdbab'].entries()){
    ctx.lineWidth=w*[1.61,1,.38][i]
    ctx.strokeStyle=c
    if(i===2)ctx.translate(0,-w*.193)
    ctx.stroke(path)
    if(i===2)ctx.translate(0,w*.193)
  }
}

export function windowScroll(ctx:CanvasRenderingContext2D){
  ctx.scale(ctx.canvas.width/469,ctx.canvas.height/423)
  ctx.translate(-33,-34)
  const net=new Path2D(
    // A flattened octagonal light narrows below the handles. The woven
    // mouth and short foot are joined to the scrolls on either side.
    'M231 156H308 Q336 156 354 185 Q371 210 371 235Q371 263 353 298Q332 344 307 351H228Q203 346 182 302Q166 267 166 238Q166 205 183 185Q203 158 231 156Z '+
    'M230 149H307 Q341 149 359 181Q380 211 379 236Q379 270 360 303Q337 348 308 358H228Q197 352 176 307Q158 268 158 236Q158 205 177 181Q199 149 230 149Z '+
    'M225 148 L220 97H316L311 148 M222 104H316 M224 132H314 M227 143H307 '+
    'M238 132V143 M298 132V143 M268 133V143 '+
    'M228 356Q207 357 207 380H331Q330 359 307 356 M220 378C219 360 265 357 265 380 M271 380C272 361 318 358 319 379 '+
    // The outside is a stepped rectangle, rounded just at the shoulders.
    'M106 43H435Q453 43 455 77Q490 78 490 113V385Q490 414 453 415Q451 448 422 448H117Q84 448 84 416Q44 413 44 379V115Q45 77 84 77Q86 43 106 43Z')
  for(let i=0;i<7;i++){
    const x=223+13*i
    net.moveTo(x,104);net.lineTo(x+13,117);net.lineTo(x,131)
    net.moveTo(x+13,104);net.lineTo(x,117);net.lineTo(x+13,131)
  }
  const handle=new Path2D('M166 210Q138 185 129 212Q121 233 143 221C150 215 137 204 136 216 '+
    'M154 213Q135 247 155 252Q168 258 176 246V220Q173 211 164 217 M151 232Q146 249 159 244')
  net.addPath(handle)
  net.addPath(handle,new DOMMatrix([-1,0,0,1,536,0]))
  // Trace the two different cloud patterns instead of reflecting one
  // half. Some of the tendrils return on themselves to form tiny eyes.
  const clouds=new Path2D(
    'M222 100Q180 76 169 93Q157 106 164 116 M218 119Q194 105 178 117Q166 124 167 137Q172 149 186 136 '+
    'M222 91C241 58 276 67 278 78Q287 83 289 68Q301 52 276 48 M165 95C160 63 203 63 192 88Q188 98 183 90 '+
    'M136 44Q147 79 160 49 M192 44Q201 83 217 46 M116 45Q107 56 121 70Q127 80 117 86Q106 92 103 81Q104 107 141 110 '+
    'M161 96Q133 89 129 80Q126 68 138 73Q147 76 140 83 M46 119Q64 96 80 114Q95 136 123 115Q153 93 162 115 '+
    'M166 136Q151 118 129 130Q109 141 116 160Q126 169 131 155 M92 122Q84 162 112 178Q129 187 156 155 M44 153Q60 120 86 149 '+
    'M211 132Q204 155 181 149Q161 147 147 165Q130 178 144 196 M46 192Q66 170 81 188Q102 202 133 177 '+
    'M83 192Q85 225 111 217Q125 211 119 203 M45 224Q58 206 68 225Q74 244 59 244Q49 244 58 235 '+
    'M140 220Q125 233 98 226Q80 220 86 237Q93 245 103 235 M46 264Q69 249 81 261Q100 270 110 252Q117 241 144 242 '+
    'M165 278Q120 289 126 264Q135 255 140 267 M119 282Q96 286 83 260Q75 279 61 272Q41 263 46 286 '+
    'M45 309C73 343 88 314 92 301Q111 319 127 300L145 294Q151 309 166 305Q172 306 180 314 '+
    'M169 302Q153 328 133 312Q105 303 113 336Q114 351 127 338 M45 359Q77 352 62 333Q67 311 98 325Q109 328 111 319 '+
    'M174 326Q177 351 162 356Q148 360 142 349 M199 340Q195 362 174 354Q162 358 160 375Q158 398 137 393 '+
    'M49 403Q73 376 93 392Q109 407 92 412 M98 389Q63 372 92 361Q110 367 104 377Q129 374 135 352 '+
    'M108 445Q137 440 128 420Q121 403 141 399Q158 395 154 415 M139 398Q129 385 136 372Q149 357 140 340 '+
    'M217 366Q185 349 175 377Q169 388 183 401Q206 412 193 429Q183 450 171 435 M203 379Q183 373 189 387Q204 401 229 385 '+
    'M233 445Q197 439 198 411Q200 395 225 393Q256 404 266 420Q276 438 256 443 '+
    'M285 98Q265 78 294 77Q314 83 337 58Q356 38 368 49 M317 101Q326 76 362 90Q376 94 366 69Q353 51 329 69 '+
    'M317 128Q326 122 342 132Q362 140 376 120Q390 101 375 92Q362 76 345 97Q333 113 346 113 '+
    'M374 90Q387 81 386 61Q385 44 404 44 M395 101Q406 78 422 81Q430 64 419 63Q405 63 412 70 '+
    'M450 61Q447 86 463 85 M483 101Q446 91 438 119Q412 93 393 111Q377 126 406 130Q421 136 414 120 '+
    'M356 140Q384 156 381 176Q382 196 405 192 M379 163Q410 158 432 164Q460 165 464 135Q467 120 454 119 '+
    'M385 143Q414 153 428 141Q434 118 450 110Q470 99 484 130 M488 159Q470 147 452 157Q440 171 451 178 '+
    'M369 196Q393 169 417 182Q437 194 453 189Q455 173 440 180 M491 207Q488 182 465 193L456 204Q435 189 425 220Q403 198 403 223Q390 236 382 225 '+
    'M401 243Q426 246 439 225Q455 236 472 223Q500 211 482 193 M486 249Q469 230 451 247Q435 253 424 239 M376 270Q389 250 408 260Q422 265 422 279Q442 295 449 276Q453 261 437 260 '+
    'M377 293Q402 270 415 302Q429 283 450 307Q469 301 490 293 M454 279Q476 284 479 299Q493 291 484 284 '+
    'M358 316Q382 342 398 320Q419 289 432 316Q448 334 461 327Q473 310 490 324 M351 334Q380 333 374 356Q362 389 335 363 '+
    'M393 323Q383 366 413 365Q433 360 408 339 M427 315Q416 341 445 347Q467 359 484 341 M453 353Q433 379 444 385Q450 394 454 385 '+
    'M490 379Q463 358 441 372Q418 352 402 368Q383 396 357 378Q339 375 338 399 M487 401Q462 373 444 398Q429 416 409 399Q405 379 419 387 '+
    'M382 446Q375 420 409 411Q436 402 433 443 M338 397Q367 404 378 389Q391 383 389 398Q387 409 366 407Q344 417 353 446 '+
    'M280 448Q295 384 355 439 M250 385Q263 400 275 387Q289 399 279 415Q308 401 316 417Q321 390 298 381')
  net.addPath(clouds)
  filigree(ctx,net,6.43)
}

// The central figure stands with his arms crossed, one long sleeve
// tucked over the other. The central strip is taller than either light.
export function scholar(ctx:CanvasRenderingContext2D){
  ctx.scale(ctx.canvas.width/130,ctx.canvas.height/467)
  ctx.translate(-25,-7)
  const figure=new Path2D(
    'M29 11H152V478H29Z M85 25Q81 12 88 17Q92 20 92 25 M66 51L62 32Q90 16 116 32L111 51 '+
    'M63 37Q89 24 114 36 M66 46Q90 39 111 46 M68 53L67 73L61 89L67 99L76 92L71 80L72 62Q87 59 89 51Q95 59 104 57 '+
    'M111 48L112 78L119 87L115 100L103 92L107 72L106 55 M78 66Q83 62 86 66 M94 65Q99 61 102 66 M88 66L84 74L91 75 '+
    'M74 84Q83 73 90 81Q99 77 103 87L96 137L88 166L78 132Z M82 86Q90 91 96 84 M88 90V146 M80 95L84 142 '+
    'M72 96L46 107L33 130L30 172L38 180L32 218L38 233L32 242L34 307L29 346L33 457L44 470L61 471L88 462 '+
    'M103 92Q135 98 146 117L149 166L145 177L150 190L142 204L148 218L139 313L146 401L146 464L123 472L92 466L63 452L35 455 '+
    'M77 96L71 149L86 183L107 141L113 102L123 129L139 111 M67 104L54 139L38 129M58 137L75 153 M31 143L61 149L71 189L88 198 '+
    'M32 153Q54 151 55 167L65 171L59 181L73 188L69 203 M147 122L128 122L112 142L95 146L91 169L105 174 '+
    'M145 131Q123 128 119 145L99 154 M33 224Q46 199 56 208L62 220L85 194L108 171L111 188L130 153L138 159L142 181L137 197L127 188 '+
    'M136 185L120 180L118 205L112 195 M31 246Q43 220 61 236L92 206L102 222L69 249L56 247Q39 225 34 241 '+
    'M37 248L67 263L107 230L132 239L138 272L129 293L114 284L113 235 M35 253L58 274L76 279L83 261L77 305L88 327 '+
    'M61 276L67 332L54 347L43 339L38 429L53 423L76 396L90 323L98 257 M44 280L46 330L57 337L65 333 '+
    'M109 240L111 297L125 308L136 291Q128 341 114 351L102 327L103 278 M91 319L87 369L69 418L57 433L72 447 '+
    'M94 329Q109 396 124 342L132 314L132 435L142 452L112 441L94 458L74 454 M134 327Q118 369 127 386L120 442 '+
    'M98 357L103 434L101 449 M107 380Q120 385 117 435 M33 457Q44 441 64 453 M50 423L46 445L69 443 M109 457Q128 445 141 461')
  filigree(ctx,figure,2.65)
}
