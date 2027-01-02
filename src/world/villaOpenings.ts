import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { shade, type V2 } from './math.ts'
import { piercedFace } from './villaMasonry.ts'
import { panelLeaf } from './villaBays.ts'
import { lime, ochre } from './villaJoinery.ts'
import { reveal } from './upperMasonry.ts'

export interface Light {
  x:number, y:number, w:number, h:number, leaves?:number, transom?:number
  opening?:number, bars?:number, handle?:boolean, grille?:boolean, crossbars?:boolean, endsOpen?:boolean, surround?:boolean
}

/** The returns and lintels on the three lower cottages have a different
 * finish from the later steel windows set into the upper houses. */
export function villaOpenings(m:Model,l:number,r:number,top:number,brick:number,bays:Light[],trim=ochre,shape?:readonly V2[]){
  piercedFace(m,l,r,top,brick,bays.map(p=>[p.x,p.y,p.w,p.h]),shape)
  const light=trim===lime,red=light?0x544b43:0x862628
  for(const {x,y,w,h,leaves=2,transom=.372,opening=0,bars=0,handle,grille,crossbars,endsOpen,surround} of bays)m.at(x,y,0,0,()=>{
    const d=leaves ? .165 : .226
    reveal(m,w,h,d,brick)
    m.box(0,h,-.018,w+(light?.234:.392),light?.12:.193,.172,trim,Skin.render)
    if(!leaves){
      panelLeaf(m,0,0,w,h,light?0x443631:0x712d22,handle)
      return
    }
    m.box(0,-.133,.007,w+.197,.133,.229,trim,Skin.render)
    if(light||surround)for(const s of sides){
      const a=light?.118:.077
      m.box(s*(w+a-.005)/2,-.031,-.021,a,h+.037,light?.189:.127,trim,Skin.render)
    }
    const a=(w-.106)/leaves,t=h-transom-.052
    m.wall(0,.005,-d,w,h-.006,0x342826)
    m.wall(0,.035,-d+.018,w-.048,h-.067,red)
    if(transom)m.wall(0,t+.073,-d+.036,w-.131,transom-.095,0x394750,Skin.glass,1,1,.9)
    m.box(0,t,-.106,w-.03,.068,.064,red)
    for(let i=0;i<leaves;i++){
      const u=(i-(leaves-1)/2)*a
      const open=endsOpen?i===0||i===leaves-1:Math.abs(opening)===i+1
      m.wall(u,.061,-.104,a-.056,t-.061,open?0x252c2e:0x3f4e54,open?Skin.plain:Skin.glass,1,1,.81)
      if(!open)continue
      const s=endsOpen?(i===0?-1:1):(opening>0?1:-1)
      m.at(u+s*(a/2-.019),.061,-.085,s*1.021,()=>{
        for(const j of [0,t-.116])m.box(-s*a/2,j,0,a,.055,.051,red)
        for(const k of [0,1])m.box(-s*(.024+k*(a-.048)),0,0,.048,t-.06,.052,red)
        m.wall(-s*a/2,.055,.008,a-.08,t-.152,0x55646b,Skin.glass,1,1,.48)
        m.at(0,0,-.004,Math.PI,()=>m.wall(s*a/2,.055,.003,a-.08,t-.152,0x46565d,Skin.glass,1,1,.47))
      })
    }
    m.detail(()=>{
      if(grille){
        const n=Math.ceil(w/.092)
        for(let i=0;i<n;i++)m.box((i-(n-1)/2)*(w-.087)/n,0,-.016,.014,h,.021,0x3b3530)
        for(const t of [.238,.647,.771])m.box(0,h*t,-.009,w,.027,.032,0x342f2c)
      }
      if(crossbars)for(const s of sides)for(const r of [.332,.609])
        m.box(s*(leaves-1)*a/2,t*r,-.093,a-.03,.028,.044,red)
      for(let i=1;i<leaves;i++)m.box((i-leaves*.5)*a,0,-.081,.065,t,.052,shade(red,1.121))
      for(let i=0;i<bars;i++)m.box(0,.048+(t-.071)*(i+1)/(bars+1),-.037,w,.027,.027,red)
    })
  })
}
