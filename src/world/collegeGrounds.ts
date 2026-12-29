import { Model, Skin } from './mesh.ts'
import { courts, doors, type EntranceId } from './collegeSites.ts'
import { type V2 } from './math.ts'
import { sides } from './details.ts'
import { bench, bicycle } from './grounds.ts'
import { blooms, planting } from './planting.ts'
import { pave } from './pavement.ts'
import { Road } from './streets.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

/** Open forecourts are separate from the light wells inside the buildings.
 * Clip the stone to the terrain, below the kerbs of any intersecting roads. */
export function* collegeGrounds(r:Relief,surface:WalkingSurface) {
  for(const id of Object.keys(doors) as EntranceId[]){
    const m=new Model(),d=doors[id],[w,depth]=courts[id]
    const rect=(l:number,b:number,r:number,f:number):V2[]=>[
      d.world(l,b),d.world(r,b),d.world(r,f),d.world(l,f)]
    const historic=['banshan','specimen','durham','aais','guoxue'].includes(id)
    const tint=historic?0xb2ab95:w<16?0xd0c2a9:0xc8c4b7
    const band=historic?0x998c77:0xaca794
    const reach=id==='lawschool'||id==='languages'?3:1
    const edge=d.width*.5+.57
    const path=(l:number,b:number,u:number,f:number,col:number,dy=.051)=>{
      if(f>b&&u>l)pave(m,r,rect(l,b,u,f),dy,col,Skin.paving)
    }
    path(-w,0,w,depth,tint,.039+reach*.002)
    path(-w,depth-.29,w,depth,band)
    for(const s of sides){
      path(w*s-.17,.14,w*s+.17,depth,band)
      path(edge*s-.17,d.front-.22,edge*s+.17,depth-.2,band)
    }
    if(depth>11){
      path(-edge,d.front+.36,edge,d.front+.84,0xe1dacc)
      m.detail(()=>{
        for(let k=d.front+2;k<depth-.42;k+=3.66)path(-w,k,w,k+.13,band,.06)
        for(let j=-2;j<=2;j++)path(j*edge/3-.065,d.front+.4,j*edge/3+.065,depth,band,.062)
      })
    }
    // Do not place shrubs across the public drive or the clear walking line.
    const plant=(u:number,b:number,end:number,half:number,flowers:boolean)=>{
      const h=flowers?.54:.78,axis=new Road('',[d.world(u,b),d.world(u,end)],0,false)
      planting(m,r,rect(u-half,b,u+half,end),h,flowers?0x6b803b:0x476336)
      if(flowers)blooms(m,r,axis,0,h+.028,id==='chemistry'?0xb97461:0xe2a39a,Math.ceil((end-b)*4),.142)
      for(let v=b+.41;v<end;v+=.86)surface.obstacle(...d.world(u,v),half)
    }
    if(['leijun','marxism','information','journalism','chemistry','physics','banshan'].includes(id)){
      for(const s of sides){
        const u=(edge+1.81)*s,end=Math.min(depth-1.1,d.front+(id==='journalism'?12.55:3.61))
        plant(u,Math.max(1.03,d.landing-.66),end,.89,id!=='journalism'&&id!=='marxism')
      }
    }
    if(['zhenhua','computer','specimen','humanities','lawschool','languages'].includes(id)){
      const a=depth*.33
      for(const s of sides){
        const u=s*(w-2.62)
        plant(u,3.15,a+4.57,1.16,id==='zhenhua'||id==='computer')
        const [x,z]=d.world(u,a+5.81)
        m.detail(()=>m.at(x,r.meshHeight(x,z)+.071,z,d.yaw,()=>bench(m,0,0,0)))
        for(const i of [-.69,0,.69])surface.obstacle(...d.world(u+i,a+5.81),.31)
      }
    }
    if(['specimen','philosophy','languages','journalism','zhenhua'].includes(id)){
      const y=id==='journalism'?depth-2.76:d.front+1.22
      const a=edge+1.33
      const count=Math.min(6,Math.floor(w-a-1.1))
      for(let i=0;i<count;i++){
        const [x,z]=d.world(a+i*.92,y+.13*Math.sin(i))
        m.detail(()=>m.at(x,r.meshHeight(x,z)+.055,z,d.yaw+.21+.13*Math.sin(i*3),()=>{
          bicycle(m,[0x718f98,0x336fac,0xf5a32a,0x639a9c][i%4],i%3!==0)
        }))
        surface.obstacle(x,z,.561)
      }
    }
    yield m
  }
}
