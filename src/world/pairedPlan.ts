import { smooth, lerp } from './math.ts'

// Nos. 4–7 and 9. The narrow landing windows on the uphill wall fall
// between the storeys. In plan the rear entrances align with the top
// windows, while the front arches step inwards from the gable axes.
export const half=8.755,front=5.578,projection=2.461,wall=front-projection,span=4.947
export const court=half-span,centre=half-span/2,pier=.975,outer=1.708,inner=1.021
export const inset=(inner-outer)/2,arch=centre+inset,opening=span-outer-inner
export const toe=.682,heel=.268,sideOpening=projection-toe-heel
export const apron=.087,threshold=.32,step=.214,lip=.157,base=.827,door=6.301
export const deck=2.933,belt=3.829,upper=5.949,cap=6.835,eave=9.235
export const entry=1.17,leaf=1.44,ring=.262,sill=2.947,lane=2.313,ledge=1.246,tread=.334
export const width=half*2,depth=front+wall
export const guides:Record<number,[number,number,number]>={
  4:[.673,5.296,-.372],5:[1.841,5.962,-.198],9:[1.716,6.185,.023],
}
// The paving at No. 9 turns with the uphill edge of the middle drive.
export const turn=[-half-.432,-8.321,-7.105,7.174,half+.432]
const contour=[6.191,6.868,7.182,7.185,7.086]
export function garden(no:number,x=0){
  if(no!==9)return 9.123
  for(let j=1;j<turn.length;j++)if(x<=turn[j])
    return lerp(contour[j-1],contour[j],(x-turn[j-1])/(turn[j]-turn[j-1]))
  return contour[4]
}
// At No. 4 the right-hand passage stays level beyond the first ground
// floor window. The lower flight is visible from the foot of the hill.
export const east={side:half+1.531,foot:-.466,tread:.321,count:14,lip:.237}
export const eastTop=east.foot-east.count*east.tread
export const eastLevel=(i:number)=>apron+(lane-apron)*i/east.count
export const fanPalm={x:-1.911,z:5.216,h:6.196},notice={x:-3.311,z:5.616}
export const narrowStep={x:5.779,width:1.594,lip:.237}
export const bank=(z:number)=>2.164*smooth(wall-1.023,-front+.481,z)-.123
export function fourthBank(x:number,z:number){
  const y=bank(z)
  // Recess the entire terrain cell under the first riser. Without
  // this the uphill triangle protrudes through the lower landing.
  if(x<4||z>3.117||z< -8.51)return y
  return lerp(.029,2.347,smooth(-2.613,-6.737,z))-.152*smooth(-1.685,1.756,z)
}

export function pairedFloor(no:number,x:number,z:number){
  const a=Math.abs(x)
  if(z>=wall&&z<=front&&a>=court&&a<=half)return threshold
  if(no===4){
    const t=narrowStep
    if(z>front&&z<=front+t.lip&&Math.abs(a-t.x)<t.width/2)return step
    if(a>half&&a<=half+east.lip&&z>=wall+heel&&z<=front-toe)return step
    if(x>=half&&x<=east.side&&z>=-front&&z<=front){
      if(z>=east.foot)return apron
      if(z<=eastTop)return lane
      return eastLevel(Math.ceil((east.foot-z)/east.tread))
    }
  }else if(z>front&&z<=front+lip&&Math.abs(a-arch)<opening/2)return step
  if(a<half+1.531&&z<= -front&&z>= -front-2.365){
    const v=-front-z
    if(v<=ledge&&Math.abs(a-entry)<=leaf/2+.028)
      return lane+(sill-lane)*Math.min(3,Math.ceil((ledge-v)/tread))/3
    return lane
  }
  if(z>=wall-.08&&z<=garden(no,x)&&a<=half+.432)return apron
}

export function pairedWalls(no:number,box:(x:number,z:number,w:number,d:number)=>void){
  if(guides[no]){
    const [x,z]=guides[no]
    box(x,z,1.061,.588)
  }
  if(no===4){
    box(fanPalm.x,fanPalm.z,.527,.531)
    box(notice.x,notice.z,.774,.267)
  }
  if(no===9)box(-2.341,5.178,.387,.397)
  for(const s of [-1,1]){
    box(s*(half-outer/2),front-toe/2,outer,toe)
    box(s*(court+inner/2),front-toe/2,inner,toe)
    box(s*(half-pier/2),wall+heel/2,pier,heel)
    box(s*(court+.112),wall+heel/2,.224,heel)
    for(const t of [-1,1])box(s*entry+t*(leaf/2+.167),-front-ledge/2,.271,ledge)
  }
}
