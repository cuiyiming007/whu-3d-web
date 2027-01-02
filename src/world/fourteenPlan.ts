import { clamp, lerp, smooth } from './math.ts'

// The gable faces downhill. The address plate is on the west wall at
// the raised approach, above the level of the stepped service court.
export const half=4.571,depth=8.421,projection=2.355
export const front=(depth+projection)/2,wall=front-projection
export const span=4.716,edge=span/2,cx=half-edge,pier=.861,lowPier=1.084
export const toe=.668,heel=.277,lowHeel=.315
export const base=.084,sill=.213,plinthTop=.71,first=2.876,under=2.721,belt=3.806
export const upper=5.814,second=6.062,high=6.977,head=8.612
export const wing={left:-5.343,right:4.19,edge:-8.887,back:-14.079,
  wall:-10.107,level:4.497,foot:-6.819,step:-4.109,width:1.227}
export const court={left:-9.738,right:5.508,back:-1.587,lip:8.308,
  end:-21.312,top:1.693,gate:-6.853,opening:1.336,corner:6.453}
export const paths=[
  {x:-8.066,w:1.721,n:17,foot:4.246,end:court.back,low:base,high:first},
  {x:wing.step,w:wing.width,n:9,foot:wing.foot,end:wing.edge,low:first,high:wing.level},
  {x:-6.387,w:2.009,n:8,foot:10.693,end:court.lip,low:-1.351,high:base},
]
// Continuous with the curved middle lane at its west end. Each section
// stores both edges, as the main walk widens in front of the side wing.
export const approach=[
  [court.corner,wing.edge,-front,first],
  [8.296,-7.405,-4.704,2.694],
  [11.43,-4.187,-1.839,2.119],
  [14.522,-1.213,1.167,1.61],
  [16.193,.549,2.451,1.399],
  // The last triangle follows the skew edge of the road at No. 13.
  [16.455,2.632,2.632,1.399],
]
export function east14(x:number){
  for(let i=1;i<approach.length;i++){
    const [a,b,c,d]=approach[i-1],[u,v,w,y]=approach[i]
    if(x<a||x>u)continue
    const t=(x-a)/(u-a)
    return [lerp(b,v,t),lerp(c,w,t),lerp(d,y,t)]
  }
}
export function floor14(x:number,z:number){
  for(const p of paths)if(Math.abs(x-p.x)<p.w/2&&z>p.end&&z<=p.foot)
    return lerp(p.low,p.high,(1+Math.floor((p.foot-z)*p.n/(p.foot-p.end)))/p.n)
  if(x>=wing.left&&x<=wing.right&&z>=wing.wall&&z<=wing.edge)return wing.level
  if(z>=wing.edge&&z<=-front&&x>=court.end&&x<=court.corner)return first
  if(z>=-front&&z<=court.back&&x>=court.end&&x<=-half)return first
  if(z>=wall&&z<=front&&Math.abs(x-cx)<=edge)return sill
  if(x>court.left&&x<court.right&&z>=wall&&z<=court.lip)return base
  const side=east14(x)
  if(side&&z>=side[0]&&z<=side[1])return side[2]
}

export function terrace14(x:number,z:number){
  const rise=2.561*clamp((3.356-z)/5.677)
  const west=smooth(-3.804,-6.827,x)
  const main=lerp(2.448*smooth(.22,-6.657,z),rise,west)
  const behind=Math.min(2.397,main+1.013*smooth(-1.182,-6.5,z))
  const westGarden=smooth(-11.872,-14.436,z)*smooth(-4.428,-10.132,x)
  const entry=2.418*smooth(-8.755,-12.243,x)*smooth(4.067,-2.053,z)
  const lane=Math.min(2.434,2.261-.176*(x-6.453))
  const ramp=lerp(Math.max(main,behind,entry),lane,smooth(5.234,9.163,x))
  const low=1.241*smooth(5.959,10.682,z)
  const cut=.224*smooth(.003,3.516,z)*smooth(8.281,6.203,x)
  return ramp+1.728*westGarden+1.067*smooth(-11.793,-14.043,z)-low-cut
}

type Block=(x:number,z:number,w:number,d:number)=>void
export function walls14(box:Block){
  for(const s of [-1,1]){
    box(cx+s*(span-lowPier)/2,front-toe/2,lowPier,toe)
    box(cx+s*(span-pier)/2,wall+lowHeel/2,pier,lowHeel)
  }
  const {left,right,edge:e,back,wall:face,step,width}=wing
  box((left+right)/2,(back+face)/2,right-left,face-back)
  for(const x of [left+.213,right-.213])box(x,(face+e)/2,.426,e-face)
  for(const [l,r] of [[left,step-width/2],[step+width/2,right]])box((l+r)/2,e,r-l,.132)
  for(const [a,b] of [[e,court.gate-court.opening/2],[court.gate+court.opening/2,-front]])
    box(court.top,(a+b)/2,.256,b-a)
  for(const p of paths.slice(0,2))for(const s of [-1,1])
    box(p.x+s*(p.w-.103)/2,(p.foot+p.end)/2,.102,p.foot-p.end)
  const p=paths[0]
  for(const [l,r] of [[court.end,p.x-p.w/2],[p.x+p.w/2,-half]])
    box((l+r)/2,court.back,r-l,.094)
  box((court.end+left)/2,e,left-court.end,.163)
  box(-19.105,-7.553,3.15,2.63)
  const stair=paths[2]
  for(const [l,r] of [[court.left,stair.x-stair.w/2],[stair.x+stair.w/2,court.right]])
    box((l+r)/2,court.lip-.092,r-l,.202)
  box(court.right-.086,(wall+court.lip)/2,.164,court.lip-wall)
}
