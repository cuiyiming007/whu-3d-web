import { Frame, type V2 } from './math.ts'

export const projection=1.354,radius=1.398

// In the 2013 plan the long block immediately below the lane at 珞南二门
// has a counterpart beside 珞南门. In the overheads both have four
// semicircles on the north wall. Keep their different widths and depths.
function roundPlan(axis:Frame,half:number,side:number){
  const centres=[-1.5,-.5,.5,1.5].map(i=>i*half/2)
  const points:V2[]=[[-half,-side],[-half,side]]
  for(const x of centres){
    points.push([x-radius,side])
    for(let i=-6;i<=6;i++){
      const a=i*Math.PI/12
      points.push([x+radius*Math.sin(a),side+projection+radius*Math.cos(a)])
    }
    points.push([x+radius,side])
  }
  points.push([half,side],[half,-side])
  return {axis,centres,half,side,outline:points.map(p=>axis.world(...p))}
}
export const roundHouses:Record<string,ReturnType<typeof roundPlan>>={
  '103747032':roundPlan(new Frame(-302.7,925.6,2.589132796),28.478,4.425),
  '103639630':roundPlan(new Frame(-119.715883,1046.439245,2.546368221),28.804,4.576),
}

// The short block to the south of the union offices shares its map
// rectangle with the open ground between buildings on the uphill side.
export const shortRow='103747577'
const old=new Frame(-80.25,837.65,-.728792034)
const wall=[old.world(-20.766,-.81),old.world(-20.766,10.375),old.world(18.824,10.375),old.world(18.824,-.81)]
export function estateOutline(id:string){
  return id===shortRow?wall:roundHouses[id]?.outline
}
