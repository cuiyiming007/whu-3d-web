import { hippedTiles } from './campusEaves.ts'
import { wingWall } from './smallWings.ts'
import { highestGround } from './hillsideWalls.ts'
import type { Block } from './contextPlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'
import { brownRoof, glazedEast, glazedPair, longScreen, narrowStore, sideD, sideHouse, sideW } from './outbuildingPlan.ts'

type Spec=NonNullable<Block['style']['outbuilding']>
type Edge=Block['edges'][number]
const aluminium=0xe1e8de

/** Local +Z is the exterior of a single wall. The two film houses face
 * each other across the open space. Keep their frames above the stone sill. */
export function lightWall(m:Model,b:Block,e:Edge,s:Spec){
  if(s.roof==='recess'){
    wingWall(m,b,e,s)
    return true
  }
  if(s.roof==='tile'||s.roof==='hip'){
    tileHouseWall(m,b,e,s)
    return true
  }
  const glass=s.roof==='tunnel'||s.roof==='glazed'
  const net=s.roof==='shade'||s.roof==='netWings'
  if(!glass&&!net&&b.id!==narrowStore)return false
  const {low,h,y,frame}=b,w=e.width
  const steel=glass?aluminium:0xabb2aa
  const sill=y+(glass?.23:.153)
  m.wall(0,low-1.47,0,w,sill-low+1.47,0xaba896,Skin.render,w,2,.68)
  const panels=Math.max(1,Math.round(w/(glass?1.557:2.939)))
  m.wall(0,sill,0,w,h+.51-sill,s.wall,glass?Skin.greenhouse:net?Skin.screen:Skin.sheet,panels,glass?2:1,.71)
  m.detail(()=>{
    m.box(0,sill-.093,.016,w,.106,.112,steel)
    for(let i=0;i<panels;i++)m.box(w*(i/panels-.5),sill,.035,.066,h+.53-sill,.074,steel,Skin.metal)
    m.box(0,h+.292,.054,w,.123,.114,steel,Skin.metal)
    const [u]=frame.local(e.frame.x,e.frame.z)
    if(w>b.d+1||b.id===narrowStore)return
    // The ridge beds are reached from the lane between the two fields.
    if(u<0)return
    const step=Math.max(sill-.09,b.relief.meshHeight(...e.frame.world(0,.27))+.048)
    const height=Math.min(2.39,h+.144-step)
    if(height<1.794)return
    m.box(0,step,.084,2.136,height,.179,0x364438,Skin.metal)
    m.wall(0,step+.08,.179,1.967,height-.165,0x59776d,Skin.glass,1,1)
    for(const x of [-.975,0,.975])m.box(x,step,.185,.062,height,.071,steel,Skin.metal)
    m.box(0,step+height,.093,2.139,.077,.244,steel,Skin.metal)
    m.box(0,step-.208,.249,2.166,.207,.58,0xb7b3a6,Skin.render)
  })
  return true
}

/** The two rows of low houses lie on a slope. Keep the lintels level.
 * Where the uphill sill would be buried, shorten the lower window at
 * that bay only. The openings and their spacing are approximate. */
function tileHouseWall(m:Model,b:Block,e:Edge,s:Spec){
  const w=e.width,{y,h,pitch,low}=b,red=s.warmTrim
  const foot=y+.349
  m.wall(0,low-1.435,0,w,foot-low+1.435,shade(s.wall,.786),Skin.ashlar,w,foot-low+1.435,.726)
  m.wall(0,foot,0,w,h+.51-foot,s.wall,Skin.render,w,h+.51-foot,.857)
  const short=w<b.d+.77,count=Math.max(2,Math.round(w/(short?4.23:3.728)))
  const spacing=w/count,width=Math.min(spacing*.585,short?1.397:1.899)
  const trim=shade(s.wall,1.056),paint=red?0x52473d:0x44504d
  for(let i=0;i<count;i++){
    const u=(i+.5)*spacing-w/2
    const ground=highestGround(b,e,u,width/2+.136)
    for(let j=0;j<b.floors;j++){
      const level=y+j*pitch,head=level+pitch-.396
      const sill=Math.max(level+.866,ground+.544)
      const span=head-sill
      if(span<.741)continue
      m.wall(u,sill-.076,.013,width+.154,span+.137,0x6d6b5c,Skin.washed)
      m.wall(u,sill,.023,width,span,red?0x506365:0x455864,Skin.glass,short?2:3,1,.781)
      m.detail(()=>{
        m.box(u,sill-.104,.104,width+.312,.117,.251,trim,Skin.washed)
        m.box(u,head,.065,width+.218,.082,.18,trim,Skin.washed)
        const n=short?2:3
        for(let k=0;k<=n;k++)m.box(u+width*(k/n-.5),sill,.052,.054,span,.064,paint)
        if(span>1.346)m.box(u,head-.372,.063,width,.052,.053,paint)
      })
    }
  }
  for(const v of [y+pitch,h+.079])m.box(0,v,.054,w,.112,.119,trim,Skin.washed)
  if(!short)m.detail(()=>{
    for(let i=0;i<count*3;i++)m.box((i+.5)*spacing/3-w/2,h+.211,.197,.112,.137,.411,shade(s.cap,.757))
  })
}

/** A folded roof section parallel to the local x axis. Repeat the
 * glazing bars in whole bays, but use metre UVs for tile and sheet. */
export function gable(m:Model,w:number,d:number,rise:number,cap:number,wall:number,skin:number){
  const a=w/2,c=d/2,r=Math.hypot(c,rise)
  const panes=skin===Skin.greenhouse,net=skin===Skin.screen
  const edge=panes?aluminium:net?0x899387:shade(cap,.811)
  const bays=Math.round(w/1.4)
  m.box(0,-.178,0,w,.177,d,edge)
  for(const angle of [0,Math.PI])m.at(0,0,0,angle,()=>{
    m.quad([-a,0,c],[a,0,c],[a,rise,0],[-a,rise,0],cap,skin,panes?bays:w,panes?2:r)
    m.tri([a,0,c],[a,0,-c],[a,rise,0],wall,panes||net?skin:Skin.render)
    m.detail(()=>{
      m.box(0,-.103,c,w+.065,.134,.094,edge)
      if(panes)for(let i=1;i<bays;i+=2){
        const x=w*(i/bays-.5)
        m.beam([x,.011,c],[x,rise+.011,0],.033,edge,5)
      }
      if(!net)for(const z of [-c,c])m.beam([a,.019,z],[a,rise+.026,0],panes?.058:.096,edge,6)
    })
  })
  m.box(0,rise-.054,0,w+.146,.143,skin===Skin.flatTile?.238:.141,edge)
}

function tunnel(m:Model,w:number,d:number,s:Spec) {
  const a=w/2,r=d/2,steps=12,bays=Math.round(w/1.41)
  const p=(x:number,i:number):V3=>[x,s.rise*Math.sin(i*Math.PI/steps),r*Math.cos(i*Math.PI/steps)]
  m.box(0,-.145,0,w,.143,d,aluminium)
  for(let i=0;i<steps;i++){
    const l=p(-a,i),u=p(-a,i+1),q=p(a,i),v=p(a,i+1)
    const k=m.index()
    const emit=(j:number,point:V3,x:number)=>{
      const a=j*Math.PI/steps,dy=r*Math.sin(a),dz=s.rise*Math.cos(a),len=Math.hypot(dy,dz)
      m.vertex(point,[0,dy/len,dz/len],s.cap,Skin.greenhouse,x,4*j/steps)
    }
    emit(i,l,0);emit(i,q,bays);emit(i+1,v,bays);emit(i+1,u,0)
    m.face(k,k+1,k+2);m.face(k,k+2,k+3)
    m.tri(l,u,[-a,0,0],s.wall,Skin.glass)
    m.tri(v,q,[a,0,0],s.wall,Skin.glass)
  }
  m.detail(()=>{
    for(let j=0;j<=bays;j+=1){
      const x=w*(j/bays-.5)
      for(let i=0;i<steps;i++)m.beam(p(x,i),p(x,i+1),.041,aluminium,5)
    }
    for(const end of [-a,a])for(let j=-2;j<=2;j++){
      const z=j*r/3
      m.box(end,0,z,.077,s.rise*Math.sqrt(1-(z/r)**2),.062,aluminium)
    }
  })
}

/** The short wings below are in their own mapped wall frames. A single
 * rectangle spanning their bounds would bridge several missing corners. */
export function outbuildingRoof(m:Model,b:Block,s:Spec){
  const {frame,w,d,id}=b
  m.at(frame.x,b.h+.51,frame.z,frame.yaw,()=>{
    const fold=(x:number,z:number,l:number,t:number,y:number,c:number,h=s.rise)=>
      m.at(x,y,z,0,()=>gable(m,l,t,h,c,s.wall,Skin.sheet))
    switch(s.roof){
      case 'tunnel':return tunnel(m,w+.252,d+.234,s)
      case 'glazed':
        if(id===glazedPair){
          // Twin ridges and the shared valley gutter on the long house.
          for(const side of [-1,1])m.at(0,0,side*(d/4+.059),0,()=>
            gable(m,w+.373,d/2+.098,s.rise,s.cap,s.wall,Skin.greenhouse))
          m.box(0,-.151,0,w+.49,.212,.119,0xb0bab8,Skin.metal)
        }else if(id===glazedEast)gable(m,w+.38,d+.346,s.rise,s.cap,s.wall,Skin.greenhouse)
        return
      case 'netWings':
        // The western span terminates at the re-entrant corner. The
        // back span stops well short of the western end of the front one.
        m.at(0,0,3.836,0,()=>gable(m,w+.37,13.554,s.rise,s.cap,s.wall,Skin.screen))
        m.at(6.852,-.047,-6.746,0,()=>gable(m,21.706,7.849,.353,0x49554c,s.wall,Skin.screen))
        return
      case 'shade':
        gable(m,w+.357,d+.388,s.rise,s.cap,s.wall,Skin.screen)
        if(id===longScreen)m.detail(()=>{
          for(const side of [-1,1])m.box(0,-.794,side*(d/2+.077),w,.089,.121,0x9da490)
        })
        return
      case 'annex':
        fold(0,1.875,w+.447,7.543,0,s.cap)
        fold(-3.449,-3.539,13.107,4.272,-.087,0x788586,.52)
        return
      case 'stepped':
        fold(-12.643,5.409,24.487,9.917,0,s.cap)
        fold(4.293,2.212,10.932,16.357,.091,0x83897b,1.12)
        fold(16.74,0,16.588,20.599,.267,0x627da3,1.396)
        return
      case 'hip':return hippedTiles(m,w+.812,d+.916,s.rise,s.cap,s.wall)
      case 'tile':return gable(m,w+.711,d+.978,s.rise,s.cap,s.wall,Skin.flatTile)
      case 'sheet':return gable(m,w+.457,d+.541,s.rise,s.cap,s.wall,Skin.sheet)
    }
  })
}

/** 月湖南岸。The long reddish ridge only covers the middle of the
 * stepped eastern block. The rectangular white roof has a separate,
 * lower twin ridge on its south side, across a narrow gap. */
export function aboveMoonDeck(m:Model,b:Block){
  if(b.id===brownRoof){
    const f=b.frame
    m.at(f.x,b.h+.51,f.z,f.yaw,()=>{
      m.platform(.777,-.438,3.846,18.751,.802,11.479,0xd3c5b0,Skin.render,0xa69985,Skin.membrane,.81)
      m.at(.777,.471,3.846,0,()=>gable(m,19.27,12.327,1.374,0xac7756,0xd3c1ad,Skin.flatTile))
      m.box(-10.751,-.407,.785,2.241,.846,3.281,0x727770,Skin.louver)
      m.box(-10.751,.423,.785,2.482,.146,3.488,0x99978c,Skin.metal)
    })
  }
}

/** This glazed paired span is independent of the mapped wall loop. */
export function sideGlass(m:Model,relief:Block['relief']){
  const {x,z,yaw}=sideHouse,w=sideW,d=sideD
  const level=relief.meshHeight(x,z)
  m.at(x,level,z,yaw,()=>{
    m.box(0,-1.083,0,w,1.53,d,0xa3a399,Skin.render)
    for(const a of [0,Math.PI])m.at(0,0,0,a,()=>{
      for(const [u,v,angle,width,count] of [[0,d/2,0,w,9],[w/2,0,Math.PI/2,d,6]])
        m.at(u,0,v,angle,()=>{
          m.wall(0,.445,0,width,2.806,0x668886,Skin.greenhouse,count,2,.72)
          m.detail(()=>{
            for(let i=0;i<count;i++)m.box((i/count-.5)*width,.439,.019,.082,2.791,.068,aluminium,Skin.metal)
            m.box(0,1.847,.024,width,.061,.081,aluminium)
          })
        })
      m.at(0,3.274,d/4+.034,0,()=>gable(m,w+.311,d/2+.059,.741,0x779795,0x658b85,Skin.greenhouse))
    })
    m.box(0,3.177,0,w+.474,.156,.137,0x909d97,Skin.metal)
  })
}

/** 弘毅路旁。俯视影像可见西面大平台、东面小平台和五段红色顶盖。
 * Their function and the difference in slab heights are not documented. */
export function westPlatforms(m:Model,b:Block){
  const {frame:f,h}=b
  m.at(f.x,h+.077,f.z,f.yaw,()=>{
    for(const [x,w,d,rise] of [[-8.43,37.811,22.576,1.192],[19.19,15.681,21.896,.413]]){
      m.platform(x,0,0,w,rise,d,0xc3bca7,Skin.render,0x998e7c,Skin.membrane,.72)
      for(const side of [-1,1]){
        m.box(x,rise,side*(d/2-.191),w,.301,.393,0xbcb59e,Skin.render)
        m.box(x+side*(w/2-.19),rise,0,.385,.301,d-.786,0xbcb59e,Skin.render)
      }
    }
    m.box(-8.43,1.197,8.761,36.612,.36,2.987,0xd2cbb5,Skin.membrane)
    for(const [x,w] of [[-18.919,8.102],[-10.29,2.422],[-7.114,2.439],[-3.93,2.456],[4.172,8.18]]){
      m.box(x,1.19,4.801,w,.684,3.311,0x696c64,Skin.louver)
      const at=(u:number,j:number):V3=>[x+u,1.862+.881*Math.sin(j*Math.PI/8),4.801+1.783*Math.cos(j*Math.PI/8)]
      const a=(w+.151)/2
      for(let i=0;i<8;i++){
        m.quad(at(-a,i),at(a,i),at(a,i+1),at(-a,i+1),0xb45d55,Skin.sheet,w,.688)
        m.tri(at(-a,i),at(-a,i+1),[x-a,1.862,4.801],0x864943)
        m.tri(at(a,i+1),at(a,i),[x+a,1.862,4.801],0x864943)
      }
    }
  })
}
