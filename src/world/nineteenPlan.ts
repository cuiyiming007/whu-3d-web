// No. 19. Local metres with +Z towards the narrow road, X towards No. 20.
// The outer pier is wider below the exposed gallery. The only openings in
// the lower loggias are at the front and on the two faces across the court.
export const half=8.486,court=3.867,span=half-court
export const front=6.501,arcade=3.188,wall=front-arcade
export const inner=.832,outer=1.647,side=.369
export const pierDepth=.859,returnDepth=.294
// The ground-floor returns are cut back to the door jambs.
export const door=4.918,doorWidth=.963,rearPier=door-doorWidth/2-court
export const arch=(half-outer+court+inner)/2
export const sideArch=(front-pierDepth+wall+returnDepth)/2
export const paving=.087,sill=paving+.284,landing=paving+.143
export const threshold=sill+.131
export const spring=paving+1.625,crown=spring+.772
export const plinth=paving+.583,first=paving+2.841,second=first+3.185
export const rail=1.047,eave=second+3.299,overhang=.767
// The road-facing balconies give the frame its datum. The opposite
// wall is closer to the road than the edge of the uphill landings.
export const rear=-5.229,block=wall-rear,centre=(wall+rear)/2
export const attic=2.92,ridge=4.321
export const westPaving=arch+.157
// The uphill runs start behind the broad ground-floor window. The
// eastern one has more closely spaced risers in the aerial view.
export const flightWidth=1.781,drain=.203
export const platform=paving+1.584
export function stairRun(s:number){
  const [foot,step,count]=s<0?[-1.404,.359,9]:[-1.221,.388,11]
  return {foot,step,count,topStep:foot-count*step,rise:(platform-paving)/count}
}
export const eastEdge=10.442,westEdge=-12.026
export const bamboo={x:-8.939,z:6.509}
export const westStand={x:side-half+.092,z:sideArch},eastStand={x:6.135,z:wall+.267}
export const sign={x:11.338,z:1.092}
export function forecourtHeight(x:number,z:number){
  const u=Math.abs(x)
  if(u<=half&&z>=wall&&z<=front&&u>=court)return sill
  if(z>front&&z<front+1.056&&Math.abs(x-arch)<.747)return landing
  if(z>front&&z<front+1.725&&Math.abs(x+westPaving)<1.085)
    return sill-.034-(z-front)*(sill-.034-paving)/1.725
  if(u<=-westEdge&&z>-front-2.178){
    const {foot,step,rise,count,topStep}=stairRun(x)
    if(u<half+flightWidth){
      if(z<topStep||u<half&&z<=rear)return platform
      if(u>=half&&z<foot)return paving+rise*Math.min(count,Math.ceil((foot-z)/step))
    }
    if(z>=foot&&z<=front+1.93&&(z<=front||x<eastEdge))return paving
  }
}
