import { Frame, smooth, lerp, type V3 } from './math.ts'

// The new No. 14 spans TWO previous OSM footprints. Keep the original
// survey intact and replace the pair only in the scene, map and collision grid.
export const formerEight='182357892',formerEleven='182357906'
export const song14=new Frame(167.344,-400.81,-.114312)
export const ground14=3.729,outer=53.491,inner=34.463,side=outer-inner,centre=27.658
export const end=19.491,front=-.582,rear=front-18.579
export const path14=.121,lobby14=.622,plaza14=5.381,plazaZ=49.61
export const frontStep=.581,steps14=3,tread14=.417,riser14=(lobby14-path14)/steps14
export const hall14=4.399
export const dorm14Plan=[
  [-outer,-end],[-inner,-end],[-inner,rear],[inner,rear],[inner,-end],[outer,-end],
  [outer,end],[inner,end],[inner,front],[-inner,front],[-inner,end],[-outer,end],
].map(([x,z])=>song14.world(x,z))

export function atFourteen(x:number,h:number,z:number):V3{
  const [a,b]=song14.world(x,z)
  return [a,h+ground14,b]
}

export function gradeFourteen(x:number,z:number,y:number){
  if(x<91||x>243||z< -444||z> -321)return y
  const [u,v]=song14.local(x,z)
  // Maintain the fall to the east along 松园北路. The badminton courts
  // and the entrance are level but separated by a sloping lane.
  const edge=Math.max(Math.abs(u)-57.381,-v-21.47,v-23.597)
  const base=lerp(ground14,y,smooth(0,13.792,edge))
  return lerp(plaza14,base,smooth(0,9.901,Math.max(Math.abs(u)-34.124,Math.abs(v-plazaZ)-13.846)))
}

export const laneEdge=(u:number)=>29.368+(u-1.38)*(u>1.38?.113:.02826)
export const wander=(x:number,sign:number)=>12+sign*Math.sin((x-4.46)*.2013)*3.467

export function fourteenFloor(x:number,z:number,y:number){
  const [u,v]=song14.local(x,z),a=Math.abs(u)
  if(a<29.32&&Math.abs(v-plazaZ)<9.37){
    if(Math.abs(v-plazaZ)<.18&&a<24.019&&Math.abs((a%8.176)-4.088)<3.186)return null
    return plaza14+.098
  }
  if(a>inner&&a<56.324&&v>end&&v<21.514)return y+path14
  if(a>=outer&&a<=56.324&&v<=end&&v>= -22.14)return y+path14
  if(v<front||v>30.175||a>inner)return
  if(a<8.658&&v<frontStep+steps14*tread14){
    const i=Math.max(0,1+Math.floor((v-frontStep)/tread14))
    return ground14+lobby14-riser14*i
  }
  if(v<=21.514){
    if(v<=3.34||a>=31.94||a<=4.46||v>=19.966)return ground14+path14
    return ground14+(Math.abs(v-wander(a,Math.sign(u)))<.679?path14-.01:.071)
  }
  if(a<4.46&&v<=laneEdge(u))return y+path14
}
