import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

// The two night views look in opposite directions along the curved
// curtain wall. The counter and stools are inside the seam clamps.
// Model only the first row. The opaque backdrop lives behind the seats.
const steel=0x495153,wood=0x9f673e,black=0x313635
function stool(m:Model,x:number){
  m.column(x,.697,-.974,.18,.041,0x4b3e31,10,.182)
  for(const s of sides){
    for(const t of sides){
      m.beam([x+s*.135,.028,-.974+t*.135],[x+s*.092,.698,-.974+t*.092],.021,wood,4)
    }
    m.beam([x-.121,.263,-.974+s*.12],[x+.121,.263,-.974+s*.12],.013,wood,4)
    m.beam([x+s*.12,.263,-1.095],[x+s*.12,.263,-.853],.013,wood,4)
  }
}

function seam(m:Model,x:number){
  m.wall(x,.073,.018,.019,2.903,0x2b3134,Skin.metal)
  m.wall(x+.011,.078,.02,.009,2.883,0xc7ccbb)
  for(const y of [.195,2.165])for(const d of sides){
    const u=x+.093*d
    m.beam([x,y,-.009],[u,y+.079,-.009],.012,steel,4)
    m.beam([u,y+.079,-.023],[u,y+.079,.045],.029,black,7)
    if(y>1){
      m.beam([x,y,-.009],[u,y-.079,-.009],.012,steel,4)
      m.beam([u,y-.079,-.023],[u,y-.079,.045],.029,black,7)
    }
  }
}

export function diningWindow(m:Model,w:number,n:number,j:number,last:number){
  // Extend the inner surfaces past the mitres. Keep the line of the
  // sill precisely on the surveyed polygon so the walking limit agrees.
  m.wall(0,.014,-2.727,w+.866,3.138,0x46504c,Skin.glass,n,1)
  m.slab(0,.026,-1.403,w+.627,2.832,0xc5ad90,Skin.terrazzo)
  m.slab(0,2.965,-1.409,w+.544,2.831,0xd1bc98,Skin.panel)
  m.box(0,.011,.019,w+.019,.118,.074,black,Skin.metal)
  m.box(0,2.149,.016,w+.003,.026,.035,steel,Skin.metal)
  m.box(0,2.899,.003,w+.009,.082,.091,black,Skin.metal)
  // Break both the stools and the top at the entrance, so the row
  // does not continue behind the two doors.
  const leave=j===last-1?2.456:j===last?-2.456:0
  const span=w-Math.abs(leave)
  m.box(leave/2,1.011,-.376,span+.064,.082,.528,0x82492b,Skin.decking)
  m.box(leave/2,.954,-.172,span+.014,.061,.073,black)
  m.box(0,.831,-.037,w+.009,.049,.05,0xa5b0ac,Skin.metal)
  m.box(0,.073,-2.092,.694,2.9,.656,0xe1dac4,Skin.render)
  m.detail(()=>{
    m.box(0,2.869,-1.051,w,.057,.068,0xfff5d3)
    m.box(0,1.024,-1.967,w+.008,.064,.481,wood)
    m.wall(0,1.127,-2.671,w,.125,0xa4916b)
    for(let i=0;i<n;i++){
      const x=-w/2+w*i/n
      seam(m,x)
      m.box(x,2.857,.761,.082,.149,1.446,0xc6b79f)
      if(i%2===0&&Math.abs(x-leave/2)<span/2+.001){
        m.column(x,.059,-.061,.037,2.819,0x919892,6,.037,Skin.metal)
        m.box(x,.029,-.369,.073,.997,.086,black,Skin.metal)
        m.box(x,.036,-.369,.192,.029,.527,black,Skin.metal)
      }
    }
    line(Math.round(w/.791),w,x=>{
      // No stools across the entrance, where the two facets meet.
      if((j!==last-1||x>-w/2+2.46)&&(j!==last||x<w/2-2.46))stool(m,x)
    })
    line(Math.round(w/.239),w,x=>{
      m.box(x,2.843,-.492,.047,.074,1.017,0xbca783)
      m.box(x,2.865,.089,.049,.124,.186,0xf6e8d0)
    })
  })
  if(j===1||j===last){
    const side=j===1?1:-1
    m.box(side*(w/2-.038),.023,-1.296,.105,3.012,2.875,0xded9c9,Skin.render)
  }
}
