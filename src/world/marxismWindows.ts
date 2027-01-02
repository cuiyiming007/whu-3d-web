import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { piercedFace } from './villaMasonry.ts'

export const wallDepth=.269,paint=0xf3ebdb
export const plaster=0xf2e7cf
export type Light=[number,number,number,number,number?]

export function row(lights:Light[],x:number,width:number,first=0,end=3){
  for(let floor=first;floor<end;floor++){
    const upper=floor===3
    lights.push([x,1.23+3.886*floor,upper?1.596:width,upper?2.103:2.142])
  }
}

// The steel windows on the long wall sit inside the plaster, with a
// separate sill and two tall lights below the horizontal transom.
export function facade(m:Model,w:number,h:number,lights:Light[],vents:Light[]=[]){
  piercedFace(m,-w/2,w/2,h,plaster,lights.concat(vents),undefined,Skin.render)
  for(const [x,y,a,b,curtain] of lights)m.at(x,y,0,0,()=>{
    const r=a/2,g=curtain===undefined?-.162:-.211
    for(const s of sides){
      const u=r*s
      m.quad([u,0,0],[u,0,g],[u,b,g],[u,b,0],0xd2c3a9,Skin.lime)
    }
    m.quad([-r,b,0],[r,b,0],[r,b,g],[-r,b,g],0x897969)
    m.quad([-r,0,g],[r,0,g],[r,0,0],[-r,0,0],0xc6bda8)
    m.wall(0,0,g,a,b,0x483e34)
    const transom=b-.542
    m.wall(0,.046,g+.009,a-.082,b-.093,0x384d5a,Skin.glass,2,1,.873)
    m.wall(0,.009,g+.037,.071,b-.017,paint)
    m.wall(0,transom,g+.046,a,.079,paint)
    m.detail(()=>{
      m.box(0,-.052,-.062,a+.116,.061,.268,0xe4d9bf)
      for(const s of sides)m.wall(s*(r-.032),.013,g+.054,.049,b-.021,0x9c9684)
    })
    if(curtain===undefined)return
    // Lower curtains pull to one side. The transom remains visible in
    // front of the folded fabric. A fine grille sits outside the glass.
    const fold=a*Math.abs(curtain)
    const cream=y>8?0xd7cfb5:0xc9b595
    m.wall(Math.sign(curtain)*(a-fold-.05)/2,.047,g+.022,fold,b-.092,cream,Skin.grille,4,1)
    m.wall(0,transom+.016,g+.026,a-.071,b-transom-.097,cream,Skin.grille,6,1,.88)
    m.detail(()=>{
      line(13,a-.081,u=>m.wall(u,.019,-.035,.013,b-.038,0x675f53))
      for(let i=1;i<=5;i++)m.wall(0,i*b/6,-.028,a,.016,0x756d5f)
      m.box(0,b-.036,-.043,a,.047,.076,0x625749)
    })
  })
}
