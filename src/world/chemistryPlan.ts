import { clamp, Frame, inside, lerp, smooth, type V2 } from './math.ts'

// West entry in the frame of the laboratory block. u follows the canopy,
// starting at the curved lecture theatre. v descends towards Siyuan Road.
export const west=new Frame(22.49,-52.66,Math.PI)
export const road=-3.734,landing=.848
export const east={x:-7.254,z:52.54,width:13.168,rise:.456,run:1.166,offset:-.214,apron:5.789}
export const portico={x:5.895,w:1.283,z:6.131,d:1.434,inner:1.823,back:2.432,sill:5.159,ceiling:4.629}
export const ramps={edge:8.161,n:2.561,level:4.039,end:10.184}
export const incline=(v:number)=>.087+east.rise*clamp((ramps.end-v)/(ramps.end-ramps.level))
export function eastFloor(u:number,v:number){
  const x=Math.abs(u),half=east.width/2,foot=east.offset+.651+east.apron+east.run
  if(x>half&&x<ramps.edge&&v>ramps.n&&v<ramps.end)return incline(v)
  if(x<=half&&v>=.651+east.offset&&v<=foot)
    return .087+east.rise*Math.ceil(3*clamp((foot-v)/east.run))/3
}
export const pitch=4.239,firstPier=.136
export const fronts=Array.from({length:4},(_,i)=>firstPier+2*pitch*i)
export const westTop=21.667,balcony=17.665,bayHeight=4.181
export const canopyWidth=fronts[3]+.114,capHeight=9.326
export const glassStart=1.637,lights=[10.57,8.102,5.635,3.364]
export const stairTop=13.139,stairFoot=24.488
export const runs=[
  {top:stairTop,end:17.174,count:12,first:0},
  {top:18.779,end:stairFoot,count:17,first:12},
]
export const riser=(landing-road)/29
export const lowFlights=[[-2.061,11.218],[14.681,18.041]] as const
export const lowFoot=32.996,lowTop=30.651,lowLevel=road-.791
export const lamp:V2=[14.61,18.104]
export const crest=(t:number)=>lerp(10.332,19.812,Math.pow(1-clamp(t),2.167))
export const sideWidth=(v:number)=>12.406+.02283*(v-18.336)**2
export const sideEdge=(v:number)=>sideWidth(v)+.122
export const forecourt:V2[]=[[0,.25],[25.72,.25],[25.72,11.294],[22.358,11.562],
  [19.472,12.144],[16.791,13.112],[14.384,14.508],[sideEdge(16.057),16.057],
  [sideEdge(stairTop),stairTop],[0,stairTop]]

export function westRise(v:number){
  for(const {top,end,first,count} of runs){
    if(v<=end)return landing-riser*(first+clamp((v-top)/(end-top))*count)
  }
  return road
}

export function westFloor(u:number,v:number){
  if(v>lowTop-.31&&v<lowFoot+.386&&lowFlights.some(([l,r])=>u>l-.1&&u<r+.1))
    return lerp(road,lowLevel,clamp((v-lowTop)/(lowFoot-lowTop)))
  if(u>-11.702&&u<26.31&&v>24.68&&v<30.646)return road
  if(u<-.2||v<0||u>25.88||v>stairFoot+.192)return
  if(v<1.78&&fronts.some(q=>Math.abs(q-u)<.786))return null
  if(v<stairTop){
    if(v<.623||u<.367||u>25.373)return null
    if(u<sideWidth(Math.max(v,stairTop)))return landing
    return inside(forecourt,u,v+.357)?landing:null
  }
  const width=sideWidth(v)
  if(u<.446)return null
  if(u>width-.141){
    if(u<width+.492)return null
    if(inside(forecourt,u,v+.364))return landing
    if(v<16.612&&inside(forecourt,u,v-.355))return null
    return
  }
  if(runs.some(f=>v>f.top-.13&&v<f.end+.13)&&Math.abs(u-6.243)<.705)return null
  return westRise(v)
}

export function chemistryGrade(z:number) {
  // The back wall of the west block retains the higher eastern court.
  return (road-.118)*smooth(26.07,48.62,-z)-.761*smooth(79.64,84.314,-z)
}

// Circle fitted to way 255653426 and refined using the repeated window
// centres in the aerial and low-angle views. The last pier meets the stair.
export const drumX=34.868,drumZ=-45.051,drumR=30.082,fromAngle=.814
export const radialBays=30
export const endAngle=Math.PI+Math.asin((drumX-west.x)/drumR)
export const arcAt=(t:number,r=drumR):V2=>[drumX+r*Math.sin(t),drumZ+r*Math.cos(t)]
export const arc=Array.from({length:radialBays+1},(_,i)=>arcAt(lerp(fromAngle,endAngle,i/radialBays)))
export const labTower={x:-55.974,z:-30.558,w:9.543,d:7.817,deck:23.531,lip:28.176}
export const wallBlocks=[
  [-62.58,49.56,40.63,52.54],[-62.57,-49.147,52.54,54.99],[38.91,49.56,52.534,55.278],
  [-65.919,-44.224,-26.624,40.653],[-60.78,-44.224,-34.487,-26.24],
  [-57.16,42.29,-52.66,-34.36],[-21.145,.702,-34.36,4.76],[-28.2,14.319,4.45,40.78],
  [30.323,52.253,-27.836,40.782],[36.75,52.221,-34.5,-27.727],
] as const
export function labWalls(mark:(p:V2[])=>void) {
  const box=(l:number,r:number,n:number,s:number)=>mark([[l,n],[r,n],[r,s],[l,s]])
  for(const [l,r,b,f] of wallBlocks)box(l,r,b,f)
  mark([...arc,[22.49,-52.41],[41.986,-34.052],[52.13,-24.17]])
  for(const s of [-1,1]){
    const {x,w,z,d,inner,back}=portico
    const side=(l:number,r:number,n:number,f:number)=>{
      const a=east.x+s*l,b=east.x+s*r
      box(Math.min(a,b),Math.max(a,b),east.z+n,east.z+f)
    }
    side(16.228,17.295,0,2.019)
    side(x-w/2,x+w/2,z-d,z+.116)
    side(5.037,6.334,.045,back+.083)
    side(inner-.251,inner+.251,0,.923)
    side(ramps.edge-.04,ramps.edge+.04,ramps.n,ramps.end)
    side(east.width/2,ramps.edge,ramps.n-.04,ramps.n+.04)
  }
}
