import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'

const glass=0x405559,bar=0xc7d4d3,hot=0xe0e3dc
type Glazing='porch'|'recess'|'pleat'|'end'|'screen'|'upper'

// Positive local z always faces the street or court. The pleated bays
// are actual folded sheets, including the triangular soffit at the foot.
export function glazing(m:Model,x:number,z:number,u:number,v:number,
    y:number,top:number,floors:number,kind:Glazing='porch'){
  const w=Math.hypot(u-x,v-z),h=top-y,p=h/floors
  m.at((x+u)*.5,y,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
    if(kind==='pleat'||kind==='upper')return folded(m,w,h,floors,kind==='upper')
    const behind=kind==='recess',side=kind==='end',roof=kind==='screen'
    const n=Math.max(2,Math.round(w/(roof?1.332:side?1.161:1.624)))
    m.wall(0,0,0,w,h,behind?0x38585e:side?0x648187:roof?0x889b9f:glass,Skin.curtain,n,floors,.744)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      m.wall(x,0,.064,side?.092:.118,h,side?hot:bar,Skin.metal)
      if(i<n&&side&&i%4===2){
        for(let k=0;k<floors;k++)
          m.wall(x+w/(2*n),p*k+p*.419,.054,w/n*.797,p*.234,0x304353,Skin.glass,1,1)
      }
    }
    for(let j=1;j<floors;j++)
      m.wall(0,p*j-.079,.023,w,.167,behind?0x91a6a8:0xafc1c2,Skin.metal)
    m.box(0,h-.211,.044,w+.053,.233,.197,hot,Skin.panel)
    m.detail(()=>{
      for(let i=0;i<=n;i+=roof?1:2)
        m.box(w*(i/n-.5),0,.121,.065,h,.203,bar,Skin.metal)
    })
  })
}

function folded(m:Model,w:number,h:number,levels:number,upper:boolean){
  const n=Math.round(w/(upper?1.763:1.831)),d=w/n,p=h/levels
  const accent=upper?0x597179:0x485d62
  for(let i=0;i<n;i++){
    const a=-w/2+d*i,b=a+d
    const depth=upper?.297:.558
    const col=shade(accent,i%3===1?1.079:i%3===2?.952:1)
    m.quad([a,0,0],[b,0,depth],[b,h,depth],[a,h,0],col,Skin.curtain,2,levels,.883)
    m.quad([b,0,depth],[b,0,0],[b,h,0],[b,h,depth],0x537178,Skin.curtain,1,levels)
    m.tri([a,0,0],[b,0,0],[b,0,depth],0xb4b8b1,Skin.panel)
    m.tri([a,h,0],[b,h,depth],[b,h,0],bar,Skin.metal)
    m.wall(b,0,depth+.023,.108,h,bar,Skin.metal)
    const width=Math.hypot(d,depth)
    m.at((a+b)*.5,0,depth*.5,-Math.atan2(depth,d),()=>{
      for(let j=0;j<levels;j++){
        m.wall(0,p*j+.013,.028,width,.113,bar,Skin.metal)
        if(upper?i%2===0&&j<levels-1:i%4===1){
          const y=p*(j+.388)
          m.wall(0,y,.046,width*.592,.927,0x9badaf,Skin.panel)
          m.wall(0,y+.059,.068,width*.546,.805,0x30464d,Skin.glass,1,1)
          m.detail(()=>m.quad([-width*.278,y+.888,.072],[width*.278,y+.888,.072],
            [width*.278,y+.673,.32],[-width*.278,y+.673,.32],0x536465,Skin.metal))
        }
      }
      m.wall(0,h-.119,.028,width,.117,hot,Skin.metal)
    })
  }
}
