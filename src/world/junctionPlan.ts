import { Frame } from './math.ts'
import type { District } from './districtPlan.ts'

// North of the new court at Bayi Road. The older narrow residential
// bar and 3号楼 were BOTH assigned the new tower's dimensions in 2023.
// Keep the source tags for inspection, but use the low row visible in
// the 2023 topping-out photograph and the 2025 completion photograph.
export const oldRow='127192215'
export const shops='1144286721'
export const ruian='127190279'
export const sideOffice='127192218'
export const junction:Record<string,District>={
  [oldRow]:{kind:'oldRow',wall:0xd5cabc,deck:0xa69487,pitch:3.071,floors:7},
  [sideOffice]:{kind:'sideOffice',wall:0xc3c1bc,deck:0x979584,pitch:3.544,floors:14},
  [ruian]:{kind:'ruian',wall:0xb88174,deck:0x805957,pitch:3.124,floors:10},
  [shops]:{kind:'shops',wall:0xaba69c,deck:0xbfb5a4,pitch:3.837},
}

// The commercial podium wraps around number four and ends at the
// street facade of number five. Exclude the footprint inside the tower.
const street=new Frame(-925.25,343.45,.85407)
export const shopsOutline=[
  [24.58,4.724],[24.58,6.653],[-24.59,6.653],[-24.59,-6.582],
  [8.924,-6.582],[9.161,2.139],[18.211,2.139],[18.211,4.724],
].map(([x,z])=>street.world(x,z))
