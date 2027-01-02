import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { endBays, endPiers, gymDoor, gymSection } from './gymPlan.ts'
import { entryLeaves, type GymEntry } from './gymDoors.ts'
import { lintelRelief } from './gymLintel.ts'
import { shade, type V3 } from './math.ts'

export const plaster=0xb1a088,dado=0x988672,cap=0xe2dbcd,shadow=0x5d5854
const white=0xe8e2d5,ochre=0xb9ad9a,red=0x723d38,dark=0x442726,pane=0x46535c
type Use='window'|'door'|'french'|'light'

/** Painted wooden casements and leaves use the same stile but different
 * lower panels. z is on the outer face of the wall behind the frame. */
export function gymWindow(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,use:Use='window'){
  const door=use==='door'||use==='french'
  const porch=use==='french',slot=use==='light'
  const sill=door?porch?.397:.592:.092
  const step=w/n,cols=step>.637?3:2,rows=slot?1:door||h>1.419&&h<1.753?4:Math.max(2,Math.round(h/.353))
  const a=step-.117,b=h-sill-.085
  m.at(x,y,z,0,()=>{
    m.wall(0,-.024,.017,w+.077,h+.044,0x412b24)
    m.wall(0,0,.044,w,h,red)
    m.wall(0,sill,.056,w-.091,b,pane,Skin.glass,n*cols,rows,.752)
    line(n,w-step,(u,j)=>{
      m.wall(u-step/2,.014,.078,.079,h-.022,dark)
      m.wall(u-step/2+.024,.035,.084,.057,h-.051,red)
      if(door){
        m.box(u,.053,.081,a+.026,sill-.061,.061,dark,Skin.render)
        m.wall(u,.091,.123,a-.047,sill-.154,0x774139)
      }
      m.detail(()=>{
        for(let i=1;i<cols;i++)m.wall(u+a*(i/cols-.5),sill,.092,.03,b,red)
        for(let i=1;i<rows;i++)m.wall(u,sill+i*b/rows,.093,a+.051,.037,red)
        for(const p of [-.001,b-.019])m.wall(u,sill+p,.102,a+.018,.024,0x955b4c)
        if(!door)return
        m.box(u,.076,.114,a+.021,.055,.064,red)
        m.box(u,sill-.047,.101,a+.029,.063,.069,red)
        if(j===n/2||j===n/2-1){
          const x=u+(j<n/2?1:-1)*(.5*step-.08)
          m.box(x,1.071,.118,.03,.183,.057,0xae9970,Skin.metal)
        }
      })
    })
    m.wall(w/2,.012,.081,.08,h,dark)
    if(!door)m.box(0,-.074,.055,w+.14,.084,.283,0xc5bcaf,Skin.granite)
  })
}

// The recessed lintel panels alternate the stepped key and a four-lobed
// flower. Their bevel catches the light under the shaded gallery.
function spandrel(m:Model,w:number,h:number,upper:boolean){
  m.box(0,0,.048,w,h,.244,cap,Skin.render)
  m.box(0,h-.037,.131,w+.073,.064,.139,white)
  m.detail(()=>{
    lintelRelief(m,w,h)
    for(const s of sides){
      const corner=w*.5*s
      const q=(k:number,z:number,r:number):V3=>[corner-s*r*Math.cos(k*Math.PI/16),-r*Math.sin(k*Math.PI/16),z]
      for(let k=0;k<8;k++){
        m.tri([corner,0,.148],q(k,.148,.283),q(k+1,.148,.283),highlight)
        m.quad(q(k,-.084,.307),q(k,.149,.307),q(k+1,.149,.307),q(k+1,-.084,.307),ochre)
        m.beam(q(k,.155,.296),q(k+1,.155,.296),.024,white,4)
      }
    }
    if(upper)line(3,w-.474,x=>m.wall(x,h+.071,.161,.277,.066,ochre))
  })
}

function lantern(m:Model,x:number,h:number){
  const metal=0x383e3d
  m.at(x,h+.216,.355,0,()=>{
    m.beam([0,-.053,0],[0,-.053,.216],.023,metal)
    m.column(0,-.171,.224,.031,.147,metal,6,.069)
    m.column(0,-.077,.224,.064,.223,0xb5c3c1,6,.096)
    m.column(0,.141,.224,.119,.079,shadow,6,.021)
    m.detail(()=>{
      for(const [r,y] of [[.079,-.089],[.114,.123]])m.column(0,y,.224,r,.02,metal,6)
      m.column(0,.211,.224,.009,.047,metal,5)
      for(let i=0;i<6;i++){
        const s=Math.sin((i+.5)*Math.PI/3),c=Math.cos((i+.5)*Math.PI/3)
        m.beam([s*.068,-.082,.224+c*.068],[s*.102,.131,.224+c*.102],.01,metal,5)
      }
      m.ellipsoid(0,-.168,.223,.031,.052,.031,metal,6,4)
    })
  })
}

export function gymEntrance(m:Model,width:number,part:GymEntry){
  const east=part==='east',north=part==='north',south=part==='south'
  const h=east?2.574:gymDoor.head,sill=east?.882:.908
  const g=east?3.821:gymDoor.width,pitch=east?4.827:gymDoor.pitch
  const pier=pitch-g,top=gymSection.deck-(south?gymDoor.step:0)
  const lintel=(x:number,w:number)=>{
    m.at(x,h,.083,0,()=>spandrel(m,w+.06,gymDoor.lintel,false))
    m.box(x,h+gymDoor.lintel,.091,w+.043,top-h-gymDoor.lintel-.111,.332,plaster,Skin.render)
    m.detail(()=>line(w<2.82?3:4,w-.371,u=>
      m.beam([x+u,h+.545,.197],[x+u,h+.545,.279],.093,0xb9aa97,10)))
  }
  const column=(x:number,w:number)=>{
    m.box(x,-.061,.116,w,top-.137,.452,plaster,Skin.render,.828)
    m.wall(x,.746,.346,w-.022,top-1.071,plaster,Skin.washed,w,1,.879)
    m.box(x,.026,.107,w+.018,.714,.494,dado)
    m.box(x,.737,.14,w+.091,.044,.495,limestone)
    m.box(x,top-.324,.121,w+.088,.064,.499,cement)
    m.box(x,top-.252,.117,w+.027,.072,.448,0x786e5e)
  }
  if(east){
    const {eastFirst,eastSill,eastLower,eastUpper}=gymDoor
    m.platform(0,-.037,eastLower/2,5.038,eastFirst+.037,eastLower,
      dado,Skin.granite,limestone,Skin.paving)
    m.platform(0,eastFirst,eastUpper/2,3.866,eastSill-eastFirst,eastUpper,
      dado,Skin.granite,limestone,Skin.paving)
    m.at(0,eastSill,0,0,()=>entryLeaves(m,g,h-eastSill,part))
  }else entryLeaves(m,g,h,part)
  lintel(0,g)
  for(const s of sides){
    column(s*pitch/2,pier)
    lantern(m,s*(g*.5+.179),h)
    const w=east?g:gymDoor.side,first=pitch-g*.5
    for(let i=0;i<(east?2:1);i++){
      const x=s*(first+w/2+i*pitch)
      const end=first+w+i*pitch
      const cap=east&&i===0?pier:width/2-end
      column(s*(end+cap/2),cap)
      gymWindow(m,x,sill,.047,w,h-sill,east?4:3)
      lintel(x,w)
      m.box(x,.209,.091,w+.027,sill-.286,.343,plaster,Skin.render,.818)
      m.box(x,sill-.083,.123,w+.054,.067,.368,ochre)
      m.box(x,-.201,.074,w+.031,.447,.267,dado,Skin.render,.584)
    }
    m.box(s*(g+width)*.25,-.306,-.057,(width-g)*.5,.499,.27,dado,Skin.render)
  }
  if(north){
    const x=pitch*.493
    m.box(x,1.432,.374,.346,.501,.044,0x8c3025)
    m.wall(x,1.459,.405,.302,.386,0xe8ddca)
    m.detail(()=>line(5,.164,y=>m.wall(x,1.631+y,.413,.196,.009,0x9e8068)))
  }
}

/** Upper wall under the three tiled roofs. The columns align with the
 * large brackets. The two smaller bracket blocks sit between them. */
export function gymLintels(m:Model,side:'end'|'east'|'west') {
  const end=side==='end',pitch=gymSection.bay
  const piers=end?endPiers:Array.from({length:8},(_,i)=>(i-3.5)*pitch)
  const bays=end?endBays:piers.slice(1).map(right=>({
    centre:right-pitch/2,span:pitch,
  }))
  for(const {centre:x,span:bay} of bays){
    const w=bay-(end?1.057:.977)
    m.at(x,5.383,.126,0,()=>{
      spandrel(m,w+.122,.507,true)
      m.box(0,.485,.116,bay,.338,.244,0xcfc6b4,Skin.render)
      m.detail(()=>{
        m.wall(0,.55,.259,w-.259,.192,white)
        m.wall(0,.578,.264,w-.386,.132,cap)
        for(const s of sides){
          const p=bay*.244*s
          m.box(p,.812,.159,.411,.223,.548,ochre)
          m.box(p,.914,.362,.824,.125,.293,white)
          m.box(p,.887,.586,.217,.178,.274,cap)
        }
      })
    })
  }
  for(const x of piers){
    m.box(x,3.495,.085,.988,2.942,.544,plaster,Skin.render,.873)
    m.box(x,5.117,.351,.416,1.198,.476,cap)
    m.box(x,5.237,.492,.456,.765,.573,white)
    m.box(x,5.713,.702,.538,.724,.701,cap)
    m.detail(()=>{
      m.box(x,5.244,.716,.462,.136,.313,limestone)
      m.ellipsoid(x,5.601,.783,.094,.101,.028,ochre,8,4)
      m.ellipsoid(x,5.607,.793,.084,.086,.026,white,8,4)
      for(const j of [0,1,2]){
        m.box(x,5.766+j*.124,.782+j*.092,.516,.082,.611,white)
        m.box(x,5.747+j*.124,.789+j*.092,.525,.027,.62,ochre)
      }
    })
  }
  m.box(0,6.332,.231,piers[piers.length-1]-piers[0]+.594,.271,.842,0xb6a991)
}

/** Dark glazed channel between the pale rails, squared diamond studs. */
export function parapet(m:Model,x:number,y:number,z:number,w:number,centres=0){
  m.box(x,y-.142,z,w,.543,.238,0xa19988,Skin.render,.781)
  m.box(x,y+.313,z,w+.033,.092,.293,centres?0x847970:stone,Skin.washed)
  m.box(x,y-.061,z,w+.043,.113,.282,centres?0x756860:cement,Skin.washed)
  if(centres){
    m.wall(x,y-.132,z+.123,w,.081,0x6d635d,Skin.washed,w,1,.743)
    m.wall(x,y+.046,z+.127,w,.27,0x354957,Skin.grille,w*10.684,1)
    m.box(x,y+.289,z,w+.026,.038,.33,0xc6bdb2,Skin.washed)
    // The dark channel below the cap has a thin, pale return on every
    // flute. Less exposed sections stay darker than the outer lip.
    m.detail(()=>{
      const n=Math.round(w*10.684),pitch=w/n
      line(n,w-pitch,(u,j)=>{
        const k=Math.sin(j*4.526)+Math.cos(j*.519)
        const tone=shade(0x748187,1+.086*k)
        m.box(x+u,y+.058,z+.137,.019,.231,.031,tone,Skin.washed,.712)
        m.wall(x+u+.002,y+.221-k*.027,z+.154,.012,.068+k*.027,0xaba79c,Skin.washed)
      })
      m.box(x,y+.049,z+.131,w,.021,.043,0xa8a19a)
    })
  }else m.wall(x,y+.034,z+.128,w,.282,0x405b67,Skin.grille,w*7.43,1)
  m.detail(()=>line(centres?2:Math.max(3,Math.round(w/4.294)),centres||w-.392,u=>{
    const a=x+u,b=y+.137,v=z+(centres?.172:.16),p:V3=[a,b,v+.083]
    if(centres)m.box(a,b-.166,z+.155,.33,.334,.027,0x786f65,Skin.washed)
    const q:V3[]=[[a-.156,b-.156,v],[a+.156,b-.156,v],[a+.156,b+.156,v],[a-.156,b+.156,v]]
    for(let i=0;i<4;i++)m.tri(q[i],q[(i+1)%4],p,[0x807660,stone,highlight,ochre][i])
  }))
}
const stone=0xc2baa9
