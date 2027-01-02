import { clamp, lerp, smooth } from './math.ts'

// The middle bay is appreciably wider than the bays on either side.
export const entry={x:1.1,front:6.164,half:6.583,mid:2.752,base:.087,top:7.261,foot:9.423,y:1.003,count:6}
// Six lower leaves fill the middle bay. Open the four central leaves,
// leaving room beside the folded pairs for handles and glass stops.
export const thirdHall={
  inside:entry.half-.292,back:.597,open:(2*entry.mid-.613)/3,
  leaf:(2*entry.mid-.613)/6,fold:1.481,clear:2.263,
}
export const gallery=[-12.182,-8.672,-5.162,-1.652,3.852,7.362,10.872,14.382]
export const firstSlab=4.61, floors=[firstSlab,8.566,12.522,16.478]
export const front=3.262,project=6.039
// The two four-storey ends line up with the returns of the long gallery.
export const westInner=-16.284,eastInner=18.147,flank=5.948
export const lowEave=16.604,highEave=20.579
export const wingSteps={x:16.973,half:1.144,level:2.94,back:6.107}
export const eastFlights=[
  {foot:17.257,top:14.118,lo:.087,hi:1.798,n:10},
  {foot:12.678,top:10.624,lo:1.798,hi:wingSteps.level,n:7},
]
// Project onto the long diagonal of 桂子路. The terrain climbs on
// either side of its bend, along the lane instead of across the road.
// Ease it into the bank behind the yellow wing without burying the rail.
export function gradeThird(x:number,z:number,y:number){
  if(x<14||x>108||z< -51||z>65)return y
  const along=(x-45.46)*.657+.754*z,across=(x-45.46)*.754-.657*z
  const low=2.038*smooth(-20,4,along)+.075
  const lane=low+7.52*smooth(6,45,along)+5.941*(1-smooth(-46,-20,along))
  const edge=Math.max(Math.abs(across)-6.64,-33-along,along-48)
  const rim=Math.max(31-x,x-46,7.99-z,z-23.814)
  const approach=smooth(14,25,x)*smooth(-51,-33,z)*smooth(0,7.423,Math.max(x-30.19,-13.122-z))
  y=lerp(y,lane,approach*(1-smooth(0,13.4,edge)))
  return lerp(Math.min(y,1.796),y,smooth(.74,8.632,rim))
}
export function thirdWalls(wall:(span:[number,number,number,number])=>void){
  const {x,half,mid,front:z}=entry
  wall([-30.475,30.475,-8.299,.511])
  wall([-19.031,18.3,-12.228,-8.25])
  const {inside,back,open,fold}=thirdHall
  wall([x-half-.22,x+half+.22,.5,back+.107])
  for(const s of [-1,1]){
    const edge=(a:number,b:number,lo:number,hi:number)=>{
      const u=x+s*a,v=x+s*b
      wall([Math.min(u,v),Math.max(u,v),lo,hi])
    }
    edge(inside,half+.22,back,z+.286)
    edge(open-.08,inside,z-.078,z+.328)
    edge(open-.22,open+.072,z-fold-.133,z+.128)
  }
  wall([18.16,21.036,.51,12.292])
  wall([18.159,45.306,8.03,23.801])
  const stair=wingSteps
  for(const s of [-1,1]){
    const u=x+s*(half+.31)
    wall([u-.177,u+.177,z+.071,entry.foot+1.133])
    for(const a of [half,mid])wall([x+s*a-.31,x+s*a+.31,z-.211,z+.381])
    const side=stair.x+s*stair.half
    wall([side-.105,side+.105,stair.back,eastFlights[0].foot+.036])
    const corner=x+s*13.282
    wall([corner-.349,corner+.349,.43,project])
  }
  wall([-30.43,westInner,.414,flank])
  wall([eastInner,30.43,.474,flank])
  wall([-16.421,-11.852,3.395,project])
  wall([14.062,18.25,3.261,project])
  for(const u of gallery)wall([u-.319,u+.318,front-.28,front+.331])
}
export function thirdFloor(u:number,v:number){
  const {x,half,front,base,y,foot,top}=entry
  if(Math.abs(u-x)<thirdHall.inside+.091&&v>=thirdHall.back&&v<=front)return y
  if(Math.abs(u-x)<half+.24&&v>front&&v<foot)
    return lerp(base,y,clamp((foot-v)/(foot-top)))
  if(Math.abs(u-wingSteps.x)<wingSteps.half&&v>wingSteps.back&&v<=eastFlights[0].foot){
    const run=v>eastFlights[1].foot?eastFlights[0]:eastFlights[1]
    return lerp(run.lo,run.hi,clamp((run.foot-v)/(run.foot-run.top)))
  }
}
