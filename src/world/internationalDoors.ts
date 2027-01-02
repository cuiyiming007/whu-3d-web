import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { officeWindow, condenser } from './campusFittings.ts'
import { entranceTitle, redTitle, verticalTitle } from './internationalName.ts'
import { universitySeal } from './universitySeal.ts'
import { schoolCorner as c, teachingLevel, raised, sieDoor, blueAwning } from './internationalPlan.ts'
import { tiledRim } from './tiledRim.ts'
import { tower } from './internationalPlan.ts'

export const ash=0xc7c1b9, tile=0x387760, ivory=0xeae5de, panel=0xd7cec2, glass=0x44494d
const coal=0x35393a, light=0xc8c8be

export function sieEntrance(m:Model){
  const {width,run,apron,glass:g,rise}=sieDoor
  const top=.087+rise,end=apron+g,awning=blueAwning
  m.box(0,-.21,end*.5,width,.21+top,end,light,Skin.granite)
  for(let j=0;j<3;j++){
    const z=end+run/3*(j+.5),y=top-rise*j/3
    m.box(0,-.143,z,width,y+.143,run/3,0xb7ada4,Skin.granite,.728,true)
    m.box(0,y-.053,z+run/6-.048,width+.065,.053,.124,ivory,Skin.granite)
  }
  // The landing is continuous beneath both barred windows. Each entrance
  // has a separate lintel, a transom and a pair of outward swinging leaves.
  const a=1.852,w=1.75,frame=0x9d9e9a
  m.box(0,top,.148,2*a-w,awning.lower-top,.401,panel,Skin.smallSlip)
  for(const s of sides){
    const x=s*a
    m.box(s*2.795,top,.136,.191,awning.lower-top,.367,panel,Skin.smallSlip)
    m.box(x,3.298,.138,w+.018,awning.lower-3.298,.371,ash,Skin.smallSlip)
    m.wall(x,top,g,w,3.306-top,0x192122,Skin.glass,2,1,.592)
    m.wall(x,top+2.045,g+.137,w,.084,frame)
    for(const k of sides){
      m.wall(x+k*.839,top,g+.124,.051,2.729,coal)
      m.at(x+k*.812,top,g+.141,Math.atan2(-.788,-.364*k),()=>{
        m.wall(.411,.063,0,.827,1.942,0x3c4444,Skin.glass,1,1,.534)
        for(const y of [.012,1.982])m.box(.411,y,0,.871,.059,.042,frame)
        for(const u of [0,.823])m.box(u,.017,0,.044,2.025,.048,frame)
        m.box(.718,.524,-.046,.026,.934,.032,ivory)
      })
    }
  }
  const {width:b,front:z,lower:y,height:h}=awning
  m.box(0,y,(z-.197)/2,b,h,z-.107,0x2c587b,Skin.panel,.764)
  m.box(0,y+.028,z-.081,b+.014,h-.054,.112,0x356095)
  line(18,h-.126,v=>{
    m.box(0,y+h*.5+v-.037,z-.018,b+.053,.073,.089,0x5289ba)
  })
  for(const [q,ink] of [[-.039,'#752433'],[0,'#ff8781']] as const){
    m.label(0,y+.363+q,z+.096+q,14.378,.444,'WUHAN   UNIVERSITY   SCHOOL OF INTERNATIONAL EDUCATION',ink,'transparent')
  }
  m.at(0,0,z+.048,0,()=>entranceTitle(m))
  m.detail(()=>{
    line(5,13.765,x=>m.column(x,y-.038,1.203,.149,.053,light,9))
    for(const s of sides){
      m.wall(s*.241,2.154,.358,.46,.499,0xeceae6)
      m.wall(s*.241,2.577,.363,.46,.059,0x973532)
      m.at(s*b*.5,0,z*.5,s*Math.PI/2,()=>{
        line(18,h-.126,v=>m.wall(0,y+h*.5+v-.037,.016,z,.073,0x5289ba))
      })
    }
    m.box(0,1.154,.393,.936,.747,.07,ivory)
    m.wall(0,1.218,.433,.78,.591,0x7ab9b2)
    for(const x of [-3.919,.51]){
      m.column(x,top,.829,.029,1.142,frame,9)
      m.box(x,1.568,.854,.277,.412,.167,0xe8e5dc)
    }
    for(const [j,c] of [0x907346,0xbf944e,0xc8c3b3].entries())
      m.box(-7.476,3.143-j*.597,.408,.832,.528,.119,c,Skin.metal)
    m.box(-3.035,2.067,.374,.496,.274,.061,0x57809d)
  })
}

// A single free-standing tiled pier separates two open stairways, which
// lead to the same small porch sheltered by the classrooms on the next floor.
export function teachingPorch(m:Model) {
  const {x,z,pierW,pierD,inside,back,apron,side,inset,rise,depth}=c
  const a=teachingLevel,w=x-inside,h=z-back
  m.box(x-pierW*.5,-.243,z-pierD*.5,pierW,5.812,pierD,panel,Skin.smallSlip)
  m.box((x-inset+inside)*.5,-.21,z-h*.5,w-inset,a+.21,h,light,Skin.granite)
  const soffit=c.soffit
  m.box(x-w*.5,soffit,z-h*.5,w,8.334,h,panel,Skin.smallSlip)
  m.box(x-.263,soffit-c.lip,z-(h+pierD)/2,.651,c.lip+.021,h-pierD,panel,Skin.smallSlip)
  m.quad([inside,soffit-.004,back],[x,soffit-.004,back],[x,soffit-.004,z],[inside,soffit-.004,z],0xaaa395,Skin.render,w,h)
  m.at(x,0,z,Math.PI/2,()=>{
    const u=3.441
    m.box(u,soffit,.138,1.062,8.403,.304,0xe0dace,Skin.smallSlip)
    m.at(u,0,.303,0,()=>redTitle(m,true))
    m.box(.567,soffit,.115,1.113,8.39,.251,panel,Skin.smallSlip)
    m.wall(1.997,soffit,.035,1.816,8.459,0x9c988f,Skin.smallSlip)
    for(const y of [5.047,9.271]){
      officeWindow(m,1.818,y-.915,1.239,3.384,2,glass,coal,.617)
      condenser(m,1.773,y-.284)
      officeWindow(m,5.015,y,2.084,2.376,3,glass,coal)
      for(const r of [1.731,-.158])m.box(5.015,y+r,.139,2.282,.138,.347,ivory)
      if(y<6)condenser(m,4.813,y+.022)
    }
    for(const y of [8.231,8.952])m.box(5.027,y,.119,2.264,.151,.276,ivory)
  })
  m.at(x-2.789,0,z+.014,0,()=>redTitle(m,false))
  m.label(x-.604,3.256,z+.047,.727,.413,'枫园教学楼','#f5f4e5','#426793')
  // Darker reflected light on the two recessed walls helps separate the
  // through-porch from the sunlit end wall, even without cast shadows.
  m.wall(inside+w*.5,a,back+.017,w,soffit-a,0x8f8c84,Skin.smallSlip,w,soffit-a,.742)
  m.slab(inside+(w-inset)*.5,a+.007,(back+z)/2,w-inset,h,0x9a9792,Skin.granite)
  m.at(inside,0,z-3.513,Math.PI/2,()=>{
    m.wall(h/2-3.513,a,.016,h,soffit-a,0x948f85,Skin.smallSlip,h,soffit-a,.748)
    m.box(0,a,.044,2.933,3.046,.078,0x9d9a94)
    m.wall(0,a,.105,2.747,2.944,0x252928,Skin.glass,3,1)
    m.wall(0,3.146,.139,2.851,.066,light)
    m.wall(0,a,.139,.062,2.348,light)
    for(const s of sides)m.wall(.179*s,a+.516,.142,.044,1.198,light)
    m.wall(-1.801,2.125,.072,.237,.344,ivory)
  })
  m.detail(()=>{
    m.column(inside+.789,a,back+.353,.169,.684,0x60605c,12)
    m.column(inside+.789,a+.684,back+.353,.172,.062,0x414445,12)
    m.column(inside+.789,a+.737,back+.353,.122,.012,0x2a2d2b,12)
    m.column(inside+w/2,soffit-.053,back+h/2,.216,.047,0xdaceb8,12)
    m.wall(inside+2.043,2.422,back+.031,.879,.419,0xaa8d73)
  })
  for(let i=0;i<4;i++){
    const y=a-rise*i/4
    const outside=z+apron+depth*(i+.5)/4
    const run=x-inset+side*(i+.5)/4
    const left=inside-.164,end=x-c.edge+c.returnRun*(i+1)/4
    const front=outside-depth/8
    // Each step consists of a front strip, a return at right angles
    // and the independent flight sheltered by the upper classroom.
    const strip=i?c.returnRun/4:end-left
    m.box((left+end)/2,-.17,outside,end-left,y+.17,depth/4,light,Skin.granite,.659,true)
    m.box((left+end)/2,y-.046,outside+depth/8-.031,end-left+.044,.046,.092,ivory,Skin.granite)
    m.box(end-strip/2,-.17,(front+z)/2,strip,y+.17,front-z,light,Skin.granite,.659,true)
    m.box(end-.032,y-.046,(z+outside)/2+.033,.089,.046,outside-z+.073,ivory,Skin.granite)
    m.box(run,-.17,back+(h-pierD)*.5,side/4,y+.17,h-pierD,light,Skin.granite,.655,true)
    m.box(run+side/8-.029,y-.045,back+(h-pierD)*.5,.077,.045,h-pierD+.039,ivory,Skin.granite)
  }
  m.box(x+.617,.05,z+.138,.187,.283,.187,0x60403b)
  m.column(x+.617,.18,z+.138,.115,.449,0x924935,9)
  m.column(x+.617,.549,z+.138,.151,.112,0xa74337,9,.092)
  m.box(x+.617,.414,z+.138,.351,.113,.123,0xad4435)
  const u=inside-.168
  for(const y of [.269,.507,.733,1.013])m.beam([u,a+y,z],[u,a+y,z+apron],.027,0xb9bbaf,6)
  for(const b of [z+.022,z+apron*.54,z+apron])m.column(u,.104,b,.049,a+.984,0xb9bbaf,6)
}

export function westTower(m:Model){
  const h=raised
  m.box(-38.913,-.94,21.325,12.352,h+.917,8.733,ash,Skin.smallSlip)
  m.box(-36.911,-1,27.831,8.47,h+.934,4.337,ash,Skin.smallSlip)
  m.at(-45.089,0,21.325,-Math.PI*.5,()=>{
    // One deep frame encloses four floors. The top pair of barred
    // windows sits above it, back at the wall plane beneath the eaves.
    for(const s of sides){
      m.box(s*3.446,.081,.199,1.469,17.15,.468,panel,Skin.smallSlip)
      const x=s*1.536
      for(const [j,y] of [.317,4.329,8.771,13.067].entries()){
        officeWindow(m,x,y,2.213,2.328,3,glass,coal)
        if(j===2){
          condenser(m,x,7.843)
          m.box(x,10.31,.138,2.421,.132,.426,ivory)
        }
      }
      condenser(m,2.984*s,17.406)
      officeWindow(m,x,18.643,2.264,1.506,5,glass,coal)
      m.detail(()=>line(18,2.266,u=>m.wall(x+u,18.631,.151,.029,1.563,light)))
    }
    m.box(0,.076,.183,.771,15.452,.463,panel,Skin.smallSlip)
    m.box(0,15.52,.184,5.584,1.713,.459,panel,Skin.smallSlip)
    m.wall(0,17.197,.447,8.345,.067,ivory)
    const q=3.372
    m.ellipsoid(q,15.584,.445,.436,.436,.092,0x715b47,21,6)
    m.label(q,15.584,.549,.862,.862,'武汉大学校徽','#453621','transparent',undefined,
      c=>universitySeal(c,'#524a43','#514840','#f2eddb'))
    m.at(q,0,.468,0,()=>verticalTitle(m))
  })
  m.at(-41.146,0,27.378,-Math.PI/2,()=>{
    // The highest window is close to its neighbour, below a wider eave.
    for(const y of [1.47,6.11,10.754,15.395,18.727]){
      officeWindow(m,0,y,1.97,.84,2,glass,coal,.938)
      m.wall(0,y,.126,.055,.849,coal)
    }
  })
  m.at(-36.911,0,30,0,()=>{
    for(let i=0;i<5;i++)for(const s of sides)officeWindow(m,1.536*s,1.41+i*3.962,1.513,2.255,2,glass)
  })
  m.at(-32.641,0,24.642,Math.PI/2,()=>{
    for(let i=0;i<5;i++)officeWindow(m,3.63,1.242+i*4.128,1.841,1.371,2,glass)
  })
  tiledRim(m,tower,h,.726,.964,0,tile,ivory,0xbdb6a9,true,{cast:true})
}
