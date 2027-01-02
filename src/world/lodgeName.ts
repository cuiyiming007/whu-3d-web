import { line, sides } from './details.ts'
import { letter } from './campusLettering.ts'
import { capitalsLine } from './raisedType.ts'
import { type Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { plaque, paving } from './lodgePlan.ts'

// Deep red metal silhouettes. The third letter is shorter and squatter.
// Unlike the letters on a lintel these are visible from behind as well.
const red=[
  [
    [[6,26,19,13,27,12,31,18,29,33,19,46,26,45,27,51,17,62,12,75,21,68,28,65,23,82,15,91,6,91,4,86,5,80,13,67,8,62,8,57,18,39,20,25,11,32,5,31]],
    [[66,3,70,4,68,18,73,27,70,39,70,56,81,57,85,61,84,68,76,78,62,90,43,92,38,86,51,85,66,77,76,64,62,63,56,59,49,61,43,53,32,68,21,78,17,75,25,63,35,47,43,40,53,38,61,35,64,29,54,28,52,21,62,14],[51,44,63,41,61,52,55,48,47,51]],
  ],[
    [[6,26,17,17,22,17,24,24,22,50,30,52,29,68,41,61,53,43,45,47,41,43,58,32,70,20,71,28,68,33,71,46,78,43,89,34,94,34,97,41,94,50,94,59,90,64,84,63,81,53,76,57,69,54,61,70,52,80,46,81,45,74,36,76,29,81,18,88,10,87,9,72,7,58,14,53,16,30,8,35,3,34],[51,69,64,42,63,53,57,66,49,74]],
  ],[
    [[10,59,22,45,25,54,40,54,45,32,45,19,48,15,55,22,55,36,53,53,81,52,80,38,78,30,85,34,93,50,93,67,90,75,84,76,80,65,26,66,18,64,9,77,4,76,5,68]],
  ],[
    [[45,2,54,4,60,12,61,18,53,19,48,25,49,33,54,37,53,46,38,59,27,74,14,95,8,96,9,88,25,62,42,43,38,38,38,30,45,19,41,7]],
    [[61,45,65,33,72,34,75,40,87,39,91,46,82,53,81,66,92,62,94,70,84,77,62,81,55,80,58,72,69,64,68,56,57,59]],
  ],
]

export function lodgeName(m:Model){
  line(4,7.96,(x,i)=>{
    const w=[1.474,1.647,1.498,1.383][i]
    for(const s of sides){
      const u=x+s*w*(i===3?.263:.319)
      m.box(u,15.812,6.078,.032,.936,.042,0x534746)
      m.beam([u,15.881,5.635],[u,16.636,6.078],.02,0x534746,4)
    }
    m.box(x,16.648,6.082,w*.721,.031,.03,0x48312e)
    m.at(x,17.18,6.113,0,()=>letter(m,red[i],0,0,100,100,w*.01,.074,0xb43832,.0156,0x86322c))
  })
}

// The tablet beside the drive carries a different, much more cursive hand.
function script(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/500,c.canvas.height/90)
  c.fillStyle='#273e3d'
  const lines=[
    'M13 24Q27 14 40 18Q41 25 29 25L22 35Q34 32 32 38L21 43Q12 59 19 64L34 51L24 65Q11 79 10 64L14 45Q5 47 6 42Q10 36 16 37L23 25L14 30Z M77 1Q83 2 78 7L64 18Q92 14 88 37L100 43Q52 35 65 47L41 46Q29 38 48 36L80 34Q87 18 60 24L54 19Z M88 44Q64 54 52 61Q44 69 51 79L81 74L85 67Q96 57 78 56L64 59L91 47ZM58 66Q70 60 81 63L75 70L56 73Z',
    'M5 20Q22 6 34 14Q40 19 23 22L18 34Q29 29 26 36Q5 58 15 66L40 43L22 67Q7 83 5 65L11 43L3 43L1 38L13 33L17 22Z M65 9L64 29L75 31L73 40L83 30Q100 28 99 41L93 54L80 56L76 51L70 60Q64 52 69 37L61 35Q58 57 41 56L35 64L23 73L33 58L50 39L29 40L38 33L56 30Z M48 46L58 36L54 50L41 50Z M76 42L87 36L94 42L86 50L76 49Z',
    'M39 16Q46 4 55 21Q68 45 54 58Q63 67 85 59L82 42Q104 63 89 74Q47 68 12 72Q-3 66 8 51Q14 40 28 48L43 55Q55 41 46 25L40 24Z M15 60Q11 45 28 55L39 65L19 64Z',
    'M43 4Q64 0 54 12L44 15Z M18 23L68 16Q80 17 69 24L32 28L24 48L55 37L52 29Q67 24 68 35L76 35L72 41L69 42L69 55L55 66L88 64L94 71L81 74L41 77L37 71L58 56L58 45Q22 52 12 74L3 85L5 75L24 29Z',
  ]
  for(const [i,path] of lines.entries()){
    c.save()
    c.translate(11+i*129,0)
    c.fill(new Path2D(path),'evenodd')
    c.restore()
  }
}

export function roadsideTablet(m:Model){
  m.at(plaque.x,paving,plaque.z,plaque.yaw,()=>{
    m.box(0,0,0,8.312,1.798,.648,0x70403d,Skin.granite)
    m.box(0,.052,.055,8.337,.076,.726,0x4c2d2c)
    // Four scooped quadrants are part of the stone outline.
    const z=.458,w=3.945,h=.664,y=.952,r=.199
    const outline:V3[]=[]
    for(let i=0;i<4;i++){
      const sx=i===0||i===3?-1:1,sy=i<2?-1:1
      for(let j=0;j<=8;j++){
        const a=Math.PI/16*((i%2===0)?8-j:j)
        outline.push([sx*(w-r*Math.cos(a)),y+sy*(h-r*Math.sin(a)),z])
      }
    }
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length]
      m.tri([0,y,z],a,b,0xd0c6aa,Skin.granite)
      m.quad([a[0],a[1],.321],[b[0],b[1],.321],b,a,0x98866c)
    }
    m.wall(0,y-h,z+.003,.016,2*h,0x938874)
    m.label(0,1.123,z+.012,6.235,.774,'珞珈山庄','#293c36','transparent',undefined,script)
    m.label(0,.628,z+.015,6.271,.329,'L U O  J I A  S H A N  Z H U A N G','#283933','transparent',undefined,c=>{
      c.scale(c.canvas.width/750,c.canvas.height/42)
      c.font='34px "Times New Roman",serif'
      c.fillStyle='#32413b'
      c.textAlign='center'
      for(const [i,char] of [...'LUO JIA SHAN ZHUANG'].entries())c.fillText(char,375+(i-9)*39.279,32)
    })
  })
}

export function lodgeFascia(m:Model){
  m.detail(()=>capitalsLine(m,'LUO JIA SHAN ZHUANG',0,7.364,.333,8.5,0xa08156))
}
