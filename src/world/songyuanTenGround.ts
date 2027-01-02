import { Model,Skin } from './mesh.ts'
import { sides,line } from './details.ts'
import { wall,lawn,east,south,north,centre,half,walk,drive,side,sideY,bed } from './songyuanTenPlan.ts'

const coping=0xc9c2af,basalt=0x998977,kerb=0xd2caba

/** Rough, uncoursed stone holds up the planted terraces.
 * The middle gap across the wall is as wide as the steps. */
export function structureGround(m:Model){
  const lo=centre-half,hi=centre+half,end=south-.417
  function lawnBed(a:number,b:number){
    const z=(a+b)/2,d=b-a
    m.platform((east+wall)/2,-.49,z,wall-east,lawn+.49,d,basalt,Skin.rubble,0x87945d,Skin.lawn)
    m.box(wall-.077,-.41,z,.34,lawn+.406,d,basalt,Skin.rubble)
    m.box(wall-.033,lawn-.074,z,.414,.16,d,coping,Skin.washed)
    m.slab(east+1.924,lawn+.016,z,2.371,d,kerb,Skin.paving)
    m.slab(bed,lawn+.018,z,2.519,d-.551,0x855842,Skin.lawn)
    m.detail(()=>{
      const n=Math.round(d/.381)
      for(let j=0;j<n;j++){
        const u=a+.422+(d-.813)*j/(n-1)
        const tone=[0x913d2a,0x9f5734,0x7e5634,0x767036][Math.floor(j/6)%4]
        m.ellipsoid(bed+.328*Math.sin(j*.723),lawn+.086,u,.931,.226,.404,tone,5,3,true,Skin.foliage)
      }
    })
  }
  lawnBed(north,lo)
  lawnBed(hi,end)
  // Narrow walk at the bottom of both terraces.
  for(const [a,b] of [[north,lo],[hi,end]]){
    const d=b-a,x=(drive+wall)/2
    m.platform(x,-.487,(b+a)/2,drive-wall,.487,d,basalt,Skin.washed,0xb9b6ac,Skin.paving)
  }
  m.platform((east+walk+drive)/2,-.375,centre,drive-east-walk,.375,half*2,basalt,Skin.washed,0xbdb9ac,Skin.paving)
  for(const s of sides){
    const a=east+walk
    m.platform(east+2.74,-.378,centre+s*(half-.994),5.48,lawn+.378,2.04,basalt,Skin.rubble,0x87945d,Skin.lawn)
    m.platform((a+drive)/2,-.371,centre+s*(half-.07),drive-a,.444,.236,kerb,Skin.granite,coping,Skin.granite)
  }
  // Space to step aside between south entrance and the service lane.
  m.platform(side,sideY-.52,south+3.596,8.855,.52,7.192,basalt,Skin.washed,kerb,Skin.paving)
  line(4,5.855,u=>m.slab(side+u,sideY+.008,south+5.472,.036,3.405,0xb4aa99))
}
