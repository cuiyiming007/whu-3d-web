import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { line, sides, turns } from './details.ts'
import { coping, scienceScroll } from './scienceCoping.ts'
import { canted, cement, limestone } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { science } from './sciencePlan.ts'
import { stairTurret } from './scienceTurret.ts'
import { scienceDome, roofLight as light } from './scienceDome.ts'
import { scienceEntrance } from './scienceEntrance.ts'
import { scienceWindow, jamb } from './scienceSash.ts'

const {front,half,flank,cut,ledge}=science
const wall=0xd2c6b8,old=0xafa18c,lead=0x494440
const patina=0xaea38e,deck=0x514d49

function inset(m:Model,x:number,w:number,pale=false){
  m.at(x,0,-.174,0,()=>scienceWindow(m,w,pale))
  for(const s of sides)m.box(x+s*(w*.5+.094),1.764,-.124,.211,5.087,.258,wall,Skin.render)
  for(const [y,h] of [[1.744,.195],[jamb.head,jamb.base-jamb.head],[jamb.top,.219]])m.box(x,y,-.125,w+.026,h,.249,wall,Skin.granite)
}

function corner(m:Model){
  m.at(0,0,cut/Math.SQRT2,0,()=>{
    const w=6.256
    m.box(0,.061,-.384,w,7.972,.343,0x837367)
    m.box(0,.065,-.129,w,1.709,.265,wall,Skin.washed,.839)
    m.box(0,6.847,-.172,w,1.388,.326,wall,Skin.render)
    line(3,3.996,(x,i)=>inset(m,x,1.657,i===0))
    for(const s of sides){
      m.box(s*2.989,0,-.079,.293,7.309,.254,wall,Skin.render)
      m.column(2.982*s,.121,.117,.074,6.803,lead,9)
      m.detail(()=>{
        for(const y of [.276,1.582,3.991,6.358])m.column(2.982*s,y,.116,.091,.079,old,10)
        m.beam([2.982*s,.201,.117],[2.982*s,.088,.359],.074,lead,8)
        m.beam([2.982*s,6.883,.117],[2.982*s,7.088,.503],.074,lead,8)
      })
    }
    m.at(0,7.157,0,0,()=>tiledSlope(m,(t,u)=>[u*(4.748-1.248*t),.603*t+.297*t*t+.092*u**4*(1-t),1.723-1.16*t],
      [0,.24,.61,1],0x287b77,12,0x8b7862,false,'carved',true))
    m.box(0,6.804,.514,7.25,.224,1.181,0x857969,Skin.render)
    m.detail(()=>{
      m.box(0,6.786,1.092,7.425,.159,.148,cement,Skin.render)
      m.box(0,6.749,.216,6.194,.119,.423,0xa39076,Skin.render)
      line(4,5.801,x=>{
        for(const [z,y,h,d] of [[.608,6.745,.132,1.248],[.549,6.659,.094,1.092],
          [.405,6.592,.069,.808],[.329,6.532,.064,.658]])
          m.box(x,y,z,.148,h,d,limestone,Skin.render)
      })
    })
    // These lights tilt up from the top course of tiles; burying them
    // inside the flat deck makes them disappear in all but plan views.
    const a=3.107,b=3.612
    for(let j=0;j<9;j++){
      const x=j*2/9-1,u=x+2/9
      m.quad([b*x,8.088,.653],[b*u,8.088,.653],[a*u,9.126,-.215],[a*x,9.126,-.215],
        j===0||j===8?0xbaa785:0xaac8cf,Skin.skylight,1,1)
    }
    m.box(0,8.094,.417,2*b,.11,.464,cement)
    for(const s of sides){
      m.tri([b*s,8.103,.632],[a*s,9.151,-.221],[a*s,8.109,-.221],patina)
      m.beam([b*s,8.066,.643],[a*s,9.148,-.218],.131,limestone,4)
    }
    m.wall(0,8.621,-.243,2*a,.622,0x8b7d6e)
    m.box(0,9.134,-.245,2*a+.311,.146,.249,limestone)
    m.detail(()=>line(10,2,(u,i)=>m.beam([u*b,8.093,.668],[u*a,9.143,-.19],i===1||i===8?.036:.024,cement,4)))
  })
}

function terraces(m:Model,i:number){
  if(i===2){
    for(const s of sides){
      m.box(3.461*s,8.615,-3.674,4.954,.876,.402,cement,Skin.render)
      m.box(1.142*s,8.615,-4.851,.347,.876,2.574,cement,Skin.render)
      m.box(3.476*s,9.472,-3.674,5.01,.094,.461,limestone)
      m.box(1.142*s,9.472,-4.851,.414,.094,2.633,limestone)
    }
    return
  }
  if(!i)m.at(0,0,-1.812,0,()=>light(m,7.317,2.048,ledge,.517,10))
  if(i%2)for(const s of sides)m.at(2.433*s,0,-1.816,0,()=>light(m,1.917,2.256,ledge,.609,3))
  m.box(0,8.643,-4.502,11.346,.164,1.782,deck)
  m.box(0,8.789,-3.61,11.293,.044,.033,0x706455)
}

function sideFace(m:Model,w:number,win:boolean,taper:boolean,s:number){
  const e=w*.5
  const pt=(x:number,y:number,k=0):V3=>[x,y,(taper?-.26*y/8.422:0)+k]
  const face=(a:number,b:number,y:number,h:number)=>
    m.quad(pt(a,y),pt(b,y),pt(b,y+h),pt(a,y+h),wall,Skin.washed,b-a,1,.828)
  if(win){
    face(-e,-.883,0,8.413)
    face(.883,e,0,8.413)
    face(-.883,.883,6.779,1.634)
    m.at(0,0,taper?-.182:0,0,()=>inset(m,0,1.529,s>0))
  }else face(-e,e,0,8.413)
  m.box(0,-.106,-.093,w,1.871,.327,old,Skin.render,.813)
  m.box(0,1.736,-.046,w,.071,.211,limestone)
  m.at(0,0,taper?-.222:0,0,()=>coping(m,w+.053,false,win?s:0))
}

function arm(m:Model,i:number){
  const f=i===0?front:flank,b=cut-half-.232,l=f-b
  // Extend the four arms with separate sides so their windows and the
  // inner hallway are behind the stucco, not painted on a solid box.
  m.box(0,8.361,(f+b)*.5-.14,half*2-(i===0?.5:.03),ledge-8.36,l-.213,deck)
  m.at(0,0,f,0,()=>{
    if(i===0)scienceEntrance(m)
    else if(i%2){
      m.at(0,0,science.turret-flank,0,()=>stairTurret(m))
      m.wall(0,0,0,2*half,8.422,wall,Skin.washed,2*half,1,.794)
      m.box(0,-.168,-.051,2*half,1.904,.251,old,Skin.render)
      m.box(0,1.732,0,2*half,.079,.196,limestone)
    }else m.wall(0,0,0,2*half,8.61,wall,Skin.render)
    for(const s of sides){
      m.at(s*half,0,-l/2,s*Math.PI/2,()=>{
        sideFace(m,l,i!==2,!i,s)
      })
    }
    if(i!==2){
      const w=half*2+(i===0?-.409:.064)
      coping(m,w,true)
      for(const s of sides)scienceScroll(m,s,w)
    }
    terraces(m,i)
  })
}

export function scienceCore(m:Model) {
  canted(m,-1.391,21.14,21.14,10.04,5.079,wall,Skin.render)
  for(const [i,yaw] of turns.entries())m.at(0,0,0,yaw,()=>{
    arm(m,i)
    m.at(0,0,0,Math.PI/4,()=>corner(m))
  })
  m.column(0,ledge-.033,0,10.36,.072,deck,48)
  scienceDome(m)
}
