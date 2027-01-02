import { Frame, lerp, smooth, type V2, type V3 } from './math.ts'

// 工学部一舍 looks north, uphill from 松园中路. The two flanking Ls
// turn south round the green between the two rows of residences.
export const northDorms=new Frame(204.727,-232.50474,3.031742535)
export const mainDormId='161502947'
export const dorm7Id='161502949',storeId='1053516182'
export const northDormIds=new Set([mainDormId,'161502948','161502945',dorm7Id,storeId])
export const pathAxis=1.868,bed1=14.912,paved=.118,landing1=.462,entry1=10.072
export const gate1=entry1+3.348,steps1=15,rise1=.166,tread1=.373,break1=17.16
export const toe1=break1+(steps1-1)*tread1
export const wall1=19.058
export const firstOutline=[
  [-41.04,6.844],[-wall1,6.844],[-wall1,entry1],[wall1,entry1],[wall1,6.844],
  [41.04,6.844],[41.04,-10.071],[-41.04,-10.071],
].map(([u,v])=>northDorms.world(u,v))
export const dorm7=new Frame(159.1561,-310.5553,-.10807633)
export const mid7=.494,back7=-4.716,front7=14.322,level7=9.137,lobby7=1.113
export const deck7=.856,start7=17.093,n7=5,step7=.351
export const shopBase=-1.149,shop7=-11.292,lane7=-17.537
export const court7=.128,rise7=(deck7-court7)/n7
export const sevenOutline=[
  [-44.013,17.093],[-44.013,-17.097],[-27.289,-17.097],[-27.289,back7],
  [28.277,back7],[28.277,-17.097],[44.05,-17.097],[44.05,17.093],
  [28.277,17.093],[28.277,front7],[-27.289,front7],[-27.289,17.093],
].map(([u,v])=>dorm7.world(u,v))

export function dormOutline(id:string,pts:V2[]){
  return id===mainDormId?firstOutline:id===dorm7Id?sevenOutline:pts
}

export function house1(u:number,y:number,v:number):V3{
  const [x,z]=northDorms.world(u,v)
  return [x,bed1+y,z]
}
export function house7(u:number,y:number,v:number):V3{
  const [x,z]=dorm7.world(u,v)
  return [x,level7+y,z]
}

export function gradeNorthDorms(x:number,z:number,y:number){
  if(x<90||x>328||z< -352||z> -168)return y
  if(z> -290){
    const [u,v]=northDorms.local(x,z),a=Math.abs(u)
    const stairwell=1-smooth(7.05,16.41,Math.abs(u-pathAxis))
    const north=bed1-steps1*rise1*smooth(break1-3.41,toe1+1.05-4.317*stairwell,v)
    const target=north+.755*smooth(1.5,10.25,-v)
    // Hold the north footpath at the lower landing, preserving the steep
    // drop on the far side of No. 3 towards the lake.
    const edge=Math.max(u-96.137,-98.47-u,v-27.167,-v-13.372-23.21*smooth(75,81,a))
    y=lerp(target,y,smooth(0,u< -88?8.45:12.288,edge))
  }
  if(x<225&&z< -271){
    const [u,v]=dorm7.local(x,z)
    const target=level7+shopBase*smooth(0,9.481,-v)
    y=lerp(target,y,smooth(0,10.757,Math.max(Math.abs(u)-45.529,v-20.436,-18.86-v)))
  }
  return y
}

export function northDormFloor(x:number,z:number){
  if(x<91||x>328||z< -345||z> -181)return
  if(z> -286){
    const [u,v]=northDorms.local(x,z),a=Math.abs(u-pathAxis)
    if(a<5.868&&v>=entry1&&v<toe1+.438){
      if(v<gate1){
        if(a>3.967||a>3.312&&v>gate1-.424||v<entry1+.276)return null
        return bed1+landing1
      }
      if(v<gate1+.658&&a<4.126)return bed1+landing1-.172*(1+Math.floor((v-gate1)/.329))
      if(v<break1)return bed1+paved
      if(a>5.371)return null
      return bed1+paved-rise1*Math.min(steps1,1+Math.floor((v-break1)/tread1))
    }
  }
  if(x<220&&z< -276){
    const [u,v]=dorm7.local(x,z),a=Math.abs(u-lobby7)
    if(v<=shop7&&v>lane7&&Math.abs(u-.286)<21.779){
      if(v>shop7-.365)return null
      return level7+shopBase+.126
    }
    if(a<5.87&&v>front7&&v<21.537){
      if(v<start7){
        if(a>3.655||v<front7+.328||v>start7-.611&&a>3.241)return null
        return level7+deck7
      }
      if(v<start7+n7*step7){
        if(a>=3.53&&a<3.919)return null
        if(a<3.53)return level7+deck7-rise7*(1+Math.floor((v-start7)/step7))
      }
      return level7+court7
    }
  }
}
