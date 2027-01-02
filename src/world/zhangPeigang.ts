import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { casting, ridge } from './castMetal.ts'
import { type V3 } from './math.ts'

const bronze=0x695a52,dark=0x3d3532,light=0x806e64

function head(m:Model) {
  m.column(0,0,-.061,.141,.162,dark,14,.149)
  casting(m,[
    [.063,0,.023,.065,.099],[.092,0,.014,.122,.165],[.137,0,-.003,.158,.178],
    [.202,0,-.018,.177,.192],[.239,0,-.018,.188,.198],[.284,0,-.026,.187,.188],
    [.331,0,-.032,.178,.204],[.407,0,-.042,.166,.191],[.47,0,-.06,.127,.153],
    [.509,0,-.071,.022,.059],
  ],light,20,.638)
  m.ellipsoid(0,.389,-.091,.184,.136,.182,dark,15,9,false,Skin.patina)
  m.ellipsoid(0,.232,.172,.026,.058,.038,light,11,7,false,Skin.patina)
  m.ellipsoid(0,.211,.198,.031,.023,.031,light,11,6,false,Skin.patina)
  m.ellipsoid(0,.151,.176,.052,.014,.013,light,10,5)
  ridge(m,[[-.069,.17,.16],[-.045,.164,.176],[0,.165,.186],[.042,.164,.176],[.069,.17,.16]],.005,dark)
  for(const s of sides){
    const a=(x:number,y:number,z:number):V3=>[s*x,y,z]
    m.ellipsoid(.178*s,.228,-.029,.037,.062,.036,bronze,9,5)
    m.ellipsoid(.204*s,.231,-.009,.016,.034,.02,dark,8,4)
    m.ellipsoid(.074*s,.268,.154,.039,.011,.012,dark,8,4)
    ridge(m,[a(.029,.297,.167),a(.066,.306,.167),a(.104,.302,.159),a(.139,.287,.143)],.012,bronze)
    ridge(m,[a(.017,.301,.195),a(.112,.307,.179),a(.139,.299,.171),a(.132,.251,.174),
      a(.118,.231,.181),a(.054,.223,.197),a(.025,.242,.195),a(.017,.301,.195)],.007,dark)
    ridge(m,[a(.139,.296,.173),a(.162,.293,.098),a(.193,.29,-.031)],.007,dark)
    ridge(m,[[0,.278,.203],a(.02,.282,.197)],.009,dark)
    for(let j=0;j<5;j++)ridge(m,[a(.179,.289+j*.012,-.085),a(.166,.326+j*.019,.014),
      a(.127,.388+j*.022,.076),a(.049,.447+j*.017,.094-.023*j)],.014,bronze)
    ridge(m,[a(.032,.224,.189),a(.044,.21,.181),a(.066,.186,.164),a(.069,.159,.155)],.004,bronze)
  }
}

export function zhangPeigang(m:Model){
  // The red granite cap is almost flush. A pale groove separates it
  // from the two polished panels below the torn edge of the coat.
  m.box(0,.126,0,2.19,.17,2.186,0xb8a18f,Skin.granite)
  m.box(0,.271,0,1.443,.16,1.413,0x704c44,Skin.granite)
  m.box(0,.426,0,1.141,1.298,1.128,0x864840,Skin.granite)
  m.box(0,.95,0,1.146,.018,1.136,0x614239)
  m.box(0,1.657,0,1.15,.035,1.14,0xc18b6a)
  m.box(0,1.689,0,1.152,.101,1.142,0x855041,Skin.granite)
  m.label(0,1.371,.583,.537,.172,'张培刚','#f3cd87','transparent')
  m.label(0,1.232,.581,.463,.113,'(1913–2011)','#f3cd87','transparent')
  m.detail(()=>m.at(0,1.788,0,0,()=>{
    casting(m,[[0,0,0,.401,.276],[.055,.003,0,.405,.267],[.124,-.017,.02,.426,.284],
      [.214,0,.006,.449,.315],[.323,-.014,-.029,.49,.285],[.396,0,-.047,.556,.245],
      [.469,0,-.058,.571,.21],[.537,0,-.057,.397,.199],[.609,0,-.073,.19,.133]],bronze,17,.741)
    // Short chisel cuts below the lapels.
    for(const s of sides){
      const a=(x:number,y:number,z:number):V3=>[s*x,y,z]
      for(let j=0;j<6;j++){
        const y=.029+.038*j,z=.275+.047*j/5
        const point=(t:number,dy:number)=>a((.399+.009*j)*Math.sin(t),y+dy,z*Math.cos(t)**.793)
        const t0=.07*(j%3)
        for(let k=0;k<3;k++){
          const t=t0+k*.408
          ridge(m,[point(t,.008*Math.sin(10*t)),point(t+.148,.016),point(t+.347,.014*Math.sin(j*2+k))],
            .008+.001*(2-j%3),j%3===1?0x584d4a:0x786660)
        }
      }
      const inner=a(.006,.248,.297)
      m.tri(inner,a(.32,.503,.124),a(.168,.558,.128),light,Skin.patina)
      m.tri(a(.32,.503,.124),a(.168,.558,.128),a(.207,.605,.047),bronze)
      ridge(m,[inner,a(.32,.503,.124),a(.185,.544,.118),a(.207,.605,.047)],.009,dark)
      m.tri(a(.135,.582,.112),a(.042,.421,.232),a(0,.527,.171),0x60524b)
    }
    m.quad([-.034,.337,.273],[.039,.337,.273],[.019,.486,.218],[-.021,.486,.218],0x4c413d)
    m.ellipsoid(0,.504,.192,.049,.042,.035,dark,9,5)
    m.at(0,.551,.009,.138,()=>head(m))
  }))
}
