import { Site } from './sites.ts'
import { lerp, smooth } from './math.ts'

export const station=new Site('103751591',-27.682489,695.603665,-.692791,48.271,
  [-17.786,17.168,-8.986,11.921],13.631)

// The rear of the station cuts into the hill. Ease the slope under the
// service road while keeping the drop on the way down to Luobei Road.
export function gradeStation(x:number,z:number,y:number){
  if(x< -68||x>12||z<655||z>737)return y
  const [u,v]=station.local(x,z),[a,b,c,d]=station.pad
  const mix=smooth(0,station.margin,Math.max(a-u,u-b,c-v,v-d))
  const apron=station.base+.248*Math.max(0,1.788-v)-.145*Math.max(0,v-11.387)
  return lerp(apron,y,mix)
}
