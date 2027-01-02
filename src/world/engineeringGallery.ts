import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { moulding } from './stoneRelief.ts'
import { galleryEdge, handrail, postLines } from './engineeringRoof.ts'

const foot=17.451,top=17.886
const light=0xe5dac7,body=0xd7cbb7

// A full cloud at the midpoint of each bay and a half at either jamb.
// Seen from the main stairs the central bay has an open lozenge.
function curl(m:Model,x:number,s:number){
  const b=handrail-.047
  const path:V2[]=[[0,-.075],[.091,-.064],[.199,-.07],[.259,-.098],
    [.276,-.152],[.249,-.199],[.195,-.203],[.177,-.163],[.197,-.146]]
  m.box(x+s*.115,b-.127,0,.218,.136,.125,body)
  moulding(m,path.map(([a,t])=>[x+s*a,b+t]),.061,.04,.025,light,cement)
}

function span(m:Model,a:number,b:number,middle:boolean){
  const x=(a+b)*.5,y=(top+handrail-.047)*.5
  const r=.151
  if(middle){
    for(const s of sides){
      for(const t of sides)m.beam([x+s*r,y,0],[x,y+t*r,0],.049,limestone,4)
      m.box(x+s*(r+.011),top-.022,0,.05,.354,.123,body)
    }
  }else{
    m.column(x,top-.01,0,.111,.143,limestone,8,.071)
    m.column(x,top+.112,0,.073,.196,limestone,8,.124)
  }
  for(const s of sides){
    curl(m,s>0?a+.131:b-.131,s)
    curl(m,middle?x+s*.164:x,s)
  }
}

export function galleryRail(m:Model,z:number) {
  const end=postLines[7],r=galleryEdge-end
  m.at(0,0,z,0,()=>{
    m.box(0,foot,0,end*2,top-foot,.229,body,Skin.render)
    m.box(0,top-.027,0,end*2,.067,.253,limestone)
    m.box(0,handrail-.054,0,end*2,.119,.178,light)
    postLines.forEach((x,i)=>{
      m.box(x,foot-.417,0,.28,1.426,.318,body,Skin.render)
      m.column(x,foot+.989,0,.126,.389,cement,12,.115,Skin.carving)
      m.detail(()=>{
        for(const h of [1.058,1.153,1.251,1.351])m.column(x,foot+h,0,.128,.033,limestone,10,.117)
        m.box(x,16.965,.138,.256,.261,.286,cement)
        m.box(x,16.839,.143,.233,.141,.237,weathered)
        m.wall(x,16.889,.267,.112,.083,0x8b7965)
        m.box(x,17.057,.152,.267,.052,.291,highlight)
        if(i>0)span(m,postLines[i-1],x,i===4)
      })
    })
    for(const s of sides){
      const corner=(j:number,h:number,d=0):V3=>{
        const a=j*Math.PI/24
        return [s*(end+(r+d)*Math.sin(a)),h,(r+d)*Math.cos(a)-r]
      }
      for(let j=0;j<6;j++){
        const v=(h:number,d:number)=>corner(j,h,d),u=(h:number,d:number)=>corner(j+1,h,d)
        for(const t of sides){
          const a=t*.107
          m.quad(v(foot,a),u(foot,a),u(top,a),v(top,a),body,Skin.render)
        }
        m.quad(v(top,-.107),u(top,-.107),u(top,.107),v(top,.107),limestone)
        m.beam(corner(j,handrail),corner(j+1,handrail),.098,limestone,6)
        m.beam(corner(j,top),corner(j+1,top),.05,cement,6)
      }
      m.detail(()=>{
        const [x,y,d]=corner(4,top)
        m.column(x,y,d,.096,handrail-top,light,8,.133)
      })
    }
  })
}
