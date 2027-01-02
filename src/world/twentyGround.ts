import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import { weathering } from './villaWeather.ts'
import { base, hw, hz, paving, rail, top, rise, flight, end, edge, channel } from './twentyPlan.ts'

const stone=0xaca391,grey=0x929192

/** On the west elevation the coping drops in two ramps. It passes
 * below the long low window, then levels out at the street corner. */
function footing(m:Model,s:number){
  const seed=random(20208)
  const row=(a:number,b:number,h:number,t:number)=>{
    const n=Math.round((b-a)/.502)
    const pt=(f:number,r:number,z:number):V3=>[s*(hw+z),h+(t-h)*f+r,a+(b-a)*f]
    m.quad(pt(0,0,.068),pt(1,0,.068),pt(1,0,0),pt(0,0,0),stone,Skin.granite)
    m.quad(pt(0,0,.062),pt(1,0,.062),pt(1,-.64,.062),pt(0,-.64,.062),0x635647,Skin.ashlar)
    m.detail(()=>{
      for(let i=0;i<n;i++)for(let j=0;j<2;j++){
        const l=(i+.013)/n,r=(i+.987)/n,v=-.009-.256*j,w=v-.241
        const c=shade(stone,.81+seed()*.255)
        const u=pt(l,v,.069),x=pt(r,v,.069),y=pt(r,w,.069),z=pt(l,w,.069)
        const p=pt(l+.083/n,v-.066,.098),q=pt(r-.128/n,v-.041,.096)
        const a=pt(r-.151/n,w+.074,.104),b=pt(l+.161/n,w+.053,.102)
        m.folded(u,x,q,p,shade(c,1.13),Skin.granite)
        m.folded(z,b,a,y,shade(c,.741),Skin.granite)
        m.folded(u,p,b,z,c,Skin.weathered)
        m.folded(x,y,a,q,shade(c,.837),Skin.weathered)
        m.folded(p,q,a,b,c,Skin.weathered)
      }
    })
  }
  const sill=.862
  row(-hz,hz-4.016,top+.472,1.305)
  row(hz-4.016,hz-3.062,sill,sill)
  row(hz-3.062,hz-1.986,sill,base)
  row(hz-1.986,hz,base,base)
  m.box(s*(hw+.036),.081,hz-4.012,.072,1.219,.019,stone,Skin.granite)
  m.detail(()=>{
    const trail=weathering(m,3020)
    m.at(s*(hw+.006),base,hz-1.867,s*Math.PI/2,()=>{
      trail(0,.002,0,1.501,.559,grey,0x4b442d,Skin.bond,-1)
      trail(0,.011,.003,.925,.338,0x656051,0x373c24,Skin.bond,-1)
    })
  })
}

function staircase(m:Model,s:number){
  for(let j=0;j<flight.length;j++){
    const y=paving+(j+1)*rise,a=flight[j],b=flight[j+1]??-hz
    const u=hw+(j<3?.058:channel),w=rail-u,x=s*(u+w/2)
    m.box(x,-.683,(a+b)/2,w,y+.659,a-b,0x7b7160,Skin.stone)
    m.box(x,y-.053,(a+b)/2+.008,w,.053,a-b+.016,stone,Skin.weathered)
    m.detail(()=>m.box(x,y-.067,a+.011,w,.017,.024,0x6a6156))
  }
  const low=flight[3],landing=paving+rise*3
  // Sloping kerbs enclose a dark drainage trough between stairs and wall.
  const ramp=(a:number,b:number,l:number,h:number,c:number)=>{
    const p=(x:number,y:number,z:number):V3=>[s*x,y,z]
    for(const x of [a,b])
      m.quad(p(x,-.593,low),p(x,-.593,-hz),p(x,h,-hz),p(x,l,low),shade(c,.875),Skin.stone)
    m.quad(p(a,l,low),p(b,l,low),p(b,h,-hz),p(a,h,-hz),c,Skin.weathered)
    m.box(s*(a+b)/2,-.586,low-.008,b-a,l+.586,.016,c,Skin.stone)
  }
  ramp(hw+.033,hw+channel,landing+.008,top-.147,0x4f4b3d)
  ramp(hw+.051,hw+.175,landing+.122,top+.071,0x978a72)
  ramp(hw+channel-.124,hw+channel,landing+.173,top+.082,0xb4aa95)
  const a=s*(rail+.072)
  m.box(a,-.75,(low+hz+.46)/2,.178,1.621,hz+.46-low,0x786f62,Skin.rubble)
  m.box(a,.869,(hz+.46+low)/2,.204,.057,hz+.46-low,0x938976,Skin.stone)
  ramp(rail-.016,rail+.161,landing+.293,top+.465,0x8a806c)
  m.box(a,.416,(end-hz)/2,.184,top+.079,-hz-end,0x887f70,Skin.rubble)
  m.box(a,top+.422,(end-hz)/2,.215,.081,-end-hz,0xb4a688,Skin.stone)
}

export function twentiethGround(m:Model){
  const tile=0x979085
  m.box(0,-.922,(hz+edge)/2,2*rail,.922+paving,edge-hz,tile,Skin.paving)
  m.detail(()=>{
    line(107,2*rail-.2,x=>m.slab(x,paving+.003,hz+.811,.014,1.622,0x6c665c))
    line(12,1.639,z=>m.slab(0,paving+.004,hz+.829+z,2*rail,.011,0x716b60))
    m.slab(-hw-.933,paving+.006,hz-.368,.541,.562,0x716d64,Skin.metal)
    m.slab(-hw-.933,paving+.009,hz-.368,.484,.503,0x9c978d,Skin.metal)
    for(const sign of sides)m.slab(-hw-.933+.181*sign,paving+.012,hz-.368,.036,.096,0x524d47)
  })
  for(const s of sides){
    const foot=flight[0]
    m.box(s*(hw+rail)/2,-.995,(hz+foot)/2,rail-hw,paving+.995,hz-foot,tile,Skin.paving)
    footing(m,s)
    staircase(m,s)
  }
  m.box(0,.015,(end-hz)/2,rail*2,top-.015,-end-hz,tile,Skin.paving)
  m.box(0,.144,end-.079,2*rail+.231,top+.539,.174,0x867a67,Skin.rubble)
  m.box(0,top+.665,end-.079,2*rail+.341,.076,.208,0xaba087,Skin.stone)
}
