import type { District } from './districtPlan.ts'
import type { V2 } from './math.ts'

// 天鹅路 48 号. The near-vertical view has six T roofs and one slab.
// Parallax in the oblique survey separates three heights. The 32/33
// distinction within the street row cannot be resolved to one floor.
const tee=(floors:number):District=>({
  kind:'tee',wall:0xd89a71,deck:0xe2dfd3,floors,
})
const row=(unit:number):District=>({
  kind:'starRow',wall:0xb8ab95,deck:0xa09989,pitch:4.267,floors:2,unit,
})
export const westShops='1494450086',eastShops='1494450087'
export const parkTowers:Record<string,District>={
  '1494450081':tee(33),
  '1494450080':tee(32),
  '1494450079':tee(32),
  '1494450084':tee(32),
  '1494450082':tee(21),
  '1494450083':tee(21),
  '1494450085':{kind:'slab',wall:0xd19062,deck:0xe5e2d5,floors:41},
  [westShops]:row(1),
  [eastShops]:row(2),
  '1494450128':{kind:'starOffice',wall:0xccbeab,deck:0x90897d,floors:3,pitch:3.711},
}

// A straight edge on the retail outline passes through 83 m² of a
// tower. Follow the two adjoining walls so the lower roof ends there.
// Keep the map, collision shape and rendered geometry in agreement.
export function starOutline(id:string,p:V2[]):V2[]|undefined{
  if(id===westShops)return [...p.slice(0,2),[-983.2,86.4],[-985.7,77.1],...p.slice(3)]
  if(id===eastShops)return [...p.slice(0,4),[-932.13,94.756],...p.slice(5)]
}
