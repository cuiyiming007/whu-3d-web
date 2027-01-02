import { Model,Skin } from './mesh.ts'
import { TAU,type V3 } from './math.ts'
import { line,sides } from './details.ts'
import { cycad } from './centralPorches.ts'
import { gate9,west,lane9,southGate,south,rotor9,axis9,face } from './songyuanNinePlan.ts'

const steel=0x899398,flange=0xa5a298,iron=0x535b61,slate=0x494d47,paver=0xbcbcb1

function stage(m:Model,x:number,r:number,n:number){
  const hub=r*.615
  m.beam([0,0,x-.064],[0,0,x+.064],hub,steel,16,hub,Skin.patina)
  // Looking along the shaft, each blade has a longer chord at
  // its outer edge. Cant the rim relative to the inner wheel.
  const p=(k:number,t:number,d:number):V3=>[Math.cos(k)*t,Math.sin(k)*t,x+d]
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=a+.67*TAU/n
    m.quad(p(a,hub,-.066),p(a+.113,r,-.082),p(b+.113,r,.094),p(b,hub,.069),i%3?0x9fa5a6:steel,Skin.metal)
  }
}

function turbine(m:Model){
  const y=1.556
  for(const z of [-7.66,-1.361,1.273,7.692]){
    m.box(0,.021,z,.764,y-.026,.528,slate,Skin.granite)
    for(const s of sides){
      const p:V3=[s*.376,y,z+.265],q:V3=[s*.812,.039,z+.265]
      m.tri(p,q,[s*.376,.039,z+.265],slate)
      m.tri([s*.376,y,z-.265],[s*.376,.039,z-.265],[s*.812,.039,z-.265],slate)
      m.quad(p,[s*.376,y,z-.265],[s*.812,.039,z-.265],q,slate,Skin.granite)
    }
  }
  for(const s of sides)m.at(0,y,4.519*s,s>0?0:Math.PI,()=>{
    m.beam([0,0,-3.76],[0,0,3.76],.181,flange,14,.181,Skin.metal)
    for(const t of sides){
      const z=t*3.731
      m.beam([0,0,z-t*.114],[0,0,z],.356,steel,16,.356,Skin.patina)
      m.detail(()=>{
        for(let i=0;i<12;i++){
          const a=i*TAU/12,x=.267*Math.sin(a),b=.267*Math.cos(a)
          m.beam([x,b,z],[x,b,z+t*.013],.029,0x353733,5)
        }
      })
    }
    const power=s<0
    m.beam([0,0,-2.264],[0,0,2.226],power?.65:.413,iron,14,power?.65:.584,Skin.metal)
    m.detail(()=>{
      if(power){
        for(const u of sides)for(let i=0;i<5;i++)stage(m,u*(2.304-i*.373),1.243-i*.118,52)
      }else{
        for(let i=0;i<13;i++)stage(m,2.172-i*.359,.865+.108*Math.cos(i*.438),36)
      }
    })
  })
  m.at(2.158,0,0,Math.PI/2,()=>{
    m.box(0,.023,0,2.811,.219,1.092,slate,Skin.granite)
    for(const s of sides){
      m.quad([-1.211,.239,s*.416],[1.211,.239,s*.416],[1.211,1.213,s*.175],[-1.211,1.213,s*.175],slate,Skin.granite)
      m.quad([s*1.211,.239,-.416],[s*1.211,.239,.416],[s*1.211,1.213,.175],[s*1.211,1.213,-.175],iron,Skin.granite)
    }
    m.slab(0,1.213,0,2.422,.35,slate,Skin.granite)
    m.label(0,.928,.262,2.188,.217,'125MW 汽轮机转子','#e6cb8e','transparent',[[1,0,0],[0,.971,-.24]])
  })
}

export function powerCourt(m:Model){
  const pad=(x:number,v:number,w:number,d:number,y:number,color=paver,skin:number=Skin.paving)=>
    m.platform(x,y-.497,v,w,.497,d,0xaead9d,Skin.washed,color,skin)
  pad((west+57)/2,gate9,west-57,15.586,0)
  pad(61.481,-69.113,2.871,29.151,-.017)
  pad(lane9,(south-39.461)/2,10.495,-39.461-south,southGate.base)
  for(const s of sides){
    cycad(m,west-7.817,gate9+s*8.419,0x765e41,-.059)
    cycad(m,lane9+s*5.617,-47.162,0x715f3d,southGate.base-.107)
  }
  pad(152.141,(face-41.656)/2,11.577,-41.656-face,0,0xa6a39a,Skin.road)
  pad(141.783,(face-45.418)/2,9.315,-45.418-face,-.009)
  pad(160.415,(face-56.234)/2,5.002,-56.234-face,-.011)
  pad(143.718,axis9,6.17,20.649,.039,0xaab6a0,Skin.grassPaver)
  m.at(rotor9,.039,axis9,0,()=>turbine(m))
  line(11,20.051,z=>{
    m.column(146.529,.04,axis9+z,.187,.144,0x999484,8,.129)
    m.ellipsoid(146.529,.334,axis9+z,.169,.169,.169,0xd2cdba,8,5)
  })
  for(const s of sides){
    m.slab(152.186+s*5.446,.013,-60.643,.103,31.516,0xe4dbc8)
  }
  for(let j=0;j<6;j++)m.slab(152.21,.014,-48.313-j*4.883,.121,2.142,0xe8cd79)
}
