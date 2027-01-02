import { annexes, type AnnexKind } from './annexPlan.ts'
import type { Frame, V2 } from './math.ts'
import { healthId, mingzhuId, tianyuanId } from './westServicesPlan.ts'

/** Smaller buildings beside the walking routes. A street-facing entrance
 * inferred from the plan is only used when there is no mapped door. */
export type WestKind='westMarket'|'westFour'|'westOne'|'westStaff'|'westTwo'|'staff49'|'westUnion'|'postdoc'|'staff55'
export type LocalKind=WestKind|AnnexKind|'service'|'staggered'|'club'|'union'|'office'|'post'|'power'|'market'|'science'|'seminar'|'workshop'|'irrigation'|'health'|'tianyuan'|'mingzhu'
export const westHomes=new Set<LocalKind>(['westOne','westTwo','westFour','westStaff','staff49','staff55','postdoc','westUnion'])
export interface LocalBuilding{
  kind:LocalKind
  floors:number
  pitch:number
  wall:number
  roof:number
  entry?:V2
  upperDoor?:boolean
  bay:number
}
export const localBuildings:Partial<Record<string,LocalBuilding>>={
  ...annexes,
  '153741407':{kind:'westMarket',floors:2,pitch:2.083,wall:0xdeb981,roof:0xdfd5bd,bay:3.758},
  '153742402':{kind:'westFour',floors:6,pitch:3.087,wall:0xe4d9c6,roof:0x655f53,entry:[-26.643,2.067],bay:3.574},
  '153742405':{kind:'westOne',floors:6,pitch:3.087,wall:0xdecab2,roof:0xc07c54,entry:[19.162,5.483],bay:3.592},
  '153742407':{kind:'westStaff',floors:6,pitch:3.036,wall:0xdacbb3,roof:0xc8c9c0,entry:[13.831,5.949],bay:3.641},
  '306407476':{kind:'westTwo',floors:7,pitch:3.097,wall:0xe6dcc9,roof:0xb0a699,entry:[15.062,6.584],bay:3.49},
  '306407477':{kind:'staff49',floors:6,pitch:3.078,wall:0xd6c4a5,roof:0x736c61,entry:[-.19,-10.46],bay:3.756},
  '306407487':{kind:'westUnion',floors:4,pitch:3.366,wall:0xd9c6a2,roof:0xb87150,entry:[-.39,8.47],bay:3.684},
  '488589883':{kind:'postdoc',floors:6,pitch:3.144,wall:0xe4dec8,roof:0xb9afa0,bay:3.622},
  '1037155685':{kind:'staff55',floors:6,pitch:3.041,wall:0xd6c8af,roof:0x756b5e,entry:[-3.423,6.029],bay:3.457},
  [tianyuanId]:{kind:'tianyuan',floors:2,pitch:4.408,wall:0xb45d40,roof:0x90877b,bay:3.944},
  [healthId]:{kind:'health',floors:3,pitch:3.471,wall:0xcccac0,roof:0x747575,entry:[-10.007,9.381],bay:3.464},
  [mingzhuId]:{kind:'mingzhu',floors:4,pitch:3.262,wall:0xd9d1bf,roof:0x686461,entry:[8.303,9.725],bay:3.822},
  '153744026':{kind:'staggered',floors:3,pitch:3.171,wall:0xd8c8b3,roof:0x766d64,entry:[10.381,4.803],upperDoor:true,bay:3.743},
  '303368388':{kind:'service',floors:2,pitch:3.768,wall:0xddd4c2,roof:0x595d6a,entry:[-4.872,-7.831],bay:3.864},
  '103747035':{kind:'club',floors:3,pitch:4.021,wall:0xd8ceba,roof:0xaca094,entry:[-6.273,-9.75],upperDoor:true,bay:3.85},
  '1472534527':{kind:'union',floors:3,pitch:3.475,wall:0xd7cdb9,roof:0x777775,entry:[-.48,7.735],bay:3.477},
  '103752734':{kind:'office',floors:4,pitch:3.658,wall:0xe2dacb,roof:0x74777b,entry:[-.775,-6.45],bay:3.532},
  '1445901385':{kind:'post',floors:1,pitch:4.145,wall:0xe5dfc9,roof:0x868982,bay:2.894},
  '1408203762':{kind:'power',floors:2,pitch:3.852,wall:0xd9d3c2,roof:0x8f8579,entry:[-7.926,-2.982],bay:3.528},
  '410145303':{kind:'market',floors:1,pitch:4.136,wall:0xc3ad98,roof:0x995d49,entry:[-12.58,9.581],bay:4.324},
  '103948555':{kind:'science',floors:3,pitch:3.864,wall:0xebdfc8,roof:0xcfc9ba,entry:[-16.78,-4.193],bay:3.574},
  '103948536':{kind:'seminar',floors:2,pitch:3.461,wall:0xdac8a7,roof:0x827769,entry:[-.592,-6.046],bay:3.392},
  '358205740':{kind:'workshop',floors:2,pitch:4.364,wall:0xdedfd9,roof:0x767671,entry:[-18.51,-9.812],bay:4.21},
  '737191893':{kind:'irrigation',floors:1,pitch:3.235,wall:0xbec7b7,roof:0xb5b397,entry:[-24.625,.193],bay:1.511},
}

// Use a reproducible orientation even when OSM reverses a way.
export const sense=(f:Frame)=>f.c>=0?1:-1
