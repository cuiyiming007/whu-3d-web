import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { westGlass, westPitch, westRise } from './physicsPlan.ts'
import { universityPrint } from './campusLettering.ts'

const white=0xf3f1ea,stone=0xe8dfcd,silver=0xe5e6e1,rail=0x33393a
const landing=.087+westRise
export const soffit=8.488,beam=6.793

// The two boards were photographed together. Their headings are brush
// lettering, and the two college names occupy nearly equal vertical space.
function nameBoard(m:Model,x:number,school:string){
  const h=3.347,y=2.158
  m.box(x,y-.032,.483,.702,h+.039,.056,0x958d83)
  m.box(x,y,.517,.687,h,.052,0xf8f8f6)
  m.label(x,y+h/2,.554,.644,h-.146,[...('武汉大学'+school)].join('\n'),'#20212a','transparent',undefined,c=>{
    const {width:w,height:h}=c.canvas
    c.translate(w/2,0)
    c.fillStyle='#23212a'
    c.textAlign='center'
    c.textBaseline='middle'
    const micro=school.length===5
    const title=micro?.421:.35
    universityPrint(c,h*title,true)
    const step=h*(.982-title)/school.length
    c.font='bold '+(step*1.01)+'px "SimSun","STSong",serif'
    c.scale(micro?1:1.26,1)
    for(const [i,char] of [...school].entries())c.fillText(char,0,h*(title+.016)+(i+.5)*step,w*.791)
  })
}

export function portalPier(m:Model,x:number,j:number) {
  m.box(x,.337,-.035,.838,soffit-.314,.988,white,Skin.granite)
  m.box(x,0,-.064,.968,1.604,1.103,0xdad4ca,Skin.granite)
  m.box(x,1.577,-.053,1.013,.073,1.131,0xa29b90)
  m.box(x,1.649,-.052,.939,.107,1.119,white)
  m.box(x,7.885,-.959,.28,.691,4.202,0xe7e4d6)
  m.detail(()=>{
    // Horizontal joints continue around the return of each pier.
    for(let y=2.494;y<7.892;y+=.746)
      m.box(x,y,-.035,.843,.014,.994,0xb4ab9f)
  })
  if(j===5||j===6)nameBoard(m,x,j===5?'微电子学院':'物理科学与技术学院')
}

function plaques(m:Model,x:number,n:number){
  for(let i=0;i<5;i++){
    const a=2.022+i*.542
    const bright=(n+i)%3===1
    const metal=bright?0xb7b4ae:0xaea490
    m.box(x,a-.019,.117,.602,.42,.075,0x635f59)
    m.wall(x,a,.165,.572,.38,metal,Skin.metal)
    if(i===0||i===2){
      m.at(x,a+.206,.181,0,()=>{
        const points=12
        for(let j=0;j<points;j++){
          const p=j*Math.PI*2/points,q=(j+1)*Math.PI*2/points
          m.beam([.097*Math.cos(p),.097*Math.sin(p),0],[.097*Math.cos(q),.097*Math.sin(q),0],.008,0x766044,4)
        }
        m.wall(0,-.038,.005,.096,.08,0x595858,Skin.grille)
      })
    }else line(7,.459,u=>m.wall(x+u,a+.179,.18,.046,.056,0x595653,Skin.grille))
    m.wall(x,a+.058,.182,.216,.019,0x7c7566)
  }
}

function entryDoors(m:Model,width:number){
  const h=3.255-landing
  m.wall(0,landing,.009,width+.122,h+.069,0x7e7566)
  m.wall(0,landing,.03,width,h,0x122128,Skin.curtain,4,1)
  for(const a of [-1,1]){
    m.wall(a*1.284,landing+.063,.049,.681,h-.168,0x283e42,Skin.curtain,1,1)
    m.tri([a*.134,landing+.569,.052],[a*.337,landing+.562,.052],[a*.233,landing+.231,.052],0x8a3732)
    m.box(a*1.293,landing+.949,.093,.717,.063,.067,silver)
    for(const off of [.884,width/2])m.box(a*off,landing,.073,.092,h,.128,silver)
    m.box(a*.028,landing,.083,.043,h,.123,0x595453)
    m.box(a*.113,landing+.542,.191,.038,.557,.066,0xb9c2c5)
    for(const dy of [.563,1.075])m.box(a*.113,landing+dy,.125,.047,.043,.156,0xbbc0b7)
  }
  for(const y of [landing,3.202])m.box(0,y,.069,width+.097,.069,.13,silver)
  m.detail(()=>{
    for(const a of sides) {
      const u=a*1.886
      m.box(u,landing,.354,.46,.033,.319,0x767c7c)
      for(const offset of [-.087,.087])m.column(u+offset,landing,.354,.027,.896,0xb9b8b1,7)
      m.box(u,landing+.865,.352,.454,.041,.293,0x8d8d85)
      m.quad([u-.213,landing+.891,.519],[u+.213,landing+.891,.519],[u+.213,landing+1.007,.218],[u-.213,landing+1.007,.218],0x3974a4)
    }
  })
}

export function portalBay(m:Model,x:number,j:number){
  const width=3.347,w=westPitch-.818
  // An open slot behind the six small struts, above the deep stone beam.
  m.box(x,beam,-.031,w,.839,.803,stone)
  m.box(x,beam+.618,-.014,w,.057,.871,0xc4b7a0)
  m.box(x,beam+.651,-.01,w,.161,.839,white)
  for(const a of sides)for(let k=0;k<3;k++)
    m.box(x+a*(1.664+.316*k),beam+.78,.128,.178,soffit-beam-.761,.419,stone)
  m.at(x,0,westGlass,0,()=>{
    const side=(westPitch-width)/2
    for(const a of sides)m.box((width+side)*.5*a,.291,-.02,side+.002,soffit-.28,.211,stone,Skin.render)
    for(const y of [1.879,4.865,7.736])
      m.wall(0,y,.093,westPitch,.021,0xaba394)
    if(j===6)entryDoors(m,width)
    else {
      m.wall(0,landing+.36,.018,width,3.243-landing-.36,0x233948,Skin.curtain,2,1)
      m.wall(0,landing+.357,.046,.062,3.254-landing-.353,rail)
      m.box(0,landing-.035,.041,width+.1,.412,.143,stone,Skin.granite)
    }
    for(const [y,h,c] of [[3.591,.992,0x486068],[4.913,2.711,0x294456]]){
      m.wall(0,y-.033,.019,width+.05,h+.062,rail)
      m.wall(0,y,.042,width,h,c,Skin.curtain,4,1)
      line(5,width,u=>m.box(u,y,.066,.05,h,.071,rail))
    }
    for(const y of [3.251,4.581]){
      m.box(0,y,.016,width+.036,.313,.141,stone,Skin.granite)
      m.box(0,y+.283,.063,width+.109,.044,.116,0xcac4b6)
    }
    for(const h of [5.807,6.828])m.wall(0,h,.117,width,.073,0x292e31)
    if(j===6)m.detail(()=>{
      for(const a of sides)plaques(m,a*2.258,a+1)
    })
  })
}
