import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { restaurant, west, westPosts, front, frontLanding, lowPaving, lowRise, lowDoor, run } from './diningPlan.ts'

const green=0x435451,stone=0xb6ad9c,metal=0xc3bcac,hinge=0x755e44,pane=0x344342
const sill=5.034,cap=5.853,spring=8.698,archDepth=.794
const depth=3.898,half=5.763
const spans=[[-3.113,1.103],[0,2.01],[3.113,1.103]]

// The red seal has an elongated 木, a pair of short stacked crosses and
// an enclosed lower character. Its shape differs from the letters on the canopy.
function seal(ctx:CanvasRenderingContext2D) {
  ctx.scale(ctx.canvas.width/105,ctx.canvas.height/219)
  ctx.lineCap=ctx.lineJoin='round'
  const line=new Path2D('M28 6H78Q98 6 98 26V189Q98 211 77 211H27Q6 211 6 190V28Q6 6 28 6Z')
  const inside=new Path2D(
    'M34 18V99M22 25Q22 43 34 43Q46 43 46 25M17 104Q21 49 34 43Q49 49 48 98 '+
    'M71 18V70M57 30H85M56 43H87M57 56H86M55 69H88 '+
    'M36 111H67Q82 111 82 125V186Q82 200 67 200H36Q22 200 22 185V125Q22 111 36 111Z '+
    'M52 112V135M32 124H72M31 135H74M35 147Q34 144 40 144H67Q71 144 70 150V155Q70 158 65 158H36Z '+
    'M51 160Q35 168 31 188M43 167Q46 193 72 184M55 175Q65 160 72 173')
  for(const d of [2,0]){
    ctx.save()
    ctx.translate(d*.81,d*1.54)
    ctx.strokeStyle=d?'#592927':'#a13d44'
    ctx.lineWidth=4
    ctx.stroke(line)
    ctx.lineWidth=6.24
    ctx.stroke(inside)
    ctx.restore()
  }
}

function arches(m:Model) {
  for(const u of [-4.216,-2.01,2.01,4.216]){
    m.box(u,cap,archDepth/2,.625,spring-cap,archDepth,green,Skin.marble)
    m.detail(()=>line(3,1.51,v=>m.wall(u,spring-1.432+v,archDepth+.006,.625,.012,0x263431)))
  }
  for(const [x,w] of spans){
    const n=x===0?26:18
    const p=(i:number,r:number,z:number):V3=>[x+r*Math.cos(Math.PI*i/n),spring+r*Math.sin(Math.PI*i/n),z]
    const l=w-.3125,r=w+.3125
    // The outside of each small arch is trimmed where it meets the
    // larger central arch. Keep the inner reveals the full depth.
    for(let j=0;j<n;j++){
      const a=(i:number,d:number)=>p(i,d,archDepth)
      const trim=x===0||x>0&&j<n-4||x<0&&j>=4
      const f=archDepth-(x?0:.011)
      m.quad(p(j,l,f),p(j,r,f),p(j+1,r,f),p(j+1,l,f),green,Skin.marble)
      m.quad(p(j,l,0),p(j,l,f),p(j+1,l,f),p(j+1,l,0),0x303a3a,Skin.marble)
      if(trim)m.quad(a(j,r),p(j,r,0),p(j+1,r,0),a(j+1,r),green,Skin.marble)
    }
    const h=2.642
    m.wall(x,cap,.018,2*l,h,metal)
    m.wall(x,cap,.034,2*l-.091,h-.055,pane,Skin.glass,x?2:4,2)
    m.detail(()=>{
      line(x?13:26,l*2-.12,u=>m.wall(x+u,cap,.089,.019,h,0xb9b8ac))
      for(const y of [.632,1.273,1.383])m.wall(x,cap+y,.093,2*l,.028,metal)
    })
  }
  for(const u of [-4.526,4.526])m.at(u,cap,1.225,0,()=>{
    m.box(0,.043,0,1.012,.889,.414,0xc6c8bf,Skin.compressor)
    for(const s of sides)m.box(s*.295,0,0,.079,.053,.453,hinge)
  })
}

function shopfront(m:Model) {
  const d=west-front
  m.box(0,lowDoor,(d-.087)/2,8.453,sill-lowDoor,d-.087,pane,Skin.glass)
  for(const s of sides){
    m.box(s*4.232,lowDoor,d/2,.093,sill-lowDoor,d,pane,Skin.glass)
    for(const z of [.657,1.311])m.box(s*4.301,lowDoor,z,.071,sill-lowDoor,.058,metal)
    m.box(s*4.301,lowDoor+2.513,d/2,.072,.098,d,metal)
  }
  for(const u of westPosts){
    m.box(u,lowDoor,d,.559,sill-lowDoor,.714,green,Skin.marble)
    m.detail(()=>line(4,2.419,v=>m.wall(u,3.055+v,d+.364,.562,.013,0x293a3b)))
  }
  for(const [x,w] of [[-3.099,1.707],[0,3.373],[3.099,1.707]]){
    const n=x===0?4:2
    m.wall(x,lowDoor,d,w,sill-lowDoor,pane,Skin.glass,n,1)
    m.box(x,lowDoor+2.492,d+.035,w,.165,.156,metal)
    m.box(x,sill-.202,d+.025,w,.108,.122,metal)
    m.detail(()=>{
      for(let j=1;j<n;j++)m.box(x-w/2+j*w/n,lowDoor+2.623,d+.015,.073,1.227,.083,metal)
      for(let j=0;j<n;j++){
        const outer=j===n-1,sign=outer?1:-1
        const open=x<0?false:x>0||j===1||j===2
        const half=w/n/2
        const u=x-w/2+(j+.5)*w/n
        m.at(u+sign*half,lowDoor,d+.049,open?sign*(x?.87:.286):0,()=>{
          m.box(-sign*half,0,0,half*2,2.573,.053,open?0x678380:0x465c64,Skin.glass)
          for(const t of sides){
            m.box((-sign+t)*half,0,.036,.052,2.553,.064,metal)
            m.box(-sign*half,t<0?.028:2.473,.031,2*half,.088,.067,metal)
          }
          m.wall(-sign*half,1.213,.071,2*half,.093,0x832f31)
          m.box(-sign*(2*half-.119),.816,.113,.037,.786,.042,metal)
        })
      }
    })
  }
}

export function restaurantEntrance(m:Model){
  m.at(restaurant,0,front,0,()=>{
    for(let j=0;j<6;j++){
      const b=frontLanding-front+(5-j)*run
      m.box(0,lowPaving+j*lowRise-.032,b/2,12.09+2*(5-j)*run,lowRise+.032,b,stone,Skin.granite)
      m.detail(()=>m.wall(0,lowPaving+j*lowRise+.119,b+.004,12.09+2*(5-j)*run,.021,0x8c8476))
    }
    shopfront(m)
    m.box(0,sill,depth/2,2*half,cap-sill,depth,green,Skin.marble)
    m.box(0,sill-.044,depth/2,2*half-.096,.046,depth-.093,0xeae9df,Skin.panel)
    m.box(0,cap-.043,depth/2,2*half+.063,.077,depth+.039,0x77443b)
    m.slab(0,cap+.038,depth/2,2*half-.118,depth-.11,0x837a70,Skin.sheet)
    m.detail(()=>{
      line(14,10.68,x=>m.wall(x,sill,depth+.009,.013,cap-sill,0x25302e))
      for(const s of sides){
        line(4,2.85,z=>m.box(s*half,sill,depth*.5+z,.019,cap-sill,.015,0x25302e))
        const x=s*5.153
        m.column(x,sill-.091,3.163,.089,.061,0x363634,10)
        m.column(x,sill-.098,3.163,.05,.018,0xf9ecc7,9)
      }
    })
    arches(m)
    const z=depth-.196
    // The characters sit on individual steel frames with triangular feet.
    line(4,6.375,(x,i)=>{
      for(const k of [2,1,0]){
        m.label(x+k*.012,6.669-k*.018,z-k*.053,1.578,1.594,'桂园餐厅'[i],
          k?'#824934':'#f1cc70','transparent')
      }
      for(const s of sides){
        const u=x+s*.427
        m.column(u,cap,z-.133,.031,1.348,0x333534,4)
        m.beam([u,cap,z-.918],[u,cap+1.009,z-.134],.034,0x363739,4)
        m.box(u,cap,z-.532,.059,.048,1.055,0x413e3b)
      }
      for(const y of [.153,1.31])m.box(x,cap+y,z-.133,.868,.044,.045,0x393936)
    })
    m.label(9.865,8.673,.112,2.009,3.969,'桂园','#982c34','transparent',undefined,seal)
  })
}
