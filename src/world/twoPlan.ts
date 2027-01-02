import type { V2 } from './math.ts'

// No. 2 has a porch at either end, with the entrance leaf perpendicular
// to the main facade. Only the eastern steps face the garden.
export const front=3.948,half=6.563,outer=10.206,inset=2.046
export const inner=front-inset,side=-3.116,post=.274
export const bay=3.226,bayWidth=2.296,projection=.75,first=3.651
// Width at the face of the house is greater than at the glass.
export const bayReturn=.419
export function bayCorners(s:number):V2[]{
  const b=bay*s,w=bayWidth/2,r=w+bayReturn
  return [[b-r,front],[b+r,front],[b+w,front+projection],[b-w,front+projection]]
}
export const path=.089,sill=.587,run=.924
export const gate=1.167,porchWidth=outer-half
export const small={front:front-6.338,w:1.635,d:2.841,porch:.491,step:1.436}
export const yard={half:14.335,near:-3.211,edge:8.764,wood:6.372,stripe:2.674}
export const lamp={x:4.823,z:front+1.524}
export const board={x:-6.182,z:front+1.473,pitch:.675}
export const entrances=[
  {x:half+gate/2,z:front,w:gate,west:false},
  {x:-outer,z:(inner+front-post)/2,w:inset-post,west:true},
  ...[-1,1].map(s=>({x:s*(outer+small.w/2),z:small.front+small.porch,w:small.step,west:false})),
]

export function floor2(x:number,z:number){
  for(const p of entrances){
    const across=p.west?z-p.z:x-p.x,back=p.west?p.x-x:z-p.z
    if(Math.abs(across)<p.w/2+.002&&back>=0&&back<run)
      return sill-(sill-path)*Math.floor(back*3/run)/3
  }
  const u=Math.abs(x)
  if(u>=half&&u<=outer&&z>inner&&z<=front)return sill
  if(u>=outer&&u<outer+small.w&&z>=small.front&&z<=small.front+small.porch)return sill
  if(u<yard.half&&z>yard.near&&z<=yard.edge&&(u>half||z>=front))return path
}
type Block=(x:number,z:number,w:number,d:number)=>void
export function walls2(box:Block,mark:(p:V2[])=>void){
  box(0,0,half*2,front*2)
  for(const s of [-1,1]){
    mark(bayCorners(s))
    box(s*(half+porchWidth/2),(side+inner)/2,porchWidth,inner-side)
    box(s*(outer+small.w/2),small.front-small.d/2,small.w,small.d)
    box(s*(outer-post/2),front-post/2,post,post)
    const start=half+(s>0?gate:0)
    box(s*(start+outer)/2,front-.069,outer-start,.154)
  }
  box(outer-.117,(inner+front)/2,.234,inset)
  box(0,(front+yard.wood)/2,12.198,yard.wood-front-.248)
  box(lamp.x,lamp.z,.71,.419)
  box(board.x,board.z,board.pitch+.178,.182)
}
