import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { condenser, drain, parapet } from './campusFittings.ts'
import { sixthLobby } from './sixthLobby.ts'
import { sixthPlate } from './sixthPlate.ts'
import { visitor } from './grounds.ts'
import { sixthDoor, sixthCompressors } from './sites.ts'

const ivory=0xf2ebdc, plaster=0xede8dd,post=0xe8d7b3,steel=0x484c4e

function portico(m:Model) {
  const {depths,side,edge,post:x}=sixthDoor
  sixthLobby(m)
  for(const s of sides){
    for(const v of depths) {
      m.box(s*x,0,v,side,3.372,side,post,Skin.washed,.9)
      for(const high of [1.127,2.273])m.box(s*x,high,v,side+.008,.025,side+.008,0x756e5f)
    }
    // The raised shutter sits behind the posts. Low side grilles guard
    // the cabinet on each side of the glazed entrance.
    m.box(s*1.793,.009,1.003,.298,1.441,.661,0xbab3a4,Skin.grille)
    m.box(s*1.793,1.427,1.003,.334,.061,.715,0xd2cdbd)
    m.box(s*1.775,.047,1.335,.217,1.088,.038,0x857d67,Skin.grille)
  }
  m.detail(()=>{
    m.box(1.643,3.112,.427,.205,.102,.282,0x6f6e62)
    m.ellipsoid(1.642,3.069,.573,.058,.058,.031,0x26333b,8,4)
  })
  m.box(0,3.361,edge/2,5.908,.798,edge,0xe4d8c4,Skin.washed)
  m.wall(0,3.393,edge+.005,5.897,.735,0xe1d5c0,Skin.granite)
  m.detail(()=>line(63,5.85,(u,i)=>{
    const d=.134+.347*Math.sin(i*3.161)**2+.163*Math.cos(i*49)**2
    m.wall(u,4.127-d,edge+.008,.005,d,0xb4aa99)
  }))
  m.box(0,3.334,edge/2,5.91,.054,edge+.014,0xece4d3)
  m.box(0,3.265,2.406,.452,.074,.352,0x736b5a)
  m.box(0,3.254,2.406,.37,.033,.308,0xf0e5cb)
  for(const s of sides)m.wall(s*1.514,3.385,edge+.01,.019,.778,0x887d6c)
  sixthPlate(m,edge+.012)
}

function pier(m:Model,u:number,depth:number){
  const a=.212,b=depth,y=11.705,h=.358,c=0xebe0c8
  m.box(u,.921,b*.44,a*2,y-.866,b*1.114,c,Skin.render,.927)
  m.box(u,.041,b*.441,a*2+.018,.909,b*1.15,0xc2beb5,Skin.limeBrick)
  for(const s of sides){
    const x=u+s*a
    m.tri([x,y,b],[x+s*.295,y+h,b],[x,y+h,b],c)
    m.quad([x,y,-.05],[x,y,b],[x+s*.295,y+h,b],[x+s*.295,y+h,-.05],0xb3a590,Skin.render)
  }
  m.box(u,y,b/2,a*2,h+.06,b,ivory)
  for(const h of [1.88,3.619,5.395,7.12,8.813,11.693])m.wall(u,h,b+.006,.427,.022,0x9e9787)
}

function light(m:Model,x:number,y:number,w:number,h:number,ground:boolean,c:number){
  // The upper windows have a narrow ventilating sash above two lights.
  // The ground-level horizontal bars are independent of the glazing.
  const transom=y+h*(ground?.632:.604)
  m.wall(x,y-.051,.026,w+.093,h+.081,0x625e54)
  m.wall(x,y,.034,w,h,c,Skin.glass,1,1,.876)
  m.wall(x,transom,.052,w,.058,steel)
  m.wall(x,y,.054,.05,transom-y,steel)
  m.detail(()=>{
    m.box(x,y-.081,.058,w+.166,.079,.14,0xcac4b6)
    for(const s of sides)m.wall(x+s*w/2,y,.057,.041,h,steel)
    if(ground){
      line(15,h-.094,b=>m.wall(x,y+h*.5+b,.143,w,.026,0xd9dcd5))
      line(4,w-.09,a=>m.wall(x+a,y,.139,.021,h,0x989289))
    }else{
      // Pale pleated curtains sit below a single dark transom.
      const a=x+w*.5
      m.wall(x,y+h-.202,.046,w,.206,0x565b5c)
      m.wall(x,transom+.064,.049,w,.038,0x888a86)
      line(9,w-.128,(u,i)=>{
        const d=.021+.056*Math.sin(i*1.319)**2
        m.wall(x+u,y+d,.044,.013,transom-y-.049-d,0x919ca7)
        m.wall(x+u+.016,y+d,.043,.012,transom-y-.143-d,0xa6b0bc)
      })
      m.tri([a-.079,y+h-.211,.069],[a,y+h-.211,.072],[a,y+.077,.069],0xb4b4a9)
    }
  })
}

export function sixth(m:Model) {
  const {x,y,foot,top,width,base}=sixthDoor
  const w=52,d=16.4,h=13.009
  // Leave a real recess under the central pair of upper windows.
  const {inside,inner}=sixthDoor
  const body=(span:number,depth:number,v:number,b:number,t:number,col:number,skin:number)=>{
    m.box(0,b,(v-depth+inner)/2,span,t-b,inner+depth-v,col,skin,.882,true)
    for(const s of sides){
      const end=x+s*inside,edge=s*span/2
      m.box((end+edge)/2,b,(inner+v)/2,Math.abs(edge-end),t-b,v-inner,col,skin,.882,true)
    }
    if(t>3.1)m.box(x,y+2.84,(inner+v)/2,2*inside,t-y-2.84,v-inner,col,skin,.882,true)
  }
  body(w,d,d/2,-1,h-.61,plaster,Skin.render)
  body(w+.22,d+.22,d/2+.11,-.47,.992,0xc4c3bc,Skin.limeBrick)
  parapet(m,w,d,h,ivory,.594)
  facade(m,w,d,(span,i)=>{
    const end=i%2,n=end?4:13
    const opening=(k:number)=>end?k*(span-.4)/n:
      Math.sign(k)*(2.166+(Math.abs(k)-.5)*3.937)+(i===0?x:-x)
    m.box(0,12.051,.21,span+.544,.962,.572,ivory,Skin.render,.918)
    for(let j=0;j<=n;j++)pier(m,opening(j-n/2),.478)
    for(let j=0;j<n;j++){
      const u=j-(n-1)*.5,a=opening(u)
      const halfBay=(opening(u+.5)-opening(u-.5))*.5
      for(let k=0;k<3;k++){
        if(!i&&!u&&!k)continue
        // The stair lights on the road side are halfway between floors.
        const lower=i===2&&u===-3
        const b=y+.988+k*3.747-(lower&&k>0?1.524:0)
        const twin=!end&&(!i&&u===0||i===2&&u===0&&k!==0)
        const c=k===0?0x415158:(j+k)%3?0xd7dcee:0xc8d3e4
        if(twin)for(const s of sides)light(m,a+.819*s,b,1.101,2.043,false,c)
        else light(m,a,b,lower?1.278:1.564,lower?1.785:2.041,k===0,c)
        m.wall(a,b+2.089,.019,halfBay*2-.23,.023,0xb5b1a7)
        m.wall(a,b-.066,.026,halfBay*2-.23,.017,0xc4bdb3)
      }
      if(!end&&u!==0){
        const side=Math.sign(u),shift=side*sixthCompressors[Math.abs(u)-1]+(i===0?x:-x)
        if(i===0)condenser(m,shift,.258,1,true,true)
        if(Math.abs(u)!==3)condenser(m,shift,4.08,u===-1?2:1,false,true)
        if(u%2)condenser(m,shift,8.316,1,false,true)
      }
    }
    if(!end)for(const s of sides)drain(m,s*5.287+(i===0?x:-x),8.011,0xe7e3d9)
    if(i===0)m.detail(()=>{
      for(const s of sides)for(const level of [4.183,8.324]){
        const f=x+s*5.287,t=level-.181
        m.beam([f,t,.139],[f-s*.489,t+.076,.192],.027,ivory,6)
        m.beam([f-s*.489,t+.076,.192],[f-s*.56,t+.442,.243],.027,ivory,6)
        m.column(f,t-.048,.136,.093,.076,0xaba594,8)
      }
    })
  })
  m.at(x,y,d/2,0,()=>portico(m))
  m.box(x,-.141,(8.1+top)/2,width,y+.14,top-8.1,0xbeb8a7,Skin.granite)
  for(let j=0;j<2;j++)m.box(x,-.037,foot-(j+.5)*(foot-top)/2,width+.16,.037+base+(y-base)*(j+1)/2,(foot-top)/2+.021,0xcac4b4,Skin.granite)
  m.slab(0,.091,11.826,52.19,7.276,0xc6beae,Skin.paving)
  visitor(m,4.372,.087,12.261,-1.7,0x488388)
}
