import { Frame, lerp, smooth } from './math.ts'

export const mapleTwo='103940892',mapleTwelve='103940891'
export const lowerWing=new Frame(648.3,458.95,-.165148677415)
export const mapleThree='103940881'
export const mapleThreeFace=new Frame(582.8,462,-.110657221174)
export const mapleApron=25.432
// Only the landing in front of the upper wing is flat. The second
// wing stands one building depth forward on the descending road.
export function gradeMapleDorms(x:number,z:number,y:number){
  if(x>618&&x<663&&z>437&&z<482){
    const [u,v]=lowerWing.local(x,z)
    // Continue the entrance level across the first row of barred
    // windows. Leave the high wing and the canteen steps alone.
    const d=Math.max(-u-12.991,u-1.406,-v-1.43,v-6.065)
    const base=lerp(15.306,Math.min(y,15.306),smooth(1.491,5.812,u))
    return lerp(base,y,smooth(0,11.734,d))
  }
  if(x<557||x>608||z<444||z>488)return y
  const [u,v]=mapleThreeFace.local(x,z)
  return lerp(mapleApron,y,smooth(0,9.83,Math.max(Math.abs(u)-11.975,-v-3.681,v-11.429)))
}

export function mapleThreeWalls(mark:(pts:ReturnType<Frame['world']>[])=>void){
  const point=(u:number,v:number)=>mapleThreeFace.world(u,v)
  const rect=(l:number,r:number,n:number,s:number)=>
    mark([point(l,n),point(r,n),point(r,s),point(l,s)])
  rect(2.682,9.964,-.2,2.788)
  rect(-9.62,1.682,1.955,2.568)
  rect(-9.197,-.644,8.022,9.446)
}
export const mapleFourteen='103940876',doubleBlock='103944696'
export const mapleCourt=new Frame(458.8,435,-.04820823)
export const courtWidth=45.657,stackSpacing=7.054,stackHalf=1.966
export const courtRecess=1.426,stairStart=16.753

// Both the 2025 housing guide and the older photographs distinguish
// private bathrooms from balconies. In particular No. 12 has no balcony.
const balconies=new Set(['枫园一舍','枫园二舍','枫园三舍','枫园四舍',
  '枫园十一舍','枫园十三舍','枫园十四舍'])
export function mapleBalcony(name:string){
  return balconies.has(name)
}

// The two doors on the common north wall face the alley. Its positive
// local axis runs west, towards the end marked 六 on the housing map.
export function mapleDoor(id:string,name:string,u:number){
  return id===doubleBlock?u>0?'枫园六舍':'枫园七舍':name
}

// Used only where the footprint has no entrance node. No. 14 opens
// into the court, the other doors face the nearest access lane.
export function mapleEntry(id:string){
  switch(id){
    case mapleFourteen:return mapleCourt.world(0,0)
    case '103940887':return [652.4,389] as const
    case '103940892':return [648.3,459] as const
    case '103940890':return [717.1,392.6] as const
    case '103940891':return [717.9,436.9] as const
    case '103944703':return [783.2,505] as const
    case '103944704':return [780.8,521.2] as const
  }
}

export function inMapleCourt(x:number,z:number){
  if(x<431||x>484||z<432||z>472)return false
  const [u,v]=mapleCourt.local(x,z)
  // Keep the central ramp, the east approach and the north apron clear.
  return Math.abs(u)<23.6&&v> -1&&v<32&&(v<11||u> -10)
}

// The path through the east side of the court and the tower entrance
// lie on different axes. Its western rail leaves a turn onto the apron.
export const forecourt=[12.111,27.98] as const
export const eastStair=[20.476,26.947,24.566] as const
export function rampEdge(side:number,t:number){
  return [15.268+.286*t+side*3.676,forecourt[0]+(forecourt[1]-forecourt[0])*t] as const
}
export function courtBarriers(mark:(pts:ReturnType<Frame['world']>[])=>void) {
  const rect=(l:number,r:number,n:number,s:number)=>
    mark([mapleCourt.world(l,n),mapleCourt.world(r,n),mapleCourt.world(r,s),mapleCourt.world(l,s)])
  const w=courtWidth*.5
  rect(eastStair[0],eastStair[1],22.31,eastStair[2]+.102)
  rect(-w,-stackSpacing*.5,-.1,1.575)
  rect(stackSpacing*.5,w,-.1,1.575)
  for(const side of [-1,1]){
    const a=side*w
    rect(a-2.352,a+2.352,0,side<0?27.66:22.463)
    const at=(t:number,du:number)=>{
      const [x,z]=rampEdge(side,t)
      return mapleCourt.world(x+du,z)
    }
    mark([at(0,-.072),at(0,.072),at(1,.072),at(1,-.072)])
  }
}
