import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { line, sides } from './details.ts'
import { door, dw, guide, nameplate, paving, title } from './tenPlan.ts'

// The inscription on the lintel uses open, rounded strokes. Keep the
// changing baseline, the small signature and the red seal on one panel.
const brush=[
  'M75 96L77 129M76 142L70 173M86 96Q116 90 102 120L78 122M85 109H94M122 100Q154 87 149 108V175M121 102V117H146M131 110L137 108M93 131L134 130M98 136V162M101 142H114M101 153L113 152M85 168L137 161M126 131V177',
  'M194 134Q247 129 274 132',
  'M323 104Q336 103 349 92M341 103L352 114M360 91L377 101Q356 120 322 131M331 145Q355 139 368 124M354 146L361 154M381 123L390 130Q365 161 319 174',
  'M451 92Q439 99 436 109Q446 130 465 103L461 99M443 121L440 137Q451 143 464 138Q465 121 455 120M440 149L435 163M452 153L454 165M465 149L468 157M477 100Q521 85 507 117L497 122M480 121L485 122Q471 167 500 160Q524 166 517 148',
  'M556 119Q574 111 577 103M585 94Q591 85 603 94M610 101Q620 110 635 115M587 107L596 108M573 125Q586 119 608 121Q625 128 597 133M564 148L558 162M578 162Q578 139 590 155Q604 169 638 164M598 144L599 148M619 149L624 145',
  'M670 114L691 86L705 98M692 105H700M683 118V164L700 157M687 121Q718 108 704 139L685 142M706 149L712 156M732 85L733 94M716 98L714 112M719 98Q765 88 754 111M724 112L724 164M732 115Q752 104 748 127L725 130M727 143Q760 132 750 158L726 159',
]
function calligraphy(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/901,c.canvas.height/244)
  c.lineCap=c.lineJoin='round'
  c.translate(-4,-6)
  c.strokeStyle='#40271d'
  for(const [i,path] of brush.entries()){
    c.lineWidth=[6.8,7.9,7.6,7.7,7.8,6.6][i]
    c.stroke(new Path2D(path))
  }
  c.fillStyle='#433026'
  c.font='bold 35px "KaiTi","Kaiti SC","Noto Serif CJK TC",serif'
  c.textAlign='center'
  for(const [j,t] of [...'楚圖南'].entries())c.fillText(t,841,73+j*44)
  c.fillStyle='#923b26'
  c.fillRect(827,174,31,31)
  c.fillStyle='#ffdfa7'
  c.fillRect(831,179,17,5)
  c.fillRect(833,194,7,10)
  c.fillRect(845,196,9,8)
}

function sidePanel(c:CanvasRenderingContext2D,west:boolean){
  c.scale(c.canvas.width/348,c.canvas.height/229)
  c.strokeStyle='#b58743'
  c.lineWidth=1.1
  c.strokeRect(9,8,330,213)
  for(const x of sides)for(const y of sides){
    c.save()
    c.translate(174-165*x,114-106*y)
    c.scale(x,y)
    for(let j=1;j<5;j++){
      c.strokeRect(0,0,4*j,33-6*j)
      c.strokeRect(0,0,33-6*j,4*j)
    }
    c.restore()
  }
  c.textAlign='center'
  const text=(s:string,y:number,n:number,w:number,ink:string)=>{
    c.fillStyle=ink
    c.font='bold '+n+'px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
    for(let j=0;j<s.length;j++)c.fillText(s[j],174+w*(j/(s.length-1)-.5),y)
  }
  text('中国民主同盟',64,21,144,'#382316')
  text(west?'湖北省爱国主义教育基地':'全国爱国主义教育基地',131,22,west?281:259,'#922e17')
  text(west?'中国民主同盟湖北省委员会':'中国民主同盟中央委员会',185,11,155,'#503523')
}

function bronze(m:Model,x:number,y:number,w:number,h:number,color:number){
  m.box(x,y-h,.031,w,h,.063,0x77502a,Skin.metal)
  m.wall(x,y-h+.009,.065,w-.017,h-.017,color,Skin.metal)
}

export function plates(m:Model){
  const honey=0xd5b676
  bronze(m,-door,title,dw,nameplate,0xe2c593)
  m.label(-door,title-nameplate/2,.069,dw-.018,nameplate-.018,'聞一多紀念館','#3f281d','transparent',undefined,calligraphy)
  for(const s of sides){
    const museum=-door+s*1.132,y=title-nameplate-.002
    const words=s<0?'湖北省爱国主义教育基地':'全国爱国主义教育基地'
    bronze(m,museum,y,.704,.444,honey)
    m.label(museum,y-.222,.069,.686,.426,'中国民主同盟\n'+words,'#864024','transparent',undefined,c=>sidePanel(c,s<0))
    // The text on the pair by the other door is not legible in the photo.
    const q=door+s*1.107
    bronze(m,q,y-.014,.687,.462,s<0?0xba944d:0xad894c)
    m.detail(()=>{
      line(8,.501,(u,j)=>{
        m.wall(q+u,y-.257,.067,.049,.041,s<0?0x725023:0x9e4226)
        m.wall(q+u-.009,y-.264,.068,.011,.069,s<0?0x765c33:0x913e21)
        if(j>=2&&j<=5)m.wall(q+u,y-.122,.068,.046,.026,0x634526)
      })
      m.wall(q,y-.404,.067,.412,.01,0x75512e)
    })
  }
  m.detail(()=>{
    const x=-door-1.286,y=title-1.291
    m.box(x,y,.026,.318,.451,.047,0xac2632,Skin.metal)
    m.wall(x,y+.029,.054,.301,.315,0xeee9e2)
    m.ellipsoid(x-.096,y+.393,.058,.025,.025,.007,0xf3e9ea,9,4)
    m.wall(x+.038,y+.389,.056,.179,.012,0xead6cb)
    for(let j=0;j<4;j++){
      const row=y+.079+j*.071
      m.wall(x-.116,row,.056,.019,.019,0xab6650)
      m.wall(x+.006,row,.056,.188,.009,0x817870)
      m.wall(x+.007,row-.019,.056,.229,.006,0xa49b91)
    }
    // A separate inclined reader, with a black case and pale face.
    m.at(-door-.871,y+.043,0,0,()=>{
      m.box(0,0,.045,.225,.172,.081,0x34353b)
      m.quad([-.16,.014,.239],[.16,.014,.239],[.16,.209,.057],[-.16,.209,.057],0x424249)
      m.quad([-.151,.033,.229],[.151,.033,.229],[.151,.205,.068],[-.151,.205,.068],0xc8cace)
      for(const s of sides){
        const u=.16*s
        m.tri([u,.014,.239],[u,.209,.057],[u,.014,.057],0x39373d)
      }
      m.box(0,-.021,.146,.318,.035,.186,0x24212b)
    })
  })
}

export function pedestal(m:Model){
  const {x,z,w,d}=guide
  m.at(x,paving,z,-.232,()=>{
    readingBoard(m,w,d,.896,1.188,.283,.183,0x5b3530,0x52352b)
    m.box(0,0,0,.366,.042,.246,0x4b3730)
    m.quad([-.361,.914,.247],[.361,.914,.247],[.361,1.186,-.245],[-.361,1.186,-.245],0xb5a997)
    m.detail(()=>{
      line(10,.295,v=>m.slab(.086,1.033-v*.551,.057+v,.398,.011,0x706251))
      m.slab(-.236,1.097,-.056,.166,.085,0x826648)
    })
  })
}
