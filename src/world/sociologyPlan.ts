import { Frame } from './math.ts'

// Circle fitted to the seventeen recorded points around the curved hall.
// The entrance axis through the middle is also the sightline to the yard.
export const axis=-.84091,radius=17.96,insideRadius=9.607
export const arc=(r:number,t:number):[number,number]=>[2.532+r*Math.sin(t),.907+r*Math.cos(t)]
export const main=new Frame(...arc(radius,axis),axis)
export const post=3.068,postZ=1.947,signLevel=4.738
export const streetDoor={glass:-1.42,width:6.661,run:.287,rise:.145,apron:3.747}
export const streetFloor=.087+streetDoor.rise
export function entranceFloor(u:number,v:number){
  if(Math.abs(v-postZ)<.49&&Math.abs(Math.abs(u)-post)<.482)return null
  if(Math.abs(u)<=streetDoor.width/2&&v>=streetDoor.glass&&v<streetDoor.apron+streetDoor.glass+streetDoor.run)return streetFloor
}
export const angleL=-1.607,angleR=.098
export const bays=[axis-.148,axis+.148]
export const planters:[number,number][]= [[-7.632,2.743],[-11.68,2.246],[-5.821,2.918],[12.34,3.918],[14.341,3.616],[10.102,3.812]]

/** The mapped chord crosses the recessed top step. Reserve the actual
 * curved wall, two wings and the back of the glass door instead. */
export function sociologyWalls(mark:(poly:[number,number][])=>void){
  mark([[-20.274,-18.367],[-7.222,-18.367],[-7.222,.341],[-20.274,.341]])
  mark([[4.184,-18.341],[18.018,-18.341],[18.018,18.668],[4.184,18.668]])
  for(const [a,b,n] of [[angleL,bays[0],3],[bays[1],angleR,4]]){
    for(let i=0;i<n;i++){
      const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
      mark([arc(insideRadius,p),arc(radius,p),arc(radius,q),arc(insideRadius,q)])
    }
  }
  const panel=(l:number,r:number,b:number,f:number)=>
    mark([main.world(l,b),main.world(r,b),main.world(r,f),main.world(l,f)])
  panel(-2.817,2.817,-8.459,streetDoor.glass+.048)
  panel(-3.146,-2.337,streetDoor.glass-.05,.035)
  panel(2.337,3.146,streetDoor.glass-.05,.035)
}

export const notices=[
  {x:-2.569,y:streetFloor,z:.938,yaw:.057,car:true},
  {x:3.646,y:.073,z:2.229,yaw:-.179,car:false},
]
