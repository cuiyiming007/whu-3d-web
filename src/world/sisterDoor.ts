import { Model, Skin } from './mesh.ts'
import { sides, stairs } from './details.ts'
import { cement, timber } from './heritage.ts'
import { artsSign } from './artsSign.ts'
import { brassPlate } from './protectionTablet.ts'

const body=0x927b6a

// Each leaf has three recessed panels in the sunlit east elevation.
// The short side lights and the two low rails of the upper glazing
// frame a large central square.
function leaf(m:Model,s:number,arts:boolean){
  const x=s*.394
  m.box(x,.252,.145,.77,2.257,.069,timber,Skin.render)
  if(arts)m.wall(x,1.878,.186,.547,.479,0x443d3b,Skin.glass,1,1)
  m.detail(()=>{
    if(arts){
      for(let j=0;j<3;j++){
        const y=.498+j*.471
        m.wall(x,y,.19,.564,.359,0x4e2a25)
        m.wall(x,y+.042,.201,.489,.276,0x7a4036,Skin.render)
        for(const t of sides){
          m.box(x+t*.25,y+.023,.202,.034,.313,.034,0x643028,Skin.render)
          m.box(x,y+.16+t*.149,.206,.536,.032,.033,t<0?0x905044:0x66352c,Skin.render)
        }
      }
      for(const t of sides){
        m.box(x+t*.154,1.878,.209,.024,.484,.038,timber)
        m.box(x,2.116+t*.124-.0125,.208,.541,.025,.035,timber)
      }
    }else{
      m.wall(x,.377,.19,.567,1.918,0x4e2a25)
      m.wall(x,.41,.201,.492,1.849,0x884539,Skin.render)
    }
    if(!arts)m.box(s*.071,.999,.209,.043,.195,.087,0x906547,Skin.metal)
  })
}

// The two leaves of the southern doorway turn about opposite hinges.
// The inner wall and second opening are behind both panels.
function openDoor(m:Model){
  m.box(0,.089,-.639,1.83,.174,1.718,0x83766b,Skin.render)
  m.box(0,.26,-1.451,1.83,2.465,.176,0x615955,Skin.render)
  m.wall(.198,.267,-1.352,.992,2.232,0x242022)
  m.box(0,.25,-.226,1.747,.037,.92,0xa49583)
  for(const t of sides){
    m.box(t*.772,.218,-.323,.103,2.399,1.063,0x512f27)
    m.at(t*.759,0,.135,t>0?-1.48:.613,()=>m.at(-t*.762,0,-.145,0,()=>{
      leaf(m,t,true)
      if(t<0){
        m.box(-.399,.905,.224,.493,.966,.026,0x38637d)
        m.label(-.399,1.364,.242,.469,.829,'游 教\n客 学\n止 重\n步 地','#984139','#dddfe0')
      }
    }))
  }
}

/** Both south doors are inset in stepped brown surrounds. The gold
 * protection tablet on the east building is under the adjacent window.
 * The law school's tablet sits directly above a recessed panel. */
export function hallDoor(m:Model,main:boolean,arts:boolean) {
  const side=arts&&!main
  const half=arts?1.534:1.831,h=arts?(main?3.395:3.263):3.768,top=arts?2.903:3.156
  const frame=arts?0x998574:0x9f8773
  for(const s of sides){
    const w=half-.914
    m.box(s*(half-w/2),.035,.153,w,h-.18,.417,body,Skin.render,.856)
    m.box(s*(half-w/2-.045),.035,.388,w-.101,h-.134,.133,frame,Skin.render)
    m.box(s*.824,.163,.143,.094,2.467,.315,0x57362a)
    if(arts)m.box(s*(half-.031),.033,.252,.173,h-.218,.115,body,Skin.render)
  }
  m.box(0,top,.215,half*2-.177,h-top,.496,frame,Skin.render)
  if(side){
    // Shallow rises over the two stepped shoulders, level across the crown.
    for(const t of sides){
      const a=t<0?-1.458:.196,b=t<0?-.196:1.458
      const y=t<0?3.321:3.487,q=t<0?3.487:3.321
      m.quad([a,3.153,.341],[b,3.153,.341],[b,q,.341],[a,y,.341],body,Skin.render)
      m.quad([a,y,.341],[b,q,.341],[b,q,.121],[a,y,.121],frame,Skin.render)
      m.wall(t*1.403,3.031,.418,.171,.164,body)
    }
    m.box(0,3.246,.231,.392,.241,.222,body,Skin.render)
  }
  m.box(0,2.529,.146,1.982,top-2.512,.355,0x725d4d)
  m.box(0,2.604,.254,1.751,top-2.63,.166,arts?body:cement,Skin.render)
  if(!arts)m.wall(0,2.718,.364,1.602,.265,0xb9a18a,Skin.granite)
  stairs(m,0,.037,1.313,2.128,.218,1.235,2)
  if(main&&arts)openDoor(m)
  else{
    m.wall(0,.071,.079,1.713,2.487,0x261f1c,Skin.render)
    for(const t of sides)leaf(m,t,arts)
  }
  if(main){
    m.box(0,.236,.1,1.618,.036,.065,0x725350)
    const y=5.897
    m.box(-.013,y,.184,.048,.062,.331,0x4d4239)
    m.column(0,y-.175,.322,.164,.126,0x594c37,10,.061)
    m.column(0,y-.212,.322,.081,.043,0xc6af76,8)
    artsSign(m)
    brassPlate(m,2.315,1.945,.201,'文　学　院')
  }else if(arts){
    // The sliding bolt sits above the middle panel of the right leaf.
    m.box(.214,1.355,.219,.532,.043,.058,0x6b5342,Skin.metal)
    m.detail(()=>{
      for(const x of [-.047,.174,.434])m.box(x,1.324,.224,.038,.115,.089,0x49382e,Skin.metal)
      m.box(.217,1.226,.249,.039,.161,.044,0x996f52,Skin.metal)
      m.box(.18,1.226,.245,.08,.031,.05,0x775543,Skin.metal)
      for(const t of sides)m.beam([t*.053,1.668,.182],[t*.053,1.668,.219],.023,0x513828,8)
    })
  }else m.box(0,1.111,.248,.236,.064,.057,0x6b5342,Skin.metal)
}
