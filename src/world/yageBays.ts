import { line, sides } from './details.ts'
import { Model, Skin } from './mesh.ts'
import { sash } from './yageEntry.ts'

const wall=0xded2bf,cap=0xcac2b3,pale=0xe2d8c8
// Front of the granite relative to the opening. All three levels
// share a recessed back plane. Only the upper lights have cut corners.
export const reveal=.213
function block(m:Model,x:number,w:number,y0:number,y1:number,z=0){
  m.box(x,y0,(z-reveal)/2,w,y1-y0,z+reveal,wall,Skin.granite,.868)
}
function windowFrame(m:Model,x:number,y:number,w:number,h:number,angle=0){
  sash(m,x,y,-.169,w,h,angle)
  m.detail(()=>{
    m.box(x,y-.061,-.036,w+.082,.063,.264,cap,Skin.granite)
    m.box(x,y+h-.033,-.123,w,.046,.077,0x464343)
    for(const s of sides)m.box(x+s*(w/2-.024),y,-.107,.051,h,.058,0x534e4b)
  })
}

function upper(m:Model,x:number,pitch:number){
  const a=.813,b=9.269,y=10.908,h=y-b,k=.278
  m.at(x,0,0,0,()=>{
    windowFrame(m,0,b,a*2,h)
    block(m,0,pitch,9.071,b,.041)
    block(m,0,pitch,y,11.794,.041)
    // Two solid chamfered returns meet a short horizontal lintel.
    for(const s of sides){
      const w=pitch/2-a,u=a-k
      block(m,s*(a+w/2),w,b,y,.041)
      const l=s>0?u:-a,r=s>0?a:-u
      const f=.041,z=-.183
      if(s>0){
        m.tri([l,y,f],[r,y-k,f],[r,y,f],wall,Skin.granite)
        m.quad([l,y,z],[r,y-k,z],[r,y-k,f],[l,y,f],cap,Skin.granite)
      }else{
        m.tri([l,y-k,f],[r,y,f],[l,y,f],wall,Skin.granite)
        m.quad([l,y-k,z],[r,y,z],[r,y,f],[l,y-k,f],cap,Skin.granite)
      }
      m.detail(()=>{
        m.beam([s*a,y-k,-.089],[s*u,y,-.089],.039,0x464444,4)
        m.beam([s*a,y-k,.043],[s*u,y,.043],.026,cap,5)
      })
    }
  })
}

export function wingFront(m:Model,w:number){
  const pitch=2.269,width=1.242
  for(const s of sides){
    const blank=w/2-2*pitch
    block(m,s*(w/2-blank/2),blank,1.487,11.794)
    const x=(w/2-1.027)*s
    m.box(x,-.051,.083,2.081,2.193,.367,0xbbb4a1,Skin.washed)
    m.box(x,2.061,.1,2.146,.118,.31,cap,Skin.granite)
  }
  line(4,3*pitch,x=>{
    for(const s of sides)block(m,x+s*(width+pitch)*.25,(pitch-width)/2,1.623,9.095)
    block(m,x,width,1.571,1.756)
    block(m,x,width,3.708,5.34)
    block(m,x,width,7.373,9.095)
    windowFrame(m,x,1.756,width,1.952)
    windowFrame(m,x,5.34,width,2.033)
    upper(m,x,pitch)
  })
  line(5,pitch*4,u=>m.box(u,1.602,.059,.419,7.514,.244,pale,Skin.granite))
  m.box(0,8.942,.072,pitch*4+.485,.224,.41,cap,Skin.granite)
  m.box(0,10.908,.091,pitch*4+.475,.159,.339,pale,Skin.granite)
}

export function linkFront(m:Model,w:number,front:boolean){
  const pitch=w/5,width=1.246
  line(5,4*pitch,(x,i)=>{
    for(const s of sides)block(m,x+s*(width+pitch)*.25,(pitch-width)/2,1.676,11.813)
    block(m,x,width,1.634,1.879)
    block(m,x,width,3.813,5.353)
    block(m,x,width,7.41,8.926)
    block(m,x,width,10.952,11.813)
    windowFrame(m,x,1.879,width,1.934)
    windowFrame(m,x,5.353,width,2.057)
    windowFrame(m,x,8.926,width,2.026,(i===1||i===3)&&front?.741:0)
  })
  line(4,3*pitch,u=>m.box(u,1.736,.079,.229,9.92,.214,pale,Skin.granite))
}
