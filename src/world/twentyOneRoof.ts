import { Model, Skin } from './mesh.ts'
import { tiled } from './villaMasonry.ts'
import { shade, type V3 } from './math.ts'
import { sides } from './details.ts'
import { hw, hz, overhang, paving, eave } from './twentyOnePlan.ts'

// Slope from the two opposite views of the hips. A short ridge follows X.
const slope=.614,hip=.972
function shaft(m:Model,x:number,z:number,top:number,pot:number,rear=false){
  const w=.945,d=.569,grey=0x888583
  m.at(x,paving,z,0,()=>{
    m.box(0,9.105,0,w,top-9.242,d,grey,Skin.bond)
    m.box(0,top-.145,0,w+.07,.082,d+.077,0x928a78,Skin.granite)
    m.box(0,top-.071,0,w+.127,.071,d+.126,0xbcb2a2,Skin.stone)
    for(const s of sides){
      const u=s*.181
      m.column(u,top-.016,0,.126,pot,0xd3cfc2,14,.112,Skin.render)
      m.column(u,top+pot-.037,0,.119,.037,0xc8bdac,14)
      m.column(u,top+pot,0,.081,.005,0x3f362f,14)
    }
    m.detail(()=>{
      // A thin stepped metal flashing follows the actual slope beneath.
      const shield=(l:number,b:number,height:number,pitch:number)=>{
        const edge=(a:number,v:number,h:number):V3=>[a,height-pitch*v+h,v]
        m.quad(edge(-l,-b,0),edge(-l,b,0),edge(l,b,0),edge(l,-b,0),0x716658,Skin.metal)
        for(const s of sides){
          const u=s*(l-.052)
          m.quad(edge(u,-b,.013),edge(u,b,.013),edge(u,b,.107),edge(u,-b,.107),0x928576,Skin.metal)
          m.box(0,height-pitch*s*(b-.046),s*(b-.069),2*l-.076,.121,.022,0x817d6b,Skin.metal)
        }
      }
      if(rear)m.at(0,0,0,Math.PI,()=>shield(.535,.361,eave-paving+slope*(hz+overhang+z)+.052,slope))
      else m.at(0,0,0,-Math.PI/2,()=>shield(.351,.551,eave-paving+slope*(hw+overhang+x)/hip+.052,slope/hip))
      for(const s of sides)m.column(s*.181,top+.009,0,.146,.034,shade(grey,1.13),12,.125,Skin.render)
    })
  })
}

export function roof21(m:Model){
  tiled(m,2*hw,2*hz,eave,0x985640,overhang,true,slope,hip)
  shaft(m,-4.265,-.34,11.595,.767)
  // In the west view the two smaller white rims rise beyond the left
  // hip. The north stack below is hidden, its depth estimated from scale.
  shaft(m,2.161,-3.518,11.15,.715,true)
}
