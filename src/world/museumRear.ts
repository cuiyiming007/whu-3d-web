import { ShapeUtils, Vector2, Vector3 } from 'three'
import type { Model } from './mesh.ts'
import type { V3 } from './math.ts'
import { plate } from './museumMetal.ts'

// The narrow recess in the raking wall runs into the sill. Wall station
// is measured along the actual sill, height vertically above the paving.
export function rearWall(m:Model,wall:V3[],tone:number){
  const base=new Vector3(...wall[0]),rel=(p:V3)=>new Vector3(...p).sub(base)
  const along=rel(wall[1]).normalize(),rise=rel(wall[4])
  rise.addScaledVector(along,-rise.dot(along)).divideScalar(rise.y)
  const inward=new Vector3(along.z,0,-along.x)
  function point(s:number,y:number):V3{
    return base.clone().addScaledVector(along,s).addScaledVector(rise,y).toArray()
  }
  const opening=[point(13.724,0),point(13.079,.537),point(13.079,1.57),
    point(13.244,1.943),point(13.666,2.197),point(13.836,2.576),
    point(15.592,2.576),point(15.117,.626),point(15.153,0)]
  const recess=opening.map(p=>new Vector3(...p).addScaledVector(inward,.436).toArray())
  const plane=(p:V3)=>new Vector2(rel(p).dot(along),p[1])
  const outside=[wall[0],...opening,...wall.slice(1)]
  // Keep the same joint coordinates across the entire face. A fan from
  // the first vertex would bridge the recess and cover the jambs.
  for(const [i,j,k] of ShapeUtils.triangulateShape(outside.map(plane),[]))
    plate(m,[outside[i],outside[j],outside[k]],tone,'wall',wall)
  for(let i=1;i<recess.length;i++){
    m.quad(opening[i-1],recess[i-1],recess[i],opening[i],i===6?0x49453b:0x635d52)
  }
  for(const [i,j,k] of ShapeUtils.triangulateShape(recess.map(plane),[]))
    m.tri(recess[i],recess[j],recess[k],0x3f3f39)
}
