import type { Model } from './mesh.ts'

// Stroke centrelines from the south elevation. Each outline has its own
// fixing on the screen, clear of the vertical glazing bars behind it.
const forms=[
  'M10 42L38 30M31 14Q33 48 24 83L17 78M9 66L38 44M60 21L84 9M53 27Q47 62 34 79M53 41L78 27M48 54L83 41M53 57L51 76L64 67M80 54L70 65M55 52L90 74M61 87Q71 86 79 71',
  'M23 26L76 12M34 14L38 31M64 8L54 27M24 39Q35 40 68 28L73 30M19 57L81 41M30 41L31 60M72 33L61 56M10 72L83 54M26 79L73 67M51 25L48 85L46 90',
  'M11 37L33 27M28 11L22 85M28 35Q20 55 7 68M25 45L35 54M44 21L69 12M42 26L42 40L73 29L76 16M36 37L77 26M58 8L56 52M44 44L43 53L68 46L72 35M32 67L85 47M52 49L43 70L82 84M72 54Q68 83 31 77',
]
export function literarySign(m:Model){
  for(const [i,path] of forms.entries()){
    const x=2.242*(i-1)
    m.box(x,7.961,.221,.381,.127,.104,0x553b2c)
    m.label(x,8.018,.296,1.109,1.151,'振華樓'[i],'#c87839','transparent',undefined,c=>{
      c.scale(c.canvas.width/100,c.canvas.height/100)
      c.lineJoin='round'
      c.lineCap='round'
      const stroke=new Path2D(path)
      c.translate(4,5)
      c.strokeStyle='#532d1f'
      c.lineWidth=9.47
      c.stroke(stroke)
      c.translate(-4,-5)
      c.strokeStyle='#9b4e21'
      c.lineWidth=8.63
      c.stroke(stroke)
      const g=c.createLinearGradient(0,0,0,95)
      g.addColorStop(0,'#efbd88')
      g.addColorStop(.52,'#d59762')
      g.addColorStop(1,'#b46a44')
      c.strokeStyle=g
      c.lineWidth=6.74
      c.stroke(stroke)
    })
  }
}

/** Seal-style 哲 on the outer face of the timber-clad pier. */
export function philosophySeal(m:Model){
  m.label(5.622,6.394,.319,.731,1.141,'哲','#f4e7cd','transparent',undefined,c=>{
    c.scale(c.canvas.width/100,c.canvas.height/120)
    c.lineJoin='round'
    c.lineCap='round'
    const glyph=new Path2D('M37 9Q25 6 27 23C29 34 35 91 17 110M9 22Q13 54 32 35Q44 19 37 16M11 48Q15 75 30 60Q42 53 37 45M44 9Q75 5 79 12Q85 22 72 24Q42 21 50 43L59 63M82 35Q57 28 65 44L80 63M91 65Q99 99 71 95Q50 92 44 69M49 79L92 77')
    c.translate(2,2)
    c.lineWidth=6.637
    c.strokeStyle='#572d1b'
    c.stroke(glyph)
    c.translate(-2,-2)
    c.lineWidth=5.43
    c.strokeStyle='#fff4e9'
    c.stroke(glyph)
  })
}
