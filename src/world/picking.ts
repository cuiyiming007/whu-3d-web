import { Box3, type PerspectiveCamera, type Ray, Vector3 } from 'three'
import { type Chunk, Skin } from './mesh.ts'
import { batch, boundsFor } from './meshBounds.ts'

const groundSkins=new Set<number>([Skin.terrain,Skin.water,Skin.lake,Skin.road,Skin.lawn,Skin.track,Skin.court])
// Leaf cards and fountain mist discard pixels in the shader. Their full
// triangles would block clicks on buildings visible through the gaps.
const cutouts=new Set<number>([18,19,20,Skin.jet,Skin.spray])

/** Pick the first solid surface, including terrain that may hide a building.
 * Model chunks contain double-sided indexed triangles in world space.
 * The sky, billboard trees and text overlays are not part of this list. */
export function pickSurface(ray:Ray,camera:PerspectiveCamera,chunks:readonly Chunk[],maxDistance=Infinity) {
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),point=new Vector3()
  const box=new Box3()
  // Clipping planes measure depth along the camera axis, not along the ray.
  const cosine=ray.direction.dot(camera.getWorldDirection(a))
  const near=camera.near/cosine
  let closest=Math.min(camera.far/cosine,maxDistance),skin=-1
  for(const {mesh,load,center,radius} of chunks){
    if(load||!mesh.visible||ray.origin.distanceTo(center)>closest+radius)continue
    const g=mesh.geometry
    if(!ray.intersectsSphere(g.boundingSphere!))continue
    const {position,surface}=g.attributes,indices=g.index!.array
    // A single roof can have hundreds of thousands of triangles. Reuse
    // the software renderer's bounds to skip entire runs of distant tiles.
    const blocks=indices.length>=batch?boundsFor(g):null
    for(let i=0,j=0;i<indices.length;i+=batch,j+=8){
      if(blocks){
        box.min.fromArray(blocks,j)
        box.max.fromArray(blocks,j+4)
        if(!ray.intersectsBox(box))continue
      }
      const end=Math.min(i+batch,indices.length)
      for(let k=i;k<end;k+=3){
        a.fromBufferAttribute(position,indices[k])
        b.fromBufferAttribute(position,indices[k+1])
        c.fromBufferAttribute(position,indices[k+2])
        if(!ray.intersectTriangle(a,b,c,false,point))continue
        const d=point.distanceTo(ray.origin)
        if(d<near||d>=closest)continue
        const kind=surface.getZ(indices[k])
        if(cutouts.has(kind))continue
        closest=d
        skin=kind
      }
    }
  }
  if(skin===-1)return
  return {point:ray.at(closest,point),ground:groundSkins.has(skin)}
}
