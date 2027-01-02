import { Model, Skin } from './mesh.ts'
import { type V2, TAU } from './math.ts'
import { pave } from './pavement.ts'
import { link, pillars } from './enterprisePlan.ts'
import type { Skyline } from './skylinePlan.ts'
import type { Block } from './contextPlan.ts'

const shadow=0x343841,silver=0xc4c7c9,blue=0x556e83,stone=0x7e8183
type Edge=Block['edges'][number]

export function commercial(m:Model,b:Block,e:Edge,s:Skyline){
  const w=e.width,{y,h,low,frame}=b
  const a=s.kind==='enterpriseA'
  const sign=frame.c<0?-1:1
  const c=sign*(e.frame.c*frame.c+e.frame.s*frame.s)
  const u=frame.local(e.frame.x,e.frame.z)[0]*sign
  const foyer=a?c<-.56&&c>-.873:c>.951
  const corner=a&&u>14
  const top=h+.51
  m.wall(0,low-1.47,0,w,y-low+1.47,0x535458,Skin.granite)
  m.wall(0,y,0,w,top-y,s.wall,Skin.panel)
  const sill=y+s.courses[0]
  m.wall(0,y+.117,.034,w-.437,sill-y-.553,0x414e53,Skin.curtain,Math.round(w/1.399),2)
  m.wall(0,sill,.052,w-.246,top-sill-.439,s.window,Skin.curtain,Math.round(w/.942),3)
  m.box(0,sill-.446,.162,w+.095,.57,.467,shadow,Skin.metal)
  m.box(0,top-.44,.217,w+.127,.512,.481,s.wall,Skin.panel)
  if(foyer){
    const span=Math.min(w,25.51)
    m.box(0,sill-.322,.495,span,.33,1.972,shadow,Skin.panel)
    for(const k of [-.39,0,.39])m.column(k*span,y-.661,.846,.519,sill-y+.522,silver,12,.519,Skin.metal)
    m.box(0,sill-.094,.687,span,top-sill-.125,1.689,shadow,Skin.panel)
    m.wall(0,sill,1.543,span-.466,top-sill-.622,blue,Skin.curtain,Math.round(span/.91),3)
    m.label(span*.438,y+3.216,.137,1.656,.976,a?'A座':'B座','#e8e5d5','#363335')
  }else if(!corner){
    m.detail(()=>{
      const n=Math.round(w/1.979)
      for(let i=1;i<n;i++)m.box(w*(i/n-.5),sill,.151,.129,top-sill,.306,shadow,Skin.metal)
    })
  }else{
    m.wall(0,sill-.671,.083,w-.273,1.342,0x756e63,Skin.panel)
  }
}

function oculus(m:Model,h:number,w:number){
  const n=32,r=w*.355,center=h-r-1.276
  // The dark corner fins continue past an exposed circular frame at the
  // crown. It is a ring on the glazing, not an opening in the entire roof.
  const p=(i:number):[number,number,number]=>[r*Math.cos(TAU*i/n),center+r*Math.sin(TAU*i/n),.392]
  for(let i=0;i<n;i++)m.beam(p(i),p(i+1),.183,silver,6)
  for(const t of [-1,1])
    m.box(t*(w/2-.317),-.494,.176,.726,h+.494,.767,shadow,Skin.metal)
  m.box(0,h-.837,.223,w,.818,.728,shadow,Skin.panel)
}

function riser(m:Model,pts:V2[],s:Skyline,h:number,levels:number,a:boolean){
  const pitch=h/levels
  // Both footprints are wound with local +z pointing out of the facade.
  pts.forEach(([x,z],i)=>{
    const [u,v]=pts[(i+1)%pts.length]
    const w=Math.hypot(u-x,v-z)
    m.at((u+x)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
      const round=a&&(i===2||i===5),flank=a&&(i===1||i===4)
      const n=a?Math.round(w/(round?1.439:1.236)):Math.round(w/3.525)
      m.wall(0,-.466,0,w,h+.466,round?0x567489:flank?0x506172:s.window,Skin.curtain,a?n:n*2,levels*2)
      if(!a){
        for(let k=0;k<=n;k++)m.box(w*(k/n-.5),-.412,.097,.574,h+.394,.434,s.wall,Skin.panel)
        for(let j=0;j<levels;j++)
          m.wall(0,pitch*j-.291,.115,w,.921,0x4d4b50,Skin.panel)
        m.box(0,h-.894,.241,w+.138,.944,.711,s.wall,Skin.metal)
        return
      }
      for(let j=1;j<levels;j++){
        const y=pitch*j
        const bright=flank&&(levels-j)%2===0
        m.wall(0,y-.183,.056,w,bright?.548:round?.176:.337,bright?silver:round?0x899dac:0x394452,Skin.panel)
      }
      if(round)return oculus(m,h,w)
      const k=flank?.764:.537
      m.box(0,h-2.742,.163,w,2.742,.532,s.wall,Skin.louver)
      m.box(-w/2+.124,-.437,.126,k,h+.436,.67,flank?silver:shadow,Skin.panel)
      if(flank){
        m.box(w*.267,-.418,.093,w*.273,h+.418,.417,shadow,Skin.panel)
        m.box(w*.117,-.427,.242,.269,h+.427,.614,silver,Skin.metal)
      }
      m.detail(()=>{
        for(let j=1;j<n;j++)
          m.wall(w*(j/n-.5),0,.125,.082,h-2.782,flank?0xabbac5:0x7a8a96,Skin.metal)
      })
    })
  })
  m.polygon(pts,h-.532,0xbeb9ad,Skin.membrane)
  const x=a?-11.328:-18.126
  m.platform(x,h-.543,2.397,11.249,3.162,9.176,stone,Skin.louver,0xaba698,Skin.membrane)
  for(const t of [-1,1])
    m.box(x+t*3.294,h+2.592,3.716,3.039,1.064,3.028,0x878988,Skin.louver)
}

export function enterpriseA(m:Model,s:Skyline,height:number,levels:number){
  const h=height-4.063
  riser(m,[[-27.92,-5.012],[-28.429,16.741],[-7.283,17.571],[3.178,6.118],[3.222,-17.65],[-15.087,-17.65]],s,h,levels,true)
  // Rooftop framing and batches of plant on the third-floor service wing.
  for(const x of [-25.032,.349]){
    for(const z of [-4.236,5.182])m.box(x,h-.647,z,.627,4.387,.661,silver,Skin.metal)
    m.box(x,h+3.598,.486,.674,.392,10.934,stone,Skin.metal)
  }
  for(const x of [7.284,10.828,14.432,23.663]){
    for(const z of [-14.11,-9.652])
      m.platform(x,-.461,z,2.37,1.899,3.068,0xb0b1ac,Skin.louver,0x9ea09d,Skin.grille)
  }
}

export function enterpriseB(m:Model,s:Skyline,height:number,levels:number){
  riser(m,[[-31.59,-1.19],[-31.59,18.258],[-13.613,18.258],[-4.803,9.477],[-4.803,-9.883],[-22.962,-10.201]],s,height-4.195,levels,false)
  for(let i=0;i<4;i++)m.box(10.378,-.467,-6.669+i*4.167,4.621,1.716,3.281,stone,Skin.louver)
  m.platform(19.352,-.442,-.294,6.978,2.684,10.817,s.wall,Skin.panel,0x918d85,Skin.membrane)
}

/** Enclosed walk between the two street blocks. Pass beneath the span,
 * with the two pairs of freestanding round supports clear of the facades. */
export function skywalk(m:Model,b:Block){
  pave(m,b.relief,[link.world(-49.16,-26.148),link.world(-15.83,-26.148),
    link.world(-15.83,21.748),link.world(-49.16,21.748)],.083,0xbbb9b5,Skin.paving)
  const level=b.y+9.984,span=21.073
  m.at(link.x,level,link.z,link.yaw,()=>{
    const x=-38.121
    m.box(x,-.455,6.011,span,.513,5.566,stone,Skin.panel)
    m.box(x,0,6.011,span,3.821,5.208,blue,Skin.panel)
    for(const t of [-1,1])m.at(x,0,6.011,t===1?0:Math.PI,()=>{
      m.wall(0,.317,2.634,span,3.266,0x88a4ac,Skin.curtain,14,2)
      for(const d of [-5.256,0,5.256])m.box(d,.096,2.64,.193,3.872,.379,silver,Skin.metal)
    })
    m.box(x,3.694,6.011,span,.343,5.592,silver,Skin.panel)
  })
  for(const [x,z] of pillars){
    m.column(x,b.low-.534,z,.564,level-b.low+.149,silver,12,.564,Skin.metal)
    m.column(x,b.y-.453,z,.637,.842,stone,12,.637,Skin.metal)
  }
}
