import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { zhongke } from './districtPlan.ts'
import { highestGround, windowBays } from './hillsideWalls.ts'
import { roofRoom } from './estate.ts'

const lower=0xbfb5a5,trim=0xe6e0d2,steel=0x5c6466,paint=0xdcd7cc

export function zhongkeWall(m:Model,b:Block,e:Block['edges'][number],s:District){
  const {width:w,frame:f}=e,{frame:a,low,y,h,pitch,floors}=b
  const orientation=a.c<0?-1:1
  const c=(f.c*a.c+f.s*a.s)*orientation,left=(f.s*a.c-f.c*a.s)*orientation<0
  const main=c>.96&&w>25
  const side=Math.abs(c)<.15&&w>7
  m.wall(0,low-1.47,0,w,y-low+1.47,lower,Skin.ashlar)
  m.wall(0,h,0,w,.51,trim,Skin.panel)
  if(main){
    // Alternating dark louvres, recessed loggias and paired lights.
    // Group by stack so the floor joints meet at all the corners.
    const n=s.unit===2?8:(s.unit??0)>=5?9:10,step=w/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-w/2
      const balcony=i===2||i===n-3||n===10&&(i===1||i===n-2)
      windowBays(m,b,e,1,balcony?Skin.loggia:Skin.academic,s.wall,u,0,step)
      if(balcony){
        m.box(u-step*.479,y,.279,.181,h-y+.31,.641,trim,Skin.panel)
        m.box(u+step*.482,y,.278,.182,h-y+.31,.638,trim,Skin.panel)
        m.detail(()=>{
          for(let j=1;j<floors;j++)
            m.box(u,y+j*pitch-.082,.312,step,.171,.683,paint,Skin.panel)
        })
      }
      if(i===1||i===n-1||i===Math.ceil(n/2)){
        const v=u-step*.415
        m.wall(v,y,.204,.947,h-y,lower,Skin.panel)
        for(let j=0;j<floors;j++)
          m.wall(v,y+j*pitch+.257,.267,.823,pitch-.523,0x717474,Skin.louver)
      }
    }
    const axis=step*(n%2?0:.5)
    const bottom=Math.max(y-.21,highestGround(b,e,axis,2.67)+.084)
    const top=bottom+3.381
    m.box(axis,bottom-.674,.806,6.074,.777,1.682,lower,Skin.granite)
    m.wall(axis,bottom,.428,5.842,3.351,steel,Skin.panel)
    m.wall(axis,bottom+.131,.467,4.716,2.785,0x4b636a,Skin.glass,5,1)
    m.box(axis,top-.231,1.176,6.971,.275,2.431,trim,Skin.panel)
    m.box(axis,top-.317,1.185,6.973,.114,2.521,steel,Skin.metal)
    for(const t of [-1,1])m.box(axis+t*2.807,bottom-1.18,1.7,.543,4.472,.614,lower,Skin.ashlar)
  }else if(side){
    m.wall(0,y,0,w,h-y,s.wall,Skin.panel)
    if(w<11){
      windowBays(m,b,e,1,Skin.facade,s.wall,0,.034,3.416)
    }else{
      const turn=left?1:-1
      // A narrow vent separates the small middle lights from the wider
      // end windows. The room at the street corner turns through 90°.
      for(const [p,span,material] of [[.114,.227,Skin.academic],[.492,.156,Skin.academic],[.762,.267,Skin.facade]])
        windowBays(m,b,e,1,material,s.wall,w*(.5-p)*turn,.033,w*span)
      const grille=-.101*w*turn
      for(let j=0;j<floors;j++)
        m.wall(grille,y+j*pitch+.127,.223,w*.054,pitch-.279,0x787e80,Skin.louver)
      if(s.unit&&left&&w>b.d*.672){
        const v=y+pitch*3.534,u=w*.184
        m.box(u,v-.697,.069,.947,1.337,.246,0x374051,Skin.panel)
        m.label(u,v,.216,.813,1.006,String(s.unit),'#faf7e5','transparent')
      }
    }
  }else if(w>5){
    windowBays(m,b,e,Math.max(1,Math.round(w/3.553)),Skin.facade,s.wall)
  }else m.wall(0,y,0,w,h-y,s.wall,Skin.panel)
  m.box(0,h-.238,.167,w+.177,.366,.391,trim,Skin.panel)
  m.detail(()=>{
    if(w<=4.533)return
    for(let j=1;j<floors;j++){
      const line=y+j*pitch
      m.box(0,line-.233,.087,w,.444,.237,j<4?lower:trim,Skin.panel)
      m.wall(0,line-.272,.217,w,.061,shade(lower,.869))
      m.wall(0,line+.299,.222,w,.068,lower)
    }
  })
}

// 靠小洪山站的底商. The low eastern corner has its own parapet.
// The apartment above terminates at x=10.272 in this frame.
export function zhongkeShops(m:Model,b:Block){
  const t=b.y+b.pitch*2.279
  const x=19.837,w=19.283
  m.at(zhongke.x,0,zhongke.z,zhongke.yaw,()=>{
    m.platform(x,b.low-1.008,0,w,t-b.low+1.008,22.616,lower,Skin.panel,0xb6a695,Skin.membrane)
    m.box(8.427,b.low-.96,-8.165,3.802,t-b.low+.96,6.22,lower,Skin.panel)
    for(const sign of [-1,1]){
      m.at(x,0,11.311*sign,sign>0?0:Math.PI,()=>{
        m.box(0,t-.682,.113,w,.993,.344,paint,Skin.panel)
        m.wall(0,b.y+.272,.061,w-.815,t-b.y-1.246,0x667778,Skin.curtain,12,4)
        for(let j=-1;j<=1;j++)
          m.box(5.911*j,b.y-.883,.181,.521,t-b.y+.789,.402,0x928577,Skin.ashlar)
        m.box(0,b.y+2.92,.477,w,.297,1.27,0x746960,Skin.panel)
      })
    }
    m.at(29.489,0,0,Math.PI/2,()=>{
      m.wall(0,b.y+.476,.038,21.182,t-b.y-1.419,0x788b8d,Skin.curtain,16,4)
      m.box(0,t-.663,.031,22.622,.956,.387,paint,Skin.panel)
    })
  })
}

export function zhongkeRoof(m:Model,b:Block,s:District){
  const {frame:f}=b
  m.at(f.x,b.h,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    const core=(x:number,z:number,w:number,d:number,rise=3.572,cap=s.deck)=>{
      roofRoom(m,x,z,w,d,rise,s.wall,cap)
      m.detail(()=>{
        for(const t of [-1,1]){
          m.box(x+t*w*.361,rise+.069,z,.794,.337,d*.739,0xb4a89b,Skin.panel)
        }
      })
    }
    switch(s.unit){
      case 1:
        core(-8.425,-4.274,8.661,7.918)
        core(6.982,-4.262,8.425,7.94)
        core(-.936,-8.074,6.121,5.293,.754,0x93948d)
        core(0,8.46,38.188,4.284,.728,0x777e7b)
        break
      case 2:
        core(5.334,-3.46,9.181,9.058)
        core(-4.819,-.111,6.252,10.641,2.833)
        core(10.433,5.192,7.173,6.117,.852,0x969285)
        break
      case 3:case 4:
        core(-16.344,-1.557,5.581,6.173)
        core(10.144,-1.43,7.121,6.186)
        core(-1.173,-5.286,5.743,7.06,2.706)
        break
      default:
        for(const t of [-1,1])core(t*8.435-1.478,-5.27,8.859,8.391)
        core(4.39,4.21,28.415,3.073,.627,0x878b86)
        core(15.628,-4.18,4.529,8.357,1.624)
    }
  })
}
