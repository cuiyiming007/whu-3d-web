import type { District } from './districtPlan.ts'

// 科技小路 and the west side of the 研究所. The red stair heads
// belong to a single stepped building. The blue gabled roof to its
// west is on a different plot. Heights are estimates from oblique views.
export const yinhai='173390130',bankHomes='173390128',threeBays='173390127'
export const instituteFlat='1494450099',instituteWing='127192765'
const walkup=(unit:number,deck:number):District=>({
  kind:'walkup',wall:unit<3?0xd7d2c6:0xd3c8b4,deck,
  pitch:unit<3?3.013:3.106,floors:unit<3?6:4,unit,
})
export const scienceLane:Record<string,District>={
  [yinhai]:{kind:'yinhai',wall:0xecdec0,deck:0x827b73,floors:18},
  [bankHomes]:{kind:'twinDormer',wall:0xdfdace,deck:0x596181,floors:18},
  [threeBays]:{kind:'threeBays',wall:0xe4dbc9,deck:0xd4c2af,floors:18},
  [instituteFlat]:{kind:'instituteFlat',wall:0xe5e1da,deck:0xdbd8cd,floors:25},
  [instituteWing]:{kind:'instituteWing',wall:0xd7cbb3,deck:0xaf9c82,pitch:3.218,floors:6},
  '1494450121':walkup(1,0x827966),
  '1494450120':walkup(2,0x8b7f70),
  '127192214':walkup(3,0x887b6c),
  '127192204':walkup(4,0x837668),
  '127192206':walkup(5,0x6b8da2),
  '127192212':walkup(6,0xb3a38c),
}
