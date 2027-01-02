import { type V3 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { HOUSE_19 as h } from './villaPlan.ts'
import { pave } from './pavement.ts'
import { lanes, laneSurface, driveLevel, rampEnd, eastLane, type Section } from './villaLanePlan.ts'
import type { Relief } from './terrain.ts'

/** Follow the relief mesh both along and across the carriageway. The
 * edge returns at the porticos leave room for the stone thresholds. */
export function upperDrive(m:Model,r:Relief){
  for(const lane of lanes)for(let i=1;i<lane.length;i++){
    const band=(a:0|1,b:0|1,da:number,db:number,dy:number,color:number,mat:number)=>{
      const point=(s:Section,k:0|1,offset:number)=>h.world(s[0],s[k+1]+offset)
      const p=lane[i-1],q=lane[i]
      if(lane===eastLane?q[0]<=rampEnd:p[0]>=-12){
        const top=(s:Section,k:0|1,offset:number):V3=>{
          const [x,z]=point(s,k,offset)
          return [x,driveLevel(s[0],r.meshHeight(x,z))+dy,z]
        }
        const l=top(p,a,da),d=top(q,a,da),t=top(p,b,db),f=top(q,b,db)
        m.quad(t,f,d,l,color,mat,q[0]-p[0],Math.hypot(l[2]-t[2],l[0]-t[0]))
        if(q[0]===rampEnd)m.quad([f[0],f[1]-.146,f[2]],[d[0],d[1]-.146,d[2]],d,f,color,Skin.stone)
        if(dy>.009){
          const low=([x,y,z]:V3):V3=>[x,y-1.24,z]
          m.quad(low(t),low(f),f,t,0x97836e,Skin.rubble)
          m.quad(low(d),low(l),l,d,0x97836e,Skin.rubble)
        }
      }else pave(m,r,[point(p,a,da),point(q,a,da),point(q,b,db),point(p,b,db)],laneSurface+dy,color,mat)
    }
    band(0,1,0,0,0,0x99978f,Skin.road)
    band(0,0,-.165,.064,.012,0xbeb4a1,Skin.stone)
    band(1,1,-.064,.151,.012,0xbeb4a1,Skin.stone)
    band(0,0,-.294,-.154,-.026,0x776f5f,Skin.granite)
  }
}
