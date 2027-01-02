import { department } from './peisongInk.ts'
import { sociologyName } from './sociologyName.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { canted } from './heritage.ts'
import { notices, post, postZ, signLevel, streetDoor, streetFloor as h } from './sociologyPlan.ts'
import type { V3 } from './math.ts'

const light=0xdad7d1,ash=0x918d8a,glaze=0x239ea8,jade=0x155955
const eave=3.643,edge=2.8,apex=1.986,top=4.539,half=4.027,hip=.773
const point=(t:number,u:number):V3=>[u*(half-hip*t),eave+.452*t+(top-eave-.452)*t*t,edge-(edge-apex)*t]

function fret(m:Model,x:number,y:number,z:number,s:number){
  const points=[[0,0],[0,.245],[.233,.245],[.233,.038],[.051,.038],[.051,.19],[.173,.19],[.173,.096],[.107,.096]]
  for(let i=0;i<points.length-1;i++){
    const p=(i:number):V3=>[x+points[i][0]*s,y+points[i][1],z]
    m.beam(p(i),p(i+1),.026,light,4)
  }
}

function disc(m:Model,x:number,y:number,z:number){
  const edge=(i:number):V3=>[x+.096*Math.cos(i*Math.PI/5),y+.096*Math.sin(i*Math.PI/5),z]
  for(let i=0;i<10;i++)m.tri([x,y,z+.018],edge(i),edge(i+1),i<5?0x39b2b1:0x26898e)
  // Petalled end cap, including its dark well and raised lip.
  m.detail(()=>{
    const polar=(i:number,r:number,d:number):V3=>[x+r*Math.cos(i*Math.PI/5),y+r*Math.sin(i*Math.PI/5),z+d]
    for(let i=0;i<10;i++){
      const p=polar(i,.079,.025),q=polar(i+1,.079,.025)
      m.quad(edge(i),edge(i+1),q,p,0x439c98)
      m.tri([x,y,z+.021],p,q,jade)
      m.tri(polar(i,.023,.031),polar(i+.5,.076,.036),polar(i+1,.023,.031),0x69b4aa)
    }
  })
}

function canopy(m:Model){
  // The top of the short roof cuts back on three sides. A course of
  // cylindrical tiles ends in round discs with a drip between each pair.
  m.box(0,3.412,.982,7.961,.193,3.486,light,Skin.render)
  for(let k=0;k<3;k++){
    const t=k/3,b=(k+1)/3
    m.quad(point(t,-1),point(t,1),point(b,1),point(b,-1),glaze,Skin.roof,8.51,.446)
  }
  m.box(0,3.535,.983,8.035,.079,3.555,0x476c6d)
  m.detail(()=>{
    const count=30
    // Successive barrel tiles overlap at the wider end. The rows of
    // hollow pan tiles cast a second line of small scalloped shadows.
    for(let i=0;i<=count;i++){
      const x=2*i/count-1
      for(let j=0;j<9;j++){
        const p=point(j/9,x),q=point((j+1.063)/9,x)
        m.beam(p,q,.089,j%2===0?glaze:0x2a99a8,7,.073)
      }
      const [a,y,z]=point(0,x)
      m.beam([a,y,z-.026],[a,y,z+.054],.099,jade,10,.101)
      disc(m,a,y,z+.059)
      if(i<count){
        const u=x+1/count
        const drop:V3=[a+half/count,y-.119,z+.014]
        m.tri([a+.039,y+.014,z+.001],drop,[a+.231,y+.014,z+.001],0x4b9d9d)
        for(let j=0;j<9;j++){
          const pan=(t:number,b:number,height:number):V3=>{
            const [x,y,z]=point(t,b)
            return [x,y+height,z+.004]
          }
          for(const s of sides){
            const a=j/9,b=(j+1)/9,v=u+s/count
            const face=[pan(a,u,.029),pan(a,v,.061),pan(b,v,.039),pan(b,u,.007)]
            if(s<0)face.reverse()
            m.quad(face[0],face[1],face[2],face[3],j%2===0?0x368c91:0x408e91)
          }
        }
      }
    }
  })
  for(const s of sides){
    const a=point(0,s),b=point(1,s)
    // The side courses shorten toward the crest, meeting the front roof
    // at the sloping stone coping. End caps stay perpendicular to the eave.
    m.at(s*half,0,0,s*Math.PI/2,()=>{
      const side=(t:number,u:number):V3=>{
        const [,y,z]=point(t,1)
        return [s*(.761-u*(z+.761)),y,-hip*t]
      }
      for(let j=0;j<3;j++){
        const u=j/3,v=(j+1)/3,l=s===1?1:0,r=1-l
        m.quad(side(u,l),side(u,r),side(v,r),side(v,l),glaze,Skin.roof,3.781,.45)
      }
      m.detail(()=>{
        for(let i=0;i<13;i++){
          const u=(i+.5)/13
          for(let j=0;j<9;j++)m.beam(side(j/9,u),side((j+1.049)/9,u),.086,glaze,6,.073)
          const [x]=side(0,u)
          m.beam([x,eave,-.014],[x,eave,.069],.096,jade,8)
          disc(m,x,eave,.069)
        }
      })
    })
    m.beam([a[0],eave+.158,edge],[b[0],top+.147,apex],.17,0xbcbaba,4)
    m.box(a[0],eave+.082,edge,.355,.321,.206,ash,Skin.weathered)
    m.box(s*2.939,signLevel-.201,apex,.641,.219,.255,ash,Skin.weathered)
    for(const u of [2.772,3.084])m.box(s*u,signLevel-.149,apex,.294,.254,.261,ash,Skin.weathered)
    m.detail(()=>{
      fret(m,a[0]-.117*s,eave+.127,edge+.116,s)
      fret(m,s*2.884,signLevel-.166,apex+.144,-s)
      fret(m,s*2.959,signLevel-.141,apex+.144,s)
    })
    m.at(post*s,0,postZ,0,()=>{
      canted(m,.057,.487,.572,3.359,.055,light,Skin.granite)
      m.box(0,.083,.288,.384,.329,.018,0xb5b2a4)
      m.detail(()=>{
        for(let j=1;j<8;j++)m.at(0,.429*j,0,0,()=>canted(m,0,.492,.577,.009,.055,ash))
        m.box(-s*.277,3.296,.187,.146,.067,.213,0xd8d5c8)
        m.column(-s*.277,3.342,.182,.035,.076,0xeae7db,7)
        m.beam([-s*.277,3.313,.263],[-s*.277,3.274,.373],.058,0x413e3b,9,.04)
        m.ellipsoid(-s*.277,3.274,.372,.041,.039,.017,0x2c3233,9,5)
      })
      const name=s>0?'武汉大学社会学院':'湖北社会治理研究院'
      m.box(0,.725,.323,.392,2.245,.068,0xf7f4ec)
      m.label(0,1.848,.364,.379,2.174,name.split('').join('\n'),'#282724','transparent',
        undefined,s>0?department(name):undefined)
    })
    m.column(1.58*s,3.382,1.562,.154,.037,ash,14)
    m.column(1.58*s,3.377,1.562,.128,.017,0xfff3d9,14)
    m.ellipsoid(1.58*s,3.376,1.562,.126,.006,.126,0xfff4d9,14,4)
  }
  m.box(0,eave-.112,.628,6.472,1.013,2.657,ash,Skin.render)
  m.box(0,top-.033,apex,6.527,.198,.216,0x8e8580,Skin.weathered)
  m.box(0,signLevel-.059,apex,6.468,.059,.241,0xb8afa7,Skin.granite)
}

// The marble returns are in front of the glass, which in turn sits
// a full lobby depth in front of the two courtyard leaves. Keep both
// centre lights clear instead of painting an opaque window on the wall.
function lobby(m:Model,glass:number){
  const rear=-7.824,copper=0x63362e
  m.box(0,2.874,-4.485,6.662,.57,9.096,0xd5d1c6)
  m.box(0,2.969,.324,6.615,.479,.498,0xe0ddd6,Skin.render)
  m.box(0,2.645,glass-.064,6.137,.298,.222,0xd9d6d1)
  m.box(0,2.474,rear,2.852,.631,.239,0xbab3ab,Skin.render)
  m.box(0,h,glass,4.702,.035,.076,copper)
  m.box(0,2.603,glass,4.702,.046,.099,copper)
  for(const s of sides){
    m.box(s*2.843,.021,-2.751,1.012,3.182,5.566,0xe6e3d8,Skin.render)
    m.box(s*2.124,.046,-5.661,.341,3.235,1.594,light,Skin.render)
    m.box(s*1.493,.041,-7.366,.575,3.236,2.118,light,Skin.render)
    m.box(s*1.644,h,glass-.048,1.389,2.395,.111,0x302a26)
    m.wall(s*1.644,h+.044,glass+.017,1.323,2.292,0x34424b,Skin.glass,1,1,.69)
    for(const x of [.951,2.331])m.box(x*s,h,glass+.023,.056,2.409,.081,copper)
    m.box(s*1.194,h,rear,.096,2.25,.122,0x413933)
    for(const y of [h,2.419])m.box(.598*s,y,rear,1.202,.066,.143,0x52473c)
    m.wall(s*.008,h,glass+.009,.016,2.372,0x887659)
    m.box(s*.077,.836,glass+.091,.024,1.147,.038,0x838179)
    m.detail(()=>{
      for(const y of [.938,1.876])m.box(s*.077,y,glass+.048,.024,.023,.089,0x633c28)
      m.box(s*.008,h,rear,.022,2.237,.054,0x77705c)
      m.box(s*.061,.847,rear+.064,.024,1.039,.039,0x615e57)
      m.wall(s*1.685,.347,-8.411,1.398,1.003,0x5d5d53,Skin.grille,12,1)
      // Fine red aluminium divisions in the fixed lights.
      m.box(s*1.644,h+.024,glass+.034,.024,2.349,.033,0x51332a)
      m.box(s*1.327,h+.054,glass+.036,.011,2.312,.026,0x545351)
      m.wall(s*1.644,h+.118,glass+.046,1.314,.218,0x4c4341,Skin.glass,1,1,.758)
      m.box(s*1.644,h+.108,glass+.053,1.314,.018,.034,0x644039)
      line(23,2.172,(u,i)=>{
        const a=s*1.158+u,z=glass+.077
        m.quad([a,1.348,z],[a+.097,1.348,z],[a+.058,1.406,z],[a-.039,1.406,z],i%2===0?0x2d2725:0xdcbc5a)
      })
      m.at(s*2.337,0,-3.286,-s*Math.PI/2,()=>{
        m.wall(0,1.191,.013,1.932,.777,0x55473f)
        for(const x of [-.608,0,.608])m.wall(x,1.246,.021,.533,.652,0xd7d1bd,Skin.render)
      })
    })
  }
  m.box(0,h,-4.675,1.768,.023,6.474,0x9c7563,Skin.paving)
  m.box(0,h+.019,-4.675,1.641,.014,6.474,0x914a37,Skin.render)
  m.slab(0,h+.012,-4.891,3.081,6.727,0xada394,Skin.paving)
  m.box(0,-.16,-8.298,3.99,h+.16,.415,0xa39a8f)
  m.detail(()=>{
    // Wall tablet, the small blue standing notice and the green light
    // seen through the doors. Small lettering is not legible in the photos.
    m.at(-2.708,1.803,.053,.008,()=>{
      m.box(0,-.292,0,.592,.585,.056,0x342c28)
      m.wall(0,-.253,.032,.532,.502,0x382c25)
      line(4,.377,x=>m.wall(x,-.164,.036,.028,.326,0x644532))
    })
    m.column(-2.195,h,glass+.321,.148,.033,0x493b2b,10)
    m.column(-2.195,h+.031,glass+.321,.018,.956,0x91734c,7)
    m.box(-2.195,1.121,glass+.321,.446,.291,.034,0xc1b9a2)
    m.wall(-2.195,1.139,glass+.348,.415,.251,0x234859)
    for(const y of [1.201,1.288])m.wall(-2.195,y,glass+.358,.296,.012,0xb1beb8)
    m.box(0,2.491,rear+.146,.354,.154,.091,0x537859)
    m.wall(0,2.512,rear+.202,.298,.111,0x6dc87a)
    m.box(0,2.805,-4.552,.614,.069,.615,0x876d58)
  })
}

function notice(m:Model,car:boolean){
  const title=car?'教学重地':'请注意，您已',body=car?'门口禁止停车':'进入监控区域。'
  const silver=0x95897d
  m.box(0,.249,0,.574,.811,.025,0xf0efeb)
  m.detail(()=>{
    for(const s of sides){
      m.box(s*.292,0,0,.021,1.079,.037,silver)
      m.beam([s*.292,.023,-.384],[s*.292,1.013,0],.019,silver,4)
      m.box(0,s<0?.245:1.059,0,.588,.017,.033,silver)
      m.box(s*.29,.017,-.176,.027,.032,.418,silver)
    }
  })
  m.label(0,.655,.021,.529,.748,title+'\n'+body,'#22252a','transparent',undefined,c=>{
    c.scale(c.canvas.width/216,c.canvas.height/308)
    c.fillStyle='#242434'
    c.strokeStyle='#242434'
    c.lineWidth=6
    c.save()
    c.translate(108,92)
    if(car){
      c.fillRect(-44,-11,88,31)
      c.strokeRect(-33,-28,66,22)
      for(const s of sides){
        c.fillRect(s*31-6,19,12,13)
        c.fillStyle='#e9ebed'
        c.fillRect(s*32-6,-.5,12,10)
        c.fillStyle='#242434'
      }
    }else{
      c.fillRect(-21,6,5,31)
      c.fillRect(-47,34,31,6)
      c.fillRect(-49,26,5,21)
      c.rotate(.538)
      c.fillRect(-47,-23,90,22)
      c.fillRect(-38,-1,76,12)
      c.fillRect(43,-11,6,15)
    }
    c.restore()
    c.strokeStyle='#ad3640'
    c.lineWidth=7
    c.beginPath()
    c.arc(108,92,62,0,Math.PI*2)
    if(car){c.moveTo(64,48);c.lineTo(152,136)}
    c.stroke()
    c.font='700 26px "Noto Sans CJK SC",sans-serif'
    c.textAlign='center'
    c.fillText(title,108,202)
    c.fillText(body,108,241)
  })
}

export function streetEntrance(m:Model){
  const {width,glass,apron}=streetDoor
  m.box(0,-.17,-2.925,width,h+.17,10.481,0xcac1b6,Skin.paving)
  m.box(0,.019,glass+apron+.11,width-.483,h-.019,.355,0xc7beb2,Skin.granite)
  m.box(0,h-.031,glass+apron+.27,width-.475,.034,.061,0xe2dccb)
  for(const {x,y,z,yaw,car} of notices)m.at(x,y,z,yaw,()=>notice(m,car))
  lobby(m,glass)
  canopy(m)
  sociologyName(m,apex,signLevel+.322)
}
