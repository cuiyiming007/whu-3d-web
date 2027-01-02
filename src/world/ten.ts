import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { piercedFace, tiled, badge } from './villaMasonry.ts'
import { sashHood } from './villaHoods.ts'
import { doorway } from './tenDoors.ts'
import { condensers, reveal, soldier } from './upperMasonry.ts'
import { plates, pedestal } from './tenSigns.ts'
import { hw, hz, step, paving, low, plinth, head, first, second, belt, title, eave, overhang,
  bay, lights, door, dw, dh, near, edge } from './tenPlan.ts'

const grey=0x898d89,white=0xdfd9c9,crimson=0x902431
type Opening=[number,number,number,number,number]
const wide=1.766

function openings(k:number){
  const rows:Opening[]=[]
  const window=(x:number,y:number,w:number,h:number,n=2)=>rows.push([x,y,w,h,n])
  if(k%2){
    const s=k===1?-1:1
    window(s*(hz-1.349),first,1.101,wide)
    window(s*(hz-1.244),second,1.128,1.428)
    window(s*(hz-3.165),paving+1.171,.674,1.083,1)
  }else for(const s of sides){
    if(k===0){
      for(const x of [1.293,3.761,8.332])window(x*s,low,.986,head-low)
      window(door*s,step,dw,dh,0)
      window(bay*s,first,2.482,wide,4)
    }else{
      // The uphill facade is concealed in the surviving street views.
      window(bay*s,first,1.152,1.582)
    }
    window(lights*s,first,1.185,wide-.163)
    window(lights*s,second,1.128,1.489)
    window(bay*s,second,1.128,1.444)
  }
  return rows
}

function casement(m:Model,w:number,h:number,n:number,storey:number){
  const upper=storey>=first,trim=upper?.05:.044,b=h-(upper?.409:.069)
  const glass=storey<first?0x384547:0x4f5f64,u=w-.123
  reveal(m,w,h,.291,grey)
  m.wall(0,.002,-.287,w,h-.002,0x4b1d21)
  m.wall(0,.031,-.231,w-.049,h-.071,crimson,Skin.lacquer)
  m.wall(0,.064,-.209,u,b-.064,glass,Skin.glass,n,1,.846)
  if(upper)m.wall(0,b+.054,-.206,u,h-b-.121,glass,Skin.glass,n===4?2:1,1)
  m.detail(()=>{
    for(let j=1;j<n;j++){
      const full=n===4&&j===2
      const x=(j/n-.5)*u,y=full?h-.115:b-.021
      m.box(x,.035,-.211,trim+.009,y,.057,crimson)
      m.box(x-.013,.042,-.176,.009,y-.022,.011,0xb04345)
    }
    if(upper)m.box(0,b,-.201,w-.049,.055,.056,crimson)
    m.box(0,.056,-.196,u,.016,.039,0xa83c3f)
  })
  if(h!==wide)soldier(m,0,h,w+.023,.219,.006,0x99948a)
  if(storey!==first)m.box(0,-.173,.008,w+.219,.176,.204,white,Skin.render)
}

function spread(m:Model,l:number,r:number){
  m.box((l+r)/2,-.412,.016,r-l,plinth+.412,.069,0xada79e,Skin.ashlar)
  m.detail(()=>{
    const n=Math.round((r-l)/.669),dy=(plinth-paving)/2
    for(let j=0;j<2;j++){
      const left=l-(j?.5:0)*(r-l)/n
      for(let k=0;k<n+j;k++){
        const a=Math.max(left+k*(r-l)/n,l),b=Math.min(left+(k+1)*(r-l)/n,r)
        m.wall((a+b)/2,paving+j*dy+.005,.054,b-a-.009,dy-.009,0xb9b4ad,Skin.render)
      }
    }
  })
}

function endWall(m:Model,k:number){
  const s=k===1?-1:1,x=s*(hz-1.349)
  m.box(s*(hz-1.246),first+wide,.029,2.499,.426,.124,white,Skin.render)
  if(k===3)return
  // The east oblique records the brackets and the shared descending pipe.
  for(const [u,y,n] of [[1.393,second-.934,3],[1.263,first-.622,1],[3.221,first+.428,1]]){
    condensers(m,u-hz+(n-1)*.5*.968,y,n)
    m.detail(()=>line(n,(n-1)*.968,v=>{
      for(const s of sides){
        const p=u-hz+v+(n-1)*.5*.968+s*.284
        m.beam([p,y-.057,.427],[p,y-.341,.027],.019,0x574f47,5)
      }
    }))
  }
  m.detail(()=>{
    const pipe=0xd2c8af
    const a=.557-hz,b=.316-hz
    m.column(a,6.127,.129,.028,eave-6.301,pipe,6)
    m.beam([a,6.13,.129],[b,5.566,.129],.028,pipe,6)
    m.column(b,paving+.093,.125,.028,5.472-paving,pipe,6)
    m.beam([b,3.007,.126],[3.186-hz,3.007,.144],.019,pipe,6)
    m.column(3.186-hz,3,.144,.019,1.116,pipe,6)
    m.beam([a,eave-.321,.129],[x,eave-.32,.129],.025,pipe,6)
    // The small end unit has its own loop. The other four drain near
    // the south corner. Include the lone hole above the ground window.
    const down=3.357-hz
    m.column(down,4.762,.088,.024,.452,pipe,6)
    m.beam([down,5.214,.088],[down-.097,5.268,.013],.025,pipe,6)
    for(const [u,y,j] of [[1.263,3.109,0],[1.393,5.909,1],[2.361,5.909,1],[3.329,5.909,1]]){
      const p=u-hz-.343
      m.beam([p,y,.211],[p-.043,y-.243,.197],.029,pipe,6)
      m.beam([p-.043,y-.243,.197],[p-.128,y-.327,.037],.029,pipe,6)
      if(j)m.beam([p-.128,y-.327,.037],[p-.132,y-.32,-.023],.031,pipe,6)
    }
    for(const [p,y] of [[1.507,2.632],[3.293,5.251],[1.735,8.131]])
      m.beam([p-hz,y,.001],[p-hz,y,.023],.039,0x473c36,8)
  })
}

function south(m:Model){
  const a=dw/2
  spread(m,-hw,-door-a)
  spread(m,-door+a,door-a)
  spread(m,door+a,hw)
  for(const s of sides){
    // Each short white label moulding projects further towards the
    // outside of the house than towards the centre of the wall.
    m.box(s*(hw-.394-4.34/2),title,.049,4.34,.151,.139,white,Skin.render)
    m.box(s*(hw-2.429),first+wide,.032,4.858,.426,.129,white,Skin.render)
    m.detail(()=>{
      const x=s*4.697
      m.column(x,paving,.196,.018,.318,0xdfdbcb,6)
      m.beam([x,.406,.196],[x,.406,.057],.017,0xe9decb,6)
    })
  }
  plates(m)
  badge(m,0,paving+5.154,.013,10)
}

function roof(m:Model){
  const tile=0x755646
  tiled(m,2*hw,2*hz,eave,tile,overhang,true)
  for(const s of sides){
    // Two street views show four pale flues above a stepped cap.
    // The west end is inferred from the east.
    m.at(s*8.893,0,-1.207,0,()=>{
      m.box(0,8.923,0,.581,2.742,1.632,0x989994,Skin.bond)
      m.box(0,11.615,0,.618,.095,1.679,0xaba697,Skin.stone)
      m.box(0,11.701,0,.668,.056,1.724,0x928e82,Skin.stone)
      line(4,1.143,z=>{
        m.column(0,11.756,z,.131,.809,0xd2cdbb,10,.119,Skin.render)
        m.detail(()=>{
          m.column(0,12.497,z,.125,.069,0xbcb29f,10)
          m.column(0,12.566,z,.087,.002,0x58483f,10)
        })
      })
    })
    m.at(s*2.638,eave+.715,hz+overhang-1.448,0,()=>sashHood(m,1.431,.694,.495,0x7e342e))
  }
}

export function tenth(m:Model){
  m.box(0,-2.317,0,2*hw-.716,eave+2.065,2*hz-.717,0x453431)
  m.box(0,-2.343,0,2*hw,2.093,2*hz,0x8e8477,Skin.rubble)
  facade(m,2*hw,2*hz,(length,k)=>{
    const holes=openings(k)
    piercedFace(m,-length/2,length/2,eave,grey,holes)
    m.box(0,first-belt,.023,length+.166,belt,.141,white,Skin.render)
    for(const [x,y,w,h,n] of holes)m.at(x,y,0,0,()=>{
      if(n)casement(m,w,h,n,y)
      else doorway(m,x<0)
    })
    if(!k)south(m)
    else if(k%2)endWall(m,k)
  })
  m.box(0,-.673,(hz+near)/2,2*edge,paving+.673,near-hz,0x938b80,Skin.paving)
  pedestal(m)
  roof(m)
}
