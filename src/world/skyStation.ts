import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { station } from './stationPlan.ts'

const pale=0xe4e3db,wall=0xc1bfb4,greige=0x9e9d96,frame=0x888a87
const dark=0x3a4241,glass=0x526369,roof=0x888782

function screen(m:Model,x:number,y:number,cage=false){
  m.wall(x,y,.024,1.726,1.842,glass,Skin.glass,2,2)
  for(const s of sides)m.wall(x+s*.892,y-.041,.068,.086,1.969,pale)
  m.box(x,y-.094,.113,1.892,.093,cage?.766:.272,pale)
  m.detail(()=>{
    m.box(x,y+1.842,.048,1.898,.088,.184,pale)
    if(!cage)return
    line(14,1.705,u=>m.box(x+u,y,.43,.023,1.858,.024,0xa19f92))
    for(const j of [0,.571,1.251,1.827])m.box(x,y+j,.434,1.784,.031,.029,frame)
    for(const s of sides)m.box(x+s*.871,y,.233,.033,1.879,.422,frame,Skin.grille)
    m.box(x,y+1.839,.242,1.893,.083,.538,frame,Skin.sheet)
  })
}

function units(m:Model,x:number,y:number,n=1){
  m.detail(()=>line(n,1.08*(n-1),u=>{
    m.box(x+u,y,.299,.908,.657,.512,pale,Skin.panel)
    m.wall(x+u,y+.03,.568,.872,.594,0xe6e4da,Skin.compressor,1,1)
    for(const s of sides){
      const a=x+u+s*.327
      m.box(a,y-.068,.294,.043,.068,.597,frame)
      m.beam([a,y-.036,.499],[a,y-.344,.047],.03,frame,4)
    }
  }))
}

function detector(m:Model,x:number,z:number,turn:number){
  m.at(x,0,z,turn,()=>{
    m.box(0,0,0,1.752,1.029,3.36,0x8a9699,Skin.panel)
    m.box(0,.961,0,1.753,.092,3.361,pale)
    for(const s of sides){
      m.box(0,1.047,s*1.659,1.754,.249,.057,0xb9bebb,Skin.metal)
      m.box(s*.845,1.043,0,.057,.243,3.355,0xb9bebb,Skin.metal)
    }
    for(const [v,r] of [[.598,.686],[-.786,.408]]){
      m.column(0,1.047,v,r,.124,pale,26,r,Skin.metal)
      m.column(0,1.169,v,r-.046,.013,0x6b8086,26)
      m.detail(()=>{
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3
          m.column(Math.cos(a)*(r-.023),1.17,v+Math.sin(a)*(r-.023),.013,.012,dark,5)
        }
      })
    }
    m.detail(()=>{
      for(const s of sides){
        m.box(s*.878,.184,.081,.024,.039,2.863,dark)
        m.box(s*.878,.862,.081,.024,.035,2.863,dark)
      }
    })
  })
}

function parapet(m:Model,x:number,z:number,w:number,d:number,h:number){
  m.box(x,h-.163,z,w+.461,.163,d+.382,pale)
  m.box(x,h-.004,z,w+.28,.094,d+.215,roof,Skin.membrane)
  for(const s of sides){
    m.box(x,h+.087,z+s*d*.5,w+.195,.204,.143,wall)
    m.box(x+s*w*.5,h+.087,z,.143,.204,d-.114,wall)
  }
}

function guard(m:Model,w:number){
  m.box(0,1.069,0,w,.057,.062,frame,Skin.metal)
  m.detail(()=>{
    m.box(0,.242,0,w,.043,.049,frame)
    line(Math.ceil(w/.211),w,x=>m.box(x,.118,0,.025,.967,.031,frame))
  })
}

export function skyStation(m:Model){
  const f=station,t=7.679
  m.at(f.x,f.base,f.z,f.yaw,()=>{
    // Two taller end blocks embrace a shallow centre with a lower apron.
    for(const [a,b,n,s,h] of [[-16.448,-8.61,-8.195,8.207,8.034],[-8.61,7.875,-8.195,4.734,t],
      [-8.61,7.875,4.734,8.207,4.153],[7.875,16.438,-4.724,8.207,7.477]]){
      const x=(a+b)/2,z=(n+s)/2,w=b-a,d=s-n
      m.box(x,-1.442,z,w,h+1.31,d,wall,Skin.render,.742,true)
      m.box(x,-1.413,z,w+.032,2.427,d+.061,greige,Skin.smallSlip)
      parapet(m,x,z,w,d,h)
    }
    for(const [x,w] of [[-12.529,7.818],[12.156,8.563]]){
      m.at(x,0,8.207,0,()=>{
        m.box(0,3.803,.082,w,.097,.235,pale)
        for(const s of sides){
          m.box(s*(w/2-.366),0,.071,.517,7.261,.193,pale,Skin.render)
          const u=s*w*.204
          screen(m,u,4.674,true)
          screen(m,u,1.403)
          units(m,u,3.018,s<0?1:2)
        }
        m.box(0,2.876,.735,2.736,.194,1.593,pale,Skin.sheet)
        m.wall(0,.062,.064,1.53,2.698,0x354648,Skin.glass,2,1)
      })
    }
    m.at(-.369,0,8.207,0,()=>{
      m.wall(0,.764,.069,15.844,2.913,dark,Skin.academic,5,1)
      line(6,15.76,x=>m.box(x,.102,.114,.203,3.856,.283,wall))
    })
    m.at(-.369,0,4.734,0,()=>line(5,13.071,x=>screen(m,x,4.838,true)))
    for(const s of sides){
      const w=s===1?12.931:16.393
      m.at(s*16.463,0,8.207-w*.5,s*Math.PI/2,()=>{
        line(s===1?3:4,w-4.168,(x,i)=>{
          screen(m,x,4.814)
          if(i<=1&&s===1||i>=2&&s<0)screen(m,x,1.374)
        })
      })
    }
    m.at(-4.287,0,-8.195,Math.PI,()=>line(6,21.286,x=>screen(m,x,4.801)))
    m.at(0,t+.089,0,0,()=>{
      detector(m,-3.342,-2.635,0)
      detector(m,2.459,-2.216,Math.PI)
      m.box(-.88,0,3.494,13.397,.229,.718,0x919893,Skin.sheet)
      m.box(.077,.126,3.404,11.233,.179,.209,0x414643)
      m.at(-.317,0,4.638,0,()=>guard(m,16.528))
      m.at(-.317,0,-8.089,Math.PI,()=>guard(m,16.468))
    })
    for(const [x,z,y,w,d] of [[-13.17,1.847,8.12,4.45,4.094],[10.53,-1.194,7.55,3.891,5.217],[14.247,4.271,7.55,2.467,3.114]]){
      m.box(x,y,z,w,1.152,d,0xaead9f,Skin.panel)
      m.box(x,y+1.138,z,w+.354,.136,d+.22,pale,Skin.membrane)
      m.detail(()=>m.wall(x,y+.189,z+d/2+.056,w*.691,.724,greige,Skin.louver))
    }
    m.at(0,4.246,8.112,0,()=>guard(m,16.42))
  })
}
