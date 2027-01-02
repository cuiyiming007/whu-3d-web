import { clamp, lerp, smooth } from './math.ts'

// No. 16 has a flush arched surround on the south wall. The two stacked
// balconies project to the west, with a short return stair at the back.
export const half=4.805,front=3.741,base=.087,threshold=.244
export const low=2.598,belt=3.822,high=6.99,balcony=5.322
export const door=2.388,arch=2.594,board={x:.368,z:4.688}
export const court=1.988,west={x:-7.244,front:.984,stop:-3.676,w:1.594,back:-6.963}
export const side={edge:-6.371,south:-.351,north:-3.694,foot:-4.567,door:-1.441}
export const annex={x:-1.047,z:-9.978,w:11.504,d:5.106,wall:-8.608,edge:-7.425,
  step:-5.711,first:2.963,width:1.107,centre:-4.727}
export const tea={x:10.754,z:.182,level:2.232,radius:1.165,seat:.194,
  cx:12.474,cz:-1.066,r:5.852}
export const east={x:5.765,w:1.549,foot:3.711,end:-1.473,join:6.596,north:-6.69,south:-4.481,endX:11.163}
export const bench={x:9.209,z:2.718}

export function terrace16(x:number,z:number){
  // The bank falls sharply to meet the base of the east wall. A narrow
  // level strip runs behind the house and under the covered link.
  const rear=smooth(-.225,-5.942,z)
  const shoulder=smooth(4.93,7.121,x)*smooth(4.829,.474,z)
  const patch=smooth(8.044,5.992,Math.hypot(x-tea.cx,z-tea.cz))
  const edge=1.756*clamp((east.foot-z)/5.382,0,1)
  const bank=Math.min(2.065,.096+.153*(x-7.262)-.35*(z-3.062))
  return Math.max(1.769*rear,edge*shoulder,patch*bank,1.834*smooth(4.846,8.156,x)*smooth(-5.353,-8.489,z))
}

const climb=(t:number,n:number,a:number,b:number)=>lerp(a,b,Math.min(n,1+Math.floor(t*n))/n)
export function floor16(x:number,z:number){
  if(x> -8.044&&x<6.554&&z>front-.01&&z<7.438)return base
  if(x>west.x-west.w/2&&x<west.x+west.w/2&&z>west.stop&&z<=west.front)
    return climb((west.front-z)/(west.front-west.stop),17,base,court)
  if(x>side.edge&&x< -half&&z<=side.south&&z>side.foot)
    return z>=side.north?low:climb((z-side.foot)/(side.north-side.foot),3,court,low)
  if(x> -8.046&&x< -half&&z<=front&&z>side.south)return base
  if(Math.abs(x-annex.centre)<annex.width/2&&z>=annex.edge&&z<=annex.step)
    return climb((annex.step-z)/(annex.step-annex.edge),6,court,annex.first)
  if(Math.abs(x-annex.x)<=annex.w/2&&z>=annex.wall&&z<annex.edge)return annex.first
  if(x>=-8.044&&x<=east.join&&z>=annex.edge&&z<=-front)return court
  if(x>= -8.044&&x<side.edge&&z>=-front&&z<=west.stop)return court
  if(x>half&&x<=6.799&&z>=-front&&z<=front)
    return z>=east.foot?base:z<=east.end?court:climb((east.foot-z)/(east.foot-east.end),13,base,court)
  if((x-tea.cx)**2+(z-tea.cz)**2<tea.r**2)return tea.level
  if(x>=east.join&&x<=east.endX&&z>=east.north&&z<=east.south)
    return x>east.join+.52?tea.level-.006:(court+tea.level)/2
}

type Block=(x:number,z:number,w:number,d:number)=>void
export function walls16(box:Block){
  box(board.x,board.z,.714,.375)
  const {w,d,x,z,wall,edge,centre,width}=annex
  box(x,(z-d/2+wall)/2,w,wall-z+d/2)
  for(const l of [x-w/2+.264,x+w/2-.254])box(l,(wall+edge)/2,.528,edge-wall)
  for(const [l,r] of [[x-w/2,centre-width/2],[centre+width/2,x+w/2]])box((l+r)/2,edge,r-l,.117)
  for(const s of [-1,1]){
    box(centre+s*(width+.056)/2,(edge+annex.step)/2,.082,annex.step-edge)
    box(west.x+s*(west.w/2-.047),(west.stop+west.front)/2,.087,west.front-west.stop)
    box(east.x+s*(east.w/2-.039),(east.foot+east.end)/2,.074,east.foot-east.end)
  }
  box(side.edge,(side.north+side.south)/2,.29,side.south-side.north)
  box((side.edge-half)/2,side.south,-half-side.edge,.171)
  box(-8,(west.stop+edge)/2,.126,west.stop-edge)
  box(-6.576,-6.279,.318,.312)
  const {x:u,z:v,radius:r,seat}=tea
  box(u,v,1.316,1.316)
  for(const s of [-1,1])for(const t of [-1,1])box(u+r*.707*s,v+r*.707*t,seat*2,seat*2)
  box(bench.x,bench.z,1.907,.542)
}
