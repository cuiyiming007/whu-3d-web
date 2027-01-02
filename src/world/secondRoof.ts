import { Model, Skin } from './mesh.ts'
import { secondPlan } from './sites.ts'
import { sides } from './details.ts'
import { lerp, random, type V3 } from './math.ts'
import { shift, tiledSlope, type Slope } from './heritageRoof.ts'

const {wing}=secondPlan
export const eaves=8.706
const lead=0x666568, lime=0xc8bca7, ash=0x9c9181
const front=5.647, tip=5.855, run=9.73, cut=.701, end=5.774, rise=3.879
const dist=(t:number)=>lerp(run,end,Math.min(1,t/cut))
const curve=(t:number)=>rise*t*(.637+.363*t)
const flare=(t:number,u:number)=>.617*Math.max(0,Math.abs(u)-.54)**2/.46**2*(1-t)**3
const wingSide:Slope=(t,u)=>[dist(t)*u,curve(t)+flare(t,u),tip*(1-t)]
const short:Slope=(t,u)=>[tip*(1-t*cut)*u,curve(t*cut)+flare(t*cut,u),dist(t*cut)]
const hall:Slope=(t,u)=>[u*(wing-tip*(1-t)),curve(t),front*(1-t)]
const low=[0,.082,.197,.37,.56,.772,1], rows=[...low.map(t=>t*cut),.762,.886,1]

// A few individual terracotta replacements among the grey tiles. Follow
// the same arc-length and course spacing as the tiledSlope UVs.
function slope(m:Model,p:Slope,n:number,seed:number){
  const ts=p===short?low:rows
  tiledSlope(m,p,ts,lead,n,0xe5ddc9,true)
  m.detail(()=>{
    const rnd=random(seed),width=p(0,1)[0]*2,cols=Math.round(width/.265),step=width/cols
    let v=0
    for(let i=1;i<ts.length;i++){
      const a=ts[i-1],b=ts[i],lo=p(a,0),hi=p(b,0),last=v
      v+=Math.hypot(hi[2]-lo[2],hi[1]-lo[1])*3.38
      for(let j=Math.round(last);j<Math.round(v);j++){
        const at=(k:number)=>lerp(a,b,(j+k-last)/(v-last))
        const count=Math.round(p(at(.5),1)[0]/step)-2
        for(let k=-count;k<=count;k++){
          if(rnd()>.0095)continue
          const q=(du:number,dt:number):V3=>{
            const t=at(dt),x=step*(k+du-((cols%2)*.5))
            return shift(p(t,x/p(t,1)[0]),.026)
          }
          m.quad(q(-.49,0),q(.49,0),q(.49,1),q(-.49,1),
            rnd()>.5?0xb77558:0x9c6e59,Skin.flatTile,1/3.24,1/3.38)
        }
      }
    }
  })
}

function ridge(m:Model,half:number,main=false){
  m.box(0,rise-.139,0,half*2+.294,.437,.309,ash,Skin.weathered,.717)
  m.box(0,rise+.298,0,half*2+.368,.087,.414,lime,Skin.weathered)
  for(const s of sides)for(const x of main?[half-.88,.965]:[half-.128,half-1.196,2.308,.407]){
    m.box(x*s,rise-.102,0,.363,.562,.472,0xb5a68e,Skin.weathered,.831)
    m.box(x*s,rise+.446,0,.409,.049,.493,lime)
  }
  m.detail(()=>{
    for(let j=-Math.floor(half/.49);j<=Math.floor(half/.49);j++){
      m.wall(j*.49,rise+.032,.159,.027,.233,0x756e64)
      m.slab(j*.49,rise+.392,0,.021,.394,0x827d71)
    }
  })
}

function gable(m:Model){
  const width=tip*(1-cut),base=curve(cut)-.055
  // Shaded ventilation opening recessed behind the sloping white frame.
  m.tri([-width,base,end-.077],[width,base,end-.077],[0,rise,end-.077],0x7c6b5d)
  m.tri([-width,base,end-.017],[width,base,end-.017],[0,rise,end-.017],0x453e36)
  m.box(0,base-.063,end,2*width,.191,.181,0xf2ebdb,Skin.render)
  m.box(0,base-.153,end,width*2+.183,.135,.218,ash,Skin.granite)
  for(const s of sides){
    m.box(s*.335,base,end,.126,1.123,.177,0xf8f1e2)
    m.box(s*.606,base+.519,end,.496,.096,.167,0xf8f1e2)
    m.box(s*.889,base+.038,end,.131,.557,.177,0xf8f1e2)
    m.tri([s*.892,base,end+.071],[s*1.638,base,end+.071],[s*.892,base+.491,end+.071],0xf5ead7)
    const edge=(t:number):V3=>[s*tip*(1-t),curve(t),end]
    const p=edge(cut),q=edge(1)
    m.beam(shift(p,-.114,.044),shift(q,-.114,.044),.127,0xf1e8d6,4)
    m.beam(shift(p,-.24,.084),shift(q,-.24,.084),.103,0xf9f0db,4)
    const start=cut-.109
    for(let i=0;i<4;i++){
      const a=edge(lerp(start,1,i/4)),b=edge(lerp(start,1,(i+1)/4))
      m.beam(shift(a,.064),shift(b,.064),.19,ash,4)
      m.beam(shift(a,.241),shift(b,.241),.143,0xb3a893,4)
      m.beam(shift(a,-.057,.112),shift(b,-.057,.112),.057,lead,4)
    }
    m.box(s*tip*(1-start),curve(start)-.092,end,.164,.54,.366,ash,Skin.weathered)
    // Two little upright tabs and a string of small beads remain along
    // the lower hip. The eave tip curls up again below them.
    const hip=(t:number)=>short(t,s)
    for(let i=1;i<low.length;i++) {
      const a=hip(low[i-1]),b=hip(low[i])
      m.beam(shift(a,.048),shift(b,.048),.158,ash,4)
      m.beam(shift(a,.176),shift(b,.176),.113,0xb5a993,5)
    }
    m.detail(()=>{
      for(const t of [0,.092,.172,.246,.31,.384,.443,.827]){
        const [x,y,z]=hip(t)
        m.at(x,y+.144,z,s*.797,()=>{
          m.box(0,0,0,.222,t===.384||t>.8?.324:.197,.099,ash,Skin.weathered)
          m.wall(0,.041,.053,.109,.101,lime,Skin.weathered)
        })
      }
    })
  }
}

// The two roofs meet along diagonal valleys. Both slopes use the same
// height function, including the point where the two eaves intersect.
export function secondRoof(m:Model){
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>slope(m,hall,22,5937+s))
    m.at(s*wing,0,0,0,()=>{
      for(const t of sides){
        m.at(0,0,0,t*Math.PI/2,()=>slope(m,wingSide,22,77+s+t*32))
        m.at(0,0,0,t>0?0:Math.PI,()=>{
          slope(m,short,16,116+s+t*2)
          gable(m)
        })
      }
      m.at(0,0,0,Math.PI/2,()=>ridge(m,end))
    })
  }
  ridge(m,wing-.377,true)
}
