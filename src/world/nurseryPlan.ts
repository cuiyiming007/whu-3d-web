import { Frame } from './math.ts'

export const nursery='103747025', playRoom='103747026'
export const northHouse='103747033', eastShed='103747037'
export const glazedHall='1480926108',southLodge='1498540703'
export const red=0xa25647, base=17.49
export const garden=new Frame(-54.736319,942.332155,-.6540827244)
export const turret={x:-21.378,z:-14.294,r:2.123,angle:1.604}
export const nurseryBlocks={
  [nursery]:{floors:3,pitch:3.532,wall:red,cap:0x988f84},
  [playRoom]:{floors:2,pitch:3.532,wall:0xe2dcc9,cap:0x976b57},
  [northHouse]:{floors:2,pitch:3.614,wall:0xdedacb,cap:0xbc7758},
  [glazedHall]:{floors:1,pitch:3.206,wall:0xc4cfc9,cap:0x849b95},
  [southLodge]:{floors:1,pitch:3.193,wall:0xe4dbca,cap:0xc8bfab},
  [eastShed]:{floors:1,pitch:3.754,wall:0xd2cbb6,cap:0xa2a19a},
}
export function atNursery(x:number,z:number){
  return Math.abs(x-garden.x)<74&&Math.abs(z-garden.z)<83
}
export function playSpace(u:number,v:number){
  return u> -37.3&&u<34.486&&v> -45.616&&v< -4.1
}
// Return walls and stairs between the two digitised wings of the school.
export function nurseryWallAt(u:number,v:number){
  return (Math.abs(u-12.513)<4.372&&Math.abs(v+39.361)<1.558
    ||Math.hypot(u-turret.x,v-turret.z)<turret.r+.238
    ||u> -25.934&&u< -19.241&&v> -15.42&&v< -3.663
    ||u> -20.087&&u< -4.334&&v> -6.126&&v< -3.756
    ||u> -5.068&&u< -3.727&&v> -9.866&&v< -4.862
    ||u> -20.743&&u< -18.983&&v> -13.997&&v< -4.713
    ||u> -31.813&&u< -23.109&&v> -6.477&&v< -3.878)
}
