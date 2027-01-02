import { Frame, type V2, type V3 } from './math.ts'

// Close to the mapped 118.5 m summit. Position on the verge, relief and
// orientation of the engraved slab are estimates from ground photographs.
export const summitRock=new Frame(469.46,722.84,-2.58)
export const summitPoint=(u:number,y:number,v:number):V3=>{
  const [x,z]=summitRock.world(u,v)
  return [x,98+y,z]
}

// Way 1460405218 follows the ridge. A short spur below the tower connects
// the existing route to the villas without crossing the tower walls.
export const mountainPath:V2[]=[[447,715.8],[468,721],[473,717.36],[512.3,720.2],[545.8,722.4],
  [604.4,724.6],[658,724.1],[672.2,729],[679,733],[706,723.5],[717.2,721.7]]
