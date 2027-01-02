// No. 10. Distances in the south elevation were fitted to the east and
// west views, the blue house number and a close-up of the museum entrance.
export const hw=9.695,hz=3.923,paving=.104
export const step=.328,plinth=.696,low=1.158,head=2.281
export const door=6.223,dw=1.316,title=2.681,nameplate=.352,dh=title-nameplate-step
export const stair={toe:.408,back:.092,width:dw+.139,rise:(step-paving)/2}

export function approach10(u:number,v:number){
  if(Math.abs(Math.abs(u)-door)>=stair.width/2||v>hz+stair.toe)return paving
  return v>hz+stair.back?paving+stair.rise:step
}
export const belt=.206,first=paving+3.627,second=first+3.112,eave=paving+8.724
export const bay=7.263,lights=2.485,overhang=.656
export const guide={x:-.015,z:hz+.869,w:.789,d:.536}
export const trunk={x:-hw-.377,z:hz+.483}
export const near=hz+1.614,far=near+4.354
export const edge=hw+1.177
