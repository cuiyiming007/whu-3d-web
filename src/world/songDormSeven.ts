import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { hippedTiles,tileBand } from './campusEaves.ts'
import { goldLetters } from './songyuanLettering.ts'
import { dorm7,mid7,level7,front7,back7,deck7,start7,rise7,lobby7,step7,court7,n7,shopBase,shop7,lane7 } from './songDormPlan.ts'
import { dormPitch as pitch, greyRoof, sand, clear, sash, deep, room,
  doubleRooms, acUnit, rainPipe, dormBlock } from './songDormWalls.ts'

const pale=0xe3d9bd,stone=0x767977,chalk=0xe4ddca,blue=0x3e5969
const eave=7*pitch+.567,cap=eave-pitch-.511
const left=-27.289,right=28.277

function porch(m:Model){
  const z=start7-front7
  m.wall(0,deck7,.057,6.913,2.803,deep)
  m.wall(0,deck7+.02,.085,6.591,2.618,clear,Skin.glass,6,1)
  line(7,6.489,x=>m.wall(x,deck7,.104,.071,2.653,sash))
  m.wall(0,deck7+2.131,.115,6.482,.06,sash)
  m.box(0,-.523,z/2,7.672,deck7+.523,z,0x9d9889,Skin.granite)
  for(let i=1;i<n7;i++){
    const h=deck7-i*rise7
    m.box(0,-.322,z+(i-.5)*step7,7.132,h+.322,step7,0xa4a094,Skin.granite)
  }
  m.box(0,-.297,(21.537+start7)/2-front7,11.74,court7+.297,21.537-start7,0xbab3a8,Skin.paving)
  for(const s of sides){
    const x=3.456*s
    m.box(x,deck7,z-.355,.413,3.059,.466,chalk,Skin.granite)
    m.box(x,deck7,z-.355,.518,.356,.601,stone,Skin.washed)
    m.box(s*3.744,court7,z+.839,.328,.628,1.694,stone,Skin.washed)
    m.box(s*3.744,court7+.604,z+.839,.341,.074,1.727,chalk)
  }
  m.box(0,3.577,z/2,8.331,.323,z+.883,stone,Skin.panel)
  m.box(0,3.897,z/2,8.655,.164,z+.981,chalk)
  m.at(0,4.049,z/2,0,()=>tileBand(m,8.643,z+.948,6.721,z-1.159,.898,blue,Skin.roof))
  m.slab(0,4.946,z/2,6.733,z-1.148,blue,Skin.roof)
  m.box(0,4.057,z+.176,6.078,.957,.177,blue)
  goldLetters(m,0,4.56,z+.293,.781,.658,'工学部学生七舍')
}

// On the lower lane to the north the red fascia projects above the old
// sliding grille. The white metal awning belongs to the next opening.
function shopSign(m:Model){
  m.box(0,3.371,.391,8.517,2.277,.817,0xad2e34,Skin.panel)
  m.box(0,5.596,.411,8.622,.074,.974,0x862f33)
  m.label(.108,4.553,.854,7.649,1.907,'珞珈自强超市 第八连锁店','#f4efe5','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.scale(w/800,h/200)
    c.save()
    c.translate(63,94)
    c.fillStyle='#135059'
    c.strokeStyle='#efdaba'
    c.lineWidth=2.61
    for(let i=0;i<3;i++){
      c.beginPath()
      c.ellipse(0,-25,14.8,30,0,0,Math.PI*2)
      c.fill()
      c.stroke()
      c.rotate(Math.PI*2/3)
    }
    c.restore()
    c.fillStyle='#fbf7ea'
    c.shadowColor='rgba(63,24,26,.69)'
    c.shadowOffsetX=2.5
    c.shadowOffsetY=4
    c.font='bold 101px "Noto Sans CJK SC",sans-serif'
    c.textAlign='center'
    Array.from('珞珈自强超市').forEach((a,i)=>c.fillText(a,163+109*i,118))
    c.font='bold 40px "Noto Sans CJK SC",sans-serif'
    Array.from('第八连锁店').forEach((a,i)=>c.fillText(a,489+i*55,180))
  })
  m.wall(0,.121,.061,5.747,3.048,deep)
  m.wall(0,.177,.083,3.095,2.358,clear,Skin.glass,4,1)
  m.wall(0,2.536,.122,5.776,.082,chalk)
  m.detail(()=>{
    line(35,5.68,u=>m.wall(u,2.593,.144,.022,.566,sand))
    line(5,3.174,u=>m.wall(u,.14,.157,.059,2.433,sand))
    for(const s of sides){
      m.wall(s*2.224,.137,.121,1.264,2.41,stone,Skin.grille)
      line(10,1.261,u=>m.wall(s*2.224+u,.137,.153,.033,2.411,sash))
      m.box(s*3.861,3.19,.553,.171,.221,.214,chalk)
    }
    m.wall(-3.659,.896,.054,.774,.411,0xe7cb92)
    m.wall(3.414,2.172,.063,.861,.711,0x3b555f)
  })
}

function supermarket(m:Model){
  const length=back7-shop7
  m.at(.286,shopBase,shop7,Math.PI,()=>{
    m.box(0,-.51,-length/2,43.556,5.737,length,0x737675,Skin.limeBrick)
    m.box(0,5.159,-length/2,43.941,.197,length+.627,0xc5c4b7,Skin.sheet)
    m.box(0,-.654,(shop7-lane7)/2,43.558,.78,shop7-lane7,0xafa79b,Skin.paving)
    for(const sign of sides){
      const x=sign*12.826
      line(4,12.841,u=>{
        m.at(x+u,0,0,0,()=>{
          room(m,0,.469,3.674,2.775,4,deep,true)
          m.box(0,3.527,.121,4.184,1.164,.491,sign>0?0xd9a74b:0x915343,Skin.panel)
        })
      })
    }
    m.at(-.836,0,0,0,()=>shopSign(m))
    m.quad([3.431,2.836,1.468],[8.782,2.836,1.468],[8.782,3.475,.103],[3.431,3.475,.103],0xe4ded1,Skin.sheet)
    m.wall(6.107,2.561,1.468,5.353,.277,chalk,Skin.louver)
  })
}

export function seventhDormitory(m:Model){
  m.at(dorm7.x,level7,dorm7.z,dorm7.yaw,()=>{
    const width=right-left,mid=(front7+back7)*.5
    dormBlock(m,mid7,mid,width,front7-back7,eave,3.639,pale)
    m.at(lobby7,0,front7,0,()=>{
      m.wall(mid7-lobby7,-.876,.019,width,4.661,stone,Skin.washed)
      for(const s of sides){
        const x=s*15.806
        m.at(x,0,.024,0,()=>doubleRooms(m,21.482,3,7,.231,false))
        rainPipe(m,x-s*9.992,.11,eave-.644)
        m.box(4.014*s,3.848,.052,.247,eave-4.041,.323,chalk,Skin.render)
      }
      for(let i=1;i<7;i++){
        room(m,0,i*pitch+1.211,6.237,1.677,6)
        acUnit(m,-2.851,i*pitch+.462)
      }
      porch(m)
    })
    m.at(mid7,pitch,back7,Math.PI,()=>doubleRooms(m,width-.941,7,6,.344,true))
    m.at(mid7,eave+.161,mid,0,()=>hippedTiles(m,width+1.113,front7-back7+1.111,3.448,greyRoof,chalk))
    for(const s of sides){
      const edge=s>0?right:-left,w=44.035-edge,x=s*(edge+w/2)
      dormBlock(m,x,0,w,34.189,cap,.92,pale)
      for(const dir of sides)m.at(x,0,dir*17.094,dir<0?Math.PI:0,()=>doubleRooms(m,w-.622,2,6,.108,dir<0))
      m.at(s*44.035,0,0,s*Math.PI*.5,()=>doubleRooms(m,33.134,4,6,.224,true))
      m.at(s*edge,0,-10.939,-s*Math.PI*.5,()=>doubleRooms(m,10.913,2,6,.277,true))
    }
    supermarket(m)
  })
}
