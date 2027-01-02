import { Frame } from './math.ts'

export const flats='103944705',singles='103944699',suites='953298294'
export const internationalDorms=new Set([flats,singles,suites])
export const lane=new Frame(951,473,-.17)
export const courtyard=new Frame(835.0454,435.0189,-.169818268)

// The campus map has a door in the court of No. 3. At Nos. 1 and 2
// estimate positions from the stair enclosures and the lane between them.
export function residenceDoors(id:string,f:Frame){
  const sign=f.c<0?-1:1
  if(id===flats)return [[-35.72,-11.3],[-17.51,-6.31],[.372,-.93],[18.38,3.76],[36.27,-1.9]]
    .map(([u,v])=>f.world(sign*u,sign*v))
  if(id===singles)return [f.world(2.646*sign,10.874*sign)]
  return []
}
