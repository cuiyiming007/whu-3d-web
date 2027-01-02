import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { MEMORIAL, PAVILION_BASE } from './terrain.ts'
import { TAU, type V3 } from './math.ts'
import { pavilionRoof } from './pavilionRoof.ts'
import { postRadius, entryRadius, toe } from './memorialPlan.ts'
import { tablet } from './memorialStone.ts'
import { pavilionName } from './campusLettering.ts'

const base=0x9d9285, stone=0xbeb7ab, iron=0x332a2c, granite=0xaa8072
const red=0xd91426, ochre=0xe7aa3f, fret=0x472720, paint=0x2d5b71
const z=postRadius*Math.sqrt(3)/2

// Five small rectangles framed by short pairs of struts. The lattice drops
// below the lintel in a stepped scroll at either end of each opening.
function lattice(m:Model){
  const w=1.777,span=.283
  for(const y of [0,.291])m.box(0,y,0,y?w:1.37,.022,.025,fret)
  line(5,4*span,x=>{
    for(const sign of sides){
      m.box(x+sign*.082,.096,0,.022,.114,.027,fret)
      m.box(x,.15+sign*.046,0,.178,.019,.03,fret)
      const a=x+sign*.048
      m.box(a,.016,0,.017,.094,.026,fret)
      m.box(a,.205,0,.018,.092,.026,fret)
    }
  })
  for(const side of sides){
    const bar=(u:number,y:number,w:number,h:number)=>m.box(side*u,y,0,w,h,.027,fret)
    for(let i=1;i<=2;i++){
      bar(span*(i-.5),.017,.019,.277)
      bar(span*(i-.5),.145,.097,.019)
    }
    // The terminal motif is asymmetric. Its lower step wraps around a
    // four-petal eye and a short hook hanging beside the column.
    bar(.675,.14,.073,.019)
    bar(.705,.141,.02,.069)
    bar(.748,.191,.105,.02)
    bar(.741,.202,.019,.093)
    bar(.791,.034,.02,.17)
    bar(.841,.151,.1,.02)
    bar(.842,.057,.106,.019)
    bar(.766,.035,.069,.02)
    bar(.737,.044,.02,.049)
    bar(.697,.078,.091,.018)
    bar(.675,-.043,.019,.133)
    bar(.71,-.046,.078,.02)
    bar(.742,-.046,.019,.097)
    bar(.761,-.178,.02,.143)
    bar(.885,-.243,.02,.541)
    bar(.824,-.048,.135,.019)
    bar(.822,-.185,.141,.019)
    m.detail(()=>{
      const u=.822*side,cy=-.116
      const p=(t:number,r:number):V3=>[u+Math.sin(t)*r,cy+Math.cos(t)*r,.003]
      for(let i=0;i<8;i++)m.beam(p(i*TAU/8,.028),p((i+1)*TAU/8,.028),.01,fret,4)
      for(let i=0;i<4;i++)m.beam(p(i*TAU/4,.024),p(i*TAU/4,.065),.01,fret,4)
      for(const a of [.814,.858])bar(a,-.241,.016,.057)
      for(const a of [-.212,-.247])bar(.84,a,.102,.016)
      const scroll:V3[]=[[.79,-.197,0],[.801,-.261,0],[.838,-.286,0],[.844,-.313,0],
        [.804,-.324,0],[.803,-.355,0],[.834,-.364,0],[.842,-.352,0],[.863,-.39,0],[.894,-.378,0]]
      for(const pt of scroll)pt[0]*=side
      for(let i=1;i<scroll.length;i++)m.beam(scroll[i-1],scroll[i],.014,fret,4)
    })
  }
}

// The upper rods turn in at waist height. The paler lower edge in the
// front view belongs to the slab, not to a second row of bent rods.
function bench(m:Model){
  m.box(0,.845,-.027,postRadius-.167,.067,.412,granite,Skin.granite,.742)
  m.box(0,.527,.137,1.67,.031,.033,iron)
  m.box(0,1.211,.165,postRadius-.159,.084,.114,granite,Skin.granite)
  line(20,1.548,x=>m.beam([x,.541,.137],[x,.853,.132],.013,iron,6))
  line(14,1.569,x=>{
    const path:V3[]=[[x,.902,.061],[x,.938,.073],[x,1.018,.128],
      [x,1.071,.151],[x,1.119,.159],[x,1.225,.159]]
    for(let i=1;i<path.length;i++)m.beam(path[i-1],path[i],.011,iron,6)
  })
}

function court(m:Model){
  const r=entryRadius
  m.column(0,-.124,0,r+.806,.259,0xafa28f,6,r+.806,Skin.paving)
  m.box(0,-.162,8.031,2.099,.294,10.778,0xb8aa90,Skin.paving)
  for(let i=0;i<10;i++){
    for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)
      m.slab(j*.394,.144,3.32+i*.992+k*.394,.386,.384,(i+j+k)%2?0xb8a882:0x9a8e7b,Skin.granite)
  }
  for(const s of sides){
    m.box(s*4.61,-.264,4.413,.329,.91,9.076,0xb8aba1,Skin.ashlar)
    m.box(s*4.61,.646,4.413,.408,.108,9.114,base)
  }
  m.column(0,.11,0,r,.398,stone,6,r,Skin.granite)
  m.column(0,.458,0,r+.008,.053,0xc8b19e,6,r+.008,Skin.terrazzo)
  m.box(0,.126,toe-.172,2.198,.197,.344,stone,Skin.granite,.79)
}

function post(m:Model,x:number){
  // Shallow splayed octagonal stone under the flared blue drum.
  m.column(x,.507,z,.364,.014,0x8a9094,8,.364,Skin.granite)
  m.column(x,.521,z,.364,.041,0xa1a5a7,8,.294,Skin.granite)
  m.column(x,.562,z,.282,.084,0x464f5b,24,.304,Skin.granite)
  m.column(x,.646,z,.304,.082,0x4b5461,24,.315,Skin.granite)
  m.column(x,.728,z,.315,.066,0x505966,24,.317,Skin.granite)
  m.column(x,.794,z,.317,.012,0x949ca3,24,.313,Skin.granite)
  m.column(x,.806,z,.286,.033,0x5d6673,24,.285,Skin.granite)
  m.column(x,.839,z,.285,.005,0x868e94,24,.273,Skin.granite)
  m.column(x,.844,z,.253,3.552,red,26,.236,Skin.lacquer)
  m.at(x,0,z,-Math.PI/6,()=>{
    m.box(0,3.95,.181,.132,.068,.207,ochre)
    m.box(0,4.012,.19,.16,.043,.238,0xbc762c)
    m.box(0,4.048,.192,.159,.073,.244,ochre)
    m.box(0,4.118,.196,.179,.048,.256,0xeabd56)
    m.box(0,4.195,.092,.156,.108,.492,0x2d3147)
    m.box(0,4.227,.1,.142,.046,.529,ochre)
    m.box(0,4.291,0,.436,.132,.612,0x7c2822)
  })
}

function ceiling(m:Model){
  const cream=0xffebd7
  // Underside of the hexagonal ceiling with blue lines from its corners.
  for(let i=0;i<6;i++)m.at(0,0,0,i*TAU/6,()=>{
    const a:V3=[-postRadius/2,4.243,z],b:V3=[postRadius/2,4.243,z]
    m.tri([0,4.243,0],b,a,cream)
    const r=.957
    m.box(0,4.225,r*Math.sqrt(3)/2,r+.009,.027,.044,paint)
    m.beam([r/2,4.234,r*Math.sqrt(3)/2],[postRadius/2,4.234,z],.024,paint,4)
  })
}

export function memorialPavilion(m:Model) {
  m.at(MEMORIAL.x,PAVILION_BASE,MEMORIAL.z,MEMORIAL.yaw,()=>{
    court(m)
    tablet(m)
    for(let i=0;i<6;i++)m.at(0,0,0,i*TAU/6,()=>{
      post(m,-postRadius/2)
      m.box(0,3.797,z,postRadius-.24,.542,.266,ochre,Skin.render,.833)
      m.at(0,3.483,z+.089,0,()=>lattice(m))
      m.box(0,4.329,z-.024,postRadius,.076,.423,fret)
      if(i)m.at(0,0,z,0,()=>bench(m))
    })
    ceiling(m)
    m.box(0,3.829,z+.152,1.543,.465,.055,0xba843e,Skin.lacquer)
    m.box(0,3.846,z+.186,1.497,.421,.031,0x202634,Skin.lacquer)
    m.detail(()=>{
      m.at(0,4.054,z+.201,0,()=>pavilionName(m))
      for(const s of sides){
        const u=s*.423
        m.beam([u,3.506,z+.095],[u,3.878,z+.241],.014,iron,6)
        m.ellipsoid(u,3.838,z+.223,.023,.058,.021,fret,7,4)
      }
    })
    pavilionRoof(m,{n:6,eave:4.113,r:3.496,rise:2.226,lift:.539,neck:.195,tile:0x408e93,crest:0xa5947b})
    m.column(0,6.262,0,.226,.147,base,6,.187,Skin.granite)
    m.column(0,6.407,0,.184,.466,0xa69b8c,6,.222,Skin.granite)
    m.column(0,6.87,0,.222,.101,base,6,.138,Skin.granite)
    m.column(0,6.971,0,.138,.029,base,6,.038)
  })
}
