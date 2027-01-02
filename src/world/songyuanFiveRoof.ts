import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V3 } from './math.ts'
import { east5,half5,link5,ridge5,span5,west5,wing5 } from './songyuanFivePlan.ts'

const lead=0x4d5054,slate=0x545860,ridge=0x6c6862,ruby=0x8a3932
const depth=(west5-east5)/2,middle=(west5+east5)/2
const rafter=half5+1.258,rake=depth-.549,lip=depth+1.291
const rise=4.232,cut=1.855
function height(x:number){
  const t=1-x/rafter
  return rise*t*(.674+.326*t)
}
const spring=height(rafter-cut)

/** The broad dark roll at the apex is turned back at the four ends.
 * The visible red lining follows the curve down to the little hip. */
function gable(m:Model){
  const vent=2.081,ring=1.047
  m.tri([-rafter+cut,spring-.037,0],[rafter-cut,spring-.037,0],[0,rise,0],0xf3ebe0,Skin.render)
  for(const sign of sides){
    for(let i=1;i<=9;i++){
      const u=rafter*(i-1)/9,v=rafter*i/9
      const a=height(u),b=height(v)
      const right=sign>0
      const x=right?u:-v,z=right?v:-u,y=right?a:b,h=right?b:a
      const f=.218
      const u0=Math.max(y-.818,.008),v0=Math.max(h-.818,.008)
      if(i<=8)m.quad([x,u0,f],[z,v0,f],[z,h,f],[x,y,f],ruby,Skin.render,z-x,.85)
      if(i<=8)m.quad([x,u0,0],[z,v0,0],[z,v0,f],[x,u0,f],0x572c27)
      m.quad([x,Math.max(y-.168,0),f+.094],[z,Math.max(h-.168,0),f+.094],[z,h+.247,f+.094],[x,y+.247,f+.094],
        lead,Skin.weathered,z-x,.4)
      m.quad([x,y+.247,f+.094],[z,h+.247,f+.094],[z,h+.238,-.164],[x,y+.238,-.164],ridge)
      m.detail(()=>{
        if(i<=8)m.beam([x,u0+.047,f],[z,v0+.047,f],.034,0xc4826c,5)
        m.beam([x,y+.172,f+.095],[z,h+.172,f+.095],.036,0x8f897f,5)
      })
    }
    // The splayed end of the hip is level with the eaves at the corner.
    const a:V3=[sign*(rafter-cut),spring+.156,.112]
    const b:V3=[sign*(rafter-.413),.218,lip-rake-.463]
    const c:V3=[sign*(rafter+.111),.389,lip-rake-.018]
    m.beam(a,b,.208,lead,6)
    m.beam(b,c,.218,ridge,6,.255)
    m.beam(c,[c[0]+sign*.161,.784,c[2]+.053],.259,lead,6,.286)
  }
  // A diamond-shaped terracotta grille. The circular opening is behind
  // the slats, slightly to the right of the central divider.
  const diamond=(x:number,y:number,z:number,col:number)=>{
    m.quad([-x,vent,z],[0,vent-y,z],[x,vent,z],[0,vent+y,z],col)
  }
  diamond(1.182,.924,.062,0xfff4dd)
  diamond(ring,.816,.072,0x793936)
  m.detail(()=>{
    diamond(.937,.733,.081,0x51272a)
    m.ellipsoid(.292,vent,.105,.273,.273,.042,0x2d2022,14,5)
    for(let i=-6;i<=6;i++){
      const u=.866*(1-Math.abs(i)/7)
      m.wall(-u/2,vent+i*.102,.128,u,.042,0xb06751)
    }
    m.box(0,vent-.793,.152,.07,1.586,.092,0x9e4a41)
    for(const s of sides)for(const t of sides)
      m.beam([0,vent+t*.841,.136],[s*ring,vent,.136],.038,0xd2aa87,5)
  })
  m.box(0,rise+.106,.095,.665,.589,.596,lead,Skin.weathered)
  m.beam([0,rise+.651,-.081],[0,rise+.651,.413],.373,ridge,8)
}

/** Half hip at the end and a long, very gently dished field of grey
 * tile on each side. Only the wing ends carry a painted gable. */
function wingRoof(m:Model){
  m.box(0,-.147,0,2*rafter,.235,2*lip,0xe2d7c3,Skin.render)
  m.box(0,.068,0,2*rafter+.138,.172,2*lip+.138,lead)
  m.at(0,.236,0,0,()=>{
    const edge=rafter-cut
    for(const a of [0,Math.PI])m.at(0,0,0,a,()=>{
      m.quad([-rafter,0,lip],[rafter,0,lip],[edge,spring,rake],[-edge,spring,rake],slate,Skin.roof,rafter*2,2.211)
      m.at(0,0,rake,0,()=>gable(m))
      m.at(0,0,0,Math.PI/2,()=>{
        const at=(x:number)=>rake+(lip-rake)*Math.max(0,(x-edge)/cut)
        for(let i=0;i<9;i++){
          const v=i<2?rafter-i*cut/2:edge*(9-i)/7,u=i<2?rafter-(i+1)*cut/2:edge*(8-i)/7
          const A=height(v),B=height(u),w=at(v),t=at(u)
          m.quad([-w,A,v],[w,A,v],[t,B,u],[-t,B,u],slate,Skin.roof,w*2,Math.hypot(v-u,B-A))
        }
      })
    })
    m.box(0,rise-.072,0,.488,.452,rake*2,ridge,Skin.weathered)
    m.beam([0,rise+.395,-rake],[0,rise+.395,rake],.136,lead,7)
  })
}

export function teachingRoof(m:Model){
  for(const s of sides)m.at(s*wing5,ridge5,middle,0,()=>wingRoof(m))
  const depth=span5+1.041,w=link5+.127
  m.at(0,ridge5-.528,0,0,()=>{
    m.box(0,0,0,2*w,.211,2*depth,0xddd4c4,Skin.render)
    m.box(0,.195,0,2*w,.167,2*depth+.157,lead)
    // Let the short ridge run into the transverse wings. Clip the
    // overhang to the valley where the two sloping roofs meet.
    for(const a of [0,Math.PI])m.at(0,.354,0,a,()=>{
      const up=(t:number)=>3.985*t*(.722+.278*t)
      for(let i=0;i<9;i++){
        const t=i/9,u=(i+1)/9,p=depth*(1-t),q=depth*(1-u)
        const l=w+(wing5-w)*t,r=w+(wing5-w)*u
        m.quad([-l,up(t),p],[l,up(t),p],[r,up(u),q],[-r,up(u),q],slate,Skin.roof,2*l,Math.hypot(q-p,up(u)-up(t)))
      }
    })
    m.box(0,4.248,0,2*wing5,.472,.471,ridge,Skin.weathered)
    m.beam([-wing5,4.742,0],[wing5,4.742,0],.106,lead,7)
  })
}
