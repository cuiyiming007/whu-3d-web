import { Frame, inside, lerp, type V2, type V3 } from './math.ts'

// Coordinates along the nosings and down the flight, in metres. The
// eastern rail has a dogleg. The opposite edge follows the lawn at an
// oblique angle. Their separation changes by over a third on the way up.
export const museumLevel=3.04, toeLevel=.115, stairCount=26
export const museumRun=16.02
const angle=.61827,offset=15.786
export const museumSteps=new Frame(offset*Math.sin(angle),offset*Math.cos(angle),angle)
const mid=(museumLevel+toeLevel)*.5
type Section=[V3,V3,V3,V3,V3]
// Across each section, the pale paving is between the second and third
// points. Two separate runs meet a level transverse landing. On the west
// the stone risers remain continuous down to the foot of the steps.
const crown:Section=[
  [-7.49,museumLevel,0],[20.06,museumLevel,0],[22.58,museumLevel,0],
  [28.42,museumLevel,0],[34.57,museumLevel,0],
]
const upper:Section=[
  [-6.98,mid,7.18],[9.79,mid,7.18],[12.31,mid,8.01],[20.67,mid,8.01],[27.97,mid,8.01],
]
const lower:Section=[
  [-5.83,mid,8.84],[-.71,mid,8.84],[1.81,mid,8.84],[12.31,mid,8.01],[27.97,mid,8.01],
]
const toe:Section=[
  [-5.35,toeLevel,museumRun],[12.11,toeLevel,museumRun],[14.63,toeLevel,museumRun],
  [18.36,toeLevel,museumRun],[21.37,toeLevel,museumRun],
]
const u=(p:V3):V2=>[p[0],p[2]]
function section(a:Section,b:Section,t:number):Section{
  return a.map(([x,y,z],i)=>[lerp(x,b[i][0],t),lerp(y,b[i][1],t),lerp(z,b[i][2],t)]) as Section
}
export const museumBands=[0,1].flatMap(j=>{
  const start=j?lower:crown,end=j?toe:upper
  const rows=Array.from({length:stairCount/2+1},(_,i)=>section(start,end,2*i/stairCount))
  return rows.slice(1).map((front,i)=>({back:rows[i],front}))
})
export const stairLanding=[upper[0],upper[1],upper[2],lower[2],lower[1],lower[0]].map(u)
export const leftRail=[crown[0],upper[0],lower[0],toe[0]]
export const rightRim=[crown[4],toe[4]]
// The lower landing fans out to the diagonal walk from Xuefu Road.
// Its short western edge meets the path by the foot of the lawn.
export const arrival:V2[]=[[-11.84,museumRun],[toe[4][0],museumRun],[22.174,16.314],
  [31.839,12.167],[33.403,13.635],[22.742,18.525],
  [-7.746,35.612],[-9.612,27.293]]
export const stairHead=[crown[0],crown[4]].map(p=>museumSteps.world(...u(p)))
export const stairStone:V2[]=[[36.08,3.21],[37.82,2.74],[40.21,4.63],[40.439,6.64],
  [39.752,8.31],[36.983,8.31],[36.57,7.46],[35.97,5.21]]
// The thin iron edge and the boulder are solid. The approach to both
// ends of the diagonal path and the turn in the middle remain open.
export function stairWalls(mark:(p:V2[])=>void){
  mark(stairStone)
  for(const edge of [leftRail,rightRim]){
    for(let i=1;i<edge.length;i++){
      const [x,,z]=edge[i-1],[a,,b]=edge[i]
      mark([[x-.092,z],[x+.092,z],[a+.092,b],[a-.092,b]].map(([u,v])=>museumSteps.world(u,v)))
    }
  }
}

// Interpolate height on the same two triangles as the inclined paving.
// Use the same continuous grade under the stone steps for a steady walk.
function height(a:V3,b:V3,c:V3,x:number,z:number){
  const u=b[0]-a[0],v=b[2]-a[2],p=c[0]-a[0],q=c[2]-a[2],det=u*q-v*p
  const s=((x-a[0])*q-(z-a[2])*p)/det,t=((z-a[2])*u-(x-a[0])*v)/det
  if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001)return a[1]+(b[1]-a[1])*s+(c[1]-a[1])*t
}
export function stairFloor(x:number,z:number){
  if(z>=12.16&&inside(arrival,x,z))return toeLevel
  if(z< -1e-7||z>museumRun+1e-7||x< -7.5||x>34.58)return
  if(inside(stairLanding,x,z))return mid
  for(const {back,front} of museumBands){
    if(z<back[4][2]-.84||z>front[4][2]+.84)continue
    for(let j=0;j<4;j++){
      const h=height(back[j],front[j],front[j+1],x,z)??height(back[j],front[j+1],back[j+1],x,z)
      if(h!==undefined)return h
    }
  }
}
