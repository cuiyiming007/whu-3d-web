import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { centre,low,east,west,north,left,right,front,inset,storey,doors,hinges,leafWidth,swing } from './gongxuePlan.ts'
import { halls,windows,white,wall,pale,metal } from './gongxueHall.ts'
import { marketCanopy } from './gongxueCanopy.ts'
import { staircases } from './gongxueStairs.ts'

const height=12.464

function box(m:Model,l:number,r:number,a:number,b:number,h:number){
  const w=r-l,d=b-a,x=(l+r)/2,z=(a+b)/2
  m.platform(x,-1.813,z,w,h+1.636,d,wall,Skin.panel,0x8e8478,Skin.membrane)
  for(const s of sides){
    m.box(x,h-.209,z+s*(d/2-.153),w,.241,.308,white,Skin.panel)
    m.box(x+s*(w/2-.149),h-.189,z,.312,.215,d,white,Skin.panel)
  }
}

function elevations(m:Model){
  box(m,west,east,north,-.438,height)
  box(m,west+.038,-4.114,-.561,.447,12.178)
  box(m,-26.731,-4.112,.343,6.295,11.72)
  box(m,left,-2.063,5.819,front,11.683)
  box(m,-4.182,12.489,-.563,21.245,12.033)
  box(m,10.428,right,-.485,inset,12.373)
  m.at(0,0,north,Math.PI,()=>{
    for(let i=0;i<10;i++){
      const u=(i-4.5)*6.233
      windows(m,u,.987,.112,3.935,2.833,4,2)
      windows(m,u,storey+.063,.056,5.199,3.241,5,3)
      m.box(u,5.362,.133,6.237,.204,.314,pale,Skin.panel)
    }
    m.box(0,9.693,.283,63.707,.239,.586,white,Skin.panel)
  })
  m.at(east,0,0,Math.PI/2,()=>{
    for(const x of [3.472,21.321])windows(m,x,storey+.093,.097,6.916,3.126,7,3)
    m.box(12.946,9.795,.783,25.224,2.695,1.636,white,Skin.panel)
    m.box(12.843,9.817,1.224,10.862,3.134,2.567,white,Skin.panel)
  })
  m.at(right,0,inset,Math.PI/2,()=>{
    for(const x of [1.558,4.437,7.483,10.789,14.456,18.058,21.411]){
      const w=x<9?2.321:1.691
      for(const y of [1.008,storey+.068])windows(m,x,y,.062,w,3.146,2,2)
    }
  })
  m.at(left,0,6.324,-Math.PI/2,()=>{
    line(4,14.206,x=>{
      const u=9.665+x
      windows(m,u,.976,.113,2.939,2.332,3,2)
      for(const y of [storey+.841,storey+3.394])windows(m,u,y,.121,2.34,1.203,3,1)
    })
  })
  for(const [x,w] of [[-10.919,1.888],[-6.125,1.572],[-.619,1.667],[4.491,2.018],[8.471,1.722]]){
    const z=x< -2?front:21.245
    for(const y of [storey+.792,storey+3.489])windows(m,x,y,z+.09,w,1.168,2,1)
  }
  for(const x of [17.913,20.85,23.795,26.633]){
    windows(m,x,storey-.036,inset+.079,1.841,3.557,2,2)
  }
  for(const {x,z,w} of doors){
    const n=w>4?6:2
    m.box(x,storey-.113,z+.101,w+.114,3.823,.218,metal,Skin.metal)
    windows(m,x,storey,z+.239,w,3.603,n,1)
    m.box(x,storey+2.87,z+.324,w+.034,.088,.099,metal)
    if(w>4){
      for(const s of sides)m.at(x+s*hinges,storey,z+.46,s*swing,()=>{
        const u=-s*leafWidth/2
        m.box(u,.063,0,leafWidth,2.773,.069,0x657277,Skin.glass)
        m.detail(()=>{
          for(const v of [0,2*u])m.box(v,.038,0,.078,2.832,.102,metal,Skin.metal)
          for(const v of [.025,2.8])m.box(u,v,0,leafWidth,.091,.102,metal)
          for(const v of sides)m.box(2*u+s*.106,.898,.089*v,.041,1.098,.097,pale,Skin.metal)
        })
      })
    }else m.detail(()=>{
      for(const s of sides)m.box(x+s*.137,storey+.812,z+.378,.037,1.104,.082,pale,Skin.metal)
    })
  }
}

function roofs(m:Model){
  // The former courtyard is capped by a long, raised top light.
  const x=4.639,z=4.312,w=15.191,d=6.545,b=12.012,h=13.885
  m.box(x,b-.22,z,w,h-b+.224,d,0x697c86,Skin.skylight)
  m.box(x,h-.116,z,w+.634,.241,d+.84,pale,Skin.metal)
  for(const s of sides)m.at(x,0,z,s<0?Math.PI:0,()=>{
    const a=w/2+.35
    m.quad([-a,h,d/2+.433],[a,h,d/2+.433],[a,h+1.363,0],[-a,h+1.363,0],
      0x939c96,Skin.skylight,w,4.107)
    m.tri([a,h,-d/2-.433],[a,h,d/2+.433],[a,h+1.363,0],white)
    line(8,w,u=>m.box(u,b,d/2+.033,.113,h-b,.143,pale,Skin.metal))
  })
  m.box(-10.562,12.174,-12.861,7.238,2.688,4.967,white,Skin.panel)
  m.box(-10.562,14.738,-12.861,7.568,.153,5.137,pale,Skin.membrane)
  m.wall(-10.562,12.451,-10.324,6.527,1.663,metal,Skin.louver)
  for(const [u,v,width,depth] of [[-21.022,-11.139,3.841,3.217],[19.224,-18.424,7.914,4.674],
    [23.615,-3.587,6.932,4.114],[-14.137,11.659,5.782,2.203]]){
    m.box(u,11.416,v,width,1.969,depth,0x9a9c94,Skin.compressor)
    m.slab(u,13.406,v,width+.169,depth+.149,0x838988,Skin.sheet)
  }
  m.detail(()=>{
    line(6,6.116,u=>m.box(u-9.763,12.399,-19.183,.644,.62,6.671,white,Skin.metal))
    m.box(-9.478,12.357,-22.625,8.084,2.538,1.283,wall,Skin.louver)
    for(const v of [-18.164,-20.133,-22.171])m.box(20.825,12.434,v,11.044,.204,.863,pale,Skin.metal)
  })
}

export function gongxue(m:Model){
  m.at(centre.x,low,centre.z,centre.yaw,()=>{
    elevations(m)
    roofs(m)
    halls(m)
    staircases(m)
    marketCanopy(m)
  })
}
