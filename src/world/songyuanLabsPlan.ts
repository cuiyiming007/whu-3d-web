import { lerp,smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// South of Nos. 6–8 the service road climbs nearly ten metres from
// west to east. All five structures share a plan and absolute datum.
export const farmId='153752728',coveredId='1478425332'
export const mechanicalId='153752698',bookId='153752703',hydraulicId='153751900'
export const laboratoryIds=new Set([farmId,coveredId,mechanicalId,bookId,hydraulicId])
export const wing=41.465,back=-12.627,front=9.531,projection=12.431,span=10.331
export const west=41.622,east=50.571,start=-39.202,finish=8.194
export const post=[42.182,50.017],pitch=(finish-start-1.021)/9
export const arcade=(z:number)=>15.217+(z-start)*.0436
export const landing=17.686,porch=13.282,steps=4,tread=.298,rise=.145
export const end=porch+steps*tread
export const hydroL=-124.817,hydroR=-69.657,hydroN=-15.148,hydroS=16.237
export const hallLeft=50.568,hallRight=121.754,hallRear=-13.387,hallFront=18.353
export const shop=136.226,bay=109.567

export function eachPier(draw:(x:number,z:number)=>void){
  for(const x of post)for(let i=0;i<10;i++)draw(x,start+.531+pitch*i)
}

export function labBarriers(id:string,add:Rectangle){
  switch(id){
    case farmId:
      add(-wing,wing,back,front)
      add(-span-.076,span-.076,front,projection)
      return
    case coveredId:
      // A path runs through this outline from the cross passage all
      // the way to the service lane. Only the uprights block walkers.
      return eachPier((x,z)=>add(x-.119,x+.119,z-.119,z+.119))
    case mechanicalId:
      add(hallLeft,hallRight,hallRear,hallFront)
      add(bay,hallRight,-17.296,hallRear)
      return
    case bookId:return add(hallRight,shop,-9.358,30.722)
    case hydraulicId:return add(hydroL,hydroR,hydroN,hydroS)
  }
}

export function gradeLabs(x:number,z:number,y:number){
  // Keep the nearest rows of terrain vertices under both edges of
  // the floor, also where the grid south of the court opens to 18 m.
  const d=Math.max(west-x-4.977,x-east-4.977,start-z-4.811,z-finish-8.73)
  if(d<6.5)y=lerp(arcade(z)-.124,y,smooth(0,6.5,d))
  const a=Math.max(Math.abs(x)-6.716,-3.649-z,z-21.782)
  if(a<7.311)y=lerp(landing-steps*rise-.094,y,smooth(0,7.311,a))
  return y
}

export function labsFloor(x:number,z:number){
  if(x>west&&x<east&&z>start&&z<finish)return arcade(z)
  if(Math.abs(x+.076)>3.854||z<projection||z>=end+.542)return
  return landing-rise*Math.min(steps,Math.max(0,Math.floor((z-porch)/tread)))
}
