import { Model, Skin } from './mesh.ts'
import { tileBand } from './campusEaves.ts'
import { facade, line, sides } from './details.ts'
import { song14, ground14, lobby14, outer, inner, side, centre, end, front, rear, hall14 } from './songFourteenPlan.ts'

const white=0xe5e6e6,band=0xc9cdce,silver=0xa3a4a6,plinth=0x888787,pale=0xdedfdc
const metal=0x4a555d,dark=0x303942,blue=0x646e79,glass=0x607381
const slope=0x495869,eaves=17.801,head=19.8,run=4.675,lip=.593
const promenade=lobby14+3.612,pitch=(eaves-promenade)/4
const wing=(outer+inner)*.5

// The pitched perimeter folds around a lower, nearly flat roof. Its
// inner edge remains open around the steps up to the rooftop enclosures.
function crown(m:Model,w:number,d:number){
  w+=2*lip
  d+=2*lip
  m.box(0,eaves-.382,0,w,.387,d,metal,Skin.metal)
  m.box(0,eaves-.25,0,w+.094,.209,d+.094,silver)
  m.at(0,eaves,0,0,()=>tileBand(m,w,d,w-2*run,d-2*run,head-eaves,slope,Skin.standingSeam))
  m.slab(0,eaves+.221,0,w-2*run,d-2*run,band,Skin.membrane)
  facade(m,w-2*run+.18,d-2*run+.18,width=>{
    m.box(0,eaves+.146,0,width,head-eaves-.146,.219,blue,Skin.metal)
    m.box(0,head-.064,0,width+.094,.085,.264,silver)
  })
}

function cabin(m:Model,x:number,z:number,w:number,d:number){
  m.box(x,eaves+.108,z,w,2.294,d,white,Skin.panel)
  m.slab(x,eaves+2.414,z,w-.273,d-.273,silver,Skin.membrane)
  m.detail(()=>m.wall(x,eaves+.206,z+d/2+.021,1.066,2.016,blue,Skin.louver))
}

function fenestration(m:Model,w:number,count:number){
  const spacing=w/count,bay=spacing-.214
  // Tall, paired lights in the upper four storeys. Their lower spandrels
  // are continuous across each group of three.
  line(count,w-spacing,(x,i)=>{
    m.wall(x,.39,.031,bay-.288,2.981,dark)
    m.wall(x,.49,.055,bay-.483,2.779,metal,Skin.glass,3,2)
    m.wall(x,.421,.078,.141,3.036,plinth)
    for(let k=0;k<4;k++){
      const y=promenade+pitch*k
      m.wall(x,y+.197,.016,bay-.213,pitch-.549,metal)
      m.wall(x,y+.269,.036,bay-.328,pitch-.674,(i+k)%3?glass:0x6a7882,Skin.glass,3,2)
      m.wall(x,y+pitch*.463,.048,bay-.273,.062,dark)
      for(const s of sides)m.wall(x+s*(bay-.273)/6,y+.186,.057,.177,pitch-.523,pale)
    }
    m.detail(()=>{
      for(let k=0;k<4;k++){
        const y=promenade+pitch*k
        m.box(x,y+.146,.051,bay-.116,.108,.265,band)
        for(const j of [-1,0,1]){
          const u=x+j*(bay-.273)/3
          m.wall(u,y+pitch*.819,.061,(bay-.273)/3,.043,metal)
          m.wall(u-.174,y+.232,.063,.041,pitch-.61,dark)
        }
      }
    })
  })
  m.box(0,promenade-.582,.106,w,.581,.356,band,Skin.panel)
}

function block(m:Model,w:number,d:number){
  m.box(0,-1.421,0,w,promenade+1.421,d,plinth,Skin.granite)
  m.box(0,promenade,0,w,eaves-promenade-.188,d,white,Skin.panel)
}

function wingBlock(m:Model,s:number){
  m.at(s*wing,0,0,0,()=>{
    block(m,side,end*2)
    for(const direction of sides){
      m.at(0,0,direction*end,direction===1?0:Math.PI,()=>fenestration(m,side-.66,4))
    }
    const length=end-front
    m.at(-s*side/2,0,front+length*.5,-s*Math.PI*.5,()=>fenestration(m,length-.544,4))
    // The outside elevation retains a wider blind bay at both corners.
    m.at(s*side/2,0,.21,s*Math.PI*.5,()=>fenestration(m,end*2-10.39,6))
    crown(m,side,end*2)
    cabin(m,1.026,4.91,4.114,3.666)
  })
}

function entrance(m:Model){
  const height=eaves-promenade
  m.at(0,0,front,0,()=>{
    m.wall(0,promenade,.022,hall14*2,height-.24,dark)
    m.wall(0,promenade+.291,.051,hall14*2-.22,height-.731,0x465c67,Skin.glass,6,4)
    for(const s of sides)m.box(s*hall14,promenade,.255,.524,height-.24,.838,white,Skin.panel)
    m.detail(()=>{
      for(let j=-2;j<=2;j++)m.box(j*hall14/3,promenade,.071,.054,height-.265,.111,metal)
      for(const t of [1,2,3])m.box(0,promenade+t*pitch-.062,.081,hall14*2,.13,.149,dark)
    })
    m.wall(0,lobby14,.028,10.431,3.55,metal)
    m.wall(0,lobby14,.061,10.293,3.347,glass,Skin.glass,8,1)
    line(9,10.321,x=>m.wall(x,lobby14,.083,.068,3.382,silver))
    m.wall(0,lobby14+2.611,.088,10.31,.084,metal)
    m.detail(()=>{
      for(const s of sides)for(const x of [.132,2.449])m.box(s*x,1.371,.152,.034,.988,.083,pale)
    })
    for(const s of sides)m.box(s*5.353,lobby14,.228,.445,3.422,.588,silver,Skin.granite)
    m.box(0,promenade-.427,1.267,17.712,.432,2.684,band,Skin.panel)
    m.box(0,promenade-.509,1.266,17.762,.097,2.737,silver)
    m.box(0,promenade-.406,2.584,10.082,1.245,.263,0x93979a,Skin.panel)
    m.label(0,promenade+.196,2.765,9.17,.878,'工学部学生十四舍','#fdfcf6','transparent')
  })
}

export function songFourteen(m:Model){
  m.at(song14.x,ground14,song14.z,song14.yaw,()=>{
    for(const s of sides)wingBlock(m,s)
    m.at(0,0,(rear+front)/2,0,()=>{
      block(m,inner*2,front-rear)
      m.at(0,0,(rear-front)*.5,Math.PI,()=>fenestration(m,inner*2-.729,15))
      for(const s of sides){
        const l=centre-hall14-.715
        m.at(s*(centre-l*.5-.178),0,(front-rear)*.5,0,()=>fenestration(m,l,5))
        const w=inner-centre
        m.at(s*(inner-w/2),0,(front-rear)*.5,0,()=>fenestration(m,w-.367,2))
        const flat=inner-centre-.797
        m.box(s*(centre+flat/2),eaves-.19,0,flat,.397,front-rear+.614,silver,Skin.membrane)
      }
      crown(m,centre*2,front-rear)
      cabin(m,-15.041,-.727,3.137,3.483)
      cabin(m,3.11,-1.874,6.138,3.417)
    })
    entrance(m)
  })
}
