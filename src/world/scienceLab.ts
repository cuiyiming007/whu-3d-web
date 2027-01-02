import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { science, labFurniture } from './sciencePlan.ts'
import { cement, cloudEnd, limestone, weathered } from './heritage.ts'
import { condenser } from './campusFittings.ts'
import { periodRoof } from './heritageRoof.ts'
import { moulding, panel } from './stoneRelief.ts'
import { type V2, type V3 } from './math.ts'

const wall=0xd1c6b4,pier=0xc5b9a6,stone=0xb8aa99,red=0x70352e,shade=0x584737
const glass=0x50616a,slate=0x3d4348
const w=science.last-science.first,d=science.side-science.wall
const mid=(science.first+science.last)/2,step=2.128,finish=6.113

function labWindow(m:Model,x:number,opened:boolean,bright:boolean,frame:number) {
  const width=1.113
  m.at(x,0,-.236,0,()=>{
    m.wall(0,1.206,-.084,width+.108,4.059,shade)
    m.wall(0,1.242,-.041,width,3.976,frame)
    const h=1.261
    for(let j=0;j<3;j++){
      const y=1.287+1.301*j
      const back=frame===red
      m.wall(0,y,-.025,width-.147,h-.082,bright?0x738089:glass,Skin.glass,back?3:2,back?3:4,.748)
      m.box(0,y+h-.076,0,width,.112,.088,frame)
      if(!back)m.wall(0,y,.043,.041,h,frame)
    }
    m.box(0,1.12,.095,width+.22,.117,.362,stone,Skin.granite)
    m.detail(()=>{
      for(const s of sides){
        m.box(s*.517,1.226,.005,.088,3.997,.113,frame)
        if(frame===red)m.wall(s*.159,1.227,.019,.027,3.982,frame)
        m.box(s*.603,1.194,.091,.095,4.079,.279,wall,Skin.render)
      }
      if(!opened)return
      // Only the lowest sash opens out into the court.
      m.at(-.485,1.299,.031,-1.533,()=>{
        m.box(.34,0,0,.681,.048,.052,red)
        m.box(.34,1.185,0,.681,.06,.052,red)
        m.box(.671,.032,0,.061,1.174,.069,red)
        for(const y of [.411,.797])m.box(.338,y,0,.647,.036,.045,red)
        m.box(.329,.013,0,.034,1.178,.043,red)
        m.wall(.343,.046,-.012,.626,1.143,0x505961,Skin.glass,2,3,.747)
      })
    })
  })
}

function labEnd(m:Model,x:number){
  // Battered end walls. Two narrow shafts flank the red door, each
  // divided into a top and bottom sash by a recessed stone panel.
  const half=d/2
  const face=(a:number,b:number)=>{
    const p=(u:number,y:number):V3=>[u,y,.131-.557*y/finish]
    m.quad(p(a,1.012),p(b,1.012),p(b,finish),p(a,finish),wall,Skin.washed,b-a,1,.851)
  }
  m.box(0,.025,-.619,d-.056,finish,.288,0x8b806f,Skin.render)
  m.wall(0,1,-.44,d,finish-1,pier,Skin.washed,d,1)
  for(const s of sides){
    const u=s*3.362
    face(s<0?-half:u+.486,s<0?u-.486:half)
    face(s<0?u+.486:x+1.128,s<0?x-1.128:u-.486)
    m.wall(u,1.114,-.418,.891,4.231,shade)
    m.wall(u,1.239,-.399,.707,4.054,red)
    for(const y of [1.364,3.936])m.wall(u,y,-.373,.59,1.327,glass,Skin.glass,2,3,.615)
    m.box(u,2.695,-.312,.794,1.18,.276,stone,Skin.render)
    m.box(u,5.311,-.347,1.014,.799,.151,pier,Skin.washed)
    for(const a of sides)m.box(u+a*.415,1.019,-.285,.092,4.663,.387,pier,Skin.render)
    m.detail(()=>{
      // Stepped branch and paired leaves cast in the spandrel of the slit.
      m.wall(u,2.749,-.17,.618,1.09,0x857762,Skin.granite)
      for(const s of sides)for(let i=0;i<3;i++){
        const leaf:V2[]=[[.002,.012],[.066,.191],[.247,.362],[.269,.274],[.204,.153],[.175,.207],[.102,.114],[.121,.099]]
        const y=2.818+.267*i
        panel(m,leaf.map(([x,a])=>[u+s*x,y+a]),-.171,-.125,stone,weathered)
        moulding(m,[[u,y],[u+.136*s,y+.174],[u+.22*s,y+.245]],-.121,.017,.027,limestone,stone)
      }
      for(const k of sides)m.box(u+.328*k,2.703,-.14,.065,1.171,.065,stone)
      for(const y of [2.665,3.889])m.box(u,y,-.199,.839,.097,.128,limestone)
    })
    const a=s<0?-half:x+1.114,b=s<0?x-1.114:half
    m.box((a+b)*.5,-.063,-.252,b-a,1.171,.602,stone,Skin.render)
    m.box((a+b)*.5,1.017,-.156,b-a,.084,.508,cement)
  }
  m.at(x,0,0,0,()=>{
    m.box(0,3.223,-.283,2.305,finish-3.22,.319,wall,Skin.washed,.938)
    m.wall(0,.075,-.312,2.092,3.037,0x3b322e)
    m.box(0,3.091,-.139,2.154,.215,.282,pier,Skin.render)
    for(const s of sides){
      m.box(s*1.007,.08,-.197,.191,3.161,.441,cement,Skin.render)
      m.box(s*.45,.086,-.279,.89,2.953,.084,red)
      m.detail(()=>{
        m.wall(s*.455,.252,-.223,.632,2.576,0x793a30)
        m.box(s*.087,1.098,-.196,.033,.223,.061,0xbd9554)
      })
    }
    m.box(0,.016,-.144,2.162,.084,.431,stone,Skin.granite)
    m.box(0,3.241,-.057,.652,.267,.084,0x87372a)
  })
  for(const s of sides)m.at(s*(half-.665),6.444,-.599,s>0?Math.PI:0,()=>cloudEnd(m))
}

function longSide(m:Model,inner:number,back:boolean){
  // The tall row stops short of the wide return facing the auditorium.
  const dw=.5*(w-step*12),t=inner*(-1.209)
  m.box(0,-.713,-.516,w,finish+.792,.423,0x968876,Skin.render,.815,true)
  m.box(0,.055,-.145,w,1.092,.469,stone,Skin.render,.818)
  m.box(0,1.084,-.139,w,.088,.473,cement)
  m.box(0,5.197,-.182,w,finish-5.192,.352,wall,Skin.render)
  for(const s of sides){
    const a=dw-s*t
    const x=s*(w*.5-a*.5)
    m.wall(x,1.111,.002,a,finish-1.073,wall,Skin.washed,a,1,.918)
    // Narrow inclined quoin where the projecting short face returns.
    const end=s*(w*.5-.47)
    const q=(y:number,k:number):V3=>[end+(.51-.494*y/finish)*s+k,y,.226-.123*y/finish]
    m.quad(q(.955,-.193),q(.955,.193),q(finish-.094,.193),q(finish-.094,-.193),pier,Skin.washed,.386,1,.848)
    m.box(s*(w*.5-.989),-.064,.074,1.836,.282,.246,cement)
  }
  line(12,11*step,(x,i)=>{
    const u=x+t
    labWindow(m,u,back&&(inner<0||i%3===1||i===6),i%5===1,back?red:slate)
    for(const s of sides)m.box(u+s*.845,1.134,-.113,.517,4.105,.237,wall,Skin.render)
  })
  line(13,12*step,x=>{
    m.box(x+t,1.141,.067,.201,4.479,.328,pier,Skin.render,.937)
    m.detail(()=>m.box(x+t,1.123,.054,.232,.147,.423,limestone))
  })
}

function clerestory(m:Model,s:number){
  const width=w-5.162,depth=d-1.757
  m.at(s*1.298,6.378,0,0,()=>{
    m.box(0,-.062,0,width-.286,2.511,depth-.286,limestone,Skin.render)
    facade(m,width,depth,(span,i)=>{
      // Recessed frames sit in groups of three. The courtyard face and
      // the end facing the porch have retained their red paint.
      const n=i%2?3:12,grid=(span-(i%2?1.391:.977))/n
      const trim=i===2||i===(s>0?3:1)?red:slate
      line(n,grid*(n-1),x=>{
        const pitch=(grid-.239)/3
        m.wall(x,.129,-.121,grid-.097,1.673,shade)
        line(3,pitch*2,u=>{
          m.wall(x+u,.158,-.088,pitch-.014,1.631,trim)
          m.wall(x+u,.203,-.069,pitch-.098,1.548,glass,Skin.glass,2,5,.728)
          m.detail(()=>{
            m.wall(x+u,.183,-.052,.024,1.588,trim)
            m.wall(x+u,.836,-.048,pitch-.07,.034,trim)
          })
        })
        m.box(x-grid*.5,.105,-.058,.21,1.728,.219,pier,Skin.render)
        m.box(x,.098,-.063,grid-.133,.054,.263,limestone)
      })
      const jamb=i%2?.689:.487
      for(const t of sides)m.box(t*(span-jamb)/2,.066,-.075,jamb,1.746,.152,pier,Skin.washed)
      m.box(0,-.015,-.07,span+.015,.161,.215,stone,Skin.granite)
      m.box(0,1.779,-.015,span+.067,.728,.286,0x998770,Skin.washed)
      m.detail(()=>{
        const w=grid/3
        line(n*3,span-w-.279,x=>{
          const plate:V2[]=[[-1,-.63],[-.747,-.99],[.747,-.99],[1,-.63],[1,.63],[.747,.99],[-.747,.99],[-1,.63]]
          panel(m,plate.map(([a,b])=>[x+a*(w-.055)*.5,2.017+.191*b]),.126,.168,pier,weathered)
        })
        m.box(0,1.792,.133,span+.138,.064,.091,limestone)
      })
    })
    m.at(0,2.496,0,0,()=>periodRoof(m,width+2.667,depth+2.832,2.534,
      {hip:true,lift:.568,figures:'saddle',color:0x2c7775}))
  })
}

function seats(m:Model,s:number) {
  for(const [dx,z,length,style] of labFurniture){
    const x=s*(dx-mid)
    m.at(x,0,z-(science.wall+science.side)/2,z<0?Math.PI:0,()=>{
      if(style==='ac'){
        condenser(m,0,.196,1)
        m.box(0,.087,.278,1.039,.119,.492,cement)
        return
      }
      const height=style==='wood'?.498:.82
      m.box(0,.069,.27,length,height,.531,0x8c5e38,Skin.render)
      m.detail(()=>{
        line(style==='wood'?7:11,height-.025,y=>m.box(0,height*.5+.056+y,.541,length+.031,.042,.076,0xbe8147))
        for(let j=0;j<6;j++)m.box(0,height+.077,.052+.091*j,length+.024,.042,.057,0xc79358)
        for(const t of sides)m.box(t*(length*.5-.044),.068,.263,.018,height+.031,.577,0x795134)
      })
    })
  }
}

/** One of the two original low laboratories, between the raised terrace
 * and the sunken garden. The higher roof is set away from the hall. */
export function earlyLab(m:Model,s:number) {
  m.platform(0,-1.327,0,w-.957,7.511,d-.738,wall,Skin.render,stone,Skin.granite,.843)
  m.box(0,-.611,0,w-.397,.756,d-.267,stone,Skin.ashlar)
  facade(m,w,d,(_,i)=>{
    if(i%2)labEnd(m,(i===1?1:-1)*(science.wall+science.side)*.5)
    else longSide(m,(i===2?1:-1)*s,i===2)
  })
  m.box(0,5.996,0,w+.047,.194,d+.082,stone,Skin.render)
  m.box(0,6.163,0,w+.175,.118,d+.16,limestone)
  m.box(0,6.258,0,w+.069,.211,d+.079,pier,Skin.granite)
  m.slab(0,6.482,0,w-.479,d-.477,0x978977,Skin.paving)
  for(const t of sides){
    m.box((w*.5-.16)*t,6.431,0,.279,.153,d+.083,limestone)
    m.box(0,6.44,(d*.5-.163)*t,w,.142,.271,limestone)
  }
  clerestory(m,s)
  seats(m,s)
}
