import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { tileApron } from './campusEaves.ts'
import type { V2 } from './math.ts'
import { hall, centreHall, westHall, glassLine, plinth, rear, shops, street, terrace } from './meiDiningPlan.ts'
import { diningDoor } from './meiDiningDoor.ts'
import { diningWindow } from './meiDiningWindow.ts'
import { staffEntrance } from './meiStaff.ts'
import { hallSteps } from './meiDiningSteps.ts'

const plaster=0xe1ded4,rim=0xc7c7be,shade=0xb4b3a5,glazing=0x4b5c60,posts=0x393f3d,top=0x969385
const eaves=6.071,skylight=5.088
function ribbon(m:Model,a:V2,b:V2,draw:(w:number)=>void){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  m.at(a[0]+dx/2,0,a[1]+dz/2,Math.atan2(dz,-dx),()=>draw(Math.hypot(dx,dz)))
}
function shell(m:Model,poly:V2[],h:number,col:number,paint=top){
  m.polygon(poly,h,paint,Skin.granite)
  for(let j=0;j<poly.length;j++)ribbon(m,poly[j],poly[(j+1)%poly.length],w=>{
    const bow=poly===centreHall&&j>=2&&j<=glassLine.length
    const y=bow?2.935:street-.342
    if(bow)m.wall(0,street-.342,0,w,.375-street,col,Skin.render)
    m.wall(0,y,0,w,h-y,col,Skin.render,w,h-y,.814)
    m.box(0,h-.157,0,w+.048,.217,.297,rim,Skin.ashlar)
  })
}

function front(m:Model){
  // A steel and glass bow with a level soffit, separate from the blue
  // entrance roof. One continuous dark transom runs through the joints.
  for(let j=1;j<glassLine.length;j++)ribbon(m,glassLine[j-1],glassLine[j],w=>{
    const n=Math.round(w/1.46),end=j===glassLine.length-1
    diningWindow(m,w,n,j,glassLine.length-1)
    m.wall(0,5.227,.016,w-.154,.643,glazing,Skin.glass,n,1)
    m.box(0,5.837,.669,w+.089,.162,1.658,plaster,Skin.render)
    for(const [h,r] of [[4.762,.079],[4.971,.11],[5.122,.067]])m.box(0,h,.065,w+.081,r,.169,plaster,Skin.render,.667)
    m.box(0,4.003,.113,.362,1.861,.29,plaster)
    m.box(0,3.001,.681,w+.187,.162,1.437,0xd5cbbc,Skin.render)
    if(end){
      m.box(0,3.098,.72,w+.221,.738,1.463,0xa7734c,Skin.decking)
      m.at(0,3.859,1.853,0,()=>tileApron(m,w+.216,1.865,.59,0x5d797e,rim))
      m.detail(()=>line(18,w,x=>m.box(x,3.409,.916,.064,.152,1.883,0x775337)))
    }
  })
  ribbon(m,[37.51,-16.4],[55.44,-13.73],w=>{
    m.wall(0,.578,.022,w-.836,2.532,glazing,Skin.glass,13,1)
    m.wall(0,4.724,.021,w-.838,.711,glazing,Skin.glass,13,1)
    m.box(0,2.807,.784,w+.254,.771,1.883,0xad794e,Skin.decking)
    line(6,w,x=>m.box(x,.088,.019,.243,2.994,.21,0xbdbbad,Skin.panel))
    m.detail(()=>{
      line(34,w,x=>m.box(x,3.501,1.031,.059,.141,1.723,0x795f4b))
      line(86,w,x=>m.box(x,2.748,.682,.051,.076,1.424,0xebdfce))
      line(54,w,x=>m.box(x,2.868,1.73,.016,.564,.019,0x895738))
    })
    m.at(0,3.745,1.777,0,()=>tileApron(m,w+.23,1.802,.511,0x5c797c,rim))
  })
  m.at(27.51,0,-17.381,Math.PI-.069,()=>{
    m.box(0,.021,.082,4.807,2.859,.127,posts)
    m.wall(0,.049,.159,4.602,2.773,glazing,Skin.glass,6,1)
    m.box(0,2.438,.182,3.273,.483,.151,0x24403d)
    m.label(0,2.665,.267,3.117,.521,'梅园学生食堂','#fef6e3','transparent')
    for(const s of sides)m.box(s*.071,.766,.194,.022,1.147,.136,rim,Skin.metal)
  })
  m.at(55.455,0,-6.037,Math.PI/2,()=>{
    m.wall(0,.79,.072,14.272,2.257,glazing,Skin.glass,12,1)
    line(6,14.49,x=>m.box(x,0,.052,.252,5.946,.264,plaster,Skin.render))
  })
}

function staffWing(m:Model) {
  // The 2020 extension has a single-storey roof and a glazed lantern.
  // Its tiled canopy runs transversely to the student entrance.
  m.box(-39.875,skylight,-3.023,8.632,1.024,15.793,glazing,Skin.glass)
  m.box(-39.875,skylight+1.01,-3.023,9.15,.192,16.316,0xadafa5,Skin.granite)
  staffEntrance(m)
  ribbon(m,westHall[1],westHall[2],w=>{
    line(8,w,x=>{
      m.box(x,-.194,.131,.303,5.242,.352,plaster,Skin.render)
      m.wall(x+1.273,1.783,.02,1.513,1.472,glazing,Skin.glass,2,1)
      m.box(x+1.273,1.705,.097,1.681,.094,.32,shade)
    })
  })
  m.box(-30.362,street,-14.562,7.139,8.375,3.774,0xd1ccbe,Skin.render)
  m.box(-32.178,street,-16.811,3.508,5.419,3.835,plaster,Skin.render)
  m.at(-32.178,plinth,-18.763,Math.PI,()=>{
    m.box(0,2.994,.476,3.718,.141,1.451,shade,Skin.panel)
    for(const s of sides)m.box(1.673*s,0,.67,.114,2.999,.144,posts)
    m.box(0,.008,.012,3.093,2.961,.437,plaster,Skin.render)
    m.wall(0,.079,.245,2.762,2.365,glazing,Skin.glass,4,1)
    m.box(0,2.45,.246,2.546,.422,.09,0xb8894c,Skin.decking)
    m.label(0,2.675,.31,2.351,.398,'珞珈自强超市','#221f1a','transparent')
  })
}

function highStreet(m:Model) {
  // Upper floors step back from the bow. This row meets Meiyuan
  // Second Road at the level of its shops, rather than the lower gate.
  const topFloor=shops+10.392
  shell(m,rear,shops+6.998,0xbcbbb3,0x929388)
  const shopsAt=(a:V2,b:V2,paint:number[])=>ribbon(m,b,a,w=>{
    const count=paint.length
    for(let j=0;j<count;j++){
      const pitch=w/count,x=(j+.5)*pitch-w/2
      m.wall(x,shops+.089,.023,pitch-.318,2.571,glazing,Skin.glass,6,1)
      m.box(x,shops+2.547,.081,pitch-.241,.77,.161,paint[j],Skin.panel)
      m.box(x-pitch/2,shops,.079,.367,6.716,.223,0xabb1af,Skin.granite)
      m.wall(x,shops+4.063,.017,pitch-.451,2.148,glazing,Skin.glass,7,1)
      m.detail(()=>{
        for(const s of sides){
          m.wall(x+s*.733,shops+.021,.045,.045,2.493,rim,Skin.metal)
          m.box(x+s*.097,shops+.742,.057,.023,1.126,.09,rim)
          m.wall(x+s*pitch*.207,shops+4.06,.049,.097,2.181,shade,Skin.granite)
        }
      })
    }
    m.box(0,shops+3.291,.359,w,.664,.713,0x95a7b5,Skin.sheet)
    m.box(0,shops+6.284,.353,w,.482,.681,0xa7b2b9,Skin.sheet)
  })
  shopsAt(rear[10],rear[9],[0x475588,0x3d6063,0xd8c49c,0xaa5741,0x7c4733,0x865843])
  shopsAt(rear[8],rear[7],[0x96353d,0x614b38,0xc89558])
  shopsAt(rear[7],rear[6],[0x8a4839,0x6b816a,0xb6a979])
  shopsAt(rear[5],rear[4],[0x34413e,0x474a48])
  for(const [i,j] of [[2,3],[3,4],[6,5],[9,8],[10,11],[11,12],[12,0]]){
    ribbon(m,rear[i],rear[j],w=>{
      m.wall(0,shops+.298,.012,w-.288,6.041,0xc5c2b5,Skin.academic,Math.max(2,Math.floor(w/3.322)),2)
      for(const h of [shops+.091,shops+3.275,shops+6.388])
        m.box(0,h,.157,w+.147,.243,.394,0xa7acaa,Skin.granite)
      m.wall(0,5.96,.021,w,.891,0x999383,Skin.ashlar)
    })
  }
  for(const x of [40.316,46.269]){
    m.box(x,shops+7,8.136,3.243,.971,2.887,0xb2ae9f,Skin.louver)
    m.box(x,shops+7.961,8.136,3.423,.141,3.061,0xcac8b9)
  }
  m.at(-5.112,shops,13.184,-.011,()=>{
    m.box(0,0,.183,7.224,3.342,.143,0x9b3239)
    m.wall(0,.031,.273,5.771,2.496,glazing,Skin.glass,6,1)
    m.label(-1.967,2.931,.291,2.043,.726,'KFC','#fff7d3','transparent')
    m.box(-2.026,2.33,.366,1.845,.362,.404,0x68665c,Skin.sheet)
  })
  m.at(17.421,shops,13.449,-.01,()=>{
    m.box(0,.003,.052,4.066,3.831,.363,posts)
    m.wall(0,.071,.243,3.835,3.473,glazing,Skin.glass,4,1)
    m.box(0,3.446,.54,4.572,.116,1.266,rim)
  })
  m.box(10.721,shops+6.978,6.012,43.711,3.411,10.744,0xc7c8c3,Skin.render)
  for(const s of sides)m.at(10.721,0,6.012,s>0?0:Math.PI,()=>{
    m.wall(0,topFloor-2.961,5.398,42.113,2.126,glazing,Skin.glass,33,1)
    m.box(0,topFloor-.187,5.529,44.103,.25,.727,rim,Skin.granite)
    if(s<0)m.wall(-11.14,shops+.104,6.038,65.22,6.461,0xb6b7b1,Skin.academic,20,2)
    line(7,41,x=>m.box(x,topFloor+.008,1.982,1.449,.543,1.184,0x938d7d,Skin.louver))
  })
  m.box(10.721,topFloor,6.012,43.821,.091,10.942,top,Skin.granite)
}

export function meiDining(m:Model) {
  m.at(hall.x,terrace,hall.z,hall.yaw,()=>{
    shell(m,westHall,skylight,plaster,0xbebab1)
    shell(m,centreHall,eaves,plaster)
    front(m)
    staffWing(m)
    highStreet(m)
    diningDoor(m)
    hallSteps(m)
  })
}
