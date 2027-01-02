import { Frame, clamp, lerp, smooth, type V2, type V3 } from './math.ts'

export const lakeDiningId='103947058'
// Origin at the upper doors. The east elevation faces the junction of
// Hubin and Lingbo roads. The second restaurant faces uphill to the SW.
export const lakeHall=new Frame(646.810659,-23.136471,1.361097)
export const base=7.798,deck=3.414,highGround=1.588
export const sideDoor=new Frame(-13.981,-39.553,-2.0188725)
export const sidePoint=(x:number,z:number)=>lakeHall.world(...sideDoor.world(x,z))
export function atHall(x:number,h:number,z:number):V3{
  const [u,v]=lakeHall.world(x,z)
  return [u,h+base,v]
}
export function atSide(x:number,h:number,z:number):V3{
  const [u,v]=sidePoint(x,z)
  return [u,h+base,v]
}

export const screen={corner:1.327,opening:3.461,end:5.543,rake:.723,top:11.906,back:4.631}
export const rim=5.514,stairX=8.389,stairWidth=3.025
export const stops=[-4.223,-2.69,-1.16,1.16,2.69,4.223],stopLine=9.913
export const sideRim=1.375,sideWidth=4.293
// Flights are listed from the doors downhill. The two east stairs share
// a half landing. The red stair on the hill climbs only the upper storey.
export interface Run { back:number,front:number,top:number,low:number,n:number }
export const split=deck*.5
export const east:Run[]=[
  {back:rim,front:8.052,top:deck,low:split,n:11},
  {back:9.178,front:11.714,top:split,low:0,n:11},
]
export const west:Run={back:sideRim,front:4.524,top:deck,low:highGround,n:11}
export const body:V2[]=[[-15.883,0],[-15.883,-35.59],[-12.079,-43.541],[-4.912,-43.541],
  [-4.849,-67.683],[21.34,-67.683],[21.34,0]]

function steps(r:Run,z:number){
  const n=clamp(Math.floor((z-r.back)*r.n/(r.front-r.back)),0,r.n)
  return base+lerp(r.top,r.low,n/r.n)
}
const near=(x:number,z:number)=>x>564&&x<673&&z> -81&&z<22

// The upper terrace is directly over the ground-floor doors. Only the
// area under that balcony needs incoming height to disambiguate levels.
export function lakeHallFloor(x:number,z:number,previous?:number|null) {
  if(!near(x,z))return
  const [u,v]=lakeHall.local(x,z),a=Math.abs(u)
  if(a<10.13&&v>.051&&v<=rim+.0001){
    if(v>rim-.299&&Math.abs(a-stairX)>stairWidth/2-.282&&previous!=null&&previous>base+2)return null
    if(a>6.013||previous!=null&&previous>base+2){
      if(v<.393||a>9.829)return null
      return base+deck
    }
    // Recess below the terrace, with a deeper central doorway between
    // the square piers and the side entrances just behind their front.
    if(a>3.377||v<(a<1.258?.48:a<2.243?2.975:2.73))return null
    return base
  }
  if(v>rim&&v<=east[1].front&&Math.abs(a-stairX)<stairWidth*.5+.132){
    if(Math.abs(a-stairX)>stairWidth*.5-.291)return null
    return v<east[1].back?steps(east[0],v):steps(east[1],v)
  }
  if(v>=rim&&v<9.229&&a>3.381&&a<6.966)return null
  if(v>=2.213&&v<11.968&&u> -15.86&&u<21.21)return base
  if(u< -11&&v< -33&&v> -48){
    const [a,b]=sideDoor.local(u,v)
    if(Math.abs(a)<sideWidth*.5+.222&&b>=0&&b<west.front){
      if(Math.abs(a)>sideWidth*.5-.299)return null
      return steps(west,b)
    }
  }
}

export function lakeHallWalls(mark:(p:V2[])=>void) {
  const outline=(p:V2[])=>mark(p.map(q=>lakeHall.world(...q)))
  outline(body)
  for(const x of stops)outline([[x-.548,stopLine],[x+.548,stopLine]])
  for(const [x,z] of [[-15.883,-10.103],[10.103,21.34]]){
    outline([[x,0],[z,0],[z,2.44],[x,2.44]])
  }
  for(const s of [-1,1]){
    const a=s*3.454,b=s*6.693
    outline([[a,rim],[b,rim],[b,8.855],[a,8.855]])
  }
}

export function gradeLakeHall(x:number,z:number,y:number){
  if(!near(x,z))return y
  const [u,v]=lakeHall.local(x,z)
  const mix=smooth(0,12,Math.max(-21-u,u-23,-66-v,v-14))
  // Leave the side road uphill. Stretch the change of level under the
  // dining room, keeping both sets of bottom treads clear of the slope.
  const up=smooth(-19,-36,v)*smooth(8,-6,u)
  const rear=Math.max(0,-48-v)*.067
  const h=base-.076+up*(highGround+rear)
  return lerp(h,y,mix)
}
