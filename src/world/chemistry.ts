import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type Context, wing } from './collegeParts.ts'
import { officeWindow, coolingUnits } from './campusFittings.ts'
import { tileApron } from './campusEaves.ts'
import { tiledRim } from './tiledRim.ts'
import { auditorium } from './chemistryHall.ts'
import { westEntry } from './chemistryWest.ts'
import { labSide, lantern } from './chemistryLab.ts'
import { chemistrySign } from './chemistrySign.ts'
import { eastBalconies, westWindows } from './chemistryWindows.ts'
import { eastEntry } from './chemistryEast.ts'
import { east, landing, road, west, pitch, firstPier, fronts, westTop, balcony, bayHeight } from './chemistryPlan.ts'

const stone=0xd4cfc1,wall=0xccc8bd,tile=0x26626b
const tan=0xb9b2a5,bar=0x76766f,glass=0x476069

/** Glazed strips below louvered screens and walkable service terraces. */
function roof(m:Model,x:number,z:number,w:number,d:number,h:number,depth:number) {
  const a=w/2-depth+.912,b=d/2-depth+.912
  m.at(x,0,z,0,()=>tiledRim(m,[[-a,b],[a,b],[a,-b],[-a,-b]],
    h,depth,depth*.483,0,tile,stone,0x747576,true))
}

function machinery(m:Model,width:number,depth:number,n:number) {
  line(n,width-1.143,(u,i)=>{
    for(const s of sides){
      const v=s*(depth*.302)
      m.box(u,.041,v,1.769,.965,depth*.392,0x989781,Skin.grille,.704)
      m.box(u,.944,v,1.815,.167,depth*.391,0xbcb8ae)
      m.detail(()=>{
        m.column(u,1.09,v,.752,.149,0x646962,8)
        if(i%3===1)m.box(u,1.336,v,.413,.462,depth*.567,0xaca69b)
      })
    }
    m.box(u+.887,1.626,0,.613,.351,depth+.132,0xbebbb3)
    m.box(u+.882,0,0,.377,1.653,.342,0xa9a69f)
  })
  m.box(0,.082,0,width,1.302,.763,0x807d77)
  m.box(0,1.223,0,width,.173,.836,0xa9a79e)
}

function groupedWindows(m:Model,l:number,n:number,y:number,p:number,h:number,end=false){
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*p
    m.at(x,y,.012,0,()=>{
      const w=p-.928
      officeWindow(m,0,.912,end?w:w-.284,h-1.476,3,glass,0xc5c6bd)
      m.box(0,-.042,.247,p+.043,.166,.947,0xb2ada4)
      m.box(-p/2,0,.098,.589,h,.786,stone,Skin.slip)
      m.detail(()=>{
        const metal=0x817a6e
        if((i+Math.round(y))%4!==2){
          const k=(i%2?-1:1)*(w/2-.672)
          m.box(k,.111,.462,1.161,.721,.63,0xbebbb0)
          m.wall(k,.134,.789,1.084,.681,0xe6e4da,Skin.compressor)
        }
        m.box(0,.864,.803,p-.531,.049,.048,metal)
        for(let j=0;j<4;j++)m.wall(0,.149+j*.183,.827,p-.56,.032,bar)
        m.box(.141,.024,.814,.038,.844,.047,bar)
      })
    })
  }
  m.box(l+p*n,y,.116,.59,h,.813,stone,Skin.slip)
}

/** From the west the pale hip reads as one roof. The court side has an
 * exposed mechanical deck, a flat gallery and a narrow corrugated shelter. */
function westRoof(m:Model,w:number,center:number) {
  const a=w/2-5.219,b=3.681,y=westTop,cap=y+3.109
  m.at(center,0,-43.505,0,()=>{
    tiledRim(m,[[a,b],[a,-b],[-a,-b],[-a,b]],y,6.437,3.109,0,tile,stone,0x747576,true,{open:true})
    m.box(0,y-.131,2.781,w-.176,.197,12.931,0x858380,Skin.paving)
    m.at(0,y+.075,.842,0,()=>machinery(m,w-11.937,7.213,14))
    m.box(0,cap-.387,7.514,2*a,.362,3.47,0x777670,Skin.paving)
    m.box(0,cap-.568,5.88,2*a,.448,.312,0xc4bdaa)
    m.box(0,cap-.657,9.043,2*a,.68,.242,0xb6b1a7)
    line(13,2*a-.316,x=>m.box(x,y,5.897,.312,2.93,.33,stone))
    for(const s of sides){
      m.box(s*(a-2.304),y,4.846,4.684,2.871,7.28,stone,Skin.slip)
      m.box(s*(a-2.304),cap-.279,4.847,4.918,.239,7.353,0x797872)
      m.wall(s*(a-2.304),y+.268,8.504,1.55,1.677,glass,Skin.curtain,2,2)
    }
    const l=-13.297,r=3.381
    m.quad([l,cap+.178,1.624],[r,cap+.178,1.624],[r,cap+.403,5.472],
      [l,cap+.403,5.472],0x307eb8,Skin.sheet,62,1)
    for(let i=0;i<6;i++){
      const x=l+.244+(r-l-.488)*i/5
      m.box(x,y,5.381,.102,3.517,.102,0x7e817a)
      m.beam([x,cap-.641,5.38],[x,cap+.162,1.782],.069,0x8c8986,4)
    }
  })
}

function westWing(m:Model){
  const a=firstPier-4*pitch,w=14*pitch,y=westTop
  const center=west.x-a-w/2
  m.at(west.x,0,west.z,Math.PI,()=>{
    m.box(a+w/2,road-.986,-9.156,w,y-road+.943,18.303,wall,Skin.slip)
    for(const [l,count] of [[a,4],[fronts[3],4]]){
      const u=l+count*pitch/2
      m.wall(u,road-.209,.035,count*pitch,4.64,0x918f84,Skin.ashlar)
      line(count,(count-1)*pitch,x=>m.wall(u+x,road+.711,.058,pitch-.872,2.803,glass,Skin.curtain,3,2))
    }
    for(const h of [landing,landing+bayHeight])westWindows(m,fronts[3],4,pitch,h,bayHeight)
    // The two-storey glazed portal, two rows of recessed windows, then a
    // continuous service balcony with a lower band of clerestory windows.
    for(let i=2;i>=0;i--)westWindows(m,a,14,pitch,balcony-bayHeight*i,bayHeight,!i)
    m.box(a+w/2,y-.732,.146,w+.639,.636,1.408,stone,Skin.slip)
    // Downpipes cover alternate mullions. Above the ties they return
    // to the face of the narrower clerestory.
    for(const k of [-2,1,3,5,8,9]){
      const x=firstPier+k*pitch-.288
      m.column(x,k>6?landing:9.328,.729,.057,(k>6?balcony-landing:balcony-9.328),0xb4b2a4,6)
      m.column(x,balcony,.513,.052,y-balcony-.359,0xc3c2b2,6)
    }
    chemistrySign(m)
  })
  m.at(center,0,-34.329,0,()=>m.wall(0,0,.029,w,20.317,wall,Skin.academic,20,5))
  westRoof(m,w,center)
  // South end of the west wing steps down past a glazed stair shaft.
  m.at(-42.947,0,-43.511,Math.PI,()=>{
    m.box(0,road-.937,0,28.437,10.454-road,18.282,stone,Skin.slip)
    line(9,20.216,x=>m.wall(x+.561,road+.683,9.176,1.231,11.351,0x29475d,Skin.curtain,1,8))
    const shaft=-18.358
    m.box(shaft,road-.698,.117,9.027,18.723-road,18.506,tan,Skin.slip)
    m.box(shaft,18.017,.197,9.531,.189,19.076,0xcbc4ba)
    m.wall(shaft,road+1.055,9.411,6.463,19.617,0x345e83,Skin.curtain,4,10)
    m.wall(shaft-.786,6.747,9.435,1.426,1.796,0x437163,Skin.glass)
    m.at(shaft,18.256,9.598,0,()=>tileApron(m,9.585,2.342,.941,tile,stone,1.31,2.339))
    m.at(.751,9.403,10.023,0,()=>tileApron(m,28.642,5.587,2.669,tile,stone,0,0))
    m.at(-15.714,17.681,10.084,0,()=>tileApron(m,7.921,3.452,1.675,tile,stone,0,3.452))
    m.box(.886,9.481,-1.893,25.639,1.144,13.153,0x72899a,Skin.sheet)
    for(const s of sides)m.quad([-12.63,10.611,-1.91+s*6.598],[14.392,10.611,-1.91+s*6.598],
      [14.392,11.726,-1.91],[-12.63,11.726,-1.91],0x427ca1,Skin.sheet,53,1)
  })
  westEntry(m)
  auditorium(m)
}

function eastWing(m:Model) {
  const l=-62.571,r=49.517,z=46.603,y=21.48
  const style={floors:5,pitch:3.968,bay:2.77,plinth:1.057,parapet:.553,material:wall,stone}
  wing(m,l,r,40.63,east.z-.482,style)
  m.at(east.x,0,east.z,0,()=>{
    m.box(0,-.381,-.317,r-l-1.689,y+.381,.633,wall,Skin.slip)
    const pitch=4.179
    for(const h of [.528,4.766,8.893,13.02,17.147]){
      for(const s of sides)groupedWindows(m,s<0?-11*pitch:4*pitch,7,h,pitch,4.115,h>.531)
    }
    for(const s of sides){
      const u=50.268*s
      m.box(u,-.441,1.016,9.312,y+.521,2.86,stone,Skin.slip)
      m.wall(u,.625,2.517,6.56,19.427,0x3d5665,Skin.curtain,4,10)
      m.at(u,y+.071,3.445,0,()=>tileApron(m,10.984,3.735,1.852,tile,tan,3.735,3.735))
    }
    eastBalconies(m)
    m.box(0,17.023,.323,pitch*22.186,.313,.883,stone)
    m.box(0,20.782,.169,pitch*22.283,.511,1.083,stone)
  })
  // The current middle extension covers much of the former service wall.
  m.at(-7.326,0,37.665,Math.PI,()=>{
    m.box(0,-.27,.561,9.842,22.433,7.246,wall,Skin.slip)
    m.box(0,0,.57,9.897,10.562,7.341,0xac8067,Skin.brick,.747)
    m.box(0,21.75,.632,10.312,.573,7.763,tan)
    for(const h of [11.017,14.02,17.058,19.896])
      for(const s of sides)m.wall(1.376*s,h,4.216,1.843,1.071,glass,Skin.curtain,3,1)
    for(const x of [-.916,.916])m.box(x,22.329,.63,1.791,2.844,2.516,0xbcbbad,Skin.panel)
  })
  roof(m,(l+r)/2,z,r-l,11.912,y,3.681)
  m.at(-7.765,y+.093,z,0,()=>machinery(m,96.655,4.85,21))
  eastEntry(m)
}

function laboratories(m:Model){
  const style={floors:5,pitch:3.978,plinth:1.138,parapet:.624,material:wall,stone,bay:2.604}
  for(const [l,r,b,f] of [[-65.923,-44.224,-26.611,40.656],[30.34,52.25,-27.803,40.648]]){
    const x=(l+r)/2,z=(b+f)/2,d=f-b
    const cap=19.673
    labSide(m,l,r,b,f,cap)
    roof(m,x,z,r-l,d,cap,4.257)
    m.at(x,cap+.083,z,-Math.PI/2,()=>machinery(m,d-7.951,13.73,16))
  }
  wing(m,-51.217,-44.2,-34.414,-26.614,{...style,pitch:3.547})
  lantern(m)
  wing(m,-28.137,14.182,4.553,40.721,style)
  wing(m,-21.08,.668,-34.368,4.693,{...style,floors:3})
  m.at(-10.302,13.839,-15.189,Math.PI/2,()=>coolingUnits(m,15))
  m.at(-6.964,0,22.651,0,()=>{
    roof(m,0,0,41.431,35.765,21.65,4.26)
    for(const s of sides)m.at(12.681*s,21.779,0,Math.PI/2,()=>machinery(m,24.797,7.911,7))
    m.box(-1.049,21.776,2.67,6.71,.354,22.86,0x394e53,Skin.panel)
  })
  m.box(43.834,7.019,-31.229,14.472,10.651,7.277,stone,Skin.slip)
  m.wall(43.834,7.313,-27.569,13.96,9.163,0xbdc2b7,Skin.academic,6,3)
  m.at(52.182,0,-30.557,Math.PI/2,()=>{
    m.wall(0,-.776,.075,6.35,4.03,0x485151,Skin.grille,38,1)
    m.box(0,3.195,.06,6.611,.151,.143,0x747772)
  })
}

export function chemistry({m}:Context){
  westWing(m)
  laboratories(m)
  eastWing(m)
}
