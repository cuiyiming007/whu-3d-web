import { lerp, smooth } from './math.ts'
import type { Rectangle } from './songyuanFivePlan.ts'

// The origin is the seam between the red name wall and the first
// projecting window, looking south from Hongyi Avenue.
export const workshopBase=6.094
export const outside=8.659,inside=-21.602,returnWall=-22.605
export const passage=.473,pierEnd=5.225
export const piers=[-14.094,-7.113,.045]
export const strip=[-9.553,7.898,4.726,6.35] as const
export const depth=3.944,porch=.366,step=.312
export const side=-25.187,apron=3.235,outer=-22.854,turn=6.472
export const count=14,run=.294,landing=turn-count*run,balcony=2.422

export function gradeWorkshop(x:number,z:number,y:number){
  const d=Math.max(-43.521-x,x-13.6,z-11.762,-66.936-z)
  if(d>10)return y
  const slope=smooth(-5,-49,z)*(1.632-.995*smooth(-4,-34,x))
  const end=smooth(-34.658,-44.781,x)*.644*smooth(-5,8,z)
  return lerp(workshopBase-.113-slope+end,y,smooth(0,9.741,d))
}

export function workshopBarriers(add:Rectangle){
  add(returnWall,outside,-26.592,-depth)
  add(returnWall,inside,-depth,.046)
  for(const x of piers)add(x-.324,x+.324,-.622,.067)
  add(pierEnd,outside,-depth,0)
  add(...strip)
  add(-40.969,side,-18.82,apron)
  add(side,returnWall,-18.82,.044)
  add(-40.969,-29.732,-65.061,-18.82)
  add(-29.732,-24.016,-37.472,-26.452)
  add(-29.732,-16.044,-32.839,-26.516)
  add(-11.593,4.141,-51.11,-35.773)
  add(-7.711,5.521,-35.773,-26.467)
  add(-29.732,-1.115,-65.061,-48.58)
  add(outer-.177,outer+.052,.052,turn)
  add(-40.969,side,turn-.114,turn+.114)
  add(side-.127,side+.063,apron,turn)
  // The turned west corner follows the diagonal curb on Guizi Road.
  add(3.992,5.508,-38.72,-35.397)
}

export function workshopFloor(x:number,z:number){
  if(z< -depth||z>6.934||x< -36.411||x>outside+.293)return
  if(x<returnWall){
    if(z>.045&&z<turn&&x>side&&x<outer)
      return z<landing?balcony:balcony*(count-Math.floor((z-landing)/run))/count
    if(z>apron)return 0
    return
  }
  if(x<inside||x>pierEnd)return 0
  if(z<=0)return porch
  if(z<step*3)return porch*(2-Math.floor(z/step))/3
  return 0
}
