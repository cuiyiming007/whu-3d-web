// Shallow, broad brush forms in the three panels above the glass doors.
// A common drawing grid keeps the inscription independent of host fonts.
const tablets=[
  [
    'M10 9 Q17 10 25 16 M5 24 Q13 23 22 25 Q13 32 18 39',
    'M2 51 Q13 39 45 47 C67 52 77 60 102 48 Q93 64 64 58 C28 49 16 47 3 55Z',
    'M64 2L58 6 M45 19L44 6H81L80 19H45 M46 12H79 M35 30L34 24H90L86 30 M52 26L40 33 M67 25Q75 34 92 32 M62 30L65 34 M35 37H89 M58 38L51 45 M57 41H80Q80 52 69 48',
  ],
  [
    'M4 5 Q7 0 23 17 Q16 21 5 11Z M1 26 Q10 20 26 31 Q22 35 6 33Z M3 43L29 37Q23 47 12 50 Q3 52 3 43Z',
    'M47 4Q42 11 29 16 M45 10L80 9 M41 21Q58 19 76 22L72 48Q70 59 57 50 M42 20L35 44H86 M29 32L97 31 M53 25L59 29 M52 37L58 41',
  ],
  [
    'M11 55L10 10 M3 10Q6 8 28 9L19 24Q34 28 30 36Q28 40 13 40',
    'M57 3L61 8 M39 18L38 10L85 10L85 19 M47 21L74 21 M39 31L78 30 M56 31Q56 48 34 51 M65 31Q64 49 83 53Q92 56 99 48',
  ],
]
export function specimenCharacter(ctx:CanvasRenderingContext2D,i:number){
  const {width,height}=ctx.canvas
  ctx.scale(width/108,height/64)
  ctx.translate(3,2)
  ctx.fillStyle=ctx.strokeStyle='#1b1718'
  ctx.lineJoin=ctx.lineCap='round'
  tablets[i].forEach((d,k)=>{
    const p=new Path2D(d)
    if(d.endsWith('Z')){
      ctx.fill(p)
      ctx.lineWidth=1.7
    }else ctx.lineWidth=i===0&&k===2?3.87:7.92
    ctx.stroke(p)
  })
}
