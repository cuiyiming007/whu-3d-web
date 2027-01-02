import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { first } from './villaMasonry.ts'

export function porchPots(m:Model,w:number,y=first+1.05,count=6){
  m.detail(()=>line(count,w-(count===3?3.681:2.327),(u,i)=>{
    const stone=count===5&&i===3
    const pot=count===3?i===1?0xbb6045:0xe4d5bf:stone?0xf4eee0:0x527982
    m.column(u,y,-.094,.079,.163,pot,9,.115)
    if(count===5&&!stone)m.column(u,y+.067,-.094,.098,.052,0xd4d8cd,9,.107)
    m.column(u,y+.151,-.094,.126,.036,count===5?pot:0xd7c59f,9)
    m.column(u,y+.187,-.094,.099,.005,0x554534,7)
    for(let j=0;j<4;j++){
      const l=j*3.817+i*.41,x=u+.135*Math.cos(l),z=-.088+.16*Math.sin(l)
      const h=y+.196+.117*Math.sin(l*3.2+i*.65)
      m.beam([u,y+.157,-.094],[x,h,z],.018,0x596334,4)
      m.ellipsoid(x,h,z,.097,.054,.081,0x718144,6,4,false,Skin.foliage)
    }
    if(i===4)return
    const h=y+.368+.051*Math.sin(i*7.247)
    m.column(u,y+.176,-.072,.017,h-y-.181,0x506c3d,5)
    for(const s of sides)m.ellipsoid(u+.047*s,h,-.066+.039*s,.064,.051,.06,
      i%2===1?0xdfc490:0xb26d54,5,3)
  }))
}
