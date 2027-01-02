import { Frame, clamp, lerp, smooth, type V2, type V3 } from './math.ts'

export const mapleDiningId='103753739'
export const maple=new Frame(693.790916,492.225872,3.0241728)
export const court=15.018,shop=-4.536,study=5.004,plinth=.571
// Local +z faces the shops downhill. All four door frames use +z outward.
export const canteen=new Frame(16.381,10.102),flavour=new Frame(-1.11,23.881,Math.PI/2)
export const reading=new Frame(-42.73,-5.21,-Math.PI/2),store=new Frame(-43.48,36.992)
export function atMaple(x:number,h:number,z:number):V3{
  const [u,v]=maple.world(x,z)
  return [u,h+court,v]
}
export const outline:V2[]=[[-49.74,36.992],[-1.11,36.992],[-1.11,10.102],[32.33,10.102],
  [32.33,-21.417],[49.74,-21.417],[49.74,-30.588],[41.623,-30.588],[41.623,-37.014],
  [4.111,-37.014],[4.111,-31.4],[-9.976,-31.4],[-9.976,-20.523],[-42.73,-20.523],
  [-42.73,12.826],[-49.74,12.826]]
export const apron={l:-1.11,r:32.33,top:10.102,end:36.992}
export const mainCooler=3.946
export const boards=[-2.955,2.946]
export const mainSteps={front:3.218,back:1.871,width:17.45,n:4}
export const sideSteps={front:2.468,back:1.336,width:14.127,n:4}
export const benches:V2[]=[[3.721,16.546],[3.721,20.616],[3.721,27.045],[9.391,19.226],[9.391,26.852]]
export const maples:V2[]=[[11.09,25.15],[23.83,19.873],[27.55,24.193],[20.076,30.991]]
export const bridge={width:5.894,d:7.036,landing:11.434}
export const edge=5.158,gap=4.218,street=41.068
// The northern boundary contains an opening down to the shop fronts.
// West of it the long stairs run parallel to the retaining wall.
export interface Flight { from:number,to:number,n:number,high:number,low:number }
export const across:Flight[]=[
  {from:28.911,to:33.846,n:14,high:0,low:shop/2},
  {from:35.196,to:40.131,n:14,high:shop/2,low:shop},
]
export const along:Flight[]=[
  {from:2.447,to:10.279,n:14,high:0,low:shop/2},
  {from:12.218,to:20.05,n:14,high:shop/2,low:shop},
]
export const long=new Frame(32.764,street,-Math.PI/2),short=new Frame(edge,0)
export const wallCut=32.33

const near=(x:number,z:number)=>x>604&&x<784&&z>419&&z<568
function atRun(stairs:Flight[],z:number){
  for(const f of stairs){
    if(z<f.to)return f.high+(f.low-f.high)*clamp(Math.floor((z-f.from)/(f.to-f.from)*f.n)/f.n)
  }
  return shop
}
function doorStair(steps:typeof mainSteps,v:number){
  return plinth*(1-clamp(Math.floor((v-steps.back)/(steps.front-steps.back)*steps.n)/steps.n))
}
export function mapleFloor(x:number,z:number){
  if(!near(x,z))return
  const [u,v]=maple.local(x,z)
  if(u< -42.7&&u> -54.4&&Math.abs(v-reading.z)<3.7){
    const [a,b]=reading.local(u,v)
    if(b>=bridge.d&&b<bridge.landing&&Math.abs(a)<3.5)return court+study-.048
    if(b>0&&b<bridge.d){
      if(Math.abs(a)>bridge.width*.5-.327)return null
      return court+study
    }
  }
  if(u>4.036&&u<41.7&&v< -37.013&&v> -39.794)return court+study+.032
  if(v>36.99&&v<40&&u> -50&&u< -1.099){
    const d=v-store.z
    if(Math.abs(u-store.x)<4.628&&d<1.763)return court+shop+.148*(3-clamp(Math.floor((d-.797)/.322),0,3))
    if(v<39.29)return court+shop
  }
  if(u>edge-gap/2-.146&&u<edge+gap/2+.146&&v>28.74&&v<=across[1].to){
    if(Math.abs(u-edge)>gap/2-.26)return null
    return court+atRun(across,v)
  }
  if(v>street-1.831&&v<street+1.831&&u>=11.825&&u<=34.571){
    if(Math.abs(v-street)>1.538&&u>12.65&&u<31.53)return null
    return court+atRun(along,long.x-u)
  }
  if(u>apron.l&&u<apron.r&&v>apron.top&&v<apron.end){
    if(Math.abs(u-canteen.x)<mainSteps.width*.5)return court+doorStair(mainSteps,v-apron.top)
    if(Math.abs(v-flavour.z)<sideSteps.width*.5)return court+doorStair(sideSteps,u-apron.l)
    return court
  }
}

export function mapleWalls(mark:(p:V2[])=>void){
  const put=(q:V2[])=>mark(q.map(p=>maple.world(...p)))
  const line=(l:number,r:number,z:number)=>put([[l,z],[r,z]])
  put(outline)
  for(const [x,z] of benches)put([[x,z-1.26],[x,z+1.26]])
  for(const [x,z] of maples)put([[x-.949,z-.949],[x+.949,z-.949],[x+.949,z+.949],[x-.949,z+.949]])
  for(const [u,v] of [[-1.12,edge-gap/2],[edge+gap/2,32.335]])line(u,v,apron.end-.085)
  for(const s of [-1,1]){
    const a=edge+gap*.5*s
    put([[a,across[0].from],[a,across[1].to]])
    put([reading.world(s*bridge.width/2,0),reading.world(s*bridge.width/2,bridge.d)])
    line(12.66,31.56,street+s*1.66)
  }
  for(const [a,b] of [[-10.481,-bridge.width/2],[bridge.width/2,10.977]])
    put([reading.world(a,bridge.d),reading.world(b,bridge.d)])
  for(const a of [-mainCooler,mainCooler])line(canteen.x+a-.423,canteen.x+a+.423,apron.top+.564)
  for(const a of boards)line(canteen.x+a-.435,canteen.x+a+.435,apron.top+1.013)
  put([flavour.world(5.01,.45),flavour.world(6.714,.45)])
}

export function gradeMaple(x:number,z:number,y:number){
  if(!near(x,z))return y
  const [u,v]=maple.local(x,z)
  // Flatten the three landings separately. Take the ground below the
  // steps one grid cell early, then raise it again against the west road.
  const hillside=study*smooth(21,-3,v)+Math.max(0,-17-v)*.165
  const behind=smooth(-14,-29,u)
  const base=lerp(study*smooth(6,-19,v)+Math.max(0,-17-v)*.18,hillside,behind)
  const climb=smooth(10.8,34.3,u)
  const lower=lerp(shop,0,climb)
  const front=lerp(0,lower,smooth(19,29,v))
  let h=court+Math.min(base+front,study+Math.max(0,-16-v)*.18)-.24
  if(v>24&&u< -7)h=lerp(h,court+shop-.14,smooth(24,29,v))
  if(u>10&&v>35){
    // Keep the terrain grid clear of the landing between the flights.
    h-=.272*smooth(12,20,u)*smooth(33,27,u)*smooth(35,38,v)
  }
  if(v< -15&&u> -27){
    const pad=lerp(court+study-.224,h,smooth(0,11,Math.max(-16-u,u-47,-44.8-v,v+26)))
    h=Math.min(h,pad)
  }
  if(u< -41){
    const road=court+lerp(shop,study,smooth(35,-4,v))+Math.max(0,-10-v)*.131-.206
    h=lerp(h,road,smooth(-41,-49,u))
    const d=Math.abs(v-reading.z)
    if(u> -59&&d<16){
      // A small cut separates the retaining wall at the road from the
      // lower floor behind the bridge. Do not bury the library entrance.
      const pull=smooth(16,9,d)
      const pad=lerp(h,court+study-.241,pull*smooth(-59,-53,u))
      const trench=smooth(-52,-46.5,u)*smooth(-37,-43,u)
      h=lerp(pad,court+.271,pull*trench)
    }
  }
  const t=smooth(0,15,Math.max(-57-u,u-46,-45-v,v-45))
  return lerp(h,y,t)
}
