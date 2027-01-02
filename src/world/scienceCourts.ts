import { Model, Skin } from './mesh.ts'
import { line, palm, sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { gallery, galleryZ, science } from './sciencePlan.ts'
import { carvedRail } from './scienceStairs.ts'
import { labCourt as q, stairCourt, westBend as t } from './scienceTerrace.ts'
import { random, TAU } from './math.ts'

const dark=0x806e59,stone=0xb9aa94,wall=0xd2c6af,teal=0x267b78
const {high}=stairCourt
const {rail,lip,end,back,level,slot,link}=q

function garden(m:Model,s:number){
  const left=science.entry[+(s>0)]
  m.platform(s*(end+left)*.5,level-.649,(back+lip)*.5,end-left,.649,lip-back+.012,
    weathered,Skin.ashlar,0xaf9f87,Skin.paving,.69)
  m.platform(s*(slot+left)*.5,level-.65,(back+q.slotEdge)*.5,left-slot,.65,q.slotEdge-back,
    cement,Skin.render,stone,Skin.paving,.839)
  m.platform(s*(slot+left)*.5,level-.658,(lip+q.slotEdge)*.5,left-slot,.656,lip-q.slotEdge,
    cement,Skin.ashlar,0x645137,Skin.rubble,.632)
  m.box(s*(end-.13),level-.284,(lip+back)*.5,.258,high-level+.375,lip-back+.14,stone,Skin.ashlar)
  // The east court has a paved path that narrows at the passage.
  // The west court is shaded almost its full width by foliage.
  const r=random(s>0?581:741)
  const bed=(start:number,stop:number,z:number,height:number,n:number)=>{
    const mid=s*(start+stop)*.5,d=z-back-.914
    m.box(mid,level-.084,z-d/2,stop-start,.547,d,cement,Skin.granite)
    m.slab(mid,level+.469,z-d/2,stop-start-.244,d-.248,0x5b5134,Skin.rubble)
    line(n,stop-start-1.49,(t,i)=>{
      const u=mid+t,x=z-d*(.371+r()*.326),h=height*(.356+.64*r())
      const size=.879+r()*.648
      m.column(u,level+.392,x,.105,h*.692,0x5c5137,6,.075)
      for(let j=0;j<3;j++){
        const a=TAU*(j+r()*.411)/3,b=size*(.583+.526*r())
        const y=level+h*(j===2?.326:.757)+.59
        const dx=u+size*Math.cos(a)*.732,dz=x+size*Math.sin(a)*.657
        const color=[0x608441,0x4e753b,0x7c943a,0x517946,0x648346][Math.floor(r()*5)]
        m.ellipsoid(Math.max(-61.771,dx),y,dz,b,h*(j===2?.416:.377),b*.909,color,7,4,false,Skin.foliage)
        m.detail(()=>m.beam([u,level+.518,x],[dx,y,dz],.088,dark,5,.035))
      }
      m.detail(()=>{
        m.ellipsoid(u,level+.731,x,1.276,.622,.944,0x45673c,8,4,false,Skin.foliage)
        if(s>0)return
        for(let j=0;j<7;j++){
          const a=TAU*j/7+.653*i
          const v=size*1.131
          const dx=Math.max(-61.766,u+v*Math.sin(a))
          const hue=[0x4f722e,0x6a8949,0x57713d,0x748d49][(j+i)%4]
          m.ellipsoid(dx,level+h*(.591+.247*Math.cos(a*3))+.524,x+v*Math.cos(a),
            .679,.587,.641,hue,6,4,false,Skin.foliage)
        }
      })
    })
  }
  if(s<0){
    bed(24.067,55.694,-8.673,5.726,24)
    bed(57.868,62.702,-8.713,4.893,6)
    palm(m,-25.139,-10.051,5.122,level)
    palm(m,-27.819,-11.437,4.182,level)
  }else{
    bed(24.502,39.239,-10.28,1.127,10)
    bed(39.241,50.863,-11.154,1.331,7)
    bed(57.176,60.781,-11.506,1.227,4)
  }
  if(s>0)return
  for(const t of [16.44,17.508,18.765,20.17,21.774,22.86]){
    const h=1.352+r()
    m.column(s*t,level,-9.436,.094,3.661,dark,6,.074)
    m.ellipsoid(s*t,.316,-9.414,1.076,h,1.084,0x517342,8,5,false,Skin.foliage)
    m.ellipsoid(s*t,.843,-9.615,.954,h-.257,.971,0x699247,7,5,false,Skin.foliage)
  }
}

// Two transverse walls with glazed-tile drip edges. Only the one in
// the eastern aerial view has a broad cap beneath a narrow balustrade.
function crossing(m:Model,s:number) {
  const east=s>0,u=east?link:-56.824,z=(lip+back)*.5,d=lip-back,w=east?2.218:1.348
  m.at(u,-1.606,z,0,()=>{
    m.platform(0,level+1.223,0,w,.138-level,d+.032,stone,Skin.render,cement,Skin.paving)
    m.box(0,1.271,0,w+.136,.043,d+.027,limestone)
    for(const t of sides){
      const x=(w*.5-.112)*t
      m.box(x,1.304,0,.217,.182,d,limestone,Skin.granite)
      if(east||t>0){
        line(6,d-.166,p=>m.box(x,1.432,p,.167,.547,.17,cement))
        m.box(x,1.997,0,.192,.127,d,limestone)
        m.box(x,1.612,0,.189,.067,d,weathered)
      }
      if(t<0)m.at(-w*.5,.729,0,-Math.PI/2,()=>{
        tiledSlope(m,(a,k)=>[k*d*.5,.143*a+.416*a*a,.951*(1-a)],[0,.24,.57,.82,1],teal,13,cement,false,'belt',true)
      })
    }
  })
}

// Looking over the eastern balustrade, the flat passage is down at
// parapet level. The corresponding wing to the west stands a storey higher.
function eastGallery(m:Model){
  const end=science.entry[1]
  const [a,b,c]=gallery,[f,g,h,j]=galleryZ
  const wing=(x:number,u:number,z:number,v:number)=>{
    m.platform((x+u)*.5,level-.572,(z+v)*.5,u-x,.648-level,z-v,0x968c7a,Skin.washed,0x716961,Skin.membrane,.786)
  }
  wing(6.081,end,f,g)
  wing(b,end,g,h)
  wing(c,end,h,j)
  m.at((a+end)*.5,0,f+.681,0,()=>{
    const w=end-a
    m.box(0,-.708,-.403,w,.786,.827,0x74685d,Skin.washed)
    m.box(0,.068,-.119,w,.096,.252,0x807368,Skin.granite)
    m.detail(()=>{
      // A raised key at each end of the panel. Its horizontal strokes
      // turn back on themselves on the dark face above the strip of tiles.
      for(const s of sides){
        m.at(s*(w/2-1.09),0,0,0,()=>{
          m.box(0,.135,-.097,1.883,.427,.212,0x665f53,Skin.render)
          m.box(s*.345,.553,-.091,1.193,.208,.218,0x665f53,Skin.render)
          m.box(s*.344,.753,-.094,1.246,.048,.284,0x908571)
          m.box(s*-.602,.563,-.094,.696,.046,.256,0x867d70)
          const path=[[.853,.742],[.853,.192],[-.862,.192],[-.862,.484],[-.167,.484],[-.167,.687],
            [.611,.687],[.611,.389],[.328,.389],[.328,.514]]
          for(let i=1;i<path.length;i++){
            const [x,y]=path[i],[u,v]=path[i-1]
            m.box(s*(x+u)/2,(y+v)*.5-.037,.035,Math.abs(u-x)+.085,Math.abs(y-v)+.089,.099,
              i===1||i===5?0x918776:0xa69884,Skin.granite,.791)
          }
          m.box(-s*.281,.326,.039,.659,.087,.101,0xa89c85)
        })
      }
    })
    m.at(0,-.679,0,0,()=>tiledSlope(m,(t,u)=>[u*(w*.5+.521*(1-t)),.237*t+.361*t*t,1.041*(1-t)],
      [0,.191,.448,.767,1],teal,18,cement,false,'belt',true))
    line(5,w-2.674,x=>{
      m.wall(x,-3.072,.028,1.861,1.942,0x473a30)
      m.wall(x,-2.976,.058,1.712,1.755,0x45505a,Skin.glass,4,4)
      m.box(x,-3.134,.087,2.03,.103,.238,cement)
    })
  })
  m.box(end-.119,.06,(f+back+.681)*.5,.236,.297,f-back+.681,0x857c6c,Skin.washed)
  m.box(end-.129,.349,(f+back+.681)*.5,.304,.055,f-back+.681,0x978b76,Skin.granite)
}

function galleryWing(m:Model,s:number){
  const edge=science.entry[+(s>0)]
  const [a,b,c]=gallery,[f,g,h,j]=galleryZ
  const box=(u:number,v:number,z:number,q:number)=>{
    m.platform(s*(u+v)*.5,level-.529,(z+q)*.5,v-u,7.648,z-q,wall,Skin.render,
      0xa29b8b,Skin.granite,.854)
  }
  const parapet=(x:number,z:number,w:number,yaw:number)=>{
    m.at(x*s,4.032,z,yaw*s,()=>{
      m.box(0,0,-.064,w,.418,.161,cement,Skin.render)
      m.box(0,.412,-.067,w+.08,.098,.246,limestone)
      m.at(0,-.622,0,0,()=>tiledSlope(m,(t,u)=>[u*(w*.5+.396*(1-t)),
        t*.144+t*t*.362,.782*(1-t)],[0,.411,.772,1],teal,9,limestone))
    })
  }
  if(s>0){eastGallery(m);return}
  box(5.9,edge,f,g)
  box(b,edge,g,h)
  box(c,edge,h,j)
  parapet((edge+6.029)/2,f,edge-6.029,0)
  parapet(edge,(back+f)/2,f-back,Math.PI/2)
  parapet((a+b)/2,g,b-a,Math.PI)
  parapet(b,(h+g)/2,g-h,-Math.PI/2)
  parapet((b+c)/2,h,c-b,Math.PI)
  parapet(c,(j+h)/2,h-j,-Math.PI/2)
  m.at(14.833*s,0,f,0,()=>{
    line(5,12.94,x=>{
      m.wall(x,.894,.039,1.828,2.161,0x624840)
      m.wall(x,.963,.069,1.73,2.014,0x57646a,Skin.glass,4,4)
      m.box(x,.789,.046,2.038,.143,.337,limestone)
    })
  })
}

function westSteps(m:Model){
  const h=t.rise/t.steps,d=(t.end-t.start)/t.steps
  const mid=-(t.inner+t.west)*.5
  m.platform(mid,-1.82,(5.968+t.start)*.5,t.west-t.inner,1.82+high,t.start-5.968,stone,Skin.ashlar,stone,Skin.paving)
  for(let i=0;i<t.steps;i++){
    const z=t.start+d*(i+.5)
    // The outside corner rounds off as the path turns into the garden.
    const off=i*i*.028
    m.platform(t.x+off,-1.851,z,2.883-off*2,1.851+high-(i+1)*h,d+.008,cement,Skin.ashlar,
      i%2?limestone:stone,Skin.granite)
  }
  m.platform(t.x,-1.879,t.end+.361,2.287,1.879+high-t.rise,.723,
    stone,Skin.ashlar,weathered,Skin.paving)
  carvedRail(m,[-63.147,high,5.942],[-65.281,high,5.942],1)
  m.platform(-64.168,-1.833,9.623,1.664,1.917,2.435,stone,Skin.ashlar,0x7c8e52,Skin.lawn)
  carvedRail(m,[-63.196,high,8.638],[-64.882,high,8.638],1)
}

export function scienceCourts(m:Model){
  westSteps(m)
  const toe=stairCourt.lab
  // Close the podium where it drops to the side lane by the specimen hall.
  m.box(end-2.476,-8.614,(science.rear+toe)*.5,4.943,4.671,toe-science.rear-.053,0xa8947d,Skin.pointedRubble,.687,true)
  m.platform(0,level-.663,(toe+lip)*.5,2*end,high-level+.663,toe-lip,stone,Skin.ashlar,
    0xbeb4a3,Skin.paving,.887)
  m.platform(0,level-.661,(lip+galleryZ[1])*.5,slot*2,high-level+.661,lip-galleryZ[1],stone,Skin.ashlar,
    0xc6bca8,Skin.paving,.895)
  for(const s of sides){
    garden(m,s)
    galleryWing(m,s)
    crossing(m,s)
    carvedRail(m,[s*slot,high,rail],[s*(end-.183),high,rail],20,true)
    carvedRail(m,[s*slot,high,rail],[s*slot,high,-10.412],1,true)
    carvedRail(m,[s*(end-.183),high,rail],[s*(end-.183),high,s>0?8.694:5.942],s>0?7:6,true)
  }
}
