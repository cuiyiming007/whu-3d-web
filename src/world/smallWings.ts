import { hippedTiles } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'
import { highestGround } from './hillsideWalls.ts'
import { line } from './details.ts'
import { shade, type V2, type V3 } from './math.ts'
import { type Model, Skin } from './mesh.ts'
import { besideHall, eastFrame, westFrame, westHall } from './wingPlan.ts'

type Edge=Block['edges'][number]
type Spec=NonNullable<Block['style']['outbuilding']>

export function wingWall(m:Model,b:Block,e:Edge,s:Spec){
  const {low,y,h,pitch:p}=b,w=e.width
  const small=b.id===besideHall
  const sill=y+.35,light=small?0xd1c9b7:0xede3ce,shadeStone=small?0x877f6f:0x968976
  m.wall(0,low-1.44,0,w,sill-low+1.44,shadeStone,Skin.ashlar)
  m.wall(0,sill,0,w,h-sill+.51,s.wall,small?Skin.limeBrick:Skin.smallSlip)
  m.box(0,h+.095,.079,w,.21,.23,light,Skin.washed)
  m.box(0,h-.051,.057,w,.128,.163,shadeStone,Skin.washed)
  if(!small)m.box(0,y+p-.15,.056,w,.216,.152,0x9a7862,Skin.smallSlip)
  if(w<2.09)return
  const [a,z]=(small?eastFrame:westFrame).local(e.frame.x,e.frame.z)
  if(!small){
    // The short return adjoins the tall wing. From the west the upper
    // ribbon of dark glazing sits between two pale bands.
    if(a>3.6&&z> -6.61)return
    const n=Math.max(3,Math.round(w/1.084))
    for(const j of [0,1]){
      const level=y+j*p,l=level+(j?.516:.922),height=j?2.003:1.804
      m.wall(0,l-.073,.035,w,height+.197,0x6b655c,Skin.smallSlip)
      m.wall(0,l,.057,w-.459,height,0x434f53,Skin.glass,n,2)
      m.box(0,l-.098,.085,w,.117,.191,0xc2b6a4,Skin.washed)
      m.detail(()=>{
        line(n+1,w-.363,x=>m.box(x,l,.087,.072,height,.092,0xc0b7a6))
        m.box(0,l+.706*height,.109,w,.057,.068,0x968f83)
      })
    }
    m.wall(0,y+p-.926,.041,w,.756,0x756353,Skin.smallSlip)
    m.box(0,y+p-.164,.109,w,.307,.247,light,Skin.panel)
    return
  }
  const door=Math.abs(a)<.1&&z> -1
  for(let j=0;j<b.floors;j++){
    if(j===0&&door){
      const top=highestGround(b,e,0,1.367)+.14
      m.box(0,top-.643,.401,2.974,.643,.898,shadeStone,Skin.granite)
      m.wall(0,top,.047,2.373,2.52,light)
      m.wall(0,top,.069,2.147,2.4,0x475a59,Skin.glass,2,1)
      m.box(0,top+2.459,.371,3.029,.17,.854,light,Skin.washed)
      m.detail(()=>{
        for(const i of [-1,0,1])m.box(i*1.049,top,.103,.069,2.411,.063,0x575551)
        for(const i of [-1,1])m.box(i*.116,top+.691,.156,.058,.668,.057,0xcbbca4)
      })
      continue
    }
    const n=Math.max(1,Math.round(w/3.211))
    const width=Math.min(w/n*.646,1.649),head=y+p*(j+1)-.41
    line(n,w*(1-1/n),x=>{
      const foot=Math.max(y+j*p+1.706,highestGround(b,e,x,width/2)+.517)
      if(head-foot<.519)return
      m.wall(x,foot-.092,.042,width+.188,head-foot+.187,light)
      m.wall(x,foot,.07,width,head-foot,0x526464,Skin.glass,3,2)
      m.detail(()=>{
        m.box(x,foot-.119,.119,width+.291,.118,.244,light,Skin.washed)
        m.box(x,head-(head-foot)*.311,.082,width,.045,.041,shadeStone)
      })
    })
  }
}

// Each diagonal of the small hip meets the narrow edge of the next face.
// A flat centre on the larger, eight-sided roof leaves the band visible
// when seen through the trees from above.
function edgeRing(m:Model,outline:V2[],x:number,z:number,scale:number,rise:number,c:number,small:boolean){
  const pt=(p:V2,s:number,height:number):V3=>[x+(p[0]-x)*s,height,z+(p[1]-z)*s]
  const stop=small?.127:.788
  for(let j=0,i=outline.length-1;j<outline.length;i=j++){
    const a=outline[j],b=outline[i]
    const u=pt(a,scale,0),v=pt(b,scale,0),w=pt(b,stop,rise),l=pt(a,stop,rise)
    const width=Math.hypot(u[0]-v[0],u[2]-v[2])
    m.quad(pt(a,scale,-.228),pt(b,scale,-.228),v,u,0xcfc6b0,Skin.render,width,.228)
    m.quad(u,v,w,l,c,Skin.flatTile,width,Math.hypot(u[0]-l[0],u[2]-l[2],rise))
    m.beam(u,l,small?.096:.077,small?0xb2b6a8:0x806757,6)
    m.beam(w,l,.094,shade(c,1.235),6)
  }
  const ring=(s:number)=>outline.map(q=>[x+(q[0]-x)*s,z+(q[1]-z)*s] as V2)
  m.polygon(ring(scale),-.213,0x695c51,Skin.render)
  m.polygon(ring(stop),rise,shade(c,small?1.049:.811),Skin.membrane)
}

export function wingRoof(m:Model,b:Block,s:Spec){
  if(b.id===besideHall){
    m.at(eastFrame.x,b.h+.71,eastFrame.z,eastFrame.yaw,()=>{
      m.at(0,.078,-2.453,0,()=>hippedTiles(m,10.957,5.389,.925,0x65726d,0xd1caba))
      for(const x of [-6.054,6.051]){
        const edge:V2[]=[[-3.105,-2.928],[-2.268,-3.864],[2.237,-3.864],[3.105,-2.991],
          [3.105,2.865],[2.219,3.845],[-2.153,3.845],[-3.105,2.871]]
        edgeRing(m,edge.map(([u,v])=>[u+x,v-.47]),x,-.47,1.17,1.329,s.cap,true)
      }
    })
  }else{
    m.at(westFrame.x,b.h+.641,westFrame.z,westFrame.yaw,()=>{
      edgeRing(m,westHall,-3.371,.052,1.059,.511,s.cap,false)
      m.box(6.134,-.549,-2.699,9.609,.481,8.298,0x837769,Skin.membrane)
      m.box(8.277,-.136,-4.246,4.854,.207,4.484,0x817b6f,Skin.sheet)
    })
  }
}
