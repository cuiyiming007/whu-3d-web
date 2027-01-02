import { Frame, inside, type V2 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { surfaceArea } from './planting.ts'
import { pave } from './pavement.ts'
import type { CampusData, Relief } from './terrain.ts'

type Plots=CampusData['plots']
const lane=0xc8b48d
const patches=[0x849552,0x778b46,0x9aaa65,0x819c57,0x94825c]
const earth=0xa09069
const hillside=new Frame(521.5,196.6,-.075)
const moon=new Frame(755.9,216.6,-.533)
const bank=new Frame(569.5,-298.4,-.09)

/** Run after the forest has been sampled, avoiding changes to the woodland
 * elsewhere on campus. Leave the row along the road east of the shade house. */
export function inPlot(p:Plots,x:number,z:number){
  if(x<461||x>799||z< -333||z>263)return false
  if(z<0)return inside(p.lake,x,z)||x>548&&x<566&&z> -328&&z< -316
  return x>655?inside(p.moon,x,z):p.ridge.some(r=>inside(r,x,z))
}

type Zone=(x:number,z:number)=>Model
/** Each set of beds follows its own boundary. Break the rows into small
 * groups and project the surface, including each cross path, to the terrain
 * triangles. The difference in level across the ridge exceeds nine metres. */
export function trialPlots(region:Zone,relief:Relief,p:Plots){
  function field(f:Frame,outline:V2[],seed:number){
    const m=region(f.x,f.z)
    surfaceArea(m,relief,outline,.021,earth,Skin.lawn)
    function rect(x:number,z:number,w:number,d:number,dy:number,tint:number,skin:number){
      const a=[f.world(x,z),f.world(x+w,z),f.world(x+w,z+d),f.world(x,z+d)]
      pave(m,relief,a,dy,tint,skin)
    }
    const beds=(x:number,z:number,w:number,d:number,n:number)=>{
      const space=w/n
      rect(x-.248,z-.32,w+.496,d+.64,.038,lane,Skin.render)
      for(let i=0;i<n;i++){
        const col=patches[(seed+Math.floor(i*.72))%patches.length]
        const u=x+i*space+.114
        rect(u,z,space-.227,d,.065,col,Skin.lawn)
        m.detail(()=>{
          for(const t of [.33,.66])rect(u+(space-.227)*t,z+.081,.079,d-.162,.082,earth,Skin.lawn)
        })
      }
      seed+=2
    }
    return beds
  }

  const lower=field(bank,p.lake,1)
  lower(-19.89,-12.92,11.12,8.66,5)
  lower(-20.08,-2.37,12.62,13.473,5)
  lower(-5.249,-5.32,7.298,15.972,4)
  lower(-3.616,12.836,11.174,5.446,5)
  lower(4.654,3.793,9.126,6.824,4)

  const west=field(hillside,p.ridge[0],0)
  for(let i=0;i<3;i++){
    west(-28.812+22.82*i,-17.79,20.662,14.92,8)
    west(-28.812+22.82*i,-.771,20.662,17.551,9)
  }
  west(-38.024,2.811,6.911,14.051,3)
  const upper=field(new Frame(541.2,163.2,-.075),p.ridge[1],2)
  upper(-17.854,-6.645,15.363,12.871,7)
  upper(.871,-6.311,11.301,12.787,5)
  upper(14.412,-.175,4.762,7.317,2)

  const east=field(moon,p.moon,2)
  for(const z of [-44.154,-24.479,-4.731,15.648])east(-1.736,z,16.946,17.499,8)
  east(-27.847,-4.38,23.263,11.821,10)
  east(-27.132,9.743,22.453,12.226,10)
  east(-20.011,24.514,15.334,10.825,6)
}
