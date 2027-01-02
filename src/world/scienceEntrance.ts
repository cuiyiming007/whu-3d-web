import { Model, Skin } from './mesh.ts'
import { carvedLeaf } from './scienceCarving.ts'
import { scienceName } from './campusLettering.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { scienceWindow, upperLights, jamb } from './scienceSash.ts'
import { hallEntry, hallLanding, science } from './sciencePlan.ts'

const {half}=science
const wall=0xd2c6b8,rust=0x85332b,wine=0x6e2d27,old=0xb8ad9f
const lintel=3.653,high=6.979

// Sheet-metal transom. Each successive row is offset by half a circle.
// The triangular motif on the wooden leaves is a separate relief.
function fishScales(m:Model) {
  const width=1.977,height=1.063,y=4.014
  const pitch=width/10,r=pitch*.5
  m.wall(0,y-.058,-.342,width+.114,height+.114,wine)
  m.wall(0,y,-.33,width,height,0x353f46,Skin.glass,4,3)
  m.detail(()=>{
    const silver=0xd9d7ca,steps=8
    for(const s of sides){
      m.box(width*.5*s,y,-.282,.041,height,.069,rust)
      m.wall(width*.25*s,y,-.315,.027,height,rust)
    }
    for(let row=0;row<11;row++){
      const count=10+row%2
      for(let j=0;j<count;j++){
        const px=(j-(count-1)/2)*pitch,py=y+row*(height-r)/10
        const pt=(k:number,d:number):V3=>[px+(r+d)*Math.cos(k*Math.PI/steps),py+(r+d)*Math.sin(k*Math.PI/steps),-.24]
        const a=j===0&&count===11?steps/2:steps,b=j===10?steps/2:0
        for(let k=b;k<a;k++)m.quad(pt(k,-.008),pt(k,.008),pt(k+1,.008),pt(k+1,-.008),silver)
      }
    }
  })
  for(const [a,w,h,z] of [[lintel,2.222,.186,-.242],[3.837,2.378,.096,-.157],
    [3.931,2.254,.044,-.174],[5.105,2.26,.054,-.162],[5.153,2.381,.197,-.211]]){
    m.box(0,a,z,w,h,.265,a<3.8?0x847258:limestone,Skin.granite,.802)
  }
  m.detail(()=>line(21,2.098,x=>m.box(x,3.704,-.057,.077,.081,.116,0xddbc80)))
}

function portal(m:Model){
  m.wall(0,.605,-4.984,2.3,3.214,0x332b2a)
  m.box(0,.538,-2.482,2.401,.09,4.973,0x7f786c,Skin.paving,.751)
  m.box(0,lintel,-2.567,2.247,.141,4.81,0x665852)
  for(const s of sides){
    m.box(s*1.146,.587,-2.593,.176,3.103,4.858,0x786c61,Skin.lime,.631)
    m.box(s*1.098,.604,-.109,.199,4.707,.232,limestone,Skin.granite,.767)
    m.box(s*1.165,.604,-.048,.077,4.682,.21,cement,Skin.render)
    m.box(s*1.012,.611,-.253,.098,3.082,.182,rust)
    m.detail(()=>{
      m.wall(s*.558,1.022,-4.961,.527,1.631,0x534743)
      for(const y of [1.124,2.943])m.box(s*1.031,y+.019,-.284,.126,.177,.084,0x976836)
    })
  }
  m.box(0,3.571,-.278,2.018,.102,.238,rust)
  // Leave the left half open as in the restoration photographs.
  m.at(-.966,0,-.298,1.431,()=>m.at(.502,0,0,0,()=>carvedLeaf(m,1)))
  m.at(.966,0,-.298,-.08,()=>m.at(-.502,0,0,0,()=>carvedLeaf(m,-1)))
  fishScales(m)
}

// The ends of the base have a recessed face between a sloping foot
// and a string course. The blocks on either side of the door stand
// proud of those ends. Their vertical joints break at the middle course.
function plinth(m:Model){
  for(const s of sides){
    const {end:edge,jamb,projection}=hallEntry
    const width=half-edge,cx=s*(edge+half)/2
    const courses=[-.058,.698,1.464,1.845]
    const blocks=(xs:number[],a:number,b:number,front:number)=>{
      for(let i=1;i<xs.length;i++){
        const x=xs[i-1],u=xs[i]
        const cx=s*(u+x)*.5,w=u-x-.012,h=b-a-.012,tone=i%2?0xbbb1a3:0xb5a99b
        // The course just under each window has washed much darker.
        const underSill=b===courses[3],face=front-(underSill?.008:0)
        m.box(cx,a,(face-.13)/2,w,h,face+.13,tone,Skin.granite,.884)
        if(underSill)m.wall(cx,a,front,w,h,0xafa394,Skin.rainStreaks,w,1,.984)
      }
    }
    m.box(s*(half+jamb)/2,-.085,-.044,half-jamb,1.859,.169,weathered)
    // Three bonded courses return to the door jamb. The lower two
    // alternate the joints on either side of each plaque.
    const bonds=[[jamb,2.473,edge],[jamb,2.254,3.367,edge],[jamb,2.467,edge]]
    for(const [j,xs] of bonds.entries())blocks(xs,courses[j],courses[j+1],projection)
    m.box(s*(edge+jamb)*.5,.06,.214,edge-jamb-.044,1.762,.473,0x716457,Skin.granite)
    m.box(s*(edge+jamb)*.5,1.834,.169,edge-jamb+.011,.039,.663,limestone,Skin.granite,.876)
    blocks([edge,4.933,5.918,half],-.063,.538,.133)
    blocks([edge,4.605,5.478,half],.711,1.461,.081)
    m.box(cx,1.582,.051,width+.014,.174,.326,limestone,Skin.granite)
    m.detail(()=>{
      const cap=(a:number,b:number,y:number,v:number)=>{
        const p=s>0?edge:-half,q=s>0?half:-edge
        m.quad([p,y,a],[q,y,a],[q,v,b],[p,v,b],old,Skin.granite,width,v-y,.817)
        for(const x of [p,q])m.tri([x,y,.049],[x,y,a],[x,v,b],old,Skin.granite)
      }
      cap(.166,.075,.521,.747)
      cap(.078,.191,1.442,1.602)
      m.box(cx,.509,.073,width,.041,.204,cement,Skin.granite)
      m.box(cx,1.539,.091,width,.054,.195,cement,Skin.granite)
      m.box(cx,1.739,.092,width+.03,.048,.277,limestone,Skin.granite)
      m.box(s*edge,.513,.031,.065,1.249,.221,cement,Skin.granite)
      m.box(s*(half-.026),.29,.053,.064,1.427,.086,old,Skin.granite)
    })
    // The two brass tablets are set in the first courses of stone, not
    // on the wooden surrounds. No invented inscriptions on the tablets.
    const label=projection+.042
    m.box(s*1.861,.992,label-.023,.643,.451,.042,s<0?0x7f5c30:0x926c3d)
    m.detail(()=>{
      const cx=s*1.861
      m.wall(cx,1.003,label,.625,.429,s<0?0x926c43:0xb19654)
      m.wall(cx,1.323,label+.006,.245,.025,0x49301b)
      for(let i=0;i<4;i++){
        m.wall(cx-.117,1.077+i*.055,label+.006,i===3?.224:.265,.011,0x644328)
        m.wall(cx+.173,1.077+i*.055,label+.006,i===3?.099:.144,.011,0x644328)
      }
      for(const k of sides)for(const t of sides)m.wall(cx+k*.289,1.215+t*.185,label+.005,.013,.013,0xe5c26e)
    })
  }
  // The top slab extends to the threshold between the cheeks. Two
  // wider treads stand proud of the stonework. The joints break bond.
  const {widths,level,tread,projection,rise}=hallEntry
  for(const [i,w] of widths.entries()){
    const d=projection+(2-i)*tread,b=level+rise*i
    const bond=i===0?[-w/2,-.776,.896,w/2]:i===1?[-w/2,.246,w/2]:[-w/2,w/2]
    m.box(0,b-.017,d/2-.021,w-.014,rise+.003,d-.007,0x817268,Skin.granite,.782)
    for(let j=1;j<bond.length;j++){
      const span=bond[j]-bond[j-1]-.009,x=(bond[j]+bond[j-1])*.5
      m.platform(x,b-.009,d*.5,span,rise+.009,d,weathered,Skin.granite,
        j%2?0xbeb5a9:0xc9bfb2,Skin.granite,.771)
      m.box(x,b+rise-.026,d-.011,span,.024,.041,limestone,Skin.granite)
    }
  }
}

export function scienceEntrance(m:Model) {
  // The whole window grid is set back in a single opening. Reveal the
  // soffit of the header and the inside faces of the corner piers.
  const lip=3.25
  for(const s of sides){
    const u=s*lip
    const a=s>0?u:s*half,b=s>0?s*half:u
    m.quad([a,0,0],[b,0,0],[s>0?b-.26:b,8.422,0],[s>0?a:a+.26,8.422,0],0xc7bbae,Skin.rainStreaks,half-lip,1,.798)
    m.box(u+s*.089,.073,-.264,.18,6.795,.542,limestone,Skin.render)
    m.box(s*2.231,.079,-.746,2.078,6.932,.092,0x786a5d)
    m.box(s*2.231,.079,-.312,2.078,1.894,.502,limestone,Skin.render)
    m.at(s*2.369,.064,-.161,0,()=>scienceWindow(m,1.476,s>0,true))
    m.box(s*1.396,.581,-.273,.458,high-.559,.557,wall,Skin.render,.831)
    m.box(s*1.396,1.794,-.064,.389,high-1.765,.157,limestone,Skin.granite)
    m.box(s*3.178,1.716,-.108,.153,high-1.716,.236,wall,Skin.granite)
  }
  m.box(0,high,-.321,2*lip,8.427-high,.598,wall,Skin.render)
  m.wall(0,high,-.004,2*lip,8.423-high,0xcec2b4,Skin.rainStreaks,2*lip,1)
  m.box(0,high-.121,-.243,6.527,.127,.526,cement,Skin.granite,.716)
  m.box(0,jamb.head+.046,-.242,6.496,jamb.base-jamb.head+.019,.56,wall,Skin.granite,.906)
  m.box(0,jamb.head+.033,-.139,6.435,.062,.356,cement,Skin.render)
  m.box(0,jamb.top+.063,-.227,6.433,.177,.487,wall,Skin.granite)
  m.box(0,lintel,-.723,2.485,3.26,.663,0x60534a)
  m.at(0,.064,-.203,0,()=>upperLights(m,2.39,7,false,true,true))
  m.at(-.016,7.612,-.012,0,()=>scienceName(m))
  m.detail(()=>{
    for(const y of [jamb.base+.037,high-.063])m.box(0,y,-.028,6.471,.029,.066,highlight)
  })
  m.at(0,hallLanding-.624,0,0,()=>portal(m))
  plinth(m)
}
