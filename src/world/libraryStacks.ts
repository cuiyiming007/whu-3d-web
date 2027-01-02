import { line, facade, sides } from './details.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { periodRoof } from './heritageRoof.ts'
import type { V2 } from './math.ts'
import { Model, Skin } from './mesh.ts'
import { moulding } from './stoneRelief.ts'
import { libraryPlan as plan } from './lionPlan.ts'

const width=16.76,depth=11.454,sill=1.938,level=2.4,opening=1.997
const rail=sill+level*2+opening,glazing=0x65757b,granite=0xb4a591,metal=0x898579

function windowStrip(m:Model,x:number,pitch:number){
  const w=.94
  // Small basement light below three full-height tiers. The taller
  // lights have thin steel subdivisions and a broad stone spandrel.
  m.wall(x,.307,.022,w,.917,0x4e483d)
  m.wall(x,.365,.038,w-.052,.814,0x5b6264,Skin.glass,2,3)
  for(let j=0;j<3;j++){
    const y=sill+j*level
    m.wall(x,y,.025,w+.071,opening,0x51473d)
    m.wall(x,y+.038,.038,w,opening-.066,glazing,Skin.glass,2,4,.894)
    if(j!==2)m.box(x,y+opening,.078,pitch,.398,.154,0xbeaa8f,Skin.granite)
    m.detail(()=>{
      m.wall(x,y+.039,.058,.027,opening-.08,metal)
      for(const t of sides)m.box(x+t*.476,y+.004,.063,.032,opening-.012,.046,0x706755)
      for(const h of [.415,.934,1.448])m.wall(x,y+h,.067,w,.023,metal)
      m.box(x,y-.034,.063,w+.061,.054,.131,0x685648)
      if(j!==2)m.wall(x,y+opening+.049,.16,.869,.279,0xb29f85,Skin.granite)
    })
  }
}

function beamPanel(m:Model,x:number,w:number){
  m.box(x,rail,.097,w,.556,.205,0xbdaa8e,Skin.granite)
  m.detail(()=>{
    for(const s of sides){
      const path:V2[]=[[.481,-.196],[.344,-.196],[.34,-.099],[.248,0],
        [.341,.099],[.34,.193],[.48,.193]]
      moulding(m,path.map(([a,b])=>[x+s*a*w,rail+.278+b]),.202,.021,.022,highlight,0x867254)
      m.box(x,rail+.247+s*.176,.205,w*.594,.038,.047,s>0?weathered:limestone)
      m.box(x+s*w*.46,rail+.209,.226,.082,.107,.057,limestone)
    }
  })
}

function storeFace(m:Model,w:number,i:number,side:number){
  const end=i%2===1,count=end?3:7,pitch=end?1.664:1.568
  const centre=end?0:(i===0?1:-1)*side*.568
  const a=centre-(count-1)*pitch/2,b=centre+(count-1)*pitch/2
  line(count,pitch*(count-1),u=>{
    const x=centre+u
    windowStrip(m,x,pitch)
    beamPanel(m,x,1.048)
  })
  line(count-1,pitch*(count-2),u=>{
    const x=centre+u
    m.box(x,sill,.091,pitch-.967,rail-sill-.312,.215,0x97836d,Skin.limeBrick,.858)
    m.box(x,rail-.411,.092,pitch-.94,.435,.233,cement,Skin.granite)
    m.box(x,rail-.058,.096,pitch-1.047,.62,.25,0xc0af92,Skin.granite)
  })
  for(const s of sides){
    const c=s===1?b+.491:a-.491,d=s*(w*.5+.042),span=Math.abs(d-c)
    m.box((c+d)/2,1.742,.067,span,rail-2.083,.204,granite,Skin.granite,.794)
    m.box((c+d)/2,rail-.372,.065,span,.946,.198,0xb5a38a,Skin.granite)
    if(span>2.37){
      beamPanel(m,c+s*1.08,.987)
      m.box(c+s*1.831,rail+.161,.182,.177,.196,.105,cement)
    }
    m.detail(()=>{
      m.box(s*(w/2-.193),rail+.191,.21,.18,.227,.121,limestone)
      m.box(s*(w/2-.193),rail+.222,.268,.129,.143,.044,highlight)
    })
  }
  m.box(0,1.73,.048,w+.085,.191,.259,0xa99c87,Skin.granite)
  m.box(0,rail+.534,.076,w+.044,.558,.377,0xa19178,Skin.granite)
  m.detail(()=>{
    m.box(0,rail+.485,.184,w,.051,.138,cement)
    m.box(0,rail+.936,.179,w+.142,.084,.283,limestone)
    // Round purlin heads above the carved band run to both corners.
    line(end?7:11,w-.595,x=>{
      const y=rail+.786
      m.beam([x,y,.217],[x,y,.391],.131,0xa08d73,10)
      m.beam([x,y,.386],[x,y,.421],.105,0xbca98e,12)
    })
    line(Math.round(w/.238),w-.083,x=>{
      m.box(x,9.834,.539,.117,.124,1.233,0xbda581)
      m.box(x,9.963,.871,.113,.121,1.118,0xc9b695)
    })
  })
}

function guard(m:Model){
  const {a,b,z}=plan.stackRail,y=.072,r=.028
  const gray=0x828682
  line(6,b-a,x=>m.column((a+b)/2+x,y,z,.04,.974,gray,8))
  for(const dy of [.166,.56,.967])m.beam([a,y+dy,z],[b,y+dy,z],r,gray,8)
  m.beam([a,y+.965,z],[a,y+.965,z-1.151],r,gray,8)
  m.column(a,y,z-1.149,.039,.976,gray,8)
  m.box(a+.415,.357,z,.685,.549,.085,0x456777,Skin.metal)
  m.detail(()=>{
    m.wall(a+.415,.394,z+.048,.617,.011,0xb2c3bf)
    m.wall(a+.415,.857,z+.048,.617,.011,0xb2c3bf)
  })
}

export function bookWings(m:Model){
  for(const s of sides)m.at(s*18.144,0,plan.stackZ,0,()=>{
    m.box(0,-2.86,0,width,12.774,depth,granite,Skin.granite,.852,true)
    // The inner end joins the entrance hall. Avoid burying a complete
    // fourth facade in its staircase.
    facade(m,width,depth,(w,i)=>{
      if(i!==(s===1?3:1))storeFace(m,w,i,s)
    })
    m.at(0,10.239,0,0,()=>periodRoof(m,19.89,14.668,5.509,
      {lift:1.21,cut:.402,gable:'plain',figures:'books',abut:-s*5.076}))
  })
  guard(m)
}
