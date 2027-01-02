import { Model, Skin } from './mesh.ts'
import { clamp, lerp, shade, type V2 } from './math.ts'
import { line } from './details.ts'
import { tiledSlope, type Slope } from './heritageRoof.ts'

/** A flat roof bordered by pitched tile skirts. Clockwise in x,z.
 * Work out the shared mitres from neighbouring edge normals, so the tiles
 * and their soffits actually meet even at the re-entrant corners. */
export function tiledRim(m:Model,plan:V2[],h:number,depth:number,rise:number,upturn:number,
  paint=0x397f76,concrete=0xc7bfb0,deck=0xadaaa0,high=false,finish?:{deck?:number|false,cast?:boolean|'board',open?:boolean,drips?:boolean,piers?:number}) {
  const edges=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%plan.length]
    const w=Math.hypot(u-x,v-z)
    return {x:(u+x)/2,z:(v+z)/2,w,c:(u-x)/w,s:(v-z)/w}
  })
  // An open run ends against an abutment (e.g. a square stair tower).
  // Only the closed variant supplies a deck and a final return wall.
  const n=edges.length,cap=shade(concrete,.846),open=finish?.open
  if(open)edges.pop()
  edges.forEach(({x,z,w,c,s},i)=>m.at(x,h,z,Math.atan2(-s,c),()=>{
    const extension=(k:number)=>{
      const e=edges[(i+k+n)%n]
      return clamp((-c*e.s+s*e.c)/(1+c*e.c+s*e.s),-1.85,1.85)
    }
    const l=open&&i===0?0:extension(-1),r=open&&i===n-2?0:extension(1)
    const slope:Slope=(t,u)=>{
      const dx=lerp(l,r,(u+1)*.5),b=(1-t)*depth
      const corner=Math.min(1,Math.abs(dx)*1.5)
      const flare=upturn*corner*Math.pow(Math.abs(u),Math.max(3,w*.579))*(1-t)**2.85
      return [u*w/2+b*dx,rise*(.771*t+.229*t*t)+flare,b]
    }
    // On the upper floors the tile shader gives the same spacing without
    // the thousands of individual drip ends used at a pedestrian entrance.
    if(high&&finish?.drips&&i===0)tiledSlope(m,slope,[0,.094,.28,.56,1],paint,Math.ceil(w/.578),concrete,false,'carved',finish.cast)
    else if(high)tiledSlope(m,slope,[0,.47,1],paint,Math.max(4,Math.ceil(w/4)),concrete,false,false,finish?.cast)
    else tiledSlope(m,slope,[0,.088,.267,.513,.778,1],paint,Math.max(8,Math.ceil(w/.87)),concrete,false,finish?.drips?'carved':true,finish?.cast)
    // Continuous drip course and low, stone-capped wall on the flat side.
    m.box(0,-.539,-.017,w+.195,.207,.281,cap,Skin.render)
    if(finish?.piers){
      // An open support on the inboard face. The sloping tiles beyond
      // the posts close the outside without filling these recesses.
      const n=Math.max(2,Math.round(w/finish.piers))
      m.box(0,-.359,-.074,w+.179,.584,.297,concrete,Skin.render)
      m.box(0,rise-.341,-.095,w+.182,.368,.339,concrete,Skin.render)
      line(n+1,w-.32,u=>m.box(u,.219,-.092,.252,rise-.541,.398,concrete,Skin.render))
    }else m.box(0,-.359,-.074,w+.179,rise+.392,.297,concrete,Skin.render)
    m.box(0,rise-.004,-.069,w+.221,.124,.323,cap,Skin.granite)
    const rib=shade(paint,.738)
    const runs=high?2:5
    for(let j=0;j<runs;j++) {
      const a=slope(j/runs,-1),b=slope((j+1)/runs,-1)
      a[1]+=.061;b[1]+=.061
      m.beam(a,b,.104,rib,7)
    }
    if(l<-.173){
      const [x,y,z]=slope(0,-1)
      m.beam([x,y-.123,z],[x,y+.211,z],.104,cap,6)
      m.beam([x,y+.151,z],[x-.071,y+.379,z+.084],.098,rib,6,.033)
    }
  }))
  if(!open&&finish?.deck!==false)m.polygon(plan,h+(high?0:rise)+.046,deck,finish?.deck??Skin.paving)
}
