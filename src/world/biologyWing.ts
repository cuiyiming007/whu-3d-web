import { Model, Skin } from './mesh.ts'
import { collegeName } from './biologySigns.ts'
import { condenser, drain, sash } from './campusFittings.ts'
import { line, sides } from './details.ts'
import { eastDoor, eastFoot, rampHeight } from './biologyPlan.ts'
import { lerp, type V3 } from './math.ts'

const floor=3.769,high=23.549,stone=0xc9c2b6,steel=0x737577,ivory=0xf1eee5,glass=0x445665,shade=0x857b72

/** Pairs of white three-light casements in a deep grid. The open shelves
 * for the compressors and drains run the full height of the six floors. */
function labRange(m:Model,w:number,bays:number){
  const pitch=w/bays
  line(bays,w-pitch,(x,i)=>{
    for(let j=0;j<6;j++){
      const y=.773+floor*j
      const bottom=y+.997
      for(const s of sides){
        const u=x+s*pitch*.163
        sash(m,u,bottom,pitch*.298,1.918,ivory,glass,undefined,3)
        m.detail(()=>{
          m.wall(u,bottom+1.264,.079,pitch*.299,.055,ivory)
          m.box(x+s*pitch*.352,y-.171,.187,.9,.128,.785,stone)
        })
        if(j&&((i+j+s)%3||s===1))condenser(m,x+s*pitch*.375,y+.134)
      }
      if(j){
        m.wall(x,y-.078,.022,pitch*.916,.831,0xa89f9a,Skin.ceramic)
        m.detail(()=>line(7,pitch*.694,u=>m.wall(x+u,y-.045,.076,.136,.953,stone)))
      }
      m.box(x,y+2.929,.14,pitch-.08,.176,.609,stone,Skin.ceramic)
    }
  })
  line(bays+1,w-.278,u=>{
    m.box(u,.137,.264,.333,high-.435,.742,stone,Skin.ceramic)
    if(Math.abs(u)<w/2-.516)drain(m,u+.278,high,steel)
  })
}

/** On the side facing the tower, thin ledges over the casements carry the
 * cooling units. The last strip is a flat wall with smaller stair lights. */
export function courtLaboratory(m:Model,w:number) {
  const pitch=8.473,plain=8.612,count=7,span=w-plain
  const first=w/2-plain-(count-1)*pitch,cap=high-.073
  const stone=0xc5bcb0,tile=Skin.ceramic
  m.wall(0,.032,.013,w,high-.043,0xaba39e,tile)
  for(let j=0;j<6;j++){
    const h=cap-(5-j)*3.682
    const window=h-(j?2.231:3.61)
    const bottom=j?h-3.633:1.421
    const x=w/2-plain/2
    m.wall(x,bottom-.819,.031,plain,.894,stone,tile)
    m.at(x,0,.041,0,()=>{
      sash(m,-1.883,bottom+.557,2.336,1.984,ivory,glass,undefined,3)
      sash(m,1.979,bottom+1.553,1.21,1.002,ivory,glass)
      m.wall(-1.883,bottom+1.007,.082,2.335,.051,ivory)
      if(j<5)condenser(m,3.578,bottom+.091,j===3?2:1)
      if(j)condenser(m,-3.596,bottom-.824,j===4?2:1)
    })
    for(let i=0;i<count;i++){
      const mid=first+(i-.5)*pitch
      if(!j&&i===5)continue
      m.at(mid,0,.022,0,()=>{
        for(const side of sides){
          const x=side*1.344
          const hh=j?2.056:3.409
          sash(m,x,window,2.431,hh,ivory,glass,undefined,3)
          if(!j)m.wall(x,window+1.246,.067,2.39,.064,ivory)
          if((i+j)%4!==0||side<0)condenser(m,side*3.356,bottom+.274)
        }
        if(j){
          m.wall(0,bottom,.018,5.472,1.386,0x92877b,tile)
          line(7,5.241,u=>m.box(u,bottom,.108,.127,1.387,.226,stone,tile))
        }
        if(j<5)m.box(0,h-.109,.227,pitch,.216,.798,stone,tile)
        else {
          m.box(0,h-.132,.741,pitch,.189,1.547,stone,tile)
          for(const s of sides)m.box(s*(pitch/2-.361),h-.296,.883,.154,.211,1.663,stone)
        }
      })
    }
  }
  m.box(-plain/2,1.289,.093,span,.163,.335,stone,tile)
  for(let i=0;i<=count;i++){
    const x=first+(i-1)*pitch
    m.box(x,.064,.178,.345,high-.064,.377,stone,tile)
    drain(m,x-.317,high,steel)
  }
  m.box(w/2-.357,.067,.133,.664,high-.067,.357,stone,tile)
  m.box(w/2-plain-.767,.437,.446,1.359,1.194,.595,ivory)
  m.wall(w/2-plain-.766,.546,.756,1.122,.971,0x727573,Skin.grille,9,8)
  // A short glazed sunshade continues the narrow ledge over the terrace.
  const x=first+4.5*pitch
  m.box(x,5.024,1.366,pitch,.113,2.82,0x52756d,Skin.curtain)
  line(9,pitch-.135,u=>{
    m.box(x+u,4.921,1.326,.055,.116,2.738,steel)
    m.beam([x+u,4.611,0],[x+u,4.942,1.213],.028,steel,5)
  })
}

function stairs(m:Model){
  const {half,run,rise}=eastDoor
  const step=(x:number,y:number,i:number):V3=>[x,y,eastFoot(x)-run*i/6]
  const dark=0x8d8982
  for(let i=0;i<32;i++){
    const x=half*(i/16-1),u=x+half/16
    for(let j=0;j<6;j++){
      const lo=lerp(.086,rise,j/6),hi=lerp(.086,rise,(j+1)/6)
      m.quad(step(x,lo,j),step(u,lo,j),step(u,hi,j),step(x,hi,j),dark,Skin.granite)
      m.quad(step(x,hi,j),step(u,hi,j),step(u,hi,j+1),step(x,hi,j+1),stone,Skin.granite)
      if(!i||i===31){
        const a=i?u:x
        m.quad(step(a,0,j),step(a,hi,j),step(a,hi,j+1),step(a,0,j+1),dark)
      }
    }
    m.quad(step(x,rise,6),step(u,rise,6),[u,rise,0],[x,rise,0],stone,Skin.granite)
  }
  for(const s of sides){
    const l=s*half,r=s*10.777,y=rampHeight(r)
    m.quad([l,rise,2.685],[r,y,2.685],[r,y,1.054],[l,rise,1.054],stone,Skin.granite)
    m.quad([l,.078,2.685],[r,.078,2.685],[r,y,2.685],[l,rise,2.685],dark)
    m.box((l+r)*.5,.012,.533,Math.abs(r-l),.856,1.1,0x887d72,Skin.ceramic)
    for(const z of [1.086,2.674]){
      for(const d of [.467,.944])m.beam([l,rise+d,z],[r,y+d,z],.028,steel,6)
      line(6,Math.abs(r-l),v=>{
        const u=(l+r)*.5+v
        m.column(u,rampHeight(u),z,.032,.956,steel,6)
      })
    }
  }
}

/** The rear facade has six levels between two short projecting ranges.
 * The ground floor steps back under the first band of office windows. */
function rearBays(m:Model) {
  const pitch=8.111,step=3.718
  const tile=Skin.ceramic
  for(let i=-1;i<=1;i++){
    const x=pitch*i
    m.at(x,0,0,0,()=>{
      if(i!==0){
        m.box(0,-.321,-1.367,pitch+.304,4.5,.679,0x978f85,tile)
        m.at(.211*i,0,-1.016,0,()=>{
          for(const s of sides)sash(m,1.314*s,1.731,2.404,1.975,ivory,glass,undefined,3)
        })
      }
      for(let j=1;j<6;j++){
        const y=high-(6-j)*step
        const split=1.274
        for(const s of sides){
          const u=1.268*s
          sash(m,u,y+split,2.297,1.826,ivory,glass,undefined,3)
          if(j!==5||i>=0&&s<0)condenser(m,3.237*s,y+.174)
          m.detail(()=>m.wall(u,y+2.531,.071,2.185,.076,ivory))
        }
        m.wall(0,y-.015,.015,pitch-.125,1.231,0x98918a,tile)
        m.box(0,y-.153,.268,pitch-.204,.196,.807,stone,tile)
        for(const side of sides)m.box(side*2.646,y,.096,.138,step,.209,stone,tile)
        m.detail(()=>line(7,5.283,u=>m.box(u,y,.194,.129,1.228,.22,stone,tile)))
        if(i===0&&j===3)condenser(m,0,y+.181)
      }
      m.box(0,high-.237,.735,pitch-.47,.252,1.745,stone,tile)
      for(const s of sides)m.box(s*2.052,high-.463,.77,.217,.256,1.786,stone)
    })
  }
  line(4,3*pitch,x=>{
    m.box(x,4.191,.258,.36,high-4.21,.627,stone,tile)
    drain(m,x+.169,high,steel)
  })
  // The two returns have open galleries opposite the casements.
  for(const s of sides)m.at(12.205*s,0,3.416,-s*Math.PI/2,()=>{
    m.wall(0,.141,.036,6.882,high-.19,0x9e9692,tile)
    for(let i=0;i<6;i++){
      const h=high-(6-i)*step
      m.wall(0,h+.422,.074,6.366,2.714,0x3e4141,Skin.glass,8,2)
      m.box(0,h-.264,.236,6.861,.342,.689,stone,tile)
      m.box(0,h,.468,6.778,.713,.172,0xa0968b,tile)
      m.box(0,h+.951,.487,6.755,.074,.075,steel)
      m.detail(()=>line(9,6.683,x=>m.box(x,h+.696,.487,.065,.329,.064,steel)))
    }
  })
}

export function rearEntry(m:Model){
  const {x,z,rise,opening,recess}=eastDoor
  m.at(x,0,z,Math.PI,()=>{
    rearBays(m)
    stairs(m)
    m.slab(0,.081,5.694,24.767,11.251,0xc2b9ac,Skin.paving)
    m.box(0,.027,-recess/2,opening*2,rise-.028,recess,stone,Skin.granite)
    for(const s of sides){
      const u=s*3.944
      m.box(u,.096,-.263,.921,5.957,2.737,stone,Skin.ceramic)
      for(const y of [3.858,5.224]){
        m.box(u,y,1.132,.94,.728,.306,stone)
        m.box(u,y+.071,1.321,.774,.606,.089,0xaea69a)
      }
    }
    m.box(0,3.934,.451,7.624,1.874,1.025,0xa69e91)
    m.box(0,3.896,.582,7.782,.574,1.169,stone)
    m.box(0,5.456,.582,7.782,.513,1.169,stone)
    line(33,7.218,x=>m.box(x,4.392,1.034,.131,1.11,.174,stone))
    collegeName(m,0,4.959,1.119,.923,.673,.842)
    m.box(0,3.584,-.77,2*opening,.598,1.605,shade,Skin.ceramic)
    m.at(0,0,-recess,0,()=>{
      m.box(0,0,-.075,2*opening,3.761,.159,shade,Skin.ceramic)
      m.wall(0,rise,.027,6.506,2.384,0x293c38,Skin.glass,6,2)
      line(7,6.511,x=>m.box(x,rise,.06,.089,2.43,.091,stone))
      for(const h of [rise+.062,2.759,3.281])m.box(0,h,.083,6.576,.071,.083,stone)
      for(const s of sides)m.box(.187*s,1.561,.156,.045,.648,.121,ivory)
    })
  })
}

/** One open bay on the west side between the second and sixth floors.
 * The blue glass awning projects beyond the sill of the recess. */
export function westWing(m:Model,w:number,d:number){
  const span=d/9,u=-2*span
  m.box(0,.047,0,w,4.445,d,0xb5b0af,Skin.ceramic,.83,true)
  m.box(0,19.043,0,w,high-19.043,d,0xb5b0af,Skin.ceramic)
  const cut=w*.232
  for(const [v,width] of [[-3.5*span,2*span],[1.5*span,6*span]]){
    m.box(0,4.481,v,w,14.582,width,0xb5b0af,Skin.ceramic)
    m.at(-w/2,0,v,-Math.PI/2,()=>labRange(m,width,Math.round(width/span)))
  }
  m.box(cut/2,4.48,u,w-cut,14.585,span,0xa49e9d,Skin.ceramic)
  m.at(-w/2,0,u,-Math.PI/2,()=>{
    for(let j=1;j<=5;j++){
      const y=.773+j*floor
      m.box(0,y-.211,j===5?.034:-cut/2,span,.858,j===5?.168:cut,0xcec4bb,Skin.ceramic)
      m.at(0,0,j===5?.051:-cut,0,()=>{
        for(const s of sides)sash(m,s*1.429,y+.97,2.311,1.916,ivory,glass,undefined,3)
      })
    }
    for(const s of sides)m.box(s*3.476,4.413,-1.404,.503,14.714,.709,stone)
    m.wall(0,.539,.043,6.417,3.685,0x454f51,Skin.glass,6,2)
    line(7,6.423,x=>m.box(x,.513,.124,.069,3.725,.132,steel))
    m.box(0,3.44,.141,6.527,.072,.079,steel)
    m.box(0,4.144,1.176,8.491,.313,2.72,steel)
    m.box(0,4.455,.329,8.024,.147,4.218,0x2f6576,Skin.curtain)
    for(const s of sides)m.box(s*4.163,4.275,.546,.175,.33,4.181,steel)
    line(8,7.875,x=>m.box(x,4.443,1.331,.069,.172,2.281,steel))
  })
}
