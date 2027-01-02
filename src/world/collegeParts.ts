import { line, sides, stairs } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { shade, type V2 } from './math.ts'
import { doors, type College, type EntranceId } from './collegeSites.ts'
import type { CampusData } from './terrain.ts'
import { visitor } from './grounds.ts'

export const chalk=0xece7dc, warm=0xdecfb5, trim=0xd4c9b6, limestone=0xc9c3b6
export const eave=0x427a79, jade=0x275d5d, blue=0x40646f, dark=0x384d51
export const gold='#f7e0a4'

type Facade={
  floors:number, pitch?:number, bay?:number, material?:number, stone?:number,
  cap?:number, fins?:number, plinth?:number, parapet?:number, glazing?:number
}
export type Context={ m:Model,site:College,data:CampusData }

/** Extrude a mapped footprint around its actual light wells. Window grids are
 * shaded at every distance. Near the building the projecting masonry has depth. */
export function floorplate(m:Model,plan:V2[],holes:V2[][],style:Facade) {
  const {floors,pitch=3.86,bay=3.3,material=chalk,stone=trim,cap=limestone,
    fins=2,plinth=.82,parapet=.8,glazing=Skin.academic}=style
  const top=plinth+floors*pitch
  for(const [index,ring] of [plan,...holes].entries()) {
    const area=ring.reduce((sum,[x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length]
      return sum+x*b-z*a
    },0)
    const outline=(area>0)===(index===0)?ring.slice().reverse():ring
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length]
      const width=Math.hypot(a-x,b-z)
      if(width<.05)continue
      const n=Math.max(1,Math.round(width/bay))
      m.at((x+a)/2,0,(z+b)/2,Math.atan2(z-b,a-x),()=>{
        m.wall(0,-1.85,0,width,plinth+1.85,shade(stone,.87),Skin.stone)
        m.wall(0,plinth,0,width,top-plinth,material,width<1.46?Skin.stone:glazing,n,floors,.76)
        m.wall(0,top,0,width,parapet,stone,Skin.stone)
        m.box(0,top+parapet-.155,.088,width+.23,.169,.41,cap)
        if(width<2.01)return
        m.detail(()=>{
          m.box(0,plinth-.081,.04,width,.14,.265,stone)
          for(let j=1;j<=floors;j++){
            const y=plinth+pitch*j
            m.box(0,y-.165,.061,width,.164,.284,stone)
          }
          if(fins>0){
            for(let k=0;k<=n;k+=fins){
              const u=width*(k/n-.5)
              m.box(u,plinth,.107,.296,top-plinth+.15,.343,stone,Skin.stone)
            }
          }
        })
      })
    }
  }
  m.polygon(plan,top+parapet,cap,Skin.paving,holes)
  return top+parapet
}

export function mapped({m,site,data}:Context,style:Facade,index=0,upper?:(p:V2)=>boolean) {
  const id=site.blocks[index]
  const local=(ring:V2[])=>ring.map(p=>site.local(...p))
  const outline=data.buildings.find(([key])=>key===id)![2]
  const plan=local(outline)
  return floorplate(m,upper?plan.filter(upper):plan,(data.courts[id]??[]).map(local),style)
}

/** Wings at different heights share a footprint but have separate eaves. */
export function wing(m:Model,l:number,r:number,b:number,f:number,style:Facade) {
  return floorplate(m,[[l,f],[r,f],[r,b],[l,b]],[],style)
}

export function hip(m:Model,x:number,y:number,z:number,w:number,d:number,h:number,col=eave) {
  const wide=w>=d
  m.at(x,y,z,wide?0:Math.PI*.5,()=>{
    const a=Math.max(w,d)/2+.76,b=Math.min(w,d)/2+.76,k=Math.max(.23,a-b*.84)
    m.box(0,-.23,0,a*2,.36,b*2,shade(col,.68))
    m.box(0,.109,0,a*2+.06,.104,b*2+.06,shade(col,1.13))
    for(const s of sides){
      m.quad([-s*a,.2,s*b],[s*a,.2,s*b],[s*k,h,0],[-s*k,h,0],col,Skin.roof,2*a,b)
      m.tri([s*a,.2,s*b],[s*a,.2,-s*b],[s*k,h,0],shade(col,.96))
      for(const q of sides)m.beam([s*a,.22,q*b],[s*k,h,0],.113,shade(col,1.15),5)
    }
    m.beam([-k,h,0],[k,h,0],.155,shade(col,1.11),6)
  })
}

export function skylight(m:Model,x:number,y:number,z:number,w:number,d:number){
  m.at(x,y,z,0,()=>{
    m.box(0,0,0,w+.45,.4,d+.45,0x788480)
    for(const s of sides){
      const ridge=1.84
      m.quad([-w*.5,.41,s*d*.5],[w*.5,.41,s*d*.5],[w*.5,ridge,0],[-w*.5,ridge,0],
        0x749398,Skin.curtain,Math.round(w/1.74),6)
      m.tri([s*w*.5,.41,d*.5],[s*w*.5,.41,-d*.5],[s*w*.5,ridge,0],blue)
      line(11,w,u=>m.beam([u,.41,s*d*.5],[u,ridge,0],.067,0x899c95,4))
    }
  })
}

export function crown(m:Model,x:number,y:number,z:number,w:number,d:number,h=2.56,col=trim) {
  m.box(x,y,z,w,h,d,col,Skin.stone)
  m.box(x,y+h,z,w+.43,.27,d+.42,shade(col,.78))
  m.wall(x,y+h*.22,z+d/2+.02,w*.76,h*.54,0x677678,Skin.grille,Math.round(w*1.4),1)
}

/** Freestanding concrete frames around a portico or a curtain wall. */
export function portalFrame(m:Model,x:number,y:number,z:number,w:number,h:number,t:number,d:number,c=chalk) {
  for(const side of sides)m.box(x+side*(w-t)/2,y,z,t,h,d,c,Skin.stone,.84)
  m.box(x,y+h-t,z,w,t,d,c,Skin.stone)
}

export function windowWall(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,rows:number,col=blue) {
  m.wall(x,y,z,w,h,col,Skin.curtain,n,rows,.75)
  line(n+1,w,u=>m.box(x+u,y,z+.066,.116,h,.177,0x82908b))
  for(let i=0;i<=rows;i++)m.box(x,y+h*i/rows-.048,z+.06,w,.12,.173,0x778582)
}

export function entrance(m:Model,id:EntranceId,label:string,decor?:(w:number,h:number)=>void,
  opts:{labelW?:number,canopy?:number,ink?:string,face?:number}={}) {
  const door=doors[id],frame=door.localFrame
  const {width:w,rise,run,glass,landing,front}=door
  const h=rise+.087
  const {labelW=w*.9,canopy=3.47,face=jade,ink=gold}=opts
  m.at(frame.x,0,frame.z,frame.yaw,()=>{
    m.box(0,-.21,(landing-2)*.5,w,h+.21,landing+2,trim,Skin.stone)
    stairs(m,0,.087,front,w,rise,run,Math.ceil(rise/.154),false,0)
    m.box(0,h,(glass-2)*.5,w*.856,3.39,glass+1.95,dark)
    const n=2*Math.max(2,Math.round(w/3.01)),span=w*.781
    windowWall(m,0,h+.04,glass,span,3.33,n,1,0x55777a)
    m.detail(()=>{
      line(n/2,span*(1-2/n),x=>{
        for(const s of sides)m.box(x+.109*s,h+.9,glass+.16,.043,.84,.071,0xd8c5a1)
      })
    })
    if(decor)decor(w,h)
    m.box(0,h+3.37,canopy*.5-.02,w+.43,.24,canopy+.54,shade(face,.85))
    m.box(0,h+3.61,canopy+.113,Math.max(w+.26,labelW+.51),1.16,.27,face)
    m.box(0,h+4.71,canopy+.11,Math.max(w+.52,labelW+.75),.16,.54,trim)
    m.label(0,h+4.14,canopy+.278,labelW,1.12,label,ink,'transparent')
    visitor(m,w*.32,.098,front+1.16,.67,0x335857)
    if(w>10.7)visitor(m,-w*.28,.098,front+1.53,3.24,0x93544a)
  })
}
