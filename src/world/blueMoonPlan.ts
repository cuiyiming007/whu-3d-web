import { Frame,clamp,lerp,smooth,type V2 } from './math.ts'

// The south front faces the sports hall. The diagonal edge follows the
// bank. A service lane passes under the building twice, open in between.
export const blueMoon=new Frame(397.2,-453.9,-.118566932)
export const moonId='r20205019-0'
export const west=-46.071,east=46.124,front=37.941,north=-38.011
export const left=-23.126,right=-12.526,center=(left+right)/2,court=18.146
export const lobby=-36.911,door=4.234,soffit=door+4.258
export const rear=(x:number)=>lerp(north,front,(x-west)/(east-west))
export const linkFront=(x:number)=>lerp(3.554,12.786,(x-left)/(right-left))
export const linkBack=(x:number)=>lerp(-9.308,-1.119,(x-left)/(right-left))
export const yard=44.565,corner=30.258
export const landing=-10.882,low=1.727
export const shore=-21.264,road=52.278,axis=-17.61
export const treesFront=[-44.17,-38.023,-31.872,-25.731,-9.532,-3.344,2.844,9.032,15.221,21.409]
export const treeZ=41.753
export const driveHeight=(z:number)=>z<=landing?lerp(1.592,low,clamp((z-shore)/(landing-shore))):
  lerp(door,4.175,clamp((z-yard)/(road-yard)))
export const lane=(z:number)=>lerp(low,door,clamp((z-landing)/(front-landing)))

export function nearMoon(x:number,z:number){
  return x>324&&x<466&&z> -509&&z< -388
}

export function moonFloor(x:number,z:number){
  if(z>=shore&&z<landing){
    const t=(z-shore)/(landing-shore)
    if(x>lerp(axis-2.1,left,t)&&x<lerp(axis+2.1,right,t))return driveHeight(z)
  }
  if(z>=yard&&z<road&&x>west&&x<24.49)return driveHeight(z)
  if(z>=front&&z<yard&&x>west&&x<corner)return door
  if(x>left&&x<right&&z>=landing&&z<front)return lane(z)
}

// Keep all ground triangles below the inclined passage. Outside the
// corners a shallow bevel meets the grade of the existing paved roads.
export function moonGrade(x:number,z:number,y:number){
  const a=Math.max(left-4-x,x-right-4,landing-z,z-front)
  if(a<5.3)y=lerp(Math.min(y,lane(z)-.295),y,smooth(0,5.3,a))
  const b=Math.max(west-x,x-corner,front-z,z-yard)
  if(b<6.973){
    const h=x>right+4||x<left-4?door-.228:Math.min(y,door-.205)
    y=lerp(h,y,smooth(0,6.973,b))
  }
  return y
}

export function moonBarriers(mark:(p:V2[])=>void){
  for(const x of treesFront)
    mark([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>blueMoon.world(x+a*.163,treeZ+b*.163)))
  for(const [a,b] of [[west,left],[right,east]]){
    const p:V2[]=[[a,front],[b,front],[a,rear(a)]]
    if(b<east)p.splice(2,0,[b,rear(b)])
    mark(p.map(([x,z])=>blueMoon.world(x,z)))
  }
}
