import { boundsOf, Frame, inside, lerp, smooth, type V2, type V3 } from './math.ts'
import type { CampusData } from './terrain.ts'

export const COURTS=new Frame(-26,224,.229)
export const low=10, high=20
export function atCourt(u:number,y:number,v:number):V3{
  const [x,z]=COURTS.world(u,v)
  return [x,y,z]
}
const drive=15.839
// Keep the lane above both planted slopes. The three planes meet along
// vertical seams. The walkable elevation uses the same cross sections.
export const lanes=[
  {l:-.764,r:18.438,n:31.115,s:36.753,n2:14.604,s2:20.242,y:10.092,y2:drive},
  {l:18.438,r:23.438,n:-49.964,s:20.242,n2:-49.964,s2:20.242,y:drive,y2:drive},
  {l:23.438,r:36.611,n:14.943,s:19.151,n2:14.697,s2:18.905,y:drive,y2:20.104},
  {l:36.611,r:40.263,n:14.697,s:18.905,n2:14.617,s2:18.825,y:20.104,y2:20.104},
]
export function laneFloor(u:number,v:number){
  for(const {l,r,n,s,n2,s2,y,y2} of lanes)if(u>=l&&u<=r){
    const t=(u-l)/(r-l)
    if(v>=lerp(n,n2,t)&&v<=lerp(s,s2,t))return lerp(y,y2,t)
  }
}
// The lakeside apron and the upper enclosure are separate sports grounds.
// Keep the change of level in the planted strip and the path between them.
export function gradeCourts(x:number,z:number,y:number) {
  if(x< -129||x>81||z<122||z>320)return y
  const [u,v]=COURTS.local(x,z)
  const edge=Math.max(-54-u,u-55,-42-14*smooth(-8,11,u)-v,Math.min(Math.max(v-39,u-4.56),v-20.3))
  if(edge>=17)return y
  const north=1-smooth(-44.07,-40.623,v)
  const bank=lerp(low,drive-.175,Math.max(smooth(16.674,21.528,u),north*smooth(4.28,11.65,u)))
  const bed=lerp(bank,high,smooth(28.826,37.237,u))
  const toe=Math.max(0,Math.min(1,(u-11)/17))
  const cap=low+toe*(drive-low-.1)
  const limit=lerp(bed,Math.min(bed,cap),smooth(11.7,19.64,v)*(1-smooth(21,28.5,u)))
  return lerp(limit,y,smooth(0,17,edge))
}

export function meiCourts(data:CampusData){
  return data.grounds.flatMap(([kind,p])=>{
    if(kind!=='basketball'&&kind!=='volleyball')return []
    const {x,z,l,r,n,s}=boundsOf(p.map(t=>COURTS.local(...t)))
    if(x < -38||x>54||z< -33||z>32)return []
    const across=r-l>s-n
    return [{x,z,basket:kind==='basketball',across,base:x>22?high:low}]
  })
}

export const bottom:V2[]=[[-38.648,-34.085],[-2.043,-34.388],[-2.043,32.412],[-38.227,32.6]]
export const side:V2[]=[[-2.043,-34.388],[11.58,-34.641],[11.58,16.871],[3.57,24.03],[-2.043,24.03]]
export const enclosure=new Frame(38.943,-10.362,.02)
export const ex=16.021, ez=24.984
// Gates on the short ways to the tree-lined path and the theatre.
export const opening=1.482
export const gates=[-1.824,4.127]
export function boundaries(draw:(l:number,r:number,n:number,s:number)=>void) {
  draw(-ex-.042,-ex+.042,-ez,ez)
  draw(ex-.042,ex+.042,-ez,ez)
  for(const [i,v] of [-ez,ez].entries()){
    draw(-ex,gates[i]-opening,v-.041,v+.041)
    draw(gates[i]+opening,ex,v-.041,v+.041)
  }
}

export function sportsFloor(x:number,z:number){
  if(x< -78||x>44||z<167||z>271)return
  const [u,v]=COURTS.local(x,z),[a,b]=enclosure.local(u,v)
  if(Math.abs(a)<=ex&&Math.abs(b)<=ez)return high+.127
  const lane=laneFloor(u,v)
  if(lane!==undefined)return lane
  if(inside(bottom,u,v)||inside(side,u,v))return low+.127
}

export function barriers(data:CampusData,mark:(p:V2[])=>void){
  const rect=(l:number,r:number,n:number,s:number,f?:Frame)=>{
    mark([[l,n],[r,n],[r,s],[l,s]].map(([x,z])=>f?COURTS.world(...f.world(x,z)):COURTS.world(x,z)))
  }
  boundaries((l,r,n,s)=>rect(l,r,n,s,enclosure))
  rect(-18.194,18.194,-.261,.261,new Frame(-20.014,32.564,.0066))
  rect(11.608,12.062,-34.39,16.37)
  for(const u of [-29.239,-11.755])rect(u-7.861,u+7.861,-34.16,-33.7)
  rect(.376,3.8,22.422,23.09)
  for(const {x,z,basket,across} of meiCourts(data)){
    const f=new Frame(x,z,across?Math.PI/2:0)
    if(basket)for(const v of [-14.768,14.768])rect(-.144,.144,v-.144,v+.144,f)
    else rect(-5.21,5.21,-.068,.068,f)
  }
}
