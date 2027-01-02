import { Frame, clamp, inside, lerp, smooth, type V2, type V3 } from './math.ts'

// Luojia Mountain Villa occupies the vicinity of the former Tingsonglu.
// Facing the building from Huanshan North Road, positive x runs west.
export const lodge=new Frame(332.141,547.797,2.951873)
export const hillOffice=new Frame(228.426,561.874,2.984526),officeBase=57.961
export const hillOfficeId='103751600'
export const lodgeId='103751594', lodgeBase=42.27, axis=19.79
export const leftEnd=2.118,rightEnd=45.852,pitch=3.147,leftBay=axis-pitch*2.5,rightBay=axis+pitch*2.5
const a=leftEnd+.28
export const bays=[a,leftBay-2*(leftBay-a)/3,leftBay-(leftBay-a)/3,leftBay,
  ...Array.from({length:5},(_,i)=>leftBay+(i+1)*pitch),
  ...Array.from({length:5},(_,i)=>rightBay+(i+1)*(rightEnd-.28-rightBay)/5)]
export const seam:V2[]=[[-24.039,-2.357],[-10.77,-11.615],[-10.77,.88],[-24.039,.88]]
export const pots=[bays[1],bays[2],bays[9],bays[10],bays[11],bays[12]]
export const guestWing=new Frame(-12.037,20.194,-.05704)
export const farWing=new Frame(-41.115,13.649,-.076)
export const topStep=.922, paving=.107, run=.313, toe=33.586, steps=5
export const posts=[3.124,4.452],postRows=[26.423,31.186],lionX=3.674,lionZ=32.816
export const outerWidth=5.643
export const doorSteps={front:25.748,run:.361,n:3,h:.149,width:4.756}
export const plaque=new Frame(49.684,48.852,-.149)
export const rampFoot=13.201, rampTop=5.664, porch=toe-run*steps
export const pinAt=(u:number,y:number,v:number):V3=>{
  const [x,z]=lodge.world(u,v)
  return [x,y+lodgeBase,z]
}
export const parking:V2[]=[
  [63.08,53.05],[62.58,43.58],[61.51,39.61],[59.83,34.53],[58.42,28.8],
  [57.5,22.77],[57.43,18.36],[45.85,18.36],[45.82,23.16],[2.07,23.16],
  [2.04,20.91],[-26.051,19.29],[-26.28,23.07],[-25.87,25.74],[-24.34,27.89],
  [-16.69,33.75],[-7.93,39.09],[-2.44,42.21],[3.51,44.03],
]
export function gradeLodge(x:number,z:number,y:number){
  if(x<155||x>451||z<446||z>633)return y
  const [u,v]=lodge.local(x,z)
  const d=Math.max(-65.51-u,u-67.39,-35.578-v,v-58.76,-43.2-v-u*.185)
  // Keep the forecourt dead level. On the service side the two rear
  // ranges face the slope one floor higher than the north entrance.
  const bed=lodgeBase+5.42*smooth(-.09,38.97,9.175-v)
  const ground=lerp(bed,y,smooth(0,14.7,d))
  if(x>278||z<512||z>610)return ground
  const [a,b]=hillOffice.local(x,z)
  // The east end faces a retaining slope above the hotel. Keep the main
  // range on the upper terrace without lifting the lane behind the lodge.
  const e=Math.max(-30.9-a,a-33.1,-14.35-b,b-16.6)
  const door=Math.max(Math.abs(a+4.625)-4.8,12-b,b-26.8)
  return lerp(officeBase,ground,smooth(0,12.79,Math.min(e,door)))
}
export function lodgeWalls(mark:(poly:V2[])=>void) {
  const box=(x:number,z:number,w:number,d:number,f?:Frame)=>{
    mark([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>
      f?lodge.world(...f.world(x+u,z+v)):lodge.world(x+u,z+v)))
  }
  box(23.985,6.583,43.734,33.394)
  box(51.537,4.369,11.744,28.158)
  box(19.588,-16.441,62.083,13.444)
  box(34.022,-27.319,16.242,8.707)
  box(0,-11.878,28.431,23.756,guestWing)
  box(0,-9.017,31.943,18.034,farWing)
  mark(seam.map(([x,z])=>lodge.world(x,z)))
  bays.forEach((x,i)=>{
    if(i<4||i>7)box(x,24.546,.73,1.111)
  })
  for(const u of pots)box(u,25.452,.74,.65)
  for(const s of [-1,1]){
    for(const v of postRows)for(const u of posts)box(axis+s*u,v,.768,.767)
    box(axis+s*lionX,lionZ,1.694,1.535)
    box(axis+s*8.381,32.878,7.721,1.412)
    box(axis+s*9.388,25.943,7.482,.119)
  }
  box(axis,23.849,6.38,1.174)
  for(const s of [-1,1])box(axis+s*2.742,24.428,.831,.474)
  box(0,0,8.312,.648,plaque)
  box(0,0,29.871,1.134,new Frame(21.43,44.642,-.149))
  box(36.721,46.928,1.108,.666)
}
export function lodgeFloor(x:number,z:number){
  if(x<254||x>373||z<476||z>539)return
  const [u,v]=lodge.local(x,z),a=Math.abs(u-axis)
  if(v>23.043&&v<=porch&&a<=rampTop){
    const {front,n,h,run,width}=doorSteps
    if(v<front&&a<width/2)return lodgeBase+topStep+h*clamp(Math.ceil((front-v)/run),1,n)
    return lodgeBase+topStep
  }
  if(a<outerWidth/2&&v>porch&&v<toe){
    const i=Math.min(steps,1+Math.floor((toe-v)/run))
    return lodgeBase+lerp(paving,topStep,i/steps)
  }
  if(v>25.94&&v<=porch&&a>rampTop&&a<=rampFoot)
    return lodgeBase+lerp(topStep,paving,clamp((a-rampTop)/(rampFoot-rampTop)))
  if(inside(parking,u,v))return lodgeBase+paving
}
