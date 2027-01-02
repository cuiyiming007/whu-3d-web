import { type Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { type Run, east, deck, sideRim, sideWidth, split, stairWidth, stairX, west } from './lakeDiningPlan.ts'

const stone=0xadaea0,rail=0xb9b9ad,shade=0x898c7c,top=0xc4bcab
const metal=0xc2c3bf,tile=0xb87260

function flight(m:Model,r:Run,w:number,red=false){
  const run=(r.front-r.back)/r.n,rise=(r.top-r.low)/r.n
  for(let i=0;i<r.n;i++){
    const y=r.top-i*rise,z=r.back+run*(i+.5)
    m.box(0,y-rise-.232,z,w,rise+.224,run,red?0x9d564b:0xb5a89c,Skin.granite,.795)
    m.box(0,y-.025,z+.014,w+.018,.025,run+.027,red?tile:top,Skin.granite)
    m.detail(()=>m.box(0,y-.047,z+run*.5+.007,w,.023,.011,red?0x904135:0x9e8c77))
  }
}

function pier(m:Model,x:number,h:number,z:number,edge=false){
  const w=edge?.212:.154
  m.box(x,h-.116,z,w,1.043,w,stone,Skin.granite,.824)
  m.detail(()=>{
    m.box(x,h+.867,z,w+.01,.033,w+.01,shade)
    m.box(x,h+.902,z,w+.007,.07,w+.007,rail,Skin.granite)
    m.box(x,h+.971,z,w+.027,.029,w+.027,stone,Skin.granite)
    m.box(x,h+.997,z,w-.02,.021,w-.02,stone,Skin.granite)
  })
}

function stonePanel(m:Model,from:number,to:number,y:number,h:number,w:number){
  const l=-w/2,r=w/2
  const a=y-.185,b=h-.185
  m.quad([l,a,from],[l,b,to],[l,h+.438,to],[l,y+.438,from],stone,Skin.granite)
  m.quad([r,b,to],[r,a,from],[r,y+.438,from],[r,h+.438,to],stone,Skin.granite)
  m.quad([r,y+.438,from],[l,y+.438,from],[l,h+.438,to],[r,h+.438,to],rail,Skin.granite)
  m.quad([l,a,from],[r,a,from],[r,b,to],[l,b,to],shade,Skin.granite)
  m.beam([0,y+.783,from],[0,h+.783,to],.087,rail,6)
}

// The end stones have a convex scroll above the lowest tread. They are
// solid stone blocks separate from the cylindrical stainless side rail.
function scroll(m:Model,x:number){
  m.at(x,0,east[1].front-.265,Math.PI/2,()=>{
    m.box(0,-.068,0,.738,.242,.281,0xc6b69e,Skin.granite)
    m.box(0,.163,0,.693,.119,.218,stone,Skin.granite)
    m.box(.194,.271,0,.339,.344,.197,stone,Skin.granite)
    for(const [u,h,r] of [[-.127,.394,.226],[.143,.599,.148]]){
      m.beam([u,h,-.11],[u,h,.11],r,stone,18,r,Skin.granite)
      m.detail(()=>{for(const s of sides){
        m.beam([u,h,s*.109],[u,h,s*.123],r*.795,shade,16)
        m.beam([u,h,s*.121],[u,h,s*.134],r*.702,rail,16)
        m.beam([u,h,s*.132],[u,h,s*.142],r*.405,stone,14)
      }})
    }
  })
}

export function foreStairs(m:Model){
  for(const s of sides)m.at(s*stairX,0,0,0,()=>{
    for(const r of east)flight(m,r,stairWidth)
    const a=east[0].front,b=east[1].back
    m.box(0,split-.377,(a+b)/2,stairWidth,.377,b-a,top,Skin.granite,.87)
    for(const sign of sides){
      const x=sign*(stairWidth/2-.066)
      m.at(x,0,0,0,()=>{
        m.box(0,-.168,(a+b)/2,.245,split+.192,b-a,0xd2c4af,Skin.slip)
        for(const r of east){
          const {back,front,top,low}=r
          // End the inclined rail inside the last post, before the carved foot.
          const inset=r===east[1]?.555:0
          stonePanel(m,back,front-inset,top,low+(top-low)*inset/(front-back),.118)
          pier(m,0,top,back,true)
          pier(m,0,(top+low)/2,(back+front)/2)
          if(r===east[0])pier(m,0,low,front,true)
        }
        stonePanel(m,a,b,split,split,.112)
        pier(m,0,.329,east[1].front-.569,true)
      })
      scroll(m,x)
    }
  })
}

export function railings(m:Model,length:number,n:number){
  m.box(0,-.035,0,length,.146,.211,shade,Skin.granite)
  m.box(0,.094,0,length,.342,.086,stone,Skin.granite)
  m.box(0,.403,0,length,.064,.132,rail)
  m.box(0,.738,0,length,.095,.13,rail,Skin.granite)
  line(n+1,length,x=>pier(m,x,0,0))
}

export function redStair(m:Model){
  flight(m,west,sideWidth,true)
  const k=sideWidth/2
  m.box(0,deck-.246,sideRim/2,sideWidth+.405,.246,sideRim,0xb87361,Skin.slip)
  for(const s of sides){
    const x=s*k,front=west.front,low=west.low
    m.box(x,low-.38,.644,.358,deck-low+.911,1.409,0xca9a87,Skin.slip)
    m.box(x,deck+.52,.66,.388,.094,1.392,tile)
    m.box(x,low-.26,1.661,.314,deck-low-.106,.768,0xca9a87,Skin.slip)
    m.at(x,0,0,0,()=>{
      const post=(v:number,h:number)=>{
        m.beam([0,h-.083,v],[0,h+.949,v],.024,metal,7)
      }
      for(const h of [.479,.938]){
        m.beam([0,deck+h,.08],[0,deck+h,sideRim],.033,metal,7)
        m.beam([0,deck+h,sideRim],[0,low+h,front],.033,metal,7)
      }
      for(let i=0;i<=4;i++)post(sideRim+i*(front-sideRim)/4,deck+(low-deck)*i/4)
      m.detail(()=>{
        for(let i=0;i<8;i++){
          const v=i*sideRim/8
          m.beam([0,deck+.571,v],[0,deck+.94,v],.013,metal,5)
        }
        for(let i=0;i<29;i++){
          const z=sideRim+i*(front-sideRim)/29
          const y=deck+(low-deck)*i/29
          m.beam([0,y+.167,z],[0,y+.552,z],.013,metal,5)
        }
      })
    })
  }
}
