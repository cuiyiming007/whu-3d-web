import { Frame } from './math.ts'
import type { LocalBuilding } from './localPlan.ts'

// Roof outlines and frontages along 梅园二路, 学府东路, 珞珈山路 and
// 扬波路. The branch, dining office and collection have surveyed doors.
// All other landings below are estimates in the axes of the envelope.
export const annexes={
  '1446392078':{kind:'supplies',floors:3,pitch:3.648,wall:0xd9c3aa,roof:0x787a6a,bay:3.649},
  '1446180402':{kind:'branch',floors:2,pitch:3.941,wall:0xe0d3c0,roof:0x75786c,bay:3.638},
  '1382747108':{kind:'lowLab',floors:1,pitch:4.786,wall:0xdddccf,roof:0xadada4,bay:4.296,entry:[6.952,13.41]},
  '1443273796':{kind:'eastClinic',floors:2,pitch:3.805,wall:0xe1d9c8,roof:0x836b58,bay:3.33,entry:[-5.883,4.35]},
  '1443273795':{kind:'blueClinic',floors:2,pitch:3.514,wall:0xe1ddd0,roof:0x6387a4,bay:3.345,entry:[1.508,4.918]},
  '103749303':{kind:'backWing',floors:2,pitch:3.487,wall:0xd4d2c2,roof:0x798c99,bay:3.56,entry:[8.806,11.542]},
  '1392378080':{kind:'mapleGallery',floors:3,pitch:4.043,wall:0xb7b8ab,roof:0xd0cdb9,bay:4.078,entry:[8.15,12.876]},
  '103746731':{kind:'guestHouse',floors:4,pitch:3.692,wall:0xdbd2b5,roof:0xe1d8c8,bay:3.376,entry:[-7.778,-7.657]},
  '103749310':{kind:'collection',floors:2,pitch:3.818,wall:0xdeded9,roof:0x8d8980,bay:3.37},
  '1387939867':{kind:'blueShop',floors:1,pitch:8.412,wall:0xc7c3b7,roof:0x7292a9,bay:5.753,entry:[6.635,11.736]},
  '103746729':{kind:'artsWing',floors:2,pitch:3.627,wall:0xdbd4bc,roof:0xb27356,bay:3.478,entry:[3.988,-3.896]},
  '103639645':{kind:'retired',floors:3,pitch:3.557,wall:0xdfcdbc,roof:0x866957,bay:3.688,entry:[-9.807,-9.424]},
  '103640955':{kind:'facultyShops',floors:3,pitch:3.711,wall:0xdbcfbc,roof:0xb9c1ab,bay:3.65,entry:[39.218,-13.801]},
} satisfies Record<string,LocalBuilding>
export type AnnexKind='supplies'|'branch'|'lowLab'|'eastClinic'|'blueClinic'|'backWing'|'mapleGallery'|'guestHouse'|'collection'|'blueShop'|'artsWing'|'retired'|'facultyShops'
export const isAnnex=(id:string)=>Object.hasOwn(annexes,id)

// The pavement on the east side of 梅园二路 drops by about 1.4 m
// between the mapped entrance and the edge of the carriageway.
export const suppliesDoor=new Frame(-13.54288,533.36625,-2.23758289)
export const entrySteps={h:30.015,depth:.924,tread:.317,rise:.148,n:8,half:2.48}
export function suppliesLevel(x:number,z:number){
  const s=entrySteps
  if(Math.abs(x-suppliesDoor.x)>5||Math.abs(z-suppliesDoor.z)>5)return
  const [u,v]=suppliesDoor.local(x,z)
  if(Math.abs(u)>s.half||v<0||v>s.depth+s.tread*s.n)return
  return s.h-Math.max(0,Math.ceil((v-s.depth)/s.tread))*s.rise
}
