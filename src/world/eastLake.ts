import { Model, Skin } from './mesh.ts'
import { random, shade, type V3 } from './math.ts'
import { PIER } from './lingboPlan.ts'

/** A distant, deliberately low-detail backdrop for the open side of East
 * Lake. Bearing zero looks along the pier. The city recedes to the left
 * while the wooded hills stretch across the eastern half of the horizon. */
export function farShore(m:Model) {
  const rand=random(8243)
  const point=(angle:number,d:number,h:number):V3=>[d*Math.sin(angle),h,-d*Math.cos(angle)]
  const hill=(x:number,w:number)=>Math.exp(-((x/w)**2))
  m.at(PIER.x,0,PIER.z,PIER.yaw,()=>{
    for(let layer=0;layer<3;layer++){
      const radius=[1790,1430,1130][layer]
      const col=[0x7d9da1,0x5c8282,0x486f6b][layer]
      const n=layer===2?540:195
      let prev:V3,foot:V3
      for(let i=0;i<=n;i++){
        const a=-1.7+3.49*i/n
        const d=radius*(1+.039*Math.sin(17*a)+.032*Math.cos(5*a))
        const high=hill(a-.89,.28)+.41*hill(a-.46,.124)+.72*hill(a-1.39,.2)
        const ridge=high*(.74+.08*Math.sin(a*37)+.07*Math.sin(a*66))+hill(a+.33,.32)*.22
        const h=layer===2?11+rand()*6+4*Math.cos(14*a)+7*high:
          13+layer*3+(layer?46:107)*ridge+rand()*5
        const top=point(a,d,h),base=point(a,d,-8)
        if(i>0)m.quad(foot!,base,top,prev!,shade(col,.96+rand()*.08),Skin.horizon,1,1,.76)
        prev=top;foot=base
      }
    }
    for(const [a,n,height] of [[-1.47,13,121],[-1.16,10,79],[-.84,4,57],[-.63,9,82],
      [-.41,7,58],[-.271,5,74],[-.141,4,42],[.045,3,37],[.26,6,41],[1.57,5,65]]){
      for(let i=0;i<n;i++){
        const az=a+(i-n/2)*.019,depth=1250+rand()*126
        const h=height*(.53+rand()*.58),w=13+rand()*14
        const tint=shade(0x8998a2,.81+rand()*.34)
        m.at(...point(az,depth,0),-az,()=>{
          m.box(0,-1,0,w,h,19,tint,Skin.horizon,1,true)
          m.box(0,h-1,0,w*.57,3,14,tint,Skin.horizon,1,true)
          m.wall(-w*.335,0,9.62,w*.132,h,shade(tint,.67),Skin.horizon)
        })
      }
    }
  })
}
