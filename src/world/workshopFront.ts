import { Model, Skin } from './mesh.ts'
import { panes } from './songyuanParts.ts'
import { depth, inside, outside, passage, pierEnd, piers, porch, returnWall, step } from './workshopPlan.ts'
import { workshopName, workshopPlanter } from './workshopSign.ts'

export const tile=0x9e4c35,white=0xf0eee4,frame=0x332f2e
const pipe=0xb45c36,bay=2.579,low=4.752,middle=9.522,upper=10.518,top=13.932
const wide=8*bay
function glazing(m:Model){
  for(let i=0;i<=8;i++){
    const heavy=i%2===0&&i!==0&&i!==8
    const w=heavy?.561:.286,d=heavy?.717:.521
    const x=-i*bay+(i===0?-.118:i===8?.144:0)
    m.box(x,low-(heavy?.429:0),d/2-.011,w,top-low+(heavy?.859:0),d,white,Skin.smallSlip)
    if(!i)continue
    const u=-(i-.5)*bay
    for(const [y,h,n] of [[low+.164,middle-low-.164,4],[upper,top-.422-upper,2]]){
      if(i===3||i===6){
        m.wall(u,y,.072,bay,h,0x403c36,Skin.louver)
        m.detail(()=>{
          for(let j=1;j<h/.121;j++)m.box(u,y+.121*j,.091,bay,.042,.086,0x56534f)
        })
        continue
      }
      m.wall(u,y,.082,bay,h,0x304149,Skin.glass,1,n)
      m.detail(()=>{
        for(let j=1;j<n;j++)m.box(u,y+h*j/n,.116,bay,.067,.075,frame)
        if(n===4){
          m.box(u,y+.948,.199,bay,.034,.056,0xafaaa2,Skin.metal)
          for(let j=-6;j<=6;j++)m.box(u+j*.157,y,.203,.022,.956,.023,0xb1aea7,Skin.metal)
        }
      })
    }
  }
  for(const [y,h] of [[low,.195],[middle,upper-middle]]){
    m.box(-wide/2,y,.225,wide+.083,h,.508,white,Skin.smallSlip)
  }
  // Projecting corner return and the single open light at the east end.
  m.at(.022,0,.213,Math.PI/2,()=>{
    m.wall(0,low+.223,.009,.375,4.536,0x4f626c,Skin.glass,1,4)
    m.wall(0,upper,.009,.375,2.861,0x4f626c,Skin.glass,1,2)
    m.wall(0,middle,.033,.438,.996,white,Skin.smallSlip)
  })
  m.at(-7.24*bay,low+1.713,.12,-.824,()=>{
    m.box(.383,0,0,.755,1.277,.081,frame)
    m.wall(.395,.064,.045,.658,1.144,0x5c737d,Skin.glass,1,1)
  })
}

function arcade(m:Model){
  const h=4.086,w=outside-returnWall,u=(outside+returnWall)/2
  m.box(u,-1.293,-depth/2,w,1.293+porch,depth,0xb0a79b,Skin.terrazzo)
  m.box(inside-.228,porch,-depth/2,.456,h-porch,depth+.024,tile,Skin.brick)
  m.box((inside+passage)/2,h,-depth/2,passage-inside,13.537-h,depth,tile,Skin.brick)
  m.box((inside+passage)/2,h-.052,-depth/2,passage-inside-.371,.066,depth-.19,0xe4dfd4,Skin.panel)
  m.box((passage+outside)/2,3.28,-depth/2,outside-passage,10.987-3.28,depth,tile,Skin.brick)
  m.box((pierEnd+outside)/2,porch,-depth/2,outside-pierEnd,3.28-porch,depth,tile,Skin.brick)
  m.wall(6.899,porch,.008,2.089,2.878,0x843929,Skin.brick)
  m.box(6.899,3.251,.014,2.086,.069,.083,0x6c2e23)
  m.box(5.669,porch,.003,.37,2.901,.059,tile,Skin.brick)
  for(const x of piers){
    m.box(x,porch,-.325,.663,h-porch,.658,tile,Skin.brick)
    m.box(x,porch-.011,-.325,.699,.156,.703,0x80533e,Skin.granite)
  }
  m.box(passage-.058,porch,-.314,.121,3.077,.626,tile,Skin.brick)
  m.box((inside+passage)/2,-.437,-depth+.071,passage-inside,h+.418,.197,0x272523)
  panes(m,(inside+passage)/2,porch+.066,-depth+.182,passage-inside-.266,h-porch-.193,21)
  m.wall((inside+passage)/2,porch+.143,-depth+.201,passage-inside-.545,h-porch-.423,0x1a2426,Skin.curtain,21,1,.449)
  m.box(2.843,3.218,-depth/2,4.731,.073,depth-.124,0xddd3c8,Skin.panel)
  m.wall(2.834,porch,-depth+.069,4.749,2.898,0x5b5044,Skin.terrazzo)
  m.wall(2.825,porch,-depth+.085,3.756,2.298,0x202325,Skin.curtain,4,1,.409)
  for(const x of [-16.686,-4.407]){
    m.box(x,porch,-depth+.227,2.55,2.576,.092,0x544136)
    m.wall(x,porch+.081,-depth+.288,2.363,2.343,0x48545a,Skin.curtain,2,1)
    for(const sign of [-1,1])m.box(x+sign*.146,porch+.627,-depth+.34,.039,1.138,.041,0xd7bd82)
  }
  for(let i=0;i<2;i++){
    const l=inside-.053,r=pierEnd+.081
    m.box((l+r)/2,-.153,step*(i+.5),r-l,.153+porch*(2-i)/3,step,0xb8b1a5,Skin.terrazzo)
  }
  // The porch is continuous behind three square piers. No wall across the bays.
  for(const x of [-7.104,-14.094]){
    m.box(x,.594,.054,.322,3.154,.089,0xcfa559,Skin.metal)
  }
  m.detail(()=>{
    for(const x of [-7.104,-14.094])for(let i=0;i<13;i++){
      const y=.926+i*.201
      m.wall(x,y,.114,.121,.105,0x685235,Skin.grille)
    }
  })
  m.detail(()=>{
    m.beam([-.131,.4,.098],[-.131,4.337,.098],.061,pipe,8)
    m.beam([-.131,4.337,.098],[-.226,4.436,.098],.061,pipe,8)
    m.beam([-.226,4.436,.098],[-21.21,4.436,.098],.061,pipe,8)
    for(const x of [-3.513,-10.711,-17.823])m.box(x,h-.086,-1.739,.592,.054,.271,0xfff4ce)
  })
}

export function workshopFront(m:Model){
  m.box(-8.243,-.311,2.989,33.804,.311,7.883,0xb9b5a5,Skin.paving)
  arcade(m)
  glazing(m)
  workshopName(m)
  workshopPlanter(m)
  m.at(-11.043,0,.004,0,()=>{
    m.box(0,13.237,.338,24.196,.619,.757,tile,Skin.brick)
    m.box(0,13.198,.338,24.199,.097,.761,white,Skin.panel)
  })
}
