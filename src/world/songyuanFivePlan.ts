import { lerp, smooth } from './math.ts'

// No. 5 faces west. Positive x runs along the two bridges, towards
// Songyuan Middle Road. The southern door is in the stair tower.
export const wing5=25.813,half5=6.622,side5=wing5+half5,link5=wing5-half5
export const west5=18.162,east5=-24.374,span5=8.829
export const ridge5=13.483,pitch5=4.066,deck5=1.127,ground5=-2.111
export const door5=42.882,pier5=39.063,road5=-1.153,bridge5=1.784,aisle5=1.161
export const end5=52.847,steps5=15,tread5=.281
export const porch5=span5+6.868,westSteps=20,westTread=.298
export const stair5=door5-tread5*steps5,westDeck=porch5-westSteps*westTread

/** Keep the three basement elevations independent of the main wing's
 * continuous first floor. The south stair descends to the road, the
 * west one goes down another metre into the courtyard. */
export function gradeFive(u:number,v:number,level:number,y:number){
  const d=Math.max(v-23.652,-27.238-v,-39.88-u,u-53.352)
  if(d>=10.5)return y
  const h=ground5-2.722*smooth(-7.478,-37.419,u)
    +(road5-ground5)*smooth(31.23,40.096,u)
  return lerp(level+h-.102,y,smooth(0,10.5,d))
}

export type Rectangle=(l:number,r:number,n:number,s:number)=>void
export function barriersFive(add:Rectangle){
  add(-link5,link5,-span5,span5)
  add(-aisle5,aisle5,span5,span5+.126)
  for(const sign of [-1,1]){
    add(sign*wing5-half5,sign*wing5+half5,east5,west5)
    // Raised gallery and stairwell. The part over the roadway is clear.
    add(side5,door5,sign*1.491-.33,sign*1.491+.33)
    add(sign*1.389-.219,sign*1.389+.219,span5,porch5)
  }
  add(-42.977,-39.747,-2.349,1.303)
  add(42.479,42.616,2.63,16.291)
  add(42.479,42.616,-19.009,-2.631)
  add(38.635,40.842,3.812,11.146)
}

export function floorFive(x:number,z:number){
  if(x>=side5&&x<door5&&Math.abs(z)<aisle5)
    return x<stair5?deck5:deck5-(deck5-road5)*Math.floor((x-stair5)/tread5)/steps5
  if(z>span5&&z<porch5&&Math.abs(x)<aisle5)
    return z<westDeck?deck5:deck5-(deck5-ground5)*Math.floor((z-westDeck)/westTread)/westSteps
}
