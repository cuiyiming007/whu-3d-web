import { clamp, Frame, lerp, smooth } from './math.ts'

// South and north halves of the same court, in their respective OSM frames.
// The 0.006 rad divergence of the two facades is intentional.
export const han=new Frame(19.201,10.767,-1.389)
export const lawEntry={x:-2.35,z:-16.94,width:26.17}
export const languageEntry={x:15.55,z:16.8,width:8.023}
// The two stairwells terminate in different types of open frames. Keep
// the footprints here, in facade coordinates, for picking and walking.
export const squareTower={x:26.433,z:2.984,w:8.667,d:9.322,deck:32.068,lintel:35.674,top:38.733}
export const stairLantern={x:-24.189,z:2.271,w:5.013,d:11.162}
export const eave=24.113, floor=6.338, pitch=4.44, high=floor+3*pitch
export const threshold=.417, landing=3.69, rise=1.369, run=2.94, podium=rise+.087
export const foot=landing+run, steps=8
// Two separate surrounds. Only the one bearing the English lettering
// projects to the front of the porch. Dimensions are in the door frame.
export const surrounds={face:1.506,post:11.816,reveal:7.512,inner:2.979,jamb:4.725,clear:3.551}
export const turn={wall:13.175,start:14.713,end:20.33,outer:22.17,
  back:landing,middle:5.541,front:7.411}
export const halfRamp=(x:number)=>.5*rise*clamp((Math.abs(x)-turn.start)/(turn.end-turn.start))
export const lawPad=(x:number,v:number)=>.087+(v<turn.middle?rise-halfRamp(x):halfRamp(x))

// The two doors are 57.53 m apart. DEM samples on top of vegetation
// produced a lip at the service drive. Share one gentle grade across it.
export function courtyardGround(u:number,v:number,y:number,law:number,languages:number) {
  const t=clamp((v-10.74)/36.2),q=lerp(law,languages,t*t*(3-2*t))
  return lerp(q,y,smooth(0,17,Math.max(-v,v-57.53,Math.abs(u)-28)))
}

export function porchFloor(u:number,v:number,law:boolean) {
  if(!law)for(const t of [squareTower,stairLantern])
    if(v<t.z+.234&&v>t.z-t.d-.224&&Math.abs(u-t.x)<t.w/2+.235)return null
  const x=Math.abs(u)
  if(v<-.37||v>turn.front+.27||x>turn.outer+.3)return
  if(v<surrounds.face+.347&&x>surrounds.reveal-.193&&x<surrounds.post+.192)return null
  if(v<surrounds.inner+.187&&x>surrounds.clear-.202&&x<surrounds.jamb+.211)return null
  if(law&&Math.hypot(x-5.123,v-2.402)<.637)return null
  if(law&&x>=turn.wall-.214){
    const {wall,start,end,outer,back,middle,front}=turn
    if(v<back){
      if(x<start+.061)return x>start-.215?null:podium
      return
    }
    if(v>front+.214||x>outer+.214)return
    if(x>outer-.218||x<wall+.192||Math.abs(v-back)<.18&&x>start-.19||
       v>front-.181&&x>start-.19||x<end+.225&&Math.abs(v-middle)<.215)return null
    return lawPad(x,v)
  }
  if(!law&&v<foot+.17&&x>languageEntry.width*.5-.172&&x<11.23)return null
  if(v>=-.14&&v<foot&&x<(law?lawEntry:languageEntry).width/2)
    return .087+rise*clamp((foot-v)/run)
}
