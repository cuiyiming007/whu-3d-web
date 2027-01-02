import { Model, Skin } from './mesh.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { engineeringRoof } from './engineeringPlan.ts'
import { line, sides, turns } from './details.ts'
import { cement, corbels, highlight, limestone, weathered } from './heritage.ts'
import { tiledSlope, shift, type Slope } from './heritageRoof.ts'
import { moulding, panel } from './stoneRelief.ts'

const {outer,eave,glazed,belt,peak,post,pitch,inner}=engineeringRoof
const blue=0x254587,metal=0x504f45,stone=0xc6b7a1,cut=0x82735c
const span=[-3.569,-2.564,-1.562,-.56,.56,1.562,2.564,3.569]
export const postLines=span.map(k=>k*pitch)
export const galleryEdge=13.238,handrail=18.223

/** Four low inverted urns, including the flared lip under each shoulder.
 * Current photographs show a light blue-green patina and dark courses. */
function crown(m:Model) {
  m.box(0,-.251,0,3.587,.38,3.587,cement)
  m.box(0,.125,0,3.323,.14,3.323,highlight)
  m.column(0,.235,0,1.677,.178,weathered,20,1.478)
  for(let i=0;i<4;i++){
    const r=1.532-i*.177,y=.384+i*.564
    m.column(0,y,0,r*.879,.146,0x374a4b,24,r*.886)
    m.column(0,y+.134,0,r,.107,0x657b77,24,r*1.018)
    m.column(0,y+.24,0,r*1.018,.081,0x98a99e,24,r*.953)
    m.column(0,y+.317,0,r*.953,.239,0x94afaa,24,r*.804)
    m.column(0,y+.554,0,r*.804,.085,0xadc1b7,24,r*.704)
  }
  m.ellipsoid(0,2.683,0,.819,.204,.819,0xb3c0ad,20,6,true)
  m.column(0,2.874,0,.117,.174,cement,12,.092)
}

// The two ranks sit on different profiles. The leading horse carries an
// upright rider, with a high curled tail in silhouette. The following
// animals have level haunches and lean against the pitch of the ridge.
function rider(m:Model) {
  m.ellipsoid(0,.159,-.039,.106,.117,.214,stone,10,5)
  m.beam([0,.113,.102],[0,.267,.164],.099,stone,8,.074)
  m.beam([0,.269,.152],[0,.196,.299],.061,limestone,7,.039)
  m.ellipsoid(0,.185,.29,.051,.052,.05,stone,8,4)
  m.ellipsoid(0,.298,-.226,.077,.137,.132,limestone,9,5)
  m.ellipsoid(0,.289,-.235,.084,.061,.066,cut,9,4)
  for(const s of sides){
    m.beam([s*.059,.006,.133],[s*.061,.143,.105],.044,stone,6,.061)
    m.beam([s*.045,.264,.14],[s*.049,.344,.136],.02,stone,5,.005)
    m.ellipsoid(.061*s,.257,.209,.01,.013,.008,cut,6,3)
    m.beam([s*.051,.283,.01],[s*.111,.152,.019],.053,limestone,6,.032)
    m.beam([s*.046,.345,.007],[s*.053,.287,.103],.036,stone,6,.02)
  }
  m.ellipsoid(0,.314,-.005,.072,.112,.073,limestone,9,5)
  m.ellipsoid(0,.43,.009,.055,.071,.052,stone,9,4)
  m.column(0,.476,.009,.064,.037,weathered,8,.051)
}

function sitting(m:Model) {
  m.ellipsoid(0,.108,-.074,.073,.084,.109,stone,8,4)
  m.beam([0,.095,-.09],[0,.254,.064],.081,stone,7,.066)
  m.ellipsoid(0,.27,.074,.068,.071,.077,limestone,8,4)
  m.beam([0,.257,.1],[0,.248,.169],.055,stone,7,.031)
  for(const s of sides){
    m.beam([s*.046,0,.115],[s*.045,.197,.05],.019,stone,6,.033)
    m.beam([s*.038,.305,.077],[s*.055,.357,.045],.021,weathered,5,.004)
    m.ellipsoid(s*.059,.284,.105,.009,.012,.01,cut,6,3)
  }
}

function blockScroll(m:Model) {
  // The stepped scrolls on the two faces are joined by a narrow,
  // projecting cap. The returns are square, unlike the library scroll.
  const pts:V2[]=[[-.608,-.239],[-.692,.179],[-.594,.384],[-.453,.477],[-.398,.561],[-.07,.591],
    [.034,.812],[.124,.829],[.193,.963],[.531,.891],[.593,.833],[.696,.795],[.684,.021],[.596,-.112]]
  for(const s of sides)m.at(0,0,0,-s*Math.PI/2,()=>{
    const mirror=(path:V2[])=>path.map(([u,v]):V2=>[u*s,v])
    panel(m,mirror(pts),0,.137,limestone,cement)
    m.detail(()=>{
      const spiral:V2[]=[[.471,.012],[-.221,.072],[-.544,.169],[-.546,.365],[-.251,.389],[-.2,.293],
        [-.393,.256],[-.376,.333]]
      const upper:V2[]=[[.613,.201],[.557,.121],[.102,.15],[.013,.249],[.002,.657],[.124,.811],
        [.439,.786],[.562,.691],[.55,.365],[.498,.291],[.263,.298],[.178,.417],[.203,.606],[.411,.59],[.406,.484],[.32,.476]]
      for(const p of [spiral,upper])moulding(m,mirror(p),.147,.038,.042,highlight,cut)
      moulding(m,mirror(pts.slice(3,12)),.141,.033,.034,limestone,weathered)
      m.box(s*.42,.827,0,.098,.052,.353,cement)
    })
  })
}

function diagonal(m:Model,at:(d:number)=>V3,length:number,upper:boolean){
  const point=(d:number)=>{
    const q=at(d)
    const lip=(upper?.651:.589)*Math.exp(-d*(upper?.653:1.045))
    return shift(q,(upper?.264:.17)+lip)
  }
  const k=upper?16:12
  for(let i=0;i<k;i++){
    const d=length*(i/k)**1.29,e=length*((i+1)/k)**1.29
    const p=point(d),q=point(e),a=at(d),b=at(e)
    const side=([x,y,z]:V3,t:number):V3=>[x+t*.079,y,z-t*.079]
    for(const s of sides){
      const ring=[side(a,s),side(b,s),side(q,s),side(p,s)]
      if(s>0)ring.reverse()
      m.quad(ring[0],ring[1],ring[2],ring[3],stone,Skin.granite)
    }
    m.beam(p,q,.133,limestone,8)
    m.beam(shift(p,-.116),shift(q,-.116),.114,cement,7)
  }
  const [x,y,z]=point(0)
  m.at(x,y,z,Math.PI*.25,()=>{
    m.beam([0,0,-.039],[0,.017,.208],.128,limestone,8,.092)
    m.box(0,-.713,-.047,.224,.693,.143,stone)
    for(const s of sides)m.at(0,0,0,s*Math.PI*.5,()=>{
      const a:V2[]=[[-.013,-.056],[-.181,-.061],[-.14,-.161],[-.053,-.207],
        [.031,-.306],[.057,-.458],[.004,-.623],[-.157,-.709],[.082,-.721],[.16,-.095]]
      panel(m,a.map(([u,v])=>[s*u,v]),0,.106,limestone)
    })
  })
  // The 2024 diagonal photograph shows eight followers on the glass
  // roof and five clearly visible ones on the shorter tiled hip.
  const step=upper?.665:.62
  m.at(...shift(point(upper?6.918:5.167),-.068),Math.PI/4,()=>blockScroll(m))
  m.detail(()=>{
    m.at(...shift(point(.203),.085),Math.PI/4,()=>rider(m))
    for(let i=0;i<(upper?8:5);i++){
      const p=shift(point((upper?1.324:1.638)+step*i),.099)
      m.at(...p,Math.PI/4,()=>sitting(m))
    }
  })
}

/** All three levels use the same column lines. Seven openings beneath
 * the blue eaves become five lights under the upper glazed roof. */
export function engineeringLights(m:Model,high:boolean) {
  const a=high?1:0,y=high?22.584:17.952,h=high?.937:2.098
  for(let i=a;i<7-a;i++){
    const x=(span[i]+span[i+1])*.5*pitch,w=(span[i+1]-span[i])*pitch-1.001
    m.box(x,y-.055,.045,w+.149,h+.171,.196,cement)
    m.wall(x,y,.158,w,h,metal)
    m.wall(x,y+.068,.172,w-.103,h-.125,high?0x819494:0x5d7a92,Skin.glass,4,high?2:3,.904)
    m.detail(()=>{
      for(const s of sides) {
        const px=x+s*(w/2-.345)
        m.box(px,y+.057,.184,.031,h-.109,.056,metal)
      }
      m.wall(x,y+h-.264,.193,w-.124,.041,metal)
      m.wall(x,y+.28,.19,w-.111,.037,metal)
      m.box(x,y-.083,.114,w+.208,.094,.249,limestone)
    })
  }
}

function pendant(m:Model) {
  // Round stepped boss below each corner, tied to the concrete frame
  // by a curved arm. Neither one is part of the blue tile rolls.
  const disk=0x93836d
  m.column(0,-.373,0,.481,.324,stone,18,.405)
  m.column(0,-.463,0,.427,.091,disk,18,.433)
  for(const [y,r] of [[-.39,.462],[-.325,.471],[-.241,.498],[-.193,.479]]){
    m.column(0,y,0,r,.053,limestone,20,r-.011)
  }
  m.column(0,-.544,0,.108,.243,disk,12,.09)
  m.ellipsoid(0,-.577,0,.067,.097,.067,weathered,9,4)
  m.detail(()=>{
    // The midpoint of the fillet between two adjacent railings is
    // exactly on the hip diagonal. Carry the iron brace to the top of
    // that rail, even when the eave overhang or the bay width changes.
    const bay=postLines[7],run=Math.SQRT2*(outer-bay)-(galleryEdge-bay)
    const rise=eave+.014-handrail
    const q=(j:number):V3=>{
      const a=j*Math.PI/32
      return [0,-.177-(rise-.177)*(1-Math.cos(a)),-.826-(run-.826)*Math.sin(a)]
    }
    for(let j=0;j<16;j++)m.beam(q(j),q(j+1),.049,metal,7,.055)
    m.box(0,-rise-.087,-run,.194,.216,.17,weathered)
    m.beam([0,.026,-.12],[0,-.63,-run-.398],.193,cement,6,.236)
    m.column(0,-.456,0,.403,.005,cut,18)
  })
}

function glassSide(m:Model){
  const a=glazed,b=post,h=peak-belt
  const edge=(t:number)=>lerp(a,b,t)
  const p=(s:number,t:number):V3=>[s*edge(t),h*t,edge(t)]
  // Parallel bars, clipped at the hips. Keep a rectangular grid across
  // the trapezoidal slopes. The outer bays have fewer full panes.
  const start=m.index()
  const slope=Math.atan2(h,a-b)
  for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){
    const q=p(s,t)
    m.vertex(q,[0,Math.cos(slope),Math.sin(slope)],0xa1b4b8,Skin.skylight,(q[0]+pitch*2.561)*7/pitch,t*13)
  }
  m.face(start,start+1,start+2)
  m.face(start,start+2,start+3)
  m.box(0,-.19,a-.196,2*a,.199,.393,metal)
  m.box(0,-.235,a-.202,2*a,.069,.433,limestone)
  const beam=(x:number,t:number):V3=>[x,h*t+.043,edge(t)]
  for(const k of span.slice(1,-1)){
    const x=k*pitch,t=(a-Math.abs(x))/(a-b)
    m.beam(beam(x,0),beam(x,t),.096,limestone,7)
    m.box(x,-.058,a,.176,.195,.102,limestone)
    m.detail(()=>{
      m.box(x,-.184,a+.026,.202,.193,.146,stone)
      m.beam([x,-.104,a+.089],[x,-.104,a+.111],.092,limestone,12)
      m.box(x,-.171,a+.112,.141,.112,.019,cement)
    })
  }
  const len=(a-b)*Math.SQRT2
  diagonal(m,d=>p(1,d/len),len,true)
  m.detail(()=>{
    for(let j=3;j<13;j+=3){
      const t=j/13
      m.beam(beam(-edge(t),t),beam(edge(t),t),.016,metal,4)
    }
    line(39,a*2-.473,x=>m.box(x,-.299,a-.175,.166,.098,.218,stone))
  })
}

export function glassTop(m:Model) {
  const lift=1.413
  const low:Slope=(t,u)=>[u*lerp(outer,inner,t),t*lift+.381*u**8*(1-t)**2.69,lerp(outer,inner,t)]
  m.box(0,eave-.574,0,26.055,.585,26.055,cement)
  m.box(0,eave+1.019,0,inner*2,2.19,inner*2,limestone,Skin.render)
  m.box(0,belt-.231,0,2*glazed-.31,.17,2*glazed-.31,stone)
  for(const yaw of turns){
    m.at(0,eave,0,yaw,()=>{
      tiledSlope(m,low,[0,.067,.154,.286,.482,.758,1],blue,28,0xccc4b4,false,'engineering')
      const len=(outer-inner)*Math.SQRT2
      diagonal(m,d=>low(d/len,1),len,false)
      for(const k of span) {
        const x=k*pitch,z=Math.max(Math.abs(x),inner)
        const y=low((outer-z)/(outer-inner),x/z)[1],foot=low(0,x/outer)[1]
        m.beam([x,.071+foot,outer],[x,y+.071,z],.091,limestone,7)
        m.box(x,foot-.053,outer,.189,.215,.126,limestone)
      }
      m.at(outer,.014,outer,Math.PI/4,()=>pendant(m))
    })
    m.at(Math.sin(yaw)*inner,0,Math.cos(yaw)*inner,yaw,()=>{
      m.box(0,22.39,.019,2*inner+.074,.168,.273,limestone)
      engineeringLights(m,true)
      corbels(m,inner*2+.339,15,24.065,.146,.512)
    })
    m.at(0,belt,0,yaw,()=>glassSide(m))
  }
  m.at(0,peak,0,0,()=>crown(m))
}
