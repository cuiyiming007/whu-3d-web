import { pave } from './pavement.ts'
import type { Block } from './contextPlan.ts'
import { windowBays, highestGround } from './hillsideWalls.ts'
import { courtyard, flats, singles, suites } from './residencePlan.ts'
import { Model, Skin } from './mesh.ts'

type Edge=Block['edges'][number]
const aluminium=0xc4cac2,cream=0xe3dfd2,parapet=0xc8c3b7,metal=0x535e61,rail=0x727b77,trim=0xece9dd

/** The stepped five-unit block has one short stair facing the lane per
 * unit. Keep its windows and landings separate from the four rooms. */
function flatsFront(m:Model,b:Block,e:Edge){
  const {y,pitch,h}=b,w=e.width,split=3.283
  const x=b.doors.find(d=>d.wall===e)!.center
  for(const s of [-1,1]){
    const width=w/2-s*x-split/2,at=x+s*(split+width)/2
    windowBays(m,b,e,2,Skin.facade,cream,at,0,width)
    m.box(x+s*split*.5,y,.063,.174,h-y,.223,trim,Skin.render,.892,true)
  }
  m.wall(x,y,0,split,h-y,0xb8ab9b,Skin.smallSlip,split,h-y,.77)
  for(let j=1;j<b.floors;j++){
    m.wall(x,y+j*pitch+.272,.05,1.937,1.97,0x678086,Skin.glass,3,2)
    m.wall(x,y+j*pitch+1.73,.064,1.937,.063,trim)
    m.box(x,y+j*pitch+.147,.074,2.027,.127,.289,trim)
  }
}

// Only selected faces of No. 3 have balconies. The opposite rooms look
// across the lane through ordinary recessed windows. Keep end walls quiet.
function suitesFront(m:Model,b:Block,e:Edge){
  const {y,h,floors,pitch}=b,w=e.width
  const n=Math.round(w/3.44),step=w/n
  m.wall(0,y,0,w,h-y,cream,Skin.render,w,h-y,.82)
  const court=courtyard.local(e.frame.x,e.frame.z)[1]<0
  for(let i=0;i<n;i++){
    const x=step*(i+.5)-w/2
    const door=b.doors.find(d=>d.wall===e&&Math.abs(d.center-x)<step*.5+d.width*.5)
    const high=highestGround(b,e,x,step*.477)
    const balcony=court?i<n-1:i>0&&i<n-1
    let bottom=h
    for(let j=0;j<floors;j++){
      const a=y+pitch*j,project=balcony&&j>0
      if((!j&&door)||a+(project?.046:.725)<high+.131)continue
      const sill=a+(project?.08:.793)
      m.wall(x,sill,.019,step-.647,a+2.614-sill,0x657d83,Skin.glass,3,1)
      m.wall(x,a+2.086,.052,step-.622,.065,trim)
      if(!project){
        m.box(x,a+.722,.077,step-.519,.088,.17,trim)
        continue
      }
      bottom=Math.min(bottom,a)
      m.wall(x+.411,a+.046,.055,.086,2.549,trim)
      m.box(x,a-.104,.59,step,.174,1.233,parapet,Skin.render)
      m.box(x,a+.051,1.128,step,.402,.134,trim,Skin.render,.895,true)
      m.wall(x,a+.444,1.145,step,.747,rail,Skin.grille,12,1)
      m.box(x,a+1.139,1.147,step,.057,.077,metal)
      m.detail(()=>{
        m.box(x+.117,a+2.78,.063,.091,.345,.083,trim)
        m.wall(x-.733,a+.86,.077,step*.346,.059,aluminium)
        for(const s of [-1,1])m.wall(x+s*step*.224,a+.424,1.167,.041,.722,metal)
      })
    }
    if(bottom===h)continue
    const depth=i%2?.367:1.176
    m.box(x-step*.5,bottom,.5*depth-.012,.131,h-bottom,depth,cream,Skin.render,.886,true)
    if(i===n-2)m.box(x+step*.5,bottom,.59,.131,h-bottom,1.217,cream,Skin.render,.82,true)
    m.box(x,h-.294,.594,step,.291,1.276,trim,Skin.render)
  }
}

export function residenceWall(m:Model,b:Block,e:Edge){
  const {y,low,h,id}=b,{width:w,frame:f}=e
  const two=id===singles,three=id===suites
  const wall=three?0xe3dfd3:two?0xdbd8cb:0xe3decd
  const front=f.c>.9
  m.wall(0,low-1.47,0,w,y-low+1.47,0xa9a79d,Skin.ashlar,w,y-low+1.47,.696)
  if(id===flats&&b.doors.some(d=>d.wall===e))flatsFront(m,b,e)
  else if(three&&front&&w>30&&(w>60||b.doors.some(d=>d.wall===e)))suitesFront(m,b,e)
  else if(w<4.68||two&&w<5.21)m.wall(0,y,0,w,h-y,wall,Skin.render,w,h-y)
  else if(w<(three?21:two?8.26:16)){
    const s=w<6?1:1.546
    m.wall(0,y,0,w,h-y,wall,Skin.render,w,h-y,.81)
    if(two||w>6.63)windowBays(m,b,e,1,Skin.facade,0xcfcbbf,0,.02,s*1.78)
  }else{
    const n=Math.max(1,Math.round(w/(id===flats?4.472:3.382)))
    windowBays(m,b,e,n,Skin.facade,wall)
    if(w>22||id===flats){
      m.box(0,h-.242,.152,w,.214,.357,trim)
      m.detail(()=>{
        for(let j=1;j<b.floors;j++)
          m.box(0,y+j*b.pitch-.076,.062,w,.148,.187,two?0xbeb6a6:0xcfcdc2)
        for(let i=1;i<n;i+=two?3:2)m.box((i/n-.5)*w,y,.094,.125,h-y,.18,parapet)
      })
    }
  }
  m.wall(0,h,0,w,.51,wall,Skin.panel)
}

// The little flat stair roofs can be picked out independently of the
// longer parapets. Position them over each wing, including the two turns.
export function residenceRoof(m:Model,b:Block){
  const {id,frame:f,h}=b
  const head=(x:number,z:number,w:number,d:number,r:number)=>{
    m.box(x,.003,z,w,r,d,cream,Skin.render,.78,true)
    m.box(x,r,z,w+.27,.124,d+.281,id===suites?0xcac8ba:0x807f75,Skin.membrane)
    m.detail(()=>m.wall(x,r-.958,z+d/2+.025,w*.476,.733,metal,Skin.louver))
  }
  m.at(f.x,h+.074,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    if(id===flats){
      for(const [x,z] of [[-35.72,-7.719],[-17.51,-2.393],[.372,3.298],[18.38,7.536],[36.27,2.102]])
        head(x,z,3.243,5.089,1.913)
    }else if(id===singles){
      head(2.646,-5.712,5.83,8.685,2.84)
      m.detail(()=>{
        for(const [a,c] of [[-28.8,-7.9],[8,-1.61]]){
          for(let i=0;i<4;i++)for(let j=0;j<3;j++)
            m.box(a+2.238+i*4.938,.075,c+j*4.09,3.641,.309,.552,0xacada1,Skin.metal)
        }
      })
    }else{
      head(-32.91,26.13,6.357,7.25,2.983)
      head(41.524,18.633,6.87,7.807,2.326)
      head(5.324,-26.661,5.623,6.442,3.23)
      head(42.178,-22.62,6.431,6.685,3.117)
      // A grid of lighter panels on the two parallel roofs. The short
      // eastern bay of the south range is much narrower than its neighbour.
      for(const [x,z,w,d,n,k] of [[-28.06,21.563,69.13,15.94,11,3],[30.757,17.985,45.617,8.811,7,2],
        [-7.41,-21.769,31.821,16.264,5,3],[35.961,-17.891,51.727,15.063,8,3]]){
        for(let i=0;i<n;i++)for(let j=0;j<k;j++){
          const u=x+w*((i+.5)/n-.5),v=z+d*((j+.5)/k-.5)
          m.box(u,.004,v,w/n-.103,.078,d/k-.114,(i+j)%2?0xc8c6b8:0xc4c1b6,Skin.panel,.88,true)
        }
      }
    }
  })
}

export function residenceApproach(m:Model,b:Block){
  const paths=b.id===flats?[9.63,15.047,18.212,19.375,8.54]:[6.723]
  b.doors.forEach(({center,wall},i)=>{
    const point=(u:number,v:number)=>wall.frame.world(center+u,v)
    const d=paths[i]
    pave(m,b.relief,[point(-1.312,2.31),point(-1.312,d),point(1.312,d),point(1.312,2.31)],
      .051,0xbab5a5,Skin.paving)
  })
}
