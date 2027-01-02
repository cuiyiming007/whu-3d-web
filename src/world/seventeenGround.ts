import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { base, first, belt, west, half, front, wall } from './seventeenPlan.ts'
import { rear } from './seventeenCourt.ts'

const trim=0xdfdcd3,stone=0x9d9891

/** Walk up alongside the retaining wall, turn right and double back
 * behind the masonry parapet. The rail ends at the top of the flight. */
function stair(m:Model,brick:number){
  const {x,front:foot,stop,w,back,right,turn}=west
  const left=x-w/2,rise=first-base,run=foot-stop,dy=rise/17,dz=run/17
  const paving=(l:number,r:number,b:number,f:number,y:number)=>{
    const u=(l+r)/2,z=(b+f)/2
    m.box(u,-2.813,z,r-l,y+2.69,f-b,brick,Skin.bond)
    m.box(u,y-.129,z,r-l,.129,f-b,stone,Skin.paving)
  }
  paving(-8.42,half+.942,wall-.068,front+3.991,base)
  paving(left-.75,-half,back,wall-.068,base)
  paving(left,-half,back,stop,first)
  paving(right,-half,stop,turn,first)
  for(let i=0;i<17;i++){
    const y=base+(i+1)*dy,z=foot-(i+.5)*dz
    m.box(x,base-.106,z,w-.041,y-base+.011,dz+.004,0x716453,Skin.stone)
    m.box(x,y-.113,z,w,.113,dz+.002,0x95826b,Skin.stone)
    m.box(right+.026,base-.02,z,.179,y-base+.062,dz+.012,brick,Skin.bond)
  }
  for(const i of sides){
    const u=x+i*(w/2-.049)
    const col=0xc4c7c4
    const top=foot-.017
    const bottom=stop
    const y=(z:number)=>base+(foot-z)*rise/run
    for(const h of [.535,.954])m.beam([u,y(bottom)+h,bottom],[u,y(top)+h,top],.032,col,6)
    for(let j=0;j<=5;j++){
      const z=bottom+(top-bottom)*j/5
      m.column(u,y(z)-.044,z,.024,.998,col,6)
    }
  }
  const z=(turn+stop)*.5,v=(right-half)*.5
  m.box(right,base,z,.179,belt-base-.075,turn-stop,brick,Skin.bond)
  m.box(right,belt-.135,z,.247,.135,turn-stop+.052,trim)
  m.box(v,base,turn,-half-right,belt-base-.048,.179,brick,Skin.bond)
  m.box(v,belt-.135,turn,-half-right+.124,.135,.241,trim)
  for(let i=0;i<2;i++){
    const y=base+i*.278
    m.box(v,y,turn,-half-right+.102,.274,.219,0xb2aca5,Skin.stone)
    const u=right-.121,top=y+rise
    m.quad([u,y,foot],[u,top,stop],[u,top+.271,stop],[u,y+.271,foot],0xb2aca5,Skin.stone)
    m.quad([u,y+.271,foot],[u,top+.271,stop],[right,top+.271,stop],[right,y+.271,foot],0xc5bcb3)
    m.box(right+.694,y,turn+.09,1.616,.271,.06,0xb2aca5,Skin.stone)
  }
  const outer=left+.049
  // Ground against the outer stringer. Ivy hides the stepped footings.
  for(let i=0;i<8;i++){
    const z=foot-(i+.5)*run/8,h=base+(i+.19)*rise/8
    m.ellipsoid(left-.751,h-.281,z,.873,.482,.863,i%2?0x667441:0x72844c,7,4,false,Skin.foliage)
  }
  for(const h of [.495,.937]){
    m.beam([outer,first+h,stop],[outer,first+h,back],.031,trim)
    m.beam([outer,first+h,back],[-half,first+h,back],.031,trim)
  }
  for(const d of [stop,back])m.column(outer,first,d,.026,.942,trim,6)
  line(4,-half-outer,u=>m.column((outer-half)*.5+u,first,back,.026,.942,trim,6))
}

export function grounds17(m:Model,brick:number,tile:number){
  stair(m,brick)
  rear(m,brick,tile)
}
