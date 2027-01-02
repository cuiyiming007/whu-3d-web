import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { outer,join,cross,tail,floor,end,face,top } from './songyuanStadiumPlan.ts'

const pale=0xe8e5d9,edge=0xcac9be,pane=0x403937,metal=0xbecdd4
const high=top+3.101,span=cross-tail,center=(cross+tail)/2

/** The strip across the middle is a taller volume with three narrow
 * recessed windows on each end. Its ridge runs east to west. */
function clerestory(m:Model){
  const w=join-.437,h=high-floor
  m.box(0,floor,center,w*2,h,span,pale,Skin.smallSlip)
  for(const s of sides){
    m.at(s*w,0,center,s*Math.PI/2,()=>{
      m.wall(0,floor+.462,.028,span-.438,h-1.718,pane,Skin.glass,4,13)
      const pitch=3.324,gap=1.081
      for(const u of [-1.5,-.5,.5,1.5]){
        const border=Math.abs(u)>1
        const dx=border?(span/2-2*pitch)/2:0
        const x=u*pitch+Math.sign(u)*dx,w=pitch-(border?gap/2:gap)+dx*2
        m.box(x,floor,.186,w,h+.068,.497,pale,Skin.smallSlip)
        m.box(x,high+.047,.193,w+.022,.116,.531,edge)
      }
      m.box(0,high-1.414,.107,span,.979,.218,pale,Skin.smallSlip)
      line(3,2*pitch,x=>{
        m.wall(x,floor+.573,.071,gap,high-floor-1.955,pane,Skin.glass,1,13)
        m.detail(()=>line(14,h-1.955,y=>m.wall(x,floor+h/2-.391+y,.104,gap,.071,0x372c24)))
      })
      m.tri([-span/2,high,.201],[span/2,high,.201],[0,high+1.028,.201],edge,Skin.smallSlip)
    })
    m.at(0,0,center,s>0?0:Math.PI,()=>{
      const z=span/2+.164
      m.quad([-join,high,z],[join,high,z],[join,high+1.028,0],[-join,high+1.028,0],0x93acbc,Skin.standingSeam,2*join,z)
      m.box(0,high-.113,z,join*2+.096,.174,.231,edge,Skin.metal)
      // The lower roof meets the high band below its eaves.
      m.box(0,top+1.32,z-.113,2*join-.601,.579,.246,0xa8b1b2,Skin.panel)
      line(9,2*join-2.271,x=>m.box(x,top+.396,z-.102,.237,2.347,.332,edge,Skin.metal))
    })
  }
  m.box(0,high+.979,center,2*join+.127,.126,.311,0x758fa3,Skin.metal)
}

export function stadiumRoof(m:Model){
  for(const [l,r] of [[end,tail],[cross,face]]){
    const h=top-.031,d=r-l
    m.box(0,h-.383,(l+r)/2,outer*2-.312,.389,d,edge)
    m.slab(0,h+.063,(l+r)/2,2*outer-.271,d,metal,Skin.standingSeam)
    for(const s of sides){
      m.box(s*(outer-.187),h-.135,(l+r)/2,.389,.355,d,pale,Skin.smallSlip)
      m.box(s*(outer-.188),h+.207,(l+r)/2,.413,.09,d+.135,edge,Skin.metal)
    }
  }
  clerestory(m)
}
