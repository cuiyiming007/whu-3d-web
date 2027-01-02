import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { shade } from './math.ts'
import { badge, piercedFace } from './villaMasonry.ts'
import { driveLamp, reveal, rockBase, soldier } from './upperMasonry.ts'
import { sash20, westEnd20 } from './twentyWindows.ts'
import { base, belt, door, first, head, hw, hz, low, bay, paving, datum, second, interior, eave,
  post, top } from './twentyPlan.ts'
import { attic20 } from './villaRoofs.ts'
import { twentiethGround } from './twentyGround.ts'

const grey=0x929192,stone=0xada698,brick=0x918982,red=0x662e2d
type Opening=[number,number,number,number,number]

function lights(side:number){
  const holes:Opening[]=[]
  if(!side){
    for(const s of sides){
      for(const x of [hw-1.331,hw-6.033,1.319])holes.push([s*x,low,.920,head-low,2])
      holes.push([s*bay,first,3.274,1.731,6],[s*2.522,first,1.154,1.731,2],
        [s*bay,second,1.211,1.582,2],[s*2.522,second,1.211,1.582,2])
    }
    holes.push([door,paving,.971,head-paving,0],[-door,low,.92,head-low,2])
  }else if(side===2){
    // The rear light spacing follows the southern room divisions.
    for(const s of sides){
      holes.push([s*bay,first,.983,1.628,2],[s*2.522,first,1.154,1.731,2],
        [s*bay,second,1.211,1.582,2],[s*2.522,second,1.211,1.582,2],
        [s*5.08,top,1.055,2.137,0],[s*5.08,second+.435,.851,1.157,2])
    }
  }else{
    const s=side===1?-1:1
    holes.push([s*(hz-1.022),datum+1.177,.544,.829,1],
      [s*(hz-3.538),datum+.762,.92,1.244,2],
      [s*(hz-1.532),first,1.571,1.731,3],[s*(hz-1.532),second,1.211,1.582,2])
  }
  return holes
}

function openings(m:Model,holes:Opening[],l:number,front:boolean){
  piercedFace(m,-l,l,eave,grey,holes)
  for(const [x,y,w,h,n] of holes)m.at(x,y,0,0,()=>{
    soldier(m,0,h,w+.021,.214,.006,brick)
    if(n===0){
      reveal(m,w,h,interior,grey)
      if(front){
        m.box(0,.003,-interior+.054,w,.032,.154,0x968875,Skin.granite)
        for(const s of sides)m.box(s*(w/2-.003),0,-interior/2,.014,base-paving,interior,0xc0b39f,Skin.granite)
      }
      m.wall(0,.011,-interior,w,h-.011,shade(red,.573))
      m.box(0,.031,-interior+.014,w-.085,h-.094,.059,red)
      m.detail(()=>{
        for(const [y,b] of [[.173,.457],[.752,h-.94]]){
          m.wall(0,y,-interior+.046,w-.262,b,0x522b27)
          m.wall(0,y+.037,-interior+.052,w-.324,b-.078,0x703430)
        }
        m.box(.356,.812,-interior+.093,.037,.219,.087,0x9a835a)
        m.box(.298,.934,-interior+.132,.18,.033,.031,0xd7cbb4)
      })
    }else{
      reveal(m,w,h,.242,grey)
      sash20(m,w,h,n,y,front&&x===-bay&&y===second)
      if(y!==first)soldier(m,0,-.194,w+.191,.195,.093,stone)
    }
  })
}

function lintels(m:Model,l:number,rear:boolean){
  const y=first-belt
  const span=(a:number,b:number)=>{
    soldier(m,(a+b)*.5,y,b-a,belt,.082,0xa8a197)
    m.box((a+b)*.5,y-.023,.027,b-a,.025,.122,0x675d54)
  }
  if(rear){
    span(-l-.054,-5.61)
    span(-4.55,4.55)
    span(5.61,l+.054)
  }else span(-l-.054,l+.054)
}

function signs(m:Model){
  const label=(a:number,h:number,w:number,c:number)=>{
    const x=a-hw
    m.box(x,head-h,.035,w,h,.069,0x605548)
    m.wall(x,head-h+.005,.072,w-.011,h-.011,c,Skin.metal)
    return x
  }
  const west=label(.446,.444,.623,0xb3aea1)
  m.label(west,head-.188,.079,.381,.093,'研究基地','#ad452c','transparent')
  m.label(west,head-.348,.08,.366,.084,'中华人民共和国\n文化和旅游部','#493626','transparent')
  const u=label(2.275,.413,.609,0x898589)
  m.wall(u-.205,head-.142,.083,.07,.076,0x41657e)
  m.label(u-.036,head-.105,.085,.219,.069,'武汉大学','#2e2c2a','transparent')
  const v=label(2.933,.366,.519,0xe6dccc)
  m.label(v,head-.153,.082,.426,.173,'武汉大学\n国家文化和旅游\n财政政策研究基地','#302e2c','transparent')
  const t=label(4.464,.369,.507,0xb08a55)
  const r=label(5.045,.423,.324,0x9f242a)
  m.wall(r,head-.378,.078,.293,.338,0xf4e9d9)
  const q=label(6.788,.422,.623,0x918770)
  m.detail(()=>{
    // Only transcribe the legible lines on the six metal plaques.
    const etching=(x:number,y:number,w:number,n:number,c:number)=>{
      line(n,w-w/n,(dx,j)=>{
        const a=w/n
        m.wall(x+dx,head+y,.081,a*.789,a*.139,c)
        m.wall(x+dx-a*.219,head+y-a*.501,.081,a*.168,a*.764,c)
        m.wall(x+dx,head+y-a*.355,.082,a*.757,a*.193,c)
        m.wall(x+dx+a*.253,head+y-a*(j%2?.465:.259),.082,a*.174,a*.695,c)
      })
    }
    etching(west,-.074,.509,6,0xb55238)
    etching(u,-.191,.499,10,0x403b39)
    for(const s of sides){
      m.wall(v+.228*s,head-.327,.076,.005,.294,0x735139)
      m.wall(v,head-.18+.147*s,.077,.456,.005,0x735139)
      m.box(west+.246*s,head-.029,.073,.008,.008,.01,0xe4dcca)
    }
    m.wall(v+.093,head-.277,.084,.207,.008,0x554736)
    etching(t,-.119,.408,9,0x7d4032)
    etching(q,-.185,.25,6,0x8b382e)
    for(const x of [u,v,t,q])m.wall(x,head-(x===v?.319:.269),.081,.286,.007,0x6f604c)
    line(8,.213,y=>m.wall(r,head+y-.199,.082,.223,.008,0xa4846a))
  })
  badge(m,.037,first+.838,.023,20)
}

export function twentieth(m:Model){
  m.box(0,-3.496,0,2*hw-.907,eave+3.214,2*hz-.907,0x493938)
  m.box(0,-3.596,0,2*hw,3.388,2*hz,0x8d8274,Skin.rubble)
  facade(m,2*hw,2*hz,(w,k)=>{
    const holes=lights(k)
    openings(m,holes,w/2,!k)
    lintels(m,w/2,k===2)
    if(!k){
      rockBase(m,-hw,door-.492,paving,base)
      rockBase(m,door+.492,hw,paving,base)
      signs(m)
    }
    if(k===3)westEnd20(m)
  })
  attic20(m)
  twentiethGround(m)
  driveLamp(m,post.x,paving,post.z)
}
