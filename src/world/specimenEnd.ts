import { specimenWash } from './specimenWash.ts'
import { specimenEntry } from './specimenPlan.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides, turns } from './details.ts'
import { moulding, panel } from './stoneRelief.ts'
import { cloudEnd, limestone, cement, weathered } from './heritage.ts'
import { tiledSlope } from './heritageRoof.ts'
import { lerp, type V2, type V3 } from './math.ts'

const wall=0xd4c8b4,stone=0xb7ab98,iron=0x3e4748,shade=0x7f7360
export const specimenSize={
  left:-26.026,right:26.48,south:9.589,north:-3.761,
  eave:20.367,step:4.931,sills:[1.998,7.112,12.043,16.974],
  trim:14.877,door:.227,span:specimenEntry.pitch,deck:6.546,
}
const {eave,step,trim,north,south,left,right}=specimenSize

// The lower third of each diagonal is flatter. A small returning scroll
// marks the change in slope. Its very end turns down past the fascia.
function hipCap(m:Model,point:(t:number)=>V3){
  const [x,y,z]=point(0)
  m.at(x,y,z,Math.PI/4,()=>{
    const edge=(t:number):V2=>{
      const [u,h,v]=point(t)
      return [-Math.hypot(u-x,v-z),h-y]
    }
    const rise=(t:number,h:number):V2=>{const [u,v]=edge(t);return [u,v+h]}
    const ts=[0,.149,.411,.779,1]
    const bottom:V2[]=[[.071,-.482],[-.373,-.45],...ts.slice(1).map(t=>rise(t,-.092))]
    const ridge:V2[]=[[.232,-.072],...ts.map(t=>rise(t,.192))]
    const [u,v]=edge(.416)
    const curl:V2[]=[[-.494,.166],[-.438,.488],[-.351,.575],[-.224,.552],[-.074,.622],
      [.191,.579],[.208,.321],[.069,.174],[-.196,.111]]
    const vein:V2[]=[[-.481,.208],[-.273,.451],[-.072,.54],[.112,.48],[.106,.331],
      [.005,.276],[-.091,.319],[-.058,.401]]
    for(const s of sides){
      m.at(0,0,0,-s*Math.PI*.5,()=>{
        const side=(a:V2[]):V2[]=>a.map(([x,y])=>[x*s,y])
        panel(m,side([...bottom,...ridge.slice().reverse()]),0,.168,0xc9bca5,stone)
        panel(m,side(curl.map(([a,b])=>[u+a,v+b])),0,.19,wall,stone)
        m.detail(()=>{
          moulding(m,side(ridge),.169,.042,.029,limestone,stone)
          moulding(m,side(vein.map(([a,b])=>[u+a,v+b])),.191,.047,.038,limestone,shade)
        })
      })
    }
  })
}

/** The flat centre of the roof sits below a pitched tiled perimeter.
 * Four short hips end in scrolls. There is no ridge down the centre. */
export function specimenRoof(m:Model){
  const w=right-left,d=south-north,border=3.267,h=2.498
  const width=w+1.891,depth=d+1.941,crown=0xcaba9e
  m.at((left+right)*.5,eave+.473,(south+north)*.5,0,()=>{
    for(let i=0;i<5;i++){
      m.box(0,-.641+i*.079,0,width-.609+i*.137,.086,depth-.633+i*.146,
        i===0?stone:limestone,Skin.granite,.784,true)
    }
    m.box(0,-.267,0,width,.328,depth,crown,Skin.render)
    m.box(0,.046,0,width-.406,.137,depth-.406,weathered)
    m.slab(0,.192,0,width-2*border+.047,depth-2*border+.047,0x948c7e,Skin.membrane)
    for(const [i,yaw] of turns.entries())m.at(0,0,0,yaw,()=>{
      const a=(i%2?depth:width)*.5,b=(i%2?width:depth)*.5
      const p=(t:number,u:number):V3=>[(a-t*border)*u,lerp(.133,h,t)*(.754+.246*t),b-t*border]
      tiledSlope(m,p,[0,.149,.411,.779,1],0x397c77,i%2?12:24,0xd1c4b1,false,'carved',true)
      hipCap(m,t=>p(t,1))
      const length=(a-border)*2
      m.box(0,.081,b-border,length+.262,h+.12,.355,0xae9f87,Skin.render)
      m.box(0,h+.118,b-border,length+.277,.215,.452,crown,Skin.granite)
      m.box(0,h+.318,b-border,length+.326,.093,.479,limestone)
      for(const s of sides){
        m.at((a-border-.308)*s,h+.161,b-border-.098,s<0?0:Math.PI,()=>cloudEnd(m,crown))
      }
      m.detail(()=>{
        line(Math.ceil(length/1.267),length-.647,x=>m.box(x,h+.339,b-border+.012,.036,.088,.461,weathered))
      })
    })
  })
}

/** A narrow geometric frieze continues around the end walls, just below
 * the upper row of windows. The grooves turn back every half repeat. */
export function specimenTrim(m:Model,x:number,z:number,w:number) {
  m.box(x,trim-.169,z,w,.154,.291,stone,Skin.granite)
  m.box(x,trim-.029,z,w,.636,.239,wall,Skin.render)
  m.detail(()=>{
    const n=Math.round(w/.965),pitch=w/n
    line(n,w-pitch,u=>{
      const p=[[0,1],[0,3],[4,3],[4,1],[2,1],[2,2],[3.2,2],[3.2,3],[0,3]]
      for(const s of sides){
        for(let j=1;j<=6;j++){
          const [a,b]=p[j-1],[c,d]=p[j]
          const v=x+u+pitch*((a+c)/20-.462)*s
          const y=trim+(s>0?Math.min(b,d):4-Math.max(b,d))*.143
          const width=(Math.abs(a-c)+.644)*.1*pitch,height=.14*Math.abs(d-b)+.064
          m.wall(v,y-.028,z+.133,width+.011,height+.016,shade)
          m.wall(v,y-.013,z+.152,width-.009,height-.022,0xa2937c)
          if(b===d)m.wall(v,y-.049,z+.156,width,.021,limestone)
        }
      }
    })
  })
}

function diamonds(m:Model,length:number,n:number) {
  const color=0xc9bba0
  m.box(0,0,0,length,.191,.193,stone,Skin.granite)
  m.box(0,.167,0,length,.104,.179,limestone)
  m.box(0,.738,0,length,.124,.187,limestone)
  const w=length/(2*n)
  line(n,length-2*w,x=>{
    // Each openwork lozenge surrounds a small four-petalled boss.
    const top:V3=[x,.746,0],bottom:V3=[x,.248,0]
    for(const s of sides){
      const tip:V3=[x+s*w,.504,0]
      m.beam(top,tip,.052,color,4)
      m.beam(tip,bottom,.051,color,4)
      m.detail(()=>{
        for(const a of sides)m.beam([x+s*w*.38,.504,0],[x,.504+.109*a,0],.033,color,4)
        m.beam([x,.504,0],[x+s*w*.392,.504,0],.026,color,4)
        m.beam([x,.504,0],[x,.504+.109*s,0],.024,color,4)
        const bud:V3=[x,.504,s*.031]
        m.ellipsoid(...bud,.056,.057,.049,limestone,7,4)
        for(const a of sides){
          m.beam([x+s*w*.41,.504,0],[x+s*w*.59,.504+a*.09,0],.021,limestone,4)
          m.beam([x,.504+.105*s,0],[x+a*.097,.504+.139*s,0],.021,limestone,4)
        }
      })
    }
  })
}

function balcony(m:Model,x:number,y:number,high:boolean){
  m.at(x,y,0,0,()=>{
    m.wall(0,.002,.045,1.294,2.947,shade)
    m.wall(0,.038,.067,1.181,2.831,iron)
    m.wall(0,.111,.091,1.042,2.667,high?0x75918f:0x394442,Skin.glass,3,1,high?.968:.748)
    for(const s of sides)m.wall(s*.184,.107,.108,.039,2.683,iron)
    m.wall(0,2.159,.12,1.109,.074,iron)
    m.box(0,-.356,.627,2.754,.249,1.298,stone,Skin.granite)
    m.box(0,-.238,.627,2.934,.157,1.332,wall,Skin.render)
    m.box(0,-.109,.661,3.049,.139,1.418,limestone)
    m.at(0,0,1.148,0,()=>diamonds(m,2.04,4))
    for(const s of sides){
      m.at(s*1.091,0,.538,s*Math.PI/2,()=>diamonds(m,1.128,2))
      m.box(s*1.069,-.033,1.161,.301,1.028,.323,wall,Skin.render)
      m.box(s*1.069,.951,1.161,.334,.101,.361,limestone)
      m.box(s*1.069,-.463,.517,.312,.251,1.073,stone,Skin.render)
      m.box(s*1.069,-.639,.416,.288,.232,.871,stone,Skin.render)
      m.detail(()=>{
        m.box(s*1.069,.197,1.334,.182,.611,.033,weathered)
        m.box(s*1.069,.218,1.355,.154,.571,.032,limestone)
        for(let i=0;i<3;i++)m.column(s*1.069,1.024+.063*i,1.164,.141-i*.014,.077,limestone,8)
      })
    }
  })
}

export function specimenEnd(m:Model,s:number){
  const d=south-north
  m.at(s>0?right:left,0,(south+north)*.5,Math.PI*.5*s,()=>{
    if(s<0)specimenWash(m,d,eave-.002,-.964,step)
    else m.wall(0,.897,.015,d,eave-.899,wall,Skin.washed,d,.768,.901)
    specimenTrim(m,0,.087,d)
    const axis=.964*s
    for(const i of [1,2,3])balcony(m,axis,.992+i*step,i===3)
    m.wall(axis,1.803,.029,1.271,2.691,iron)
    m.wall(axis,1.866,.051,1.155,2.528,0x50626b,Skin.glass,3,4)
    m.box(axis,1.737,.058,1.446,.123,.306,stone)
    m.box(0,.769,.069,d,.144,.328,cement)
  })
}
