import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { backLanding, canteen, east, eastPosts, stall, highDoor, highRise, run, side, sideFloor, stairs, stairRun, stairX } from './diningPlan.ts'

const dark=0x303334,steel=0xb9b9b4,panel=0xe3e3dd,tread=0xada798,blue=0x224c76

function upperSteps(m:Model) {
  const lower=highDoor-7*highRise
  for(let j=0;j<7;j++){
    const length=backLanding+east+run*(6-j)
    m.box(canteen,lower+j*highRise-.045,east-length/2,10.363,highRise+.045,length,tread,Skin.granite)
  }
  for(const x of [canteen-5.347,stairX+.159]){
    const a=backLanding+6*run
    for(const s of sides){
      const u=x+s*.149
      m.quad([u,lower,-a],[u,lower,-backLanding],[u,highDoor+.102,-backLanding],[u,lower+.197,-a],tread)
    }
    m.quad([x-.149,lower+.197,-a],[x+.149,lower+.197,-a],[x+.149,highDoor+.102,-backLanding],
      [x-.149,highDoor+.102,-backLanding],panel)
    m.box(x,lower-.072,-a,.293,.271,.037,tread)
  }
  m.box(canteen-5.347,lower-.053,(east-backLanding)/2,.298,highDoor+.156-lower,backLanding+east,panel)
  // The side flight at the left goes up again parallel to this wall.
  const top=stairX+stairRun*stairs,z=-23.001
  for(let i=0;i<stairs;i++){
    const x=stairX+(i+.5)*stairRun
    m.box(x,lower-.043,-21.718,stairRun+.002,sideFloor(x)-lower+.043,2.468,tread,Skin.granite)
  }
  m.box((side+top)/2,lower-.051,-21.718,side-top,sideFloor(side)-lower+.051,2.469,tread)
  const start=sideFloor(stairX),end=sideFloor(side)
  const p=(u:number,y:number,d:number):V3=>[u,y,z+d]
  m.box((top+side)/2,lower-.113,z,side-top,end-lower+.841,.21,panel,Skin.render)
  for(const d of [-.105,.105]){
    m.quad(p(stairX,lower-.071,d),p(top,lower-.071,d),p(top,end+.723,d),p(stairX,start+.421,d),panel,Skin.render)
  }
  m.quad(p(stairX,lower-.071,-.105),p(stairX,lower-.071,.105),p(stairX,start+.421,.105),
    p(stairX,start+.421,-.105),panel)
  m.quad(p(stairX,start+.421,.105),p(top,end+.723,.105),p(top,end+.723,-.105),p(stairX,start+.421,-.105),panel)
  m.beam(p(stairX,start+.427,0),p(top,end+.738,0),.081,0x917963,5)
}

const hall=3.513,depth=2.61,eaves=4.815,ridge=5.117,rake=5.136

function canopy(m:Model){
  m.box(0,hall,depth/2,rake*2,eaves-hall,depth,panel)
  m.wall(0,hall+.169,depth+.004,rake*2,1.011,0xe3e4df,Skin.panel,14,1)
  // The gold letters follow a horizontal line below the shallow gable.
  for(const s of sides){
    const x=s*rake
    m.tri([0,eaves,depth],[0,ridge,depth],[x,eaves,depth],0xe7d8b9)
    m.quad([0,ridge,depth],[x,eaves,depth],[x,eaves,0],[0,ridge,0],steel,Skin.metal,5.13,depth)
    m.beam([x,eaves,depth],[0,ridge,depth],.044,0x71726c,5)
  }
  m.box(0,hall,depth,2*rake,.047,.055,steel)
  m.slab(0,hall-.011,depth/2,2*rake,depth,0xdfded6,Skin.panel)
  m.detail(()=>{
    line(15,9.59,x=>m.wall(x,hall,depth+.01,.012,eaves-hall,steel))
    for(const y of [hall+.176,eaves-.112])m.wall(0,y,depth+.012,2*rake,.016,steel)
    for(const u of [-4.68,-3.637,-2.596,-1.557,1.557,2.596,3.637,4.68])
      m.column(u,hall-.041,2.219,.044,.052,0x95968f,7)
  })
  line(4,5.466,(x,j)=>{
    m.label(x+.021,hall+.568,depth+.056,.774,.861,'桂园食堂'[j],'#68563c','transparent')
    m.label(x,hall+.602,depth+.098,.774,.861,'桂园食堂'[j],'#dfbb71','transparent')
  })
}

function counter(m:Model){
  const l=canteen-stall[1],r=canteen-stall[0],w=r-l,x=(r+l)*.5
  m.box(x,-1.362,.487,w,4.744,1.056,0x414845)
  m.box(x-.143,3.375,1.237,w+.286,1.524,2.521,panel,Skin.panel)
  m.wall(x,3.562,2.516,w,1.024,0xdddeda,Skin.panel,8,1)
  m.box(x-.143,4.887,1.234,w+.298,.094,2.582,0x8e8c7e)
  for(const u of [5.633,8.127,10.975]){
    m.box(u,-1.266,.557,.511,4.691,1.184,panel,Skin.ceramic)
    m.box(u,-1.277,.555,.524,1.262,1.223,dark,Skin.granite)
  }
  for(const [u,b] of [[6.88,1.974],[9.552,2.297]]){
    m.wall(u,2.561,1.038,b,.775,0x3e6477,Skin.glass)
    m.box(u,2.477,1.062,b,.111,.107,steel)
    m.wall(u,-.317,1.03,b,2.788,0x364343,Skin.glass)
  }
  m.detail(()=>{
    const packages=[0xa95446,0xe7c784,0x628468,0xb79255,0x526d75,0x91614d]
    for(let j=0;j<5;j++){
      const y=.207+j*.413
      m.box(6.88,y,1.083,1.961,.054,.117,steel)
      line(8,1.657,(u,i)=>{
        const x=6.88+u,h=.211+.041*((i+2*j)%4),tint=packages[(i*5+j*7+(i*j)%5)%6]
        if(j===4)m.column(x,y+.047,1.153,.073,h,tint,7,.102)
        else m.box(x,y+.036,1.113,.187,h,.157,tint)
        m.wall(x,y+.078+h/3,1.254,.125,.054,0xd8cca2)
      })
    }
    m.box(6.88,-.353,1.118,1.908,.533,.165,0x883d34)
    for(const s of sides){
      m.box(9.552+s*.571,-.984,1.08,1.123,3.444,.05,0x466265,Skin.glass)
      m.box(9.552+s*.554,1.724,1.115,1.118,.069,.055,steel)
      m.box(9.552+s*.018,-.976,1.133,.041,3.441,.08,steel)
      m.box(9.552+s*.11,-.176,1.206,.046,.853,.075,steel)
    }
  })
}

export function diningUpper(m:Model){
  upperSteps(m)
  m.at(canteen,highDoor,east,Math.PI,()=>{
    canopy(m)
    counter(m)
    m.box(0,0,.165,9.625,hall-.012,.351,panel,Skin.panel)
    for(const x of eastPosts){
      m.box(x,0,.533,.611,hall,1.104,panel,Skin.ceramic)
      m.box(x,0,.54,.658,.59,1.143,dark,Skin.granite)
      m.box(x,2.946,.54,.621,.558,1.107,0xddd6c5)
      m.detail(()=>{
        line(4,.346,u=>m.box(x+u,2.955,1.133,.085,.532,.089,0xf3ede1))
        for(const s of sides)m.box(x+s*.111,.608,1.089,.009,2.327,.012,steel)
      })
    }
    for(const s of [-1,0,1]){
      const x=3.215*s,w=s===0?3.026:1.196,n=s?2:4
      m.box(x,0,.362,w+.087,3.129,.073,dark)
      m.wall(x,.048,.403,w,2.304,0x405159,Skin.glass,n,1,.812)
      const sign=s<0?'入口':s>0?'出口':'食堂入口'
      m.box(x,2.292,.415,w+.033,.794,.046,steel)
      m.label(x,2.681,.453,w-.017,.736,sign,'#e9e8d7','#21477a')
      for(let i=0;i<=n;i++){
        const u=x+(i/n-.5)*w
        m.box(u,0,.43,.041,2.343,.069,steel)
        if(i%2===1)for(const v of sides)m.box(u+.107*v,.693,.511,.033,.809,.064,steel)
      }
      m.detail(()=>{
        m.box(x,.008,.447,w,.097,.065,steel)
        line(n*4,w-.087,u=>m.wall(x+u,.097,.456,.014,2.154,0x758389))
      })
    }
    for(const s of sides){
      m.box(s*1.822,1.624,1.107,.392,.273,.062,0x295745)
      m.detail(()=>line(2,.092,y=>m.wall(s*1.822,1.747+y,1.144,.261,.024,0xf6eac7)))
    }
    m.box(-5.812,1.73,.114,.991,1.367,.069,0x437a8d)
    m.box(-6.846,2.467,.114,.756,1.549,.065,blue)
  })
}
