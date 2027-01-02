import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { floor, eave, high, pitch } from './fengyuanPlan.ts'
import { hippedTiles } from './campusEaves.ts'
import { shade } from './math.ts'

// Off-white horizontal tiles, dark granite first storey, a band of piers
// crowned by short capitals, and a thinner row of posts under the eaves.
export const pearl=0xe6e1d7, chalk=0xf0ebe2, stone=0x95938f, frame=0xb2afa0,
  blue=0x416368, cap=0xc1beb7, tile=0x528192, edge=0xe5e2d5
export function pane(m:Model,x:number,y:number,w:number,h:number,tint=blue) {
  // The thin transom shade runs across all four bottom panes. On the
  // headlight only a central mullion continues up to the lintel.
  const t=h*(h>2.8?.73:h>2?.69:.778)
  const panes=h>2.88?3:4
  m.wall(x,y-.066,.032,w+.16,h+.143,0x475050)
  m.wall(x,y,.05,w,t,tint,Skin.glass,panes,1,.846)
  m.wall(x,y+t,.051,w,h-t,0x3f5357,Skin.glass,2,1,.764)
  m.wall(x,y+t,.079,w+.093,.103,frame)
  m.detail(()=>{
    m.box(x,y+t-.023,.181,w+.231,.117,.358,cap)
    m.box(x,y-.092,.104,w+.195,.106,.186,cap)
    m.wall(x,y+t,.086,.072,h-t,frame)
    for(let i=0;i<=panes;i++)m.wall(x+w*(i/panes-.5),y,.084,.054,t,frame)
    if(h>2.1){
      const key=Math.round(x*9.41+y*4.37)
      const s=key%2===0?1:-1
      const cloth=key%3===0?0x8fadb1:0x639294
      for(const k of key%4===0?sides:[s])
        m.wall(x+k*w*(.5-.44/panes),y+.083,.066,w*.821/panes,t-.131,cloth,Skin.channelGlass,7,1,.81)
    }
  })
}

export function bays(m:Model,n:number,width:number,levels:number,main=false) {
  const ledge=high+(levels-5)*pitch,side=width/2,span=(width-.85)/n
  m.wall(0,-2.28,.004,width,floor+2.28,stone,Skin.granite,width,floor+2.28,.73)
  m.box(0,floor-.202,.146,width+.196,.201,.539,0x938d84)
  m.box(0,ledge-.274,.287,width+.11,.242,.693,pearl,Skin.longSlip)
  m.box(0,ledge-.08,.288,width+.231,.107,.862,cap)
  line(n+1,n*span,(x,i)=>{
    const a=i>0&&i<n
    const full=!main||Math.abs(x)>6.32
    if(full){
      m.box(x,floor-.042,.186,a?1.221:.935,ledge-floor-.852,.501,pearl,Skin.longSlip)
      m.box(x,ledge-.92,.234,a?1.39:1,.644,.621,pearl,Skin.longSlip)
      m.box(x,ledge-.906,.236,a?1.475:1.09,.087,.662,cap)
    }else if(Math.abs(x)>1.4)
      m.box(x,floor,.125,.791,2*pitch,.343,pearl,Skin.longSlip)
    m.box(x,ledge,.323,.642,3.994,.681,chalk,Skin.longSlip)
    if(full&&main)m.detail(()=>{
      for(const s of sides)m.box(x+s*(a?.554:.431),floor,.463,.071,ledge-floor-.919,.112,cap)
    })
    if(i===n)return
    const c=x+span*.5
    // In the central four bays, setback glazing and tiled door surrounds
    // replace the lower three rows of standard casements.
    if(!main||Math.abs(c)>7.98){
      pane(m,c,2.168,span*.651,3.515,0x425555)
      for(let j=0;j<levels-2;j++)
        pane(m,c,floor+.955+j*pitch,span-1.369,2.581,i%3===0?0x657775:0x546565)
    }else pane(m,c,ledge-3.481,span-(Math.abs(c)<3?.095:1.08),2.582)
    pane(m,c,ledge+.521,span-.753,2.693,0x62797c)
  })
  m.detail(()=>{
    for(let k=1;k<levels-1;k++)
      m.box(0,floor-.243+k*pitch,.092,side*2-.34,.076,.274,0xbdb5a8)
    m.box(0,1.171,.086,width,.102,.191,cap)
  })
}

export function roofCap(m:Model,w:number,d:number,top:number,lift=.425) {
  m.box(0,top-.26,0,w+.32,.346,d+.32,cap,Skin.granite)
  m.slab(0,top+.091,0,w-.219,d-.219,0xbdb8ac,Skin.paving)
  facade(m,w,d,width=>m.box(0,top,.052,width+.25,lift,.205,pearl,Skin.longSlip))
}

export function wing(m:Model,l:number,r:number,b:number,f:number,levels:number,
  roof:boolean,faces:string,major='',interval=4.05) {
  const w=r-l,d=f-b,y=eave+(levels-5)*pitch
  m.at((r+l)/2,0,(b+f)/2,0,()=>{
    m.box(0,-2.463,0,w,roof?y+2.017:y+2.231,d,pearl,Skin.longSlip,.739,true)
    facade(m,w,d,(width,i)=>{
      const side='senw'[i]
      if(major.includes(side)){
        bays(m,Math.max(1,Math.round((width-.86)/interval)),width,levels)
      }else if(faces.includes(side)){
        const n=Math.max(1,Math.round((width-.18)/interval))
        m.wall(0,-2,.006,width,floor+2,stone,Skin.granite)
        m.wall(0,floor,.016,width,y-floor-.519,pearl,Skin.academic,n,levels-1)
        line(n,(n-1)*width/n,x=>m.wall(x,2.185,.058,width*.68/n,3.31,blue,Skin.glass,3,2))
        m.box(0,y-4.37,.096,width,.25,.316,cap)
        m.detail(()=>{
          line(n+1,width,x=>m.box(x,floor,.064,.301,y-floor-.52,.181,chalk,Skin.longSlip))
        })
      }
    })
    if(roof)m.at(0,y,0,0,()=>hippedTiles(m,w+2.294,d+2.289,Math.min(w,d)*.18,tile,edge))
    else roofCap(m,w,d,y-.201)
  })
  return y
}

/** A small stair enclosure with a diamond-shaped vent rather than a
 * continuation of the green hip roof. */
export function stairTower(m:Model,x:number,z:number,w:number,d:number,y:number,yaw=0) {
  m.at(x,0,z,yaw,()=>{
    m.box(0,-1.824,0,w,y+1.824,d,pearl,Skin.longSlip,.731,true)
    roofCap(m,w,d,y,.456)
    m.at(0,0,d*.5,0,()=>{
      const h=y-1.188
      m.wall(0,2.19,.036,w*.592,y-5.031,0x537277,Skin.curtain,4,Math.round(y/1.68))
      for(let k=floor-.2;k<y-3.4;k+=pitch)m.box(0,k,.09,w*.702,.236,.21,cap)
      m.quad([-.409,h,.052],[0,h-.409,.052],[.409,h,.052],[0,h+.409,.052],0x4b5052)
    })
  })
}

/** Open square belvedere above the lift core. */
export function lantern(m:Model,x:number,z:number,w:number,h:number,yaw:number) {
  const d=w/2
  m.at(x,0,z,yaw,()=>{
    m.box(0,-1.986,0,w,h+1.986,w,pearl,Skin.longSlip,.677,true)
    m.box(0,h-.351,0,w+.428,.451,w+.428,cap,Skin.granite)
    facade(m,w,w,()=>{
      m.wall(0,2.134,.017,w*.493,h-4.607,blue,Skin.curtain,7,13)
      m.box(0,h-2.643,.033,w*.54,.281,.208,cap)
      line(3,w*.324,u=>m.wall(u,h-1.923,.018,w*.137,1.01,0xa4a298,Skin.louver))
      m.detail(()=>{
        for(let k=floor-.2;k<h-3.491;k+=pitch)m.box(0,k,.118,w*.518,.14,.242,frame)
        line(12,w-.53,u=>m.wall(u,h+.131,-.28,.063,.984,0x645853))
        m.box(0,h+1.028,-.29,w-.302,.105,.115,0x635651)
      })
    })
    for(const s of sides)for(const t of sides){
      const a=(d-.413)*s,b=(d-.413)*t
      m.box(a,h,b,.733,3.116,.733,chalk,Skin.longSlip)
      m.box(a*.334,h,b,.494,3.126,.512,pearl,Skin.longSlip)
      m.box(a,h,b*.334,.512,3.126,.494,pearl,Skin.longSlip)
    }
    m.at(0,h+3.51,0,0,()=>{
      hippedTiles(m,w+3.5,w+3.5,4.118,tile,edge)
      // A triangular metal screen meets the apex on each of the four slopes.
      const r=(w+3.5)/2
      facade(m,w+3.5,w+3.5,()=>{
        for(let i=-9;i<=9;i++){
          const u=r*.073*i
          const t=1-Math.abs(u)/r-.031
          m.beam([u,4.118*.295+.024,-r*.295],[u,4.118*t+.041,-r*t],.047,shade(tile,.617),4)
        }
      })
    })
  })
}

// The two return roofs have one continuous ridge round the L. The inner
// valley and the outer hip terminate at the same three-way junction.
export function returnHip(m:Model,w:number,d:number,leg:number) {
  const r=leg/2,h=r*.391
  m.box(r,-.456,d/2,leg,.463,d,edge,Skin.render)
  m.box((leg+w)*.5,-.456,d-r,w-leg,.463,leg,edge,Skin.render)
  const p=[
    [0,0],[leg,0],[leg,d-leg],[w,d-leg],[w,d],[0,d]
  ]
  const ends=[[r,r],[r,d-r],[w-r,d-r]]
  const peaks=[0,0,1,2,2,1]
  for(let i=0;i<6;i++){
    const j=(i+5)%6,[x,z]=p[i],[a,b]=p[j],len=Math.hypot(a-x,b-z)
    const [u,v]=ends[peaks[i]],[l,t]=ends[peaks[j]]
    const dx=(a-x)/len,dz=(b-z)/len,g=Math.hypot(h,r)
    const n: [number, number, number]=[-dz*h/g,r/g,dx*h/g],k=m.index()
    m.vertex([x,.01,z],n,tile,Skin.roof,0,0)
    m.vertex([a,.01,b],n,tile,Skin.roof,len,0)
    m.vertex([l,h,t],n,tile,Skin.roof,(l-x)*dx+(t-z)*dz,g)
    m.face(k,k+1,k+2)
    if(peaks[i]!==peaks[j]){
      m.vertex([u,h,v],n,tile,Skin.roof,(u-x)*dx+(v-z)*dz,g)
      m.face(k,k+2,k+3)
    }
    m.beam([x,.034,z],[u,h+.047,v],.091,i===2?0x3e6271:0x6f96a3,5)
  }
  for(let i=0;i<2;i++){
    const [x,z]=ends[i],[a,b]=ends[i+1]
    m.beam([x,h+.019,z],[a,h+.019,b],.137,0x7b9fa9)
  }
}
