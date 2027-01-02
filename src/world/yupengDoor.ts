import { Model, Skin } from './mesh.ts'
import { yupengName } from './yupengName.ts'
import { line, sides } from './details.ts'
import { yupengEntry as entry, yupengPiers } from './advancedPlan.ts'

const silver=0xc1c0b1,dark=0x31383a,enameled=0xe8dec4

// Profile of the sign in the photograph of the opening ceremony.
// Draw the paired curves and the lettering round a common centre.
export function instituteSeal(ctx:CanvasRenderingContext2D) {
  ctx.save()
  ctx.scale(ctx.canvas.width/200,ctx.canvas.height/200)
  ctx.fillStyle='#fff9ee'
  ctx.beginPath()
  ctx.arc(100,100,99.4,0,Math.PI*2)
  ctx.fill()
  ctx.fillStyle=ctx.strokeStyle='#b27458'
  ctx.lineWidth=1.6
  for(const r of [98.8,71.1]){
    ctx.beginPath()
    ctx.arc(100,100,r,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.fill(new Path2D('M40 72Q51 79 60 67Q63 73 71 70L86 64L86 60H114V64L129 70Q137 73 140 67Q149 79 160 72Q157 86 146 84Q102 79 53 84Q44 85 40 72Z M85 57H115V54H105L103 43H97L95 54H85Z M98 42V36H102V42Z'))
  for(let j=0;j<7;j++)ctx.fillRect(67+j*9.56,85.112,7.233,2.127)
  ctx.fill(new Path2D('M71 97Q85 87 142 94L123 108Q96 97 71 97Z M69 99Q50 116 75 122Q55 107 111 108Q92 100 69 99Z M111 119C155 125 137 157 57 146L77 130C105 141 147 135 111 119Z M104 109L114 129H107L102 119Z M101 116L99 130H94Z M95 119L88 130H83L92 117Z'))
  ctx.beginPath()
  ctx.arc(99,113,2.067,0,Math.PI*2)
  ctx.fill()
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.font='italic 700 11px serif'
  ctx.fillText('2014',100,159)
  const ring=(words:string,top:boolean)=>{
    const step=(top?.308:-.075)
    ctx.font=top?'700 15px serif':'600 8.8px sans-serif'
    Array.from(words).forEach((ch,i)=>{
      ctx.save()
      ctx.translate(100,100)
      ctx.rotate((i-(words.length-1)/2)*step)
      ctx.fillText(ch,0,top?-84:84,top?15:6)
      ctx.restore()
    })
  }
  ring('武汉大学高等研究院',true)
  ring('THE INSTITUTE FOR ADVANCED STUDIES，WUHAN UNIVERSITY',false)
  ctx.restore()
}

function roundel(m:Model){
  m.beam([0,0,.437],[0,0,.581],.887,0x996754,48)
  m.beam([0,0,.577],[0,0,.618],.871,0xfff8ec,48)
  m.label(0,0,.633,1.752,1.752,'武汉大学高等研究院\n2014','#ac6b50','transparent',undefined,instituteSeal)
}

/** East entrance, light canopy soffit and the pair of glazed cream columns
 * either side of the four double doors. */
export function instituteDoor(m:Model,front:boolean,ground:number,width:number){
  const z=entry.glass,r=entry.width/2,y=.087+entry.rise
  const edge=z+entry.apron
  m.box(0,-.146,z+entry.apron/2,width,y+.146,entry.apron,silver,Skin.granite)
  if(front){
    const w=entry.width,run=entry.run/2
    m.box(0,-.121,edge+.5*run,w,.121+y,run,silver,Skin.granite)
    m.box(0,-.121,edge+1.5*run,w+.423,.121+y-entry.rise/2,run,silver,Skin.granite)
  }
  m.box(0,ground-.243,-1.892,width,.253,4.673,0xcac8be,Skin.panel)
  m.wall(0,y,z+.039,width,ground-y-.143,0x324a51,Skin.curtain,24,1,.891)
  m.wall(0,y+.013,z+.076,8.085,2.664,0x4c5e5c,Skin.glass,8,1)
  for(const a of [y+.015,y+2.671,ground-.359])m.box(0,a,z+.111,width,.103,.182,dark)
  line(11,width,u=>m.box(u,y,z+.103,.103,ground-y-.221,.206,dark))
  m.detail(()=>{
    line(8,7.034,u=>{
      for(const s of sides)m.wall(u+s*.436,y+2.794,z+.177,.033,.646,0x738484)
      m.wall(u,y+3.371,z+.182,.904,.041,0x728383)
    })
    m.box(0,ground-.463,z+.293,.116,.238,.143,0xc5c0b8)
    m.column(0,ground-.526,z+.316,.057,.064,0x4a4740,8)
  })
  for(const s of sides){
    m.column(s*yupengPiers,y,-1.996,.569,ground-y-.179,enameled,24)
    m.column(s*yupengPiers,y,-1.996,.578,.117,silver,24)
    m.detail(()=>{
      for(let i=0;i<4;i++){
        const x=1.999*(i-1.5)+s*.138
        m.box(x,y+1.02,z+.273,.047,.89,.054,silver)
        for(const b of [1.035,1.884])m.box(x,y+b,z+.222,.039,.046,.148,silver)
      }
      if(front){
        m.box(s*(r+.853),y+.893,edge-.183,1.596,.074,.083,silver)
        line(7,1.577,u=>m.box(s*(r+.853)+u,y,edge-.183,.04,.892,.042,silver))
      }
    })
  }
  if(front){
    m.at(0,ground+3.361,0,0,()=>roundel(m))
    yupengName(m,ground)
    m.detail(()=>{
      for(const a of [-.352,-1.81,-3.046])line(15,20,u=>m.column(u,ground-.267,a,.079,.028,0xfffce3,6))
    })
  }
}
