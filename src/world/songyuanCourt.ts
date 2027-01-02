import { Model, Skin } from './mesh.ts'
import { count, front, landing, rise, southRise, stairBase, tread } from './songyuanPlan.ts'

const paving=0xd5cfc2,edge=0x9e9b92,green=0x7f9d60
const depth=count*rise

function northCourt(m:Model){
  const low=-depth
  m.slab(0,low,-57.35,85.36,27.548,paving,Skin.paving)
  m.platform(0,low-.09,(landing+1.15)/2,31.084,depth+.09,1.15-landing,
    edge,Skin.ashlar,paving,Skin.paving)
  for(let j=0;j<count;j++){
    m.platform(0,low-.143,stairBase+(j+.5)*tread,16.382,(j+1)*rise+.143,tread,
      edge,Skin.panel,paving,Skin.paving)
  }
  for(const s of [-1,1]){
    // Two sloping turf strips flank the six shallow steps.
    const x=s*9.6575,l=x-1.4665,r=x+1.4665
    m.quad([l,.025,landing],[r,.025,landing],[r,low+.025,stairBase],[l,low+.025,stairBase],green,Skin.lawn,2.933,count*tread)
    for(const a of [l,r])m.beam([a,.056,landing],[a,low+.056,stairBase],.085,paving,4)
    m.platform(s*18.338,low-.144,-31.845,5.606,.144+depth,19.11,edge,Skin.ashlar,
      paving,Skin.paving)
    for(const [x,z,w,d] of [[11.633,-48.71,2.06,18.86],[13.903,-30.239,9.997,7.917]]){
      m.platform(s*x,-.006,z,w,.09,d,edge,Skin.panel,green,Skin.lawn)
    }
    // Dark shallow reflecting strips beneath the projecting north windows.
    m.platform(s*27.493,low-.11,-63.031,26.269,.202,4.743,edge,Skin.panel,0x687d78,Skin.water)
    m.box(s*27.493,low,-65.424,26.393,.147,.18,edge)
    for(const a of [-1,1])m.box(s*27.493+a*13.151,low,-63.031,.195,.147,4.746,edge)
    m.box(s*8.348,-.043,-34.673,.165,.055,47.328,0xb5ab9b)
    for(const z of [-50.151,-44.172,-28.28,-22.746]){
      m.box(s*9.77,0,z,.314,1.118,.314,0x4d5150)
      m.box(s*9.77,.829,z,.341,.163,.339,0xefe1ba)
    }
  }
}

function southCourt(m:Model){
  m.at(0,southRise,0,0,()=>{
    m.platform(0,-.62,76.124,144.028,.62,38.728,edge,Skin.ashlar,paving,Skin.paving)
    for(let j=0;j<7;j++){
      m.slab(0,.018,69.3+j*3.864,20.63,2.733,0xe7e3d9,Skin.panel)
      m.slab(0,.012,69.3+j*3.864,21.429,3.633,0xbab9b0,Skin.panel)
    }
    for(const s of [-1,1]){
      m.platform(s*43.69,0,82.698,49.146,.12,16.831,edge,Skin.panel,green,Skin.lawn)
      for(const [x,w] of [[23.52,5.11],[40.733,11.157]]){
        m.platform(s*x,.119,82.68,w,.321,15.052,edge,Skin.panel,0x546370,Skin.curtain)
        for(let j=-4;j<=4;j++)m.box(s*x,.419,82.68+j*1.648,w,.061,.063,0x9dabb2)
      }
      for(let i=0;i<4;i++){
        const x=s*(13.432+i*16.829)
        m.box(x,0,70.714,.27,.837,.268,0x505c5a)
        m.box(x,.612,70.714,.296,.162,.299,0xf1dd95)
      }
    }
    m.platform(0,0,front+2.465,25.479,.183,5.772,edge,Skin.panel,0xebe1d4,Skin.paving)
  })
}

export function songyuanCourt(m:Model){
  northCourt(m)
  southCourt(m)
}
