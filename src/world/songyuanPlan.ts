import { Frame, clamp, lerp, smooth, type V2 } from './math.ts'

// 工学部第一教学楼. The north entry between the two low buildings
// crosses beneath the middle range. The south lobby is on level three.
export const songyuanId='r11873107-0'
export const songyuan=new Frame(-48.742,-446.217,-.10096273)
export const north=2.462,southRise=7.966
export const stairBase=-63.274,tread=.814,count=6,rise=.148
export const landing=stairBase+count*tread
export const pavilions=28.021,pavilionWidth=24.516
export const piers=4.718,pierRows=[-20.821,-13.145,-5.429]
export const gallery=-22.29,clearance=8.243,entryWidth=25.721
export const hallWidth=69.924,front=61.416,porch=3.377
export const undercroft=.123,drum=7.123

export function nearSongyuan(x:number,z:number){
  return x> -148&&x<53&&z> -555&&z< -322
}

export function gradeSongyuan(x:number,z:number,y:number){
  if(!nearSongyuan(x,z))return y
  const [u,v]=songyuan.local(x,z)
  const span=Math.abs(u)
  // Lower the coarse terrain under the floor of the north passage.
  // The two outer shoulders rise into the south entrance plaza.
  const high=lerp(46,75,smooth(26,53,v))
  const d=Math.max(span-high,-89-v,v-108+5.734*smooth(53,41,span))
  if(d>12)return y
  const ht=lerp(-count*rise-.059,southRise-.105,smooth(12,47,v))
  return lerp(north+ht,y,smooth(0,12,d))
}

/** Split the plan into piers and rooms. A single solid OSM polygon would
 * seal off the entire arcade and put the stairs behind an invisible wall. */
export function songyuanBarriers(mark:(p:V2[])=>void){
  const area=(u:number,w:number,a:number,b:number)=>
    mark([songyuan.world(u-w/2,a),songyuan.world(u+w/2,a),songyuan.world(u+w/2,b),songyuan.world(u-w/2,b)])
  area(0,hallWidth,39.482,front)
  area(0,19.274,front,front+1.816)
  area(0,entryWidth,undercroft,drum)
  for(const s of [-1,1]){
    area(s*pavilions,pavilionWidth,-62.307,-41.4)
    area(s*21.696,13.41,-64.265,-47.2)
    area(s*30.214,18.369,-41.4,gallery)
    area(s*26.154,26.587,gallery,-3.616)
    area(s*22.932,15.712,-3.638,22.256)
    area(s*25.013,19.804,22.256,39.482)
    area(s*52.811,36.715,43.72,58.804)
    area(s*55.833,30.519,39.473,62.614)
    area(s*11.146,2.62,front,front+porch)
    for(const v of [-50.151,-44.172,-28.28,-22.746])
      area(s*9.77,.314,v-.157,v+.157)
    for(const v of pierRows)area(s*piers,1.442,v-.767,v+.767)
  }
}

export function songyuanFloor(x:number,z:number){
  const [u,v]=songyuan.local(x,z),a=Math.abs(u)
  if(v>=56.76&&v<=95.488&&a<72.014){
    if(v>=74.282&&v<=91.114&&a>=19.117&&a<=68.263){
      const panel=v>=75.172&&v<=90.224&&(Math.abs(a-23.52)<2.555||Math.abs(a-40.733)<5.579)
      return panel?null:north+southRise+.12
    }
    return north+southRise+(v<=front+5.351&&a<=12.739?.183:0)
  }
  if(a<=42.68&&v<=1.15&&v>=-71.124){
    if(v>=landing&&a<15.542||v>=-41.4&&v<=gallery&&a<21.135){
      const lawn=Math.abs(a-11.633)<1.03&&Math.abs(v+48.71)<9.43
        ||Math.abs(a-13.903)<4.9985&&Math.abs(v+30.239)<3.9585
      return north+(lawn?.084:0)
    }
    if(a<8.191&&v>=stairBase&&v<landing)
      return north+rise*(Math.ceil((v-stairBase)/tread)-count)
    if(a>=8.191&&a<=11.124&&v<landing)
      return north+count*rise*(clamp((v-stairBase)/(landing-stairBase))-1)
    return north-count*rise
  }
}
