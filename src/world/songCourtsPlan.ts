import { Frame, lerp, smooth, type V3 } from './math.ts'

// Each court is expressed in the plane of its own entrance. The wing of
// No. 12 faces across the lane, and the shop under 15 is on a cross-wall.
export const courtLift=.111, going=.352
function entry(x:number,z:number,yaw:number,grade:number,width:number,
    depth:number,steps=0,rise=.158){
  const frame=new Frame(x,z,yaw)
  const toe=depth+going*steps
  const sill=grade+courtLift+steps*rise
  function point(u:number,y:number,v:number):V3{
    const [x,z]=frame.world(u,v)
    return [x,y+grade,z]
  }
  return {frame,point,grade,width,depth,steps,rise,sill,toe}
}
export type Entry=ReturnType<typeof entry>

export const home4=entry(197.30,-157.00,-.105139,19.305,7.437,3.4)
export const home5=entry(112.059,-162.851,-.10728,19.027,4.174,1.812)
export const home6=entry(291.813,-152.939,-.10549,10.528,4.281,2.763)
export const home9=entry(289.213,-444.098,-.1135,3.867,4.316,2.221)
export const home10=entry(294.50,-490.00,-.11666,1.575,4.316,2.221)
export const home12=entry(250.10,-459.50,1.436475,2.052,3.689,2.158)
export const home15=entry(255.169,-117.686,3.11319,11.805,5.774,2.794,3)
export const ninthShop=entry(218.301,-109.259,-1.676224,15.431,2.141,.821,3)
export const home16=entry(234.8,-73.3,3.02297,11.788,7.255,3.093,9)
export const home17=entry(318.834,-56.834,3.02854,8.888,7.124,3.274,14,.168)

export const songCourts:Record<string,{n:number,entry:Entry,base:number,floors:number}>={}
function hostel(id:string,n:number,entry:Entry,base=entry.sill,floors=6){
  songCourts[id]={n,entry,base,floors}
}
hostel('182357899',4,home4)
hostel('182357908',5,home5)
hostel('182357897',6,home6,home6.sill+3.129)
hostel('173419301',9,home9)
hostel('173419304',10,home10)
hostel('173419310',12,home12)
hostel('182357901',15,home15,9.198)
hostel('182357911',16,home16,home16.sill-3.129,7)
hostel('182357912',17,home17,home17.sill-3.129)

export const courts=[...Object.values(songCourts).map(row=>row.entry),ninthShop]
export function nearCourts(x:number,z:number){
  return x>89&&x<342&&(z< -34&&z> -186||z< -421&&z> -514)
}

export function gradeSongCourts(x:number,z:number,y:number){
  if(!nearCourts(x,z))return y
  for(const {frame:f,grade,toe,width} of courts){
    if(Math.abs(x-f.x)>18||Math.abs(z-f.z)>23)continue
    const [u,v]=f.local(x,z)
    const gap=Math.max(Math.abs(u)-width/2-3.351,-v-4.791,v-toe-4.481)
    y=lerp(grade,y,smooth(0,8.151,gap))
  }
  return y
}

export function entranceFloor(x:number,z:number){
  for(const p of courts){
    const {frame:f,sill,toe,width,depth,rise}=p
    if(Math.abs(x-f.x)>12||Math.abs(z-f.z)>12)continue
    const [u,v]=f.local(x,z)
    if(p===home6&&v>-.3&&v<2.488&&Math.abs(u)<2.441)return null
    if(v>0&&v<toe+.187){
      const a=Math.abs(u),post=(x:number,z:number)=>Math.hypot(a-x,v-z)<.428
      if(p.steps&&a>width/2-.106&&a<width/2+.444)return null
      if(p===home4&&(post(2.108,.732)||post(3.308,2.776)))return null
      if((p===home9||p===home10)&&post(2.134,1.523))return null
      if(p===home12&&post(1.711,1.885))return null
      if(p===home15||p===home16||p===home17){
        const x=p===home15?2.2715:3.698
        if(post(x,.667)||post(x,2.617))return null
      }
    }
    if(v>=-.18&&v<toe&&Math.abs(u)<width/2)return sill-Math.max(0,Math.floor((v-depth)/going)+1)*rise
  }
}
