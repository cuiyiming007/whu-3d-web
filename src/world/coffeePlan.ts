import { Frame, lerp, type V3 } from './math.ts'

export const coffeeId='1493323514'
// The footprint is a two-storey café in 南三区. Measure outwards from
// the front wall. The glass vestibule and stairs stand in the garden.
export const coffee=new Frame(166.661,1033.181,-.03417472)
export const courtLevel=15.762,porch=.636,terrace=4.947,turn=2.708
export const first=.363,corner=-3.246,returnLeft=-4.491
export const flight=1.123,gap=.104,back=.076,outer=back+2*flight+gap
export const stepCount=12,returnCount=13
export const landing=2.928,edge=4.368,apron=4.976,finish=8.973
export const pathLeft=.181,pathRight=3.578
export const door=1.852,glassFace=1.387
export const shadeX=-3.276,shadeZ=-2.419

export function coffeePoint(x:number,y:number,z:number):V3{
  const [u,v]=coffee.world(x,z)
  return [u,courtLevel+y,v]
}
export function coffeeStep(k:number,up:boolean){
  const n=up?returnCount:stepCount
  return lerp(up?turn:porch,up?terrace:turn,k/n)
}
export function nearCoffee(x:number,z:number){
  return x>157&&x<176&&z>1020&&z<1045
}
export function coffeeFloor(x:number,z:number){
  const [u,v]=coffee.local(x,z)
  if(u< -5.867||u>5.837||v< -11.12||v>finish)return
  const abs=Math.abs
  // Behind the front rail the deck is the only walkable surface.
  if(v<0){
    if(u< -5.234||u>1.367||v< -4.49||v>-.379&&u<.555)return null
    if((u-shadeX)**2+(v-shadeZ)**2<1.412)return null
    return courtLevel+terrace
  }
  if(u>=corner+.08&&u<first&&v<=outer+.259){
    if(v<back+.116||v>outer-.101||abs(v-(back+flight+gap/2))<.122)return null
    const up=v<back+flight
    const d=up?(u-corner)/(first-corner):(first-u)/(first-corner)
    return courtLevel+coffeeStep(Math.ceil(d*(up?returnCount:stepCount)),up)
  }
  if(u<corner+.08&&u>=returnLeft-.188&&v<outer+.18){
    if(v<back+.114||u<returnLeft+.136||v>outer-.098)return null
    return courtLevel+turn
  }
  if(u<first&&v<landing)return null
  if(u<pathLeft&&v<3.96)return null
  if(v<back+flight+gap&&u>=first){
    if(u>1.379||v>back+flight-.115)return null
    return courtLevel+terrace
  }
  if(v<landing&&u>=first){
    if(u<.601&&v<back+flight+gap+.087||u>.575&&v<glassFace+.248||u>3.54)return null
    return courtLevel+porch
  }
  if(v<landing||u<pathLeft||u>pathRight)return v<3.782?null:undefined
  if(v<edge)return courtLevel+porch*(1-Math.ceil((v-landing)*4/(edge-landing))/4)
  if(v<apron)return courtLevel
  return courtLevel+lerp(0,-.761,(v-apron)/(finish-apron))
}
