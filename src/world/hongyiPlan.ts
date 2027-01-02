import { clamp, Frame, type V2 } from './math.ts'

// The two entrance nodes mark the outer edge of the projecting canopies.
// The glass doors themselves are several metres further in.
export const northOffice=new Frame(0,0),southOffice=new Frame(-.449,-53.849,Math.PI)
export const officeDoor={width:9.635,glass:-5.964,rise:.284,run:.836,apron:5.826}
export const canopyColumn=3.858,columnZ=-1.499
// Seven rows of windows behind the projecting bands. The shorter divided
// lights on the curtain wall continue above the roof of the two wings.
export const officeLevels=7,officePitch=3.096,officeRim=3.329,ribbonHeight=1.363
export const officeEave=officeRim+(officeLevels-1)*officePitch+.793
export const hoodTop=4.808,hoodBottom=3.299,curtainTop=25.409
export const officeBay=2.992,curtainHalf=4.629,curtainZ=-4.722,hoodWidth=10.722
export const curtainFace=(x:number)=>curtainZ-.107*(1-x*x/(curtainHalf*curtainHalf))
export const officeLink:V2[]=[
  [-5.665,-15.913],[6.114,-15.913],[6.311,-18.33],[7.094,-25.923],
  [6.047,-33.616],[5.808,-34.751],[-5.78,-34.751],[-5.706,-33.339],
  [-6.615,-25.964],[-5.481,-18.062],
]
function wing(l:number,a:number,r:number,b:number,depth:number,side:number) {
  const frame=new Frame((l+r)/2,(a+b)/2,Math.atan2(a-b,r-l))
  return {frame,depth,side,w:Math.hypot(r-l,b-a)}
}
export const officeWings=[
  wing(-23.157,-1.417,-5.466,-5.034,12.964,-1),
  wing(5.518,-5.045,22.461,-1.963,13.822,1),
  wing(-6.776,-48.573,-24.134,-51.196,14.615,1),
  wing(22.218,-51.36,5.663,-48.715,14.936,-1),
]

export function officeWalls(mark:(p:V2[])=>void) {
  mark(officeLink)
  for(const {frame:f,w,depth} of officeWings) {
    const a=w/2
    mark([f.world(a,0),f.world(-a,0),f.world(-a,-depth),f.world(a,-depth)])
  }
  for(const f of [northOffice,southOffice]){
    mark([f.world(-5.743,-18.936),f.world(6.101,-18.936),
      f.world(6.286,officeDoor.glass),f.world(-6.145,officeDoor.glass)])
    for(const s of [-1,1]){
      const u=s*canopyColumn
      mark([f.world(u-.397,columnZ-.397),f.world(u+.397,columnZ-.397),f.world(u+.397,columnZ+.397),f.world(u-.397,columnZ+.397)])
    }
  }
}

export function southOfficeFloor(x:number,z:number) {
  const [u,v]=southOffice.local(x,z),{width,glass,run,rise,apron}=officeDoor
  if(Math.abs(u)<width/2&&v>=glass&&v<=glass+apron+run)
    return .087+rise*clamp((glass+apron+run-v)/run)
}
