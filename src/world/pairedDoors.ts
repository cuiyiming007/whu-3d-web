import { Model, Skin } from './mesh.ts'
import { archedPane } from './villaHoods.ts'
import { sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import type { Pair } from './pairedJoinery.ts'
import { leaf, ring, sill, lane, ledge, tread } from './pairedPlan.ts'

const spring=4.845
export const crown=spring+.665

export function doorPanels(m:Model,w:number,h:number,paint:number,side:number,columns:'pair'|'narrow'|'wide'){
  const dark=shade(paint,.56),bevel=shade(paint,1.297)
  m.box(0,.017,-.156,w-.008,h-.029,.094,paint)
  m.box(side*(w/2-.032),0,-.089,.061,h,.159,dark)
  m.detail(()=>{
    function field(x:number,y:number,width:number,height:number){
      m.wall(x,y,-.104,width,height,dark)
      m.wall(x,y+.026,-.099,width-.049,height-.052,bevel)
      m.box(x,y+.047,-.086,width-.086,height-.094,.036,paint)
      m.wall(x,y+height-.054,-.061,width-.084,.01,bevel)
    }
    // Two narrow fields on each leaf at Nos. 6 and 8. The top ones are square.
    if(columns==='pair')for(const t of sides){
      for(const [y,h] of [[.139,.633],[.876,.572],[1.531,.222]])field(t*.132,y,.209,h)
    }else if(columns==='narrow'){
      for(const [y,h] of [[.132,.57],[.818,.513],[1.448,.218]])field(0,y,.237,h)
    }else for(const [y,h] of [[.138,.544],[.802,.528],[1.452,.268]])field(0,y,.443,h)
    const x=side*(-w/2+.089)
    m.box(x,.728,-.086,.079,.303,.037,0x967348)
    m.box(x,.853,-.046,.054,.05,.078,0xc8a774)
    m.box(x+side*.059,.858,.004,.164,.028,.031,0xe1c48e)
  })
}

export function rearDoor(m:Model,p:Pair){
  const {trim,brick,no}=p
  const paint=no===6?0x823428:no===7?0x57251f:0x612625
  const r=leaf/2,h=crown-spring
  // The ring projects in front of the brick wall. Fill the two corners
  // outside it separately, keeping the fanlight recessed like the door.
  function arc(j:number,extra:number,z:number,f=1):V3{
    const a=j*Math.PI/24
    return [f*(r+extra)*Math.cos(a),spring+f*(h+extra)*Math.sin(a),z]
  }
  archedPane(m,spring,-.123,r,h,24,0x1f2d30)
  for(let j=0;j<24;j++){
    const a=arc(j,0,0),b=arc(j+1,0,0)
    const k=m.index()
    for(const v of [b,a,[a[0],crown+.01,0],[b[0],crown+.01,0]] as V3[])
      m.vertex(v,[0,0,1],brick,Skin.bond,v[0],v[1])
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
    m.quad(a,b,arc(j+1,0,-.128),arc(j,0,-.128),shade(trim,.731))
    m.quad(arc(j+1,0,.063),arc(j,0,.063),arc(j,ring,.063),arc(j+1,ring,.063),trim)
    m.quad(arc(j,ring,.063),arc(j,ring,0),arc(j+1,ring,0),arc(j+1,ring,.063),shade(trim,.824))
  }
  for(const s of sides){
    const fields=no===6?'pair':no===7?'narrow':'wide'
    m.at(s*leaf/4,sill,0,0,()=>doorPanels(m,r,spring-sill,paint,s,fields))
    m.box(s*(r+ring/2),sill-.011,-.059,ring,spring-sill+.011,.244,trim)
  }
  m.box(0,sill,-.067,leaf,.041,.167,0xb5a996,Skin.stone)
  m.box(0,spring-.057,-.058,leaf,.088,.091,paint)
  m.detail(()=>{
    const metal=no===7?0x965846:0xc0b9a9
    // The second ring at No. 7 interrupts every other spoke.
    const inner=no===7?.32:no===9?.372:.293
    for(const f of no===7?[inner,.636]:[inner]){
      for(let j=0;j<24;j++)m.beam(arc(j,0,-.039,f),arc(j+1,0,-.039,f),.017,metal,4)
    }
    const sectors=no===9?10:8
    for(let i=1;i<sectors;i++){
      const t=24*i/sectors
      const base=no===7&&i%2?.636:inner
      m.beam(arc(t,0,-.039,base),arc(t,0,-.039),.016,metal,4)
    }
  })
  const rise=(sill-lane)/3
  for(let i=0;i<3;i++){
    const run=i===2?ledge-2*tread:tread
    const z=ledge-i*tread-run/2,y=sill-(2-i)*rise
    m.box(0,lane-.051,z,leaf,y-lane+.052,run+.008,0x8c8783,Skin.stone)
    m.box(0,y-.071,z+.017,leaf+.061,.071,run+.051,0xb1a79d,Skin.granite)
    for(const s of sides){
      const x=s*(r+.179)
      m.box(x,lane-.076,z,.278,y-lane+.261,run,0x968d83,Skin.stone)
      m.box(x,y+.144,z+.026,.345,.083,run+.054,0xb4aea5,Skin.stone)
    }
  }
}
