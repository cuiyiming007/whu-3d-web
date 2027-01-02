import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { shade } from './math.ts'
import { annex } from './lionPlan.ts'
import { cement, limestone } from './heritage.ts'
import { lawTower, towerBand } from './lawTower.ts'
import { doubleUnit } from './hallFittings.ts'
import { wingBay } from './lawGallery.ts'
import { tiledSlope } from './heritageRoof.ts'
import { scroll } from './sisterRoof.ts'

const ash=0xb1a08e,plaster=0xe2c18b,iron=0x60594d
const bottom=1.919,low=4.091,high=6.708,head=8.019
const tw=annex.tower/2

function pilaster(m:Model,x:number) {
  const w=annex.tower
  m.box(x,-.387,.121,w+.16,.93,.531,ash,Skin.ashlar)
  m.box(x,.536,.108,w+.019,.317,.383,ash,Skin.granite)
  m.box(x,.831,.135,w+.167,.938,.551,cement,Skin.granite)
  m.box(x,1.759,.098,w,6.186,.379,ash,Skin.granite,.889)
  m.box(x,7.929,.143,w+.122,.178,.495,cement)
  m.box(x,8.093,.16,w+.259,.452,.663,ash,Skin.granite)
  m.detail(()=>{
    m.box(x,.522,.209,w+.074,.076,.395,cement)
    m.box(x,1.745,.149,w+.213,.068,.526,limestone)
    m.box(x,8.064,.24,w+.171,.055,.387,0x837566)
    const pitch=.563
    for(let j=0;j<11;j++){
      const y=1.789+j*pitch
      m.wall(x,y,.294,w,.016,0x74685d)
      const n=j%2?2:3
      line(n,(n-1)*w/3,u=>m.wall(x+u,y,.297,.016,pitch,0x7d7062))
    }
  })
  towerBand(m,x)
}

// Nine deep reveals low on each side. Only numbers 2, 5 and 8
// continue up past the grey inset panel to the narrow upper windows.
function sideWall(m:Model,w:number,north:boolean){
  const edge=north?.648:.536
  const count=north?2:9,run=w-2*edge,bay=run/(count-1)
  const face=(a:number,b:number,y:number,h:number)=>{
    if(b<=a)return
    // Use a single height for the wash across the whole elevation.
    // Restarting it beside each window makes visible rectangular seams.
    m.box((a+b)/2,y,-.078,b-a,h,.208,0xa98b68,Skin.render)
    const k=m.index()
    for(const [u,v] of [[a,y],[b,y],[b,y+h],[a,y+h]]){
      const t=(v-bottom)/(8.773-bottom)
      m.vertex([u,v,.031],[0,0,1],shade(plaster,.888+.112*t),Skin.washed,u,t)
    }
    m.face(k,k+1,k+2)
    m.face(k,k+2,k+3)
  }
  m.box(0,-.36,-.061,w,2.279,.201,0xc9ac7c,Skin.washed,.737)
  m.box(0,.441,.041,w,.287,.209,0xa69883,Skin.ashlar)
  m.box(0,1.326,.05,w,.435,.221,0xb7a17e,Skin.granite)
  const slit=(x:number,y:number,h:number,louver:boolean)=>{
    const frame=y+h-(louver?.605:.122)
    m.wall(x,y,-.139,.511,h,0x403a32)
    m.wall(x,y+.051,-.115,.423,frame-y-.07,0x59646a,Skin.glass,1,1,.674)
    m.detail(()=>{
      m.box(x,y-.019,-.044,.547,.034,.227,0x897c68)
      for(const s of sides)m.box(x+s*.204,y,-.079,.032,h,.048,iron)
      if(louver){
        m.wall(x,frame,-.103,.389,.542,0x514f49,Skin.render)
        for(const a of [frame-.083,frame+.018,frame+.523])m.box(x,a,-.041,.425,.029,.065,iron)
      }
      line(4,.319,u=>m.wall(x+u,y+.05,-.023,.016,frame-y-.107,0x837b6b))
      for(const a of [y+.117,frame-.19])m.wall(x,a,-.014,.397,.022,0x938d7c)
    })
  }
  line(count,run,(x,j)=>{
    const upper=north||j%3===1
    const a=j===0?-w/2:x-bay/2,b=j===count-1?w/2:x+bay/2
    const top=upper?head:low
    face(a,x-.249,bottom,top-bottom)
    face(x+.249,b,bottom,top-bottom)
    face(a,b,top,8.773-top)
    slit(x,bottom,low-bottom,!north)
    if(upper){
      m.box(x,low,-.072,.494,high-low,.155,0x9d9c96,Skin.render)
      slit(x,high,head-high,false)
    }
  })
}

function fittings(m:Model,east:boolean){
  const s=east?1:-1
  const a=east?-2.808:2.719,b=east?.771:-4.246
  for(const x of [a,b])doubleUnit(m,x,4.458)
  doubleUnit(m,east?3.151:-2.373,.688)
  for(const x of [-2.638,-1.079])m.box(s*x,6.843,.063,.077,.542,.076,0x74593f)
  line(3,6.967,x=>m.wall(x,4.178,.039,.076,.24,0x694d39))
  const wire=east
    ?[[b+.484,4.928],[1.978,4.821],[2.826,4.758],[3.651,4.936],[4.051,5.353],[4.339,5.998]]
    :[[-4.848,5.312],[-4.652,4.926],[-3.849,4.677],[-3.113,4.788]]
  for(let i=1;i<wire.length;i++){
    const [x,y]=wire[i-1],[u,v]=wire[i]
    m.beam([x*s,y,.119],[u*s,v,.119],.021,0x514834,5)
  }
  if(east){
    m.beam([-4.926,5.548,.136],[-4.271,4.923,.129],.021,0x514834,5)
    m.beam([-4.271,4.923,.129],[-2.968,4.661,.125],.021,0x514834,5)
  }
  for(const x of [-2.774,1.131,3.872])m.box(s*x,4.066,.042,.12,.173,.064,0x705940)
}

// The side rooms have one continuous low roof with three casements
// below it. It meets a taller chamfered tower at the end of each run.
function gallery(m:Model,span:number,i:number){
  const north=i===2
  sideWall(m,span,north)
  m.box(0,8.667,.051,span,.174,.246,0xb7a48a,Skin.granite)
  line(3,span*2/3,(x,j)=>wingBay(m,x,span/3-.322,!north&&(i===1?j!==0:j!==2)))
  line(4,span,x=>{
    m.column(x,8.784,.078,.198,1.817,0xd2b98a,14,.179,Skin.render)
    m.detail(()=>m.column(x,10.472,.078,.193,.112,0xc6a772,14,.268,Skin.granite))
  })
  m.box(0,10.556,.045,span,.207,.374,0xbe9b69,Skin.render)
  const half=span/2+.291
  m.at(0,10.784,0,0,()=>tiledSlope(m,(t,u)=>[u*half,.775*t,(1-t)*1.073-.222],
    [0,.22,.54,1],0x397d81,9,0x9e835b,false,'carved'))
  m.box(0,11.269,-.206,span,.404,.25,cement,Skin.ashlar)
  m.detail(()=>{
    m.box(0,11.645,-.206,span,.067,.271,0xccbca6)
    for(const s of sides)for(const j of [0,1])
      scroll(m,(span/2-.695-.311*j)*s,11.559,-.046,.302,s*(j?-1:1))
    line(9,span-.877,x=>m.wall(x,10.661,.241,.132,.071,0x5e4834))
    if(!north)fittings(m,i===1)
  })
}

export function lawWing(m:Model){
  const {width:w,depth:d,tower}=annex
  // Set the backing wall behind the reveals. The two rear corners of
  // the flat roof stop short of the sloping tower shoulders.
  m.box(0,-1.43,.102,w-.36,9.963,d-.204,plaster,Skin.render,.841,true)
  for(const [width,z,depth] of [[w,tw,d-tower],[w-2*tower,tw-d/2,tower]]){
    m.box(0,8.528,z,width,2.663,depth,plaster,Skin.render)
    m.box(0,11.173,z,width,.316,depth,0x676d70,Skin.membrane)
  }
  for(const s of sides)m.at(s*(w/2-tw),0,tw-d/2,0,()=>lawTower(m,s))
  facade(m,w,d,(width,i)=>{
    if(i===0)return
    const north=i===2
    for(const sign of north?sides:[i===1?1:-1])pilaster(m,sign*(width/2-tw))
    const span=width-(north?2:1)*tower
    m.at(north?0:i===1?-tw:tw,0,0,0,()=>gallery(m,span,i))
  })
}
