import { Frame, lerp, smooth, type V3 } from './math.ts'

// One clear span. Do not confuse the model hall with 水工实验楼 by No. 6.
export const modelHallId='173419309'
export const serviceSheds=new Set(['306407470','306407471'])
export const hydraulic=new Frame(180.3,-464.45,-.117356)
export const hydraulicBase=1.771, spring=11.883, camber=5.023
export const halfSpan=21.446,halfLength=35.444

export function atModelHall(x:number,y:number,z:number):V3{
  const [a,b]=hydraulic.world(x,z)
  return [a,hydraulicBase+y,b]
}

export function gradeModelHall(x:number,z:number,y:number){
  if(x<130||x>231||z< -502||z> -427)return y
  const [u,v]=hydraulic.local(x,z)
  const d=Math.max(Math.abs(u)-36.87,Math.abs(v)-23.83)
  return lerp(hydraulicBase,y,smooth(0,7.336,d))
}

// The two openings in the belt of trees face the road. The lateral
// grade follows the mesh right up to the 4.953 m pavement edge.
const kerb=(x:number)=>30.116-.008043*x
export const hydraulicPaving=.064,windowApron=23.012
export const modelPaths=[
  [[-35.427,halfSpan],[-35.427,windowApron],[35.427,windowApron],[35.427,halfSpan]],
  ...[-22.5,22.5].map(x=>[[x-2.847,windowApron],[x-2.847,kerb(x-2.847)],
    [x+2.847,kerb(x+2.847)],[x+2.847,windowApron]]),
].map(p=>p.map(([u,v])=>hydraulic.world(u,v)))

export function modelHallFloor(x:number,z:number,y:number){
  const [u,v]=hydraulic.local(x,z)
  if(v<halfSpan||v>kerb(u)||Math.abs(u)>35.427)return
  if(Math.abs(Math.abs(u)-22.5)<2.235&&v<halfSpan+.799)return hydraulicBase+.118
  if(v<=windowApron||Math.abs(Math.abs(u)-22.5)<2.847)return y+hydraulicPaving
}
