import { smooth } from './math.ts'

// No. 12. The wider jambs face the two ends of the house. Only the
// ground-floor arches move inwards. The balconies above stay centred.
export const half=8.826,front=5.887,projection=2.506,wall=front-projection
export const span=4.954,court=half-span,centre=half-span/2,pier=.975
export const outer=1.743,inner=1.042,inset=(inner-outer)/2,arch=centre+inset
export const opening=span-outer-inner,toe=.763,heel=.296,sideOpening=projection-toe-heel
export const returnPier=.221,threshold=.268,base=.603,low=2.901,deck=3.12,belt=4.137
export const upper=6.25,cap=7.231,eave=9.396
export const sign={x:2.363,z:front-.139}
export const stair={left:-5.837,w:1.621,foot:-.437,end:-5.708,last:-7.731,level:3.127,steps:17}
export const lane=.094,apron=.083,step=.181
// The uphill edge of the cross path meets the mossy stone wall.
// Only the corner and part of its return are visible in the east views.
export const bank={left:half+stair.w+.115,right:15.367,z:2.761,end:-4.846,top:1.412}

export function floor12(x:number,z:number){
  const a=Math.abs(x)
  if(z>=wall&&z<=front&&a>=court&&a<=half)return threshold
  if(z>front&&z<=front+.216&&Math.abs(a-arch)<opening/2+.049)return step
  if(x>=half&&x<=half+stair.w&&z<front&&z>=stair.last){
    if(z>=stair.foot)return lane
    if(z<=stair.end)return stair.level
    const f=(stair.foot-z)/(stair.foot-stair.end)
    return lane+(stair.level-lane)*Math.min(1,f+.5/stair.steps)
  }
  if(z< -front&&z>=stair.last&&x>stair.left&&x<=half)return stair.level
  if(x>=half+stair.w&&x<=bank.right&&z>=bank.z&&z<=front)return lane
  if(a<=9.725&&z>=6.564&&z<9.894)
    return z>6.674&&z<9.658&&a<9.581?.13:.081
  if(a<8.923&&z>wall-.092&&z<6.564)return apron
}

// Clear the ground-floor casement and the foot of the steps on the east.
// Keep the original bank below the footpath to the west.
export const terrace12=(u:number,v:number)=>2.64*smooth(1.224,-9.315,v)
  -.817*smooth(3.8,7.93,u)*smooth(-6.238,-.765,v)*smooth(5,1.326,v)

export function walls12(box:(x:number,z:number,w:number,d:number)=>void){
  for(const s of [-1,1]){
    box(s*(half-outer/2),front-toe/2,outer,toe)
    box(s*(court+inner/2),front-toe/2,inner,toe)
    box(s*(half-pier/2),wall+heel/2,pier,heel)
    box(s*(court+returnPier/2),wall+heel/2,returnPier,heel)
  }
  box((bank.left+bank.right)/2,(bank.z+bank.end)/2,bank.right-bank.left,bank.z-bank.end)
  box(sign.x,sign.z,.867,.562)
  box(half+stair.w+.071,(stair.foot+stair.last)/2,.142,stair.foot-stair.last)
  box((half+stair.w+stair.left)/2,stair.last-.063,half+stair.w-stair.left,.126)
}
