import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { lerp } from './math.ts'
import { apron,hallFront,hallWest,lane,north,passage,rear,soffit,west } from './songDiningPlan.ts'
import { joint,metal,panes,teal,tile } from './songDiningFront.ts'

const tower=10.374,center=passage-tower/2,high=12.117
const white=0xdedcd1,cornice=0xbdb9ac

// The north end of the service lane is lower than the entrance court.
// Short bays keep the linear interpolation close to the walkable grade.
function serviceLane(m:Model){
  const width=west-passage,c=(west+passage)*.5
  const left=passage-.376,end=24.509
  m.platform((left+west)/2,apron-.761,(end+hallFront)/2,west-left,.761,end-hallFront,
    joint,Skin.washed,0x73716f,Skin.road)
  m.platform((left+hallWest)/2,apron-.795,(7.527+hallFront)/2,left-hallWest,.795,7.527-hallFront,
    joint,Skin.washed,0xc2bbac,Skin.paving)
  for(let j=0;j<16;j++){
    const a=lerp(rear,hallFront,j/16),b=lerp(rear,hallFront,(j+1)/16)
    const u=lane(a),v=lane(b),color=b<north||a>hallFront-1?0x848380:0x696966
    m.quad([passage,v,b],[west,v,b],[west,u,a],[passage,u,a],color,Skin.road,width,b-a)
    for(const s of sides){
      const x=c+s*(width/2-.453)
      m.quad([x-.448,v+.023,b],[x+.448,v+.023,b],[x+.448,u+.023,a],[x-.448,u+.023,a],
        0xc2bcad,Skin.paving,.896,b-a)
      if(a<north)m.quad([x+s*.448,u-.34,a],[x+s*.448,v-.34,b],
        [x+s*.448,v+.018,b],[x+s*.448,u+.018,a],joint)
    }
  }
  m.at(c,0,hallFront,0,()=>{
    const d=hallFront-north
    m.box(0,soffit,-d/2,width,8.082-soffit,d,tile,Skin.smallSlip)
    m.slab(0,8.094,-d/2,width,d,0xaaa396,Skin.membrane)
    for(const [x,w] of [[-1.671,3.574],[1.368,.927],[2.917,.935]])panes(m,x,5.115,.07,w,1.918,w>2?4:1,2)
    m.box(0,4.023,.083,width,.264,.233,cornice,Skin.washed)
    m.box(0,7.518,.414,width+.077,.196,1.142,cornice,Skin.washed)
    m.quad([-width/2,7.714,.947],[width/2,7.714,.947],[width/2,8.665,-.29],
      [-width/2,8.665,-.29],teal,Skin.flatTile,width,1.57)
    m.box(0,8.019,-.25,width,.712,.274,cornice,Skin.washed)
    m.detail(()=>line(6,width-.431,x=>m.box(x,7.265,.368,.113,.296,.845,white)))
    line(6,d-3.63,x=>{
      const z=x-d/2
      m.box(0,soffit-.184,z,width,.191,.355,joint,Skin.washed)
      m.box(0,soffit-.217,z,1.166,.067,.29,0xded7b6)
      for(const s of sides)m.box(s*(width/2-.126),-3.466,z,.253,soffit+3.36,.482,cornice,Skin.smallSlip)
    })
  })
}

function parapet(m:Model){
  const w=tower-2.765,h=high+1.246
  for(const s of sides){
    const x=s*(tower/2-.714)
    m.box(x,high-.129,0,1.432,1.346,.68,white,Skin.smallSlip)
    m.box(x,h-.151,0,1.785,.178,.951,cornice,Skin.granite)
    m.box(x,h,.041,.466,1.423,.483,tile,Skin.smallSlip)
    for(const a of sides){
      for(const b of sides)m.tri([x,high+.54,.494],[x,high+.54+b*.327,.355],
        [x+a*.379,high+.54,.355],a<0?white:cornice)
    }
  }
  m.box(0,high+.981,.011,w,.178,.304,white,Skin.granite)
  m.box(0,high-.086,.015,tower+.322,.274,.732,cornice,Skin.granite)
  m.detail(()=>{
    line(29,w-.102,x=>{
      m.column(x,high+.158,0,.107,.362,white,5,.057)
      m.column(x,high+.51,0,.062,.315,white,5,.103)
      m.column(x,high+.81,0,.106,.176,white,5,.061)
    })
  })
}

// Projecting square lantern and the open balustrade below its four hips.
function lantern(m:Model){
  const a=tower/2,b=a+1.057,e=high+2.845,z=hallFront-a
  m.at(center,0,z,0,()=>{
    m.platform(0,-2.352,0,tower,high+2.381,tower,tile,Skin.smallSlip,joint,Skin.membrane)
    m.box(0,high-.44,0,tower+.325,.249,tower+.325,cornice,Skin.washed)
    m.box(0,high+.025,0,tower-3.169,2.683,tower-3.169,tile,Skin.smallSlip)
    m.box(0,e-.198,0,b*2,.217,b*2,white,Skin.washed)
    for(let i=0;i<4;i++)m.at(0,0,0,Math.PI*i/2,()=>{
      m.at(0,0,a,0,()=>parapet(m))
      m.tri([-b,e,b],[b,e,b],[0,e+2.348,0],teal,Skin.flatTile)
      m.beam([-b,e,b],[0,e+2.348,0],.113,0x6e9091)
      m.box(0,e-.081,b,2*b,.149,.133,0x568081,Skin.flatTile)
      m.detail(()=>line(12,tower+.872,x=>m.box(x,e-.332,b-.751,.143,.174,1.356,white,Skin.washed)))
      if(i===0){
        panes(m,0,apron+.068,a+.036,tower-2.703,10.481,7,5)
        m.box(0,3.063,a+.118,tower-2.413,.285,.336,joint,Skin.washed)
        m.box(0,7.176,a+.118,tower-2.413,.22,.336,0x7c8787,Skin.metal)
        panes(m,0,apron+.039,a+.337,4.513,3.039,4,1)
        m.wall(0,.118,a+.466,4.537,.121,0x344d74)
      }
      if(i===1){
        panes(m,0,apron+.19,a+.092,8.125,3.374,5,1)
        for(const y of [3.282,7.632])panes(m,0,y,a+.084,8.024,3.239,4,3)
        const c=a-3.298
        m.box(c,8.433,a+.153,3.994,2.315,.369,metal,Skin.louver)
        m.detail(()=>{
          for(const s of sides)m.box(c+s*2.022,8.248,a+.286,.221,3.35,.316,cornice)
          for(let i=0;i<7;i++)m.box(c,8.526+i*.299,a+.418,3.958,.097,.325,white)
        })
      }
    })
  })
}

export function studentCenter(m:Model){
  serviceLane(m)
  const l=hallWest,r=passage,t=hallFront-4.773,c=(l+r)/2,z=(north+t)/2,w=r-l,d=t-north
  m.platform(c,-4.417,z,w,13.863,d,tile,Skin.smallSlip,0xb0a695,Skin.membrane)
  m.platform(c,9.392,z,w-.936,1.167,d-.916,tile,Skin.smallSlip,0xb9b1a5,Skin.membrane)
  for(let i=0;i<4;i++){
    const a=i%2?d:w,b=(i%2?w:d)/2
    m.at(c,0,z,Math.PI*i/2,()=>{
      if(i!==1)line(8,a-3.848,x=>{
        panes(m,x,6.865,b+.043,1.964,1.261,2,1)
        if(i!==0)panes(m,x,2.639,b+.061,1.857,2.158,2,2)
      })
      if(i===1)line(5,a-5.107,x=>panes(m,x,-1.035,b+.118,2.71,2.665,3,3))
      m.box(0,8.689,b+.307,a+1.362,.184,.752,cornice,Skin.washed)
      const x=a/2+.721
      m.quad([-x,8.873,b+.721],[x,8.873,b+.721],[x-1.416,10.587,b-.695],
        [1.416-x,10.587,b-.695],teal,Skin.flatTile,2*x,2.271)
      m.beam([-x,8.873,b+.721],[1.416-x,10.587,b-.695],.089,0x618889)
    })
  }
  const span=passage-tower-l,x=l+span/2
  m.platform(x,-2.217,(hallFront+t)/2,span,6.181,hallFront-t,
    tile,Skin.smallSlip,0x928f86,Skin.membrane)
  for(const s of sides)panes(m,x+s*span/4,apron+.198,hallFront+.082,span/2-1.268,3.699,5,3)
  m.box(x,3.191,hallFront+.359,span+.115,.269,.758,cornice,Skin.washed)
  m.box(x,3.768,hallFront,span,.563,.262,tile,Skin.smallSlip)
  m.box(x,4.271,hallFront,span,.092,.379,metal,Skin.washed)
  lantern(m)
}
