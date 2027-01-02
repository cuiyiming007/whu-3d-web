import { hubinSquare } from './hubinSquare.ts'
import { sieCourt } from './internationalCourt.ts'
import { informationCourt } from './informationCourt.ts'
import { emsSquare } from './liangshengGround.ts'
import { fengyuanCourt } from './fengyuanGround.ts'
import { hubinYard } from './sociologyGround.ts'
import { peisongSteps } from './peisongSteps.ts'
import { facultyYard } from './marxismGarden.ts'
import { renwenCourt } from './humanitiesGround.ts'
import { undergraduateSquare } from './hongyiGround.ts'
import { technologySquare } from './leijunGround.ts'
import { studyGarden } from './studyGarden.ts'
import { physicsForecourts } from './physicsSquare.ts'
import { literarySquares } from './zhenhuaGrounds.ts'
import { laboratoryGrounds } from './chemistryGrounds.ts'
import { towerBays } from './computerPlan.ts'
import { eastGarden } from './yugangEntry.ts'
import { Model, Skin } from './mesh.ts'
import { courts, doors, type EntranceId } from './collegeSites.ts'
import { type V2 } from './math.ts'
import { sides } from './details.ts'
import { banshanCourt } from './banshanGround.ts'
import { specimenCourt } from './specimenCourt.ts'
import { bicycle } from './grounds.ts'
import { planting } from './planting.ts'
import { pave } from './pavement.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

/** Open forecourts are separate from the light wells inside the buildings.
 * Clip the stone to the terrain, below the kerbs of any intersecting roads. */
export function* collegeGrounds(r:Relief,surface:WalkingSurface) {
  for(const id of Object.keys(doors) as EntranceId[]){
    // Three courtyards share placement state between the vegetation,
    // bicycle racks and walking obstacles. Build these in authoring order.
    const eager=id==='physics'||id==='information'||id==='international'
    const m=new Model(eager?'immediate':'deferred'),d=doors[id],[w,depth]=courts[id]
    if(id==='guoxue'){
      // The court belongs to the paired house and serves both doors.
      yield m
      continue
    }
    if(id==='socialresearch'){
      hubinSquare(m,r,surface)
      yield m
      continue
    }
    if(id==='international'){
      sieCourt(m,r,surface)
      yield m
      continue
    }
    if(id==='information'){
      informationCourt(m,r,surface)
      yield m
      continue
    }
    if(id==='economics'){
      emsSquare(m,surface)
      yield m
      continue
    }
    if(id==='lawschool'||id==='languages'){
      fengyuanCourt(m,r,surface,id==='lawschool')
      yield m
      continue
    }
    if(id==='sociology'){
      hubinYard(m,r,surface)
      yield m
      continue
    }
    if(id==='journalism'){
      peisongSteps(m,r,surface)
      yield m
      continue
    }
    if(id==='humanities'){
      renwenCourt(m,r,surface)
      yield m
      continue
    }
    if(id==='marxism'){
      facultyYard(m,r,surface)
      yield m
      continue
    }
    if(id==='hongyi'){
      undergraduateSquare(m,r,surface)
      yield m
      continue
    }
    if(id==='leijun'){
      technologySquare(m,r,surface)
      yield m
      continue
    }
    if(id==='advanced'){
      studyGarden(m,r,surface)
      yield m
      continue
    }
    if(id==='physics'){
      physicsForecourts(m,r,surface)
      yield m
      continue
    }
    if(d.site===doors.zhenhua.site){
      literarySquares(m,r,surface,id)
      yield m
      continue
    }
    if(id==='yugang'){
      eastGarden(m,r,surface)
      yield m
      continue
    }
    if(id==='specimen'){
      specimenCourt(m,r,surface)
      yield m
      continue
    }
    if(id==='chemistry'){
      laboratoryGrounds(m,r,surface)
      yield m
      continue
    }
    const rect=(l:number,b:number,r:number,f:number):V2[]=>[
      d.world(l,b),d.world(r,b),d.world(r,f),d.world(l,f)]
    if(id==='banshan'){
      banshanCourt(m,r,surface)
      yield m
      continue
    }
    const historic=['durham','aais'].includes(id)
    const tint=historic?0xb2ab95:w<16?0xd0c2a9:0xc8c4b7
    const band=historic?0x998c77:0xaca794
    const edge=d.width*.5+.57
    const path=(l:number,b:number,u:number,f:number,col:number,dy=.051)=>{
      if(f>b&&u>l)pave(m,r,rect(l,b,u,f),dy,col,Skin.paving)
    }
    if(id==='aais'){
      // The plain grey paving turns the corner to the stair on the west.
      path(-14.803,-4.733,8.174,depth,0xa6a5a0,.051)
      path(-11.361,depth,10.951,9.531,0xa6a5a0,.051)
      yield m
      continue
    }
    path(-w,0,w,depth,tint,.041)
    path(-w,depth-.29,w,depth,band)
    for(const s of sides){
      path(w*s-.17,.14,w*s+.17,depth,band)
      path(edge*s-.17,d.front-.22,edge*s+.17,depth-.2,band)
    }
    if(depth>11&&id!=='computer'){
      path(-edge,d.front+.36,edge,d.front+.84,0xe1dacc)
      m.detail(()=>{
        for(let k=d.front+2;k<depth-.42;k+=3.66)path(-w,k,w,k+.13,band,.06)
        for(let j=-2;j<=2;j++)path(j*edge/3-.065,d.front+.4,j*edge/3+.065,depth,band,.062)
      })
    }
    if(id==='computer'){
      // Paving bands lead from the porch to the transverse drive. Leave a
      // gap at each end for the short stairs through to the corner tower.
      const {x,z}=d.localFrame
      for(const {end,face,s,center,width,toe} of towerBays){
        const lo=Math.min(end-s,x+s*24.727)-x,hi=Math.max(end-s,x+s*24.727)-x
        path(center-width*.61-x,toe-z-.341,center+width*.61-x,depth+.141,0xbeb7a9,.047)
        path(lo,face-z,hi,depth,0xbdb6ac,.032)
        path(lo,face-z,hi,face-z+4.312,0x7c8c56,.042)
        const a=face-z+3.131,b=a+1.031
        planting(m,r,rect(lo,a,hi,b),.821,0x52653c)
        for(let u=lo+.451;u<hi;u+=.841)surface.obstacle(...d.world(u,(a+b)/2),.569)
      }
      m.detail(()=>{
        for(let i=-6;i<=6;i++)path(3.296*i-.154,7.711,3.296*i+.154,depth-.18,0x938e85,.079)
        for(const v of [8.711,11.825,14.941,18.057])path(-w,v-.122,w,v+.122,0x908c80,.082)
        for(const s of sides)for(let i=0;i<7;i++){
          const u=s*(27+i*3.04),v=16.713+Math.sin(i)*.493,[px,pz]=d.world(u,v)
          m.at(px,r.meshHeight(px,pz)+.071,pz,d.yaw+i*.191,()=>bicycle(m,[0x514c42,0x5f7383,0xc79d4e][i%3]))
        }
      })
    }
    yield m
  }
}
