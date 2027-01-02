import { hotel, swan } from './swanPlan.ts'
import { offices } from './enterprisePlan.ts'

/** A tower and its lower street wall occupy different footprints. The
 * mapped entrances and pedestrian collisions follow the latter. Heights
 * are measured from the entrance datum, excluding basement storeys. */
export type Skyline={
  kind:'kaiwu'|'sakura'|'luojia'|'fengyi'|'hongshan'|'enterpriseA'|'enterpriseB'|'swan'
  courses:number[]
  floors:number
  height:number
  wall:number
  window:number
}

export const towers:Record<string,Skyline>={
  ...offices,
  [hotel]:swan,
  // Property listing in BUILDINGS.md records all five floor heights,
  // the number of storeys above ground and the total building height.
  // 洪山侧路 48 号. The procurement schedule gives 21 levels above
  // ground. The podium division and floor heights are estimates.
  '173390132':{kind:'hongshan',courses:[4.286,3.914,3.745],floors:21,height:75.58,wall:0xe1d8c6,window:0x74979a},
  '104450814':{kind:'kaiwu',courses:[5.4,4.8,4.8,4.2,4.2],floors:23,height:93.95,wall:0xd4cfc0,window:0x7497a9},
  '106474222':{kind:'sakura',courses:[4.86,4.34,4.34,4.34],floors:28,height:98.57,wall:0xc7b697,window:0x779aa9},
  '1478816025':{kind:'luojia',courses:[4.65,4,4],floors:17,height:60.21,wall:0xc2b8a5,window:0x829a9c},
  '104453198':{kind:'fengyi',courses:[4.62,4.17,4.17],floors:15,height:56.35,wall:0xe3dbcb,window:0x819d9f},
}

export const podium=(s:Skyline)=>s.courses.reduce((a,b)=>a+b,0)
