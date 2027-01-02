import { Model, Skin } from './mesh.ts'
import { doors } from './collegeSites.ts'
import { halfGardens, walkArc } from './marxismPlan.ts'
import { pave } from './pavement.ts'
import { planting, surfaceArea } from './planting.ts'
import { sides } from './details.ts'
import type { V2 } from './math.ts'
import type { Relief } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'

export function facultyYard(m:Model,r:Relief,surface:WalkingSurface){
  const d=doors.marxism,f=d.site
  const world=(p:V2)=>f.world(...p)
  const rectangle=(a:number,b:number,c:number,e:number)=>[f.world(a,c),f.world(b,c),f.world(b,e),f.world(a,e)]
  pave(m,r,rectangle(-23.391,19.875,-30.875,8.733),.045,0xbcad94,Skin.paving)
  pave(m,r,rectangle(-24.133,-12.754,-23.658,8.647),.066,0x87945b,Skin.lawn)
  pave(m,r,rectangle(.038,13.622,-8.13,2.114),.067,0x748954,Skin.lawn)
  for(const {z,s} of halfGardens){
    const arc=walkArc(z,s,3.761),wall=walkArc(z,s,4.261)
    planting(m,r,arc.map(world),.688,0x657638)
    surfaceArea(m,r,wall.map(world),.459,0xddd1b8,Skin.granite)
    for(let i=1;i<wall.length;i++){
      const [x,a]=world(wall[i-1]),[u,b]=world(wall[i]),y=r.meshHeight(x,a),h=r.meshHeight(u,b)
      m.quad([x,y,a],[u,h,b],[u,h+.46,b],[x,y+.46,a],0xc0b39b,Skin.granite,.733,.461,.69)
    }
  }
  pave(m,r,rectangle(20.325,41.926,22.218,46.96),.051,0xb9b2a2,Skin.paving)
  pave(m,r,rectangle(-39.016,20.34,26.903,38.626),.042,0x829258,Skin.lawn)
  for(const s of sides){
    const u=s*4.156+d.localFrame.x
    pave(m,r,rectangle(u-.178,u+.178,25.08,45.13),.07,0x9d947e,Skin.granite)
  }
  for(const [x,z,w,k] of [[15.413,29.478,13.918,2.078],[35.697,25.136,6.736,2.423],
    [12.814,35.214,14.177,1.861],[-12.681,31.438,18.476,2.656]]){
    planting(m,r,rectangle(x-w/2,x+w/2,z-k/2,z+k/2),.854,0x586536)
    for(let u=x-w/2+.429;u<=x+w/2;u+=.742)surface.obstacle(...f.world(u,z),k/2)
  }
}
