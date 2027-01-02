import { clamp, type V2 } from './math.ts'

export const computerEntry={u:2.874,v:53.32,width:23.33,run:1.217,rise:.462,offset:1.327,apron:3.603}
export const computerPiers=[-11.54,-3.847,3.847,11.54]
export const approachBeds=[[-30.118,-12.52,104.18],[-7.872,5.48,113.208],[10.047,32.66,121.104]] as const

// Two shallow ramps flank the three steps. Each turns a quarter circle
// onto the forecourt. The parameters are relative to the entrance.
const half=computerEntry.width/2,turn=17.39,r=3.461,axis=4.707
const straight=turn-half,len=straight+r*Math.PI/2
export const rampEnd=axis+r
export const rampEdges=[-.874,.874]
export function rampSample(t:number,s:number):V2 {
  const d=len*t
  if(d<=straight)return [half+d,axis+s]
  const a=(d-straight)/r
  return [turn+Math.sin(a)*(r-s),rampEnd-Math.cos(a)*(r-s)]
}
export const rampRise=(t:number)=>.087+computerEntry.rise*(1-t)

export function computerFloor(x:number,v:number):number|null|undefined {
  const u=Math.abs(x)
  if(v<.56||v>=rampEnd+.285||u>turn+r+1.9)return
  if(computerPiers.some(t=>Math.abs(x-t)<.847)&&v>2.395&&v<3.977)return null
  if(Math.abs(u-11.04)<.825&&Math.abs(v-7.124)<.837)return null
  if(u<half-.001)return
  if(v<axis-.874&&u<turn+4.3)return null
  const delta=u<turn?v-axis:r-Math.hypot(u-turn,rampEnd-v)
  if(delta>1.165||delta< -1.175&&u>turn)return
  if(Math.abs(delta)>.611)return null
  const d=u<turn?u-half:straight+r*Math.atan2(u-turn,rampEnd-v)
  return rampRise(clamp(d/len))
}

// The mapped footprint includes the overhead galleries. At ground level
// their recesses separate the square stair towers from the teaching wings.
export const towerHalf=3.428
export const towerBays=[
  {x:-69.139,z:58.013,end:-60.216,face:63.742,s:-1},
  {x:75.431,z:57.578,end:66.477,face:63.613,s:1},
].map(b=>{
  const inside=b.x-towerHalf*b.s
  return {...b,inside,center:(b.end+inside)/2,width:Math.abs(b.end-inside),
    back:b.z-towerHalf,landing:b.z+3.822,toe:b.z+5.398}
})
export const sideSteps=4,sideRise=.672

export function computingOutline(poly:V2[]):V2[] {
  const plan:V2[]=[]
  for(const [u,v] of poly){
    // The east side has a single continuous wall behind the four pairs
    // of window bays. The mapped offset in the middle is at ground level.
    if(u>66&&u<71&&v<46){
      if(v<1||v>44)plan.push([66.624,v])
      continue
    }
    if(v<52||Math.abs(u)<19){
      plan.push([u,v])
      continue
    }
    const b=towerBays[u<0?0:1]
    if(Math.abs(u)<29)plan.push([u,v>62?b.face:v])
    else if(v<56&&u*b.s<b.x*b.s+1)plan.push([u,b.back])
    else if(u*b.s<b.x*b.s)plan.push([b.end,v>62?b.face:b.back])
  }
  return plan
}

export function lobbyHeight(u:number,v:number){
  for(const b of towerBays){
    if(v<b.back||v>b.toe||Math.abs(u-b.center)>b.width/2)continue
    if(v<b.back+.783)return null
    const fraction=clamp((b.toe-v)/(b.toe-b.landing))
    return Math.ceil(fraction*sideSteps)*sideRise/sideSteps
  }
}
