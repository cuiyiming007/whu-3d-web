import { Frame, type V2 } from './math.ts'

// Hall on the drive between the tall western block and the flat bridge.
// Building parts 1481004653–55, entrance node 13704616375.
export const hall={u:-13.709,v:27.643,width:24.16,run:.813,rise:.288,glass:.118,apron:2.416}
export const bay=7.632
export const colonnade=[-1.5*bay,-bay/2,bay/2,1.5*bay]
export const bookZ=16.546
export const bookBed:V2[]=[
  [-5.382,11.594],[5.382,11.594],[5.914,11.957],[6.266,12.376],[6.431,12.967],
  [6.379,13.516],[6.147,13.975],[1.726,19.624],[1.174,20.018],[.612,20.232],[0,20.267],
  [-.612,20.232],[-1.174,20.018],[-1.726,19.624],[-6.147,13.975],[-6.379,13.516],
  [-6.431,12.967],[-6.266,12.376],[-5.914,11.957],
]
export const towerTop=36.439,mathEave=20.814,bridgeLevel=18.421,hallLevel=14.217

function screen(x:number,z:number,yaw:number,width:number,n:number){
  // On the short sides the two middle bays are wider than the returns.
  const posts=n===4?[-width/2,-7.523,0,7.523,width/2]:
    Array.from({length:n+1},(_,i)=>width*(i/n-.5))
  return {face:new Frame(x,z,yaw),posts,width}
}
export const courtScreens=[
  screen(-.264,-15.067,0,47.355,8),
  screen(-24.332,-1.743,Math.PI/2,25.81,4),
  screen(-8.493,11.606,Math.PI,30.771,5),
  screen(23.836,-1.72,-Math.PI/2,25.827,4),
]
export const pierWidth=1.153,pierFront=.953

/** The courtyard is accessible from its own walking view. The two rooms
 * north of the door do not form an open passage through the building. */
export function technologyWalls(mark:(p:V2[])=>void) {
  const rect=(a:number,b:number,c:number,d:number)=>mark([[a,c],[b,c],[b,d],[a,d]])
  rect(-65.978,-29.703,-27.39,27.654)
  rect(-61.811,-29.714,-29.742,-27.32)
  rect(-29.819,43.44,-36.17,-15.048)
  rect(-29.804,-24.405,-15.123,11.686)
  rect(-29.706,7.33,11.609,21.339)
  rect(-30.383,hall.u+17.974,21.311,hall.v+hall.glass)
  rect(hall.u+17.94,7.332,21.311,hall.v-1.113)
  rect(7.333,67.049,11.642,27.633)
  rect(23.83,59.015,-29.11,11.65)
  rect(58.87,67.012,-24.88,11.665)
  for(const x of colonnade)rect(hall.u+x-.608,hall.u+x+.608,hall.v,hall.v+1.187)
  for(const {face,posts} of courtScreens)for(const x of posts){
    const a=x-pierWidth/2,b=x+pierWidth/2
    mark([face.world(a,-.081),face.world(b,-.081),face.world(b,pierFront),face.world(a,pierFront)])
  }
  mark(bookBed.map(([u,v])=>[u+hall.u,v+hall.v]))
}
