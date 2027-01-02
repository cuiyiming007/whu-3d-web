import { distToSegment, Frame, inside, type V2 } from './math.ts'

// Local coordinates of the old engineering school. Heights are relative
// to Xuefu Road. Mirror only after computing the turn on the west side.
// 1445877063–68 and 1445877075–79 show the landings and oblique flights.
export const road=.113,upper=-5.079,lower=-6.839,ground=-9.856
export const roadAxis=32.067,roadHalf=3.77,roadEnd=51.98
export const rim=38.413,opening=10.733,shoulder=15.948
export const deckFront=44.415,bridge=4.091,mouth=3.193,gate=43.118
// Four corbels under the closer pair of returns, with three equal bays
// between them. The end posts belong to the two sloping rails.
export const corbelPitch=1.931,corbelEnd=1.5*corbelPitch

function flight(start:V2,end:V2,width:number,count:number,high:number,low:number){
  const dx=end[0]-start[0],dz=end[1]-start[1]
  const f=new Frame(...start,Math.atan2(dx,dz)),run=Math.hypot(dx,dz),half=width/2
  const tread=run/count,rise=(high-low)/count
  return {f,run,half,count,high,low,tread,rise,start,end,
    l:f.world(-half,0),r:f.world(half,0),a:f.world(-half,run),b:f.world(half,run)}
}
export type Flight=ReturnType<typeof flight>
const axis=rim+1.334
export const long=flight([13.556,axis],[5.678,axis],2.668,28,road,upper)
const dx=1.543,dz=2.647,ux=dz/Math.hypot(dx,dz)*1.453,uz=-dx/dz*ux
export const diagonal=flight([bridge+ux,deckFront+uz],[bridge+ux+dx,deckFront+uz+dz],2.906,9,upper,lower)
export const last=flight([11.901,48.037],[17.158,49.234],2.416,17,lower,ground)
export const flights=[long,diagonal,last]
export const head:V2=[shoulder,long.r[1]],turn:V2=[6.621,48.329]
// Follow the two concentric walls of 1445877085/86. The lower path runs
// behind the last stone flight. A separate iron-railed stair reaches the
// seats from the track and ends at the height of their top row.
export const seats=-8.428
export const access=flight([23.6,50.925],[20.836,50.195],2.031,9,seats,ground)
export const standFront:V2=[31.635,54.91],standBack:V2=[33.107,51.564]
const landing:V2=[diagonal.r[0]+.458,diagonal.r[1]+.458*dz/dx]
export const backWall:V2[]=[landing,[9.81,44.674],[15.49,45.673],[19.73,46.544],
  [24.178,47.608],[29.264,49.018],[33.783,50.394]]
export const lowerWall:V2[]=[last.r,last.b,access.a,access.l,[27.727,50.853],standBack]
const bank:V2[]=[[21.557,rim],[21.5,42.752],[21.831,44.29],[22.731,45.91],backWall[4]]
export const middle:V2[]=[[0,rim],long.a,long.b,long.r,head,[shoulder,rim],
  ...bank,...backWall.slice(0,4).reverse(),diagonal.r,diagonal.l,[0,deckFront]]
export const slope:V2[]=[...bank,backWall[5],backWall[6],[33.241,rim]]
export const bend:V2[]=[diagonal.a,diagonal.b,landing,...backWall.slice(1),
  ...lowerWall.slice().reverse(),last.l,turn]
export const aisle:V2[]=[access.r,access.l,lowerWall[4],standBack,standFront,[27.161,53.193]]
export const toe:V2[]=[last.a,last.b,access.a,access.b,[24.56,52.438],[20.276,53.48],[16.53,51.742]]

// Rails follow the surface of each sloping flight. Reserve space on
// either side of each post when traversing the individual treads.
export const middleRails:[V2,V2][]=[
  [[0,deckFront],diagonal.l],[diagonal.r,diagonal.b],
  [long.b,[shoulder,long.r[1]]],[[shoulder,rim],head],
]
export const bendRails:[V2,V2][]=[[diagonal.a,turn],[turn,last.l]]
export const pipeRails:[V2,V2][]=[[access.r,access.b],[access.r,aisle[5]],[aisle[5],standFront]]
function nearRail(segments:[V2,V2][],x:number,z:number){
  return segments.some(([a,b])=>distToSegment(x,z,a,b)<.294)
}
export function treadHeight(b:Flight,i:number){
  return b.high-i*b.rise
}
export function fieldStairFloor(x:number,z:number,previous?:number){
  const u=Math.abs(x)
  if(z<35.66||z>55||u>roadEnd)return
  if(x>-.808&&x<.298&&Math.hypot(x+.274,z-rim+.402)<.446)return null
  if(z<rim){
    if(z>rim-.356&&(u<opening+.285||u>shoulder-.33&&u<47.86))return null
    return road
  }
  if(u>21.557&&u<47.872&&z<rim+.312)return null
  if(u>33.783)return
  if(u>=20.38){
    const [a,v]=access.f.local(u,z)
    if(v>=0&&v<=access.run&&Math.abs(a)<=access.half){
      if(Math.abs(a)>access.half-.223)return null
      return treadHeight(access,Math.floor(v/access.tread))
    }
    if(inside(aisle,u,z))return nearRail(pipeRails,u,z)?null:seats
    if(inside(slope,u,z))return null
  }
  if(u<mouth-.264&&z>gate+.306&&previous!==undefined&&previous<lower-.62){
    // The condenser occupies the east jamb, below the bridge only.
    if(x<.901-mouth&&z<gate+1.151)return null
    return ground
  }
  if(u>shoulder-.32&&u<=shoulder+.31&&z<long.r[1]+.242)return null
  if(u>=long.start[0]&&u<shoulder&&z<=long.r[1])
    return z>long.r[1]-.313?null:road
  for(const b of flights){
    const [a,v]=b.f.local(u,z)
    if(v<0||v>b.run||Math.abs(a)>b.half+.016)continue
    if(Math.abs(a)>b.half-.313)return null
    return treadHeight(b,Math.floor(v/b.tread))
  }
  if(inside(middle,u,z)){
    if(z<rim+.184||nearRail(middleRails,u,z))return null
    return upper
  }
  if(inside(bend,u,z))return nearRail(bendRails,u,z)?null:lower
  if(inside(toe,u,z))return ground
  if(z<deckFront+.311&&u<bridge+.274)return null
  if(z>=deckFront&&u<diagonal.a[0]+(z-diagonal.a[1])*dx/dz-.237)return ground
  if(u<=17.32&&z>=turn[1]+.352+(u-turn[0])*.174)return ground
  if(z<49.37&&u<17.452)return null
}
