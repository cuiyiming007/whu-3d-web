import { Model, Skin } from './mesh.ts'
import { random, shade, type V3 } from './math.ts'
import { rail } from './twentyOnePlan.ts'

// Irregular granite outcrop above the bend. The left edge splits into
// two low shelves, meeting a single high shoulder by the landing.
export function rock21(m:Model){
  const seed=random(2106)
  m.at(rail-.791,1.537,1.21,.314,()=>{
    const outline=[
      [-.574,.637],[-.964,.348],[-.957,-.241],[-.61,-.529],[-.054,-.662],
      [.491,-.487],[.774,-.167],[.831,.294],[.609,.579],[.093,.717],
    ]
    const rings:V3[][]=[
      outline.map(([x,z]):V3=>[x,-.46,z]),
      outline.map(([x,z],i):V3=>[x,.247+.157*seed(),z-(i===0?.114:0)]),
      outline.map(([x,z],i):V3=>[x*(i===1?.781:.913)+.043,.57+seed()*.286,z*.885]),
      outline.map(([x,z],i):V3=>[x*.611+.167,.912+seed()*.138,z*(i===8?.688:.543)]),
    ]
    const peak:V3=[.218,1.165,.097]
    for(const [i,row] of rings.entries()){
      if(!i)continue
      for(let j=0;j<row.length;j++){
        const k=(j+1)%row.length,p=rings[i-1]
        const grey=shade(0x858077,.801+i*.055+seed()*.123)
        m.tri(p[j],p[k],row[k],grey,Skin.weathered)
        m.tri(p[j],row[k],row[j],shade(grey,.931+seed()*.132),Skin.weathered)
        if(i===3)m.tri(row[j],row[k],peak,shade(grey,1.069),Skin.granite)
      }
    }
    m.detail(()=>{
      // Dark seams over the real faces, not intersecting chords.
      for(const [i,j,k] of [[2,0,0],[2,0,1],[2,9,0],[2,8,0],[3,9,0],[3,0,1],[2,7,1],[1,8,0]]){
        const v=rings[i][j],t=rings[i-k][(j+1)%10]
        m.beam(v,t,.012,0x463b2d,5)
      }
    })
    m.at(.363,.053,1.058,.213,()=>plaque(m))
  })
}

function plaque(m:Model){
  // Sloping sign leans back against the rock beside the stone kerb.
  const p=(x:number,h:number,d=0):V3=>[x*.901,h*.736+d*.452,d*.895-h*.401]
  const panel=(x:number,y:number,w:number,h:number,d:number,c:number)=>
    m.quad(p(x-w/2,y,d),p(x+w/2,y,d),p(x+w/2,y+h,d),p(x-w/2,y+h,d),c,Skin.render)
  const trim=0xc6c3b8
  panel(0,0,.56,.773,0,trim)
  panel(0,.01,.535,.751,.003,0x7e332f)
  for(const a of [-.28,.28])m.quad(p(a,0),p(a,.773),p(a,.773,-.047),p(a,0,-.047),trim,Skin.stone)
  m.quad(p(-.28,.773),p(.28,.773),p(.28,.773,-.047),p(-.28,.773,-.047),trim,Skin.stone)
  panel(0,0,.56,.773,-.047,0x746553)
  m.detail(()=>{
    panel(-.036,.648,.302,.029,.006,0xe8cbab)
    panel(-.052,.578,.367,.009,.006,0xc6927f)
    panel(.197,.672,.051,.053,.006,0xe3cec1)
    for(let i=0;i<6;i++)panel(-.023,.529-.036*i,i===5?.199:.379,.008,.006,0xbf8171)
  })
}
