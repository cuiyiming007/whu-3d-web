import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster } from 'three'
import { Model } from '../src/world/mesh.ts'

const material=new MeshBasicMaterial({side:DoubleSide})
export const close=(a,b,tolerance=.018)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`)

export function probe(draw,extra=[]) {
  const model=new Model()
  const models=draw?[model,...extra]:[...extra]
  draw?.(model)
  const meshes=models.flatMap(m=>m.chunks(material,draw?.name||"model")).map(({mesh})=>{
    mesh.geometry.computeBoundingBox()
    const {attributes:{position,surface},index}=mesh.geometry
    assert.ok(position.array.every(v=>Number.isFinite(v)&&Math.abs(v)<4096),
      '场景构件坐标应在校园及其周边四公里内')
    assert.ok(surface.array.every(Number.isFinite))
    assert.ok(index.array.every(i=>i<position.count))
    return mesh
  })
  const ray=new Raycaster()
  function hit(x,z,start=130,dir=-1,far=140) {
    ray.ray.origin.set(x,start,z)
    ray.ray.direction.set(0,dir,0)
    ray.far=far
    return ray.intersectObjects(meshes,false)[0]
  }
  return {
    y:(...args)=>hit(...args)?.point.y,
    // Depth on the front of a sign, clock or other vertical detail.
    z:(x,y,front=10,far=20,dir=-1)=>{
      ray.ray.origin.set(x,y,front)
      ray.ray.direction.set(0,0,dir)
      ray.far=far
      return ray.intersectObjects(meshes,false)[0]?.point.z
    },
    top:(...args)=>{
      const h=hit(...args)
      return h?.object.geometry.attributes.surface.getZ(h.face.a)
    },
  }
}
