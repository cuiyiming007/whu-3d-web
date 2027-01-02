import { Model, Skin } from './mesh.ts'
import { borderBeds, specimenEntry, specimenFoot, specimenLevel } from './specimenPlan.ts'

const {left,right,ramp,landing,count,tread,rise}=specimenEntry
const foot=specimenFoot,level=specimenLevel

export function specimenSteps(m:Model) {
  m.box((ramp+right)*.5,-.213,landing/2,right-ramp,level+.213,landing,0xb1acaa,Skin.granite)
  // The joints change position from one course to the next. Return the
  // polished lip over the vertical face, leaving a thin recessed shadow.
  for(let i=0;i<count;i++){
    const z=foot-i*tread,y=.087+i*rise/count,h=rise/count
    const col=[0xbebbb5,0xbcbaba,0xb8b7b0,0xc1bdb9,0xbcb8b5][i]
    m.platform((right+left)/2,i?y:0,z-tread/2,right-left,i?h:h+y,tread,col,Skin.granite,0xd2d0c9,Skin.granite,.79)
    m.detail(()=>{
      m.wall((left+right)/2,y+h-.052,z+.003,right-left,.031,0x716c68)
      for(let j=0;j<=8;j++){
        const u=(v:number)=>left+Math.min(1,Math.max(0,(v-(i%2?.7:.34))/8))*(right-left)
        const l=u(j),r=u(j+1),c=(l+r)/2
        m.box(c,y+h-.028,z+.012,r-l-.004,.028,.029,j%3?0xd3d1cf:0xc5c5c8)
        if(j){
          m.wall(l,y,z+.008,.009,h-.018,0x918b83)
          m.slab(l,y+h+.002,z-tread/2,.007,tread,0xada698)
        }
      }
    })
  }
  m.quad([ramp,.087,foot],[left,.087,foot],[left,level,landing],[ramp,level,landing],
    0xaaa599,Skin.granite,left-ramp,foot-landing)
  m.tri([left,.087,foot],[left,.087,landing],[left,level,landing],0xa59e91)
  for(const {left:l,right:r} of borderBeds){
    const w=r-l,x=(r+l)*.5
    m.platform(x,-.345,foot/2,w,1.287,foot,0xada291,Skin.render,0x68553e,Skin.lawn,.78)
    m.box(x,.928,foot-.156,w,.154,.387,0xd0cabb,Skin.granite)
    for(const u of [l+.167,r-.167])m.box(u,.928,(foot-.369)/2,.334,.154,foot-.369,0xcac5bb,Skin.granite)
    m.detail(()=>{
      for(let j=0;j<9;j++)m.ellipsoid(l+.63+j*(w-1.26)/8,.956,foot-.641+.088*Math.sin(j),.411,
        .128+.049*Math.cos(j),.284,j%2?0x536933:0x60763e,5,3,true)
    })
  }
}
