import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { angleBeam } from './roofOrnaments.ts'
import { panel, moulding } from './stoneRelief.ts'
import type { V2, V3 } from './math.ts'

const cream=0xded2b7,pale=0xf0e5ca,ochre=0xb8a588,groove=0x897859,iron=0x604a36

// The head further up the hip has a clear opening below the hooked
// upper jaw. The twin horns and the little tusk stand off the profile.
function hipHead(m:Model){
  const profile:V2[]=[
    [.371,-.138],[.391,-.064],[.334,-.012],[.315,.033],[.299,-.012],[.235,.029],[.224,.159],
    [.251,.224],[.314,.247],[.349,.221],[.371,.278],[.353,.336],[.305,.377],
    [.274,.434],[.193,.441],[.174,.415],[.106,.433],[.014,.429],[-.006,.483],
    [-.069,.512],[-.134,.506],[-.155,.532],[-.213,.551],[-.274,.587],
    [-.31,.512],[-.287,.471],[-.267,.359],[-.242,.317],[-.296,.287],
    [-.369,.294],[-.418,.316],[-.398,.227],[-.356,.158],[-.36,.116],
    [-.258,.049],[.087,-.093],
  ]
  const rounded=(p:V2[])=>p.flatMap(([x,y],i):V2[]=>{
    const [a,b]=p[(i+1)%p.length]
    return [[.824*x+.176*a,.824*y+.176*b],[.176*x+.824*a,.176*y+.824*b]]
  })
  for(const s of sides)m.at(0,0,0,-s*Math.PI/2,()=>{
    const shape=(v:V2[]):V2[]=>v.map(([x,y])=>[s*x,y])
    panel(m,shape(rounded(profile)),0,.121,cream,ochre)
    m.detail(()=>{
      const ridge=(path:V2[],w=.019,h=.022)=>moulding(m,shape([path[0],...rounded(path).slice(0,-2),path[path.length-1]]),.124,w,h,pale,groove)
      ridge([[.373,.232],[.318,.298],[.255,.286],[.197,.241],[.178,.167],[.201,.042],[.281,-.021]],.021)
      ridge([[.341,.348],[.257,.324],[.21,.36],[.128,.383],[.046,.382],[-.01,.343],[-.087,.31]])
      ridge([[.197,.274],[.136,.243],[.074,.224],[.001,.237],[-.017,.279],[.039,.308],[.087,.294]])
      ridge([[.163,.197],[.086,.142],[.024,.13],[-.021,.098],[-.089,.088],[-.15,.039]])
      ridge([[.171,.141],[.102,.082],[.03,.062],[-.052,.014]])
      ridge([[.046,.418],[-.047,.392],[-.114,.316],[-.112,.223],[-.17,.161],[-.302,.092]])
      ridge([[-.071,.399],[-.041,.464],[-.097,.486],[-.188,.49],[-.266,.549]],.017)
      ridge([[-.114,.255],[-.197,.217],[-.236,.251],[-.313,.243],[-.373,.283]],.017)
      m.ellipsoid(s*.067,.305,.123,.068,.061,.024,groove,12,5)
      m.ellipsoid(s*.067,.305,.138,.056,.049,.039,pale,10,5)
      m.ellipsoid(s*.19,.359,.145,.039,.034,.02,groove,8,4)
      m.ellipsoid(s*.19,.363,.158,.024,.021,.015,cream,8,4)
    })
  })
  m.detail(()=>{
    for(const s of sides){
      const horn:V3[]=[[s*.059,.392,.218],[s*.065,.478,.272],[s*.08,.561,.317],
        [s*.092,.591,.373],[s*.117,.606,.449],[s*.125,.602,.489]]
      for(let j=1;j<horn.length;j++)m.beam(horn[j-1],horn[j],.038-j*.004,iron,7,.034-j*.004,Skin.metal)
      m.beam([s*.078,.274,.351],[s*.075,.176,.381],.034,cream,7,.006)
    }
    m.ellipsoid(0,.299,.333,.132,.047,.054,ochre,9,5)
  })
}

function leader(m:Model){
  m.ellipsoid(0,.048,0,.069,.053,.151,cream,9,4)
  m.beam([0,.052,.094],[0,.119,.128],.054,ochre,6,.039)
  m.ellipsoid(0,.127,.144,.042,.033,.071,pale,8,4)
  m.ellipsoid(0,.092,-.106,.07,.074,.078,cream,8,4)
  m.beam([0,.073,-.015],[0,.182,.004],.049,pale,6,.024)
  m.ellipsoid(0,.195,.006,.027,.03,.031,cream,7,4)
  for(const s of sides){
    m.beam([s*.031,.087,-.129],[s*.048,.132,-.166],.019,pale,5,.007)
    m.beam([s*.049,.085,.013],[s*.052,.022,.059],.014,ochre,5,.012)
  }
}

function sitter(m:Model) {
  m.ellipsoid(0,.031,-.014,.047,.057,.068,cream,7,4)
  m.beam([0,.046,-.013],[0,.117,.032],.048,pale,6,.029)
  m.ellipsoid(0,.125,.049,.038,.031,.044,cream,7,4)
  for(const s of sides){
    m.beam([s*.029,.078,.02],[s*.028,-.009,.061],.018,ochre,4,.009)
    m.beam([s*.026,.133,.038],[s*.034,.161,.031],.011,ochre,4,.003)
  }
}

export function gymHip(m:Model,edge:(t:number)=>V3){
  const start=edge(0),end=edge(1),yaw=Math.atan2(start[0]-end[0],start[2]-end[2])
  const point=(t:number,y:number):V3=>{
    const [x,b,z]=edge(t)
    return [x,b+y,z]
  }
  for(let i=0;i<12;i++){
    const a=i/12,b=(i+1)/12
    m.beam(point(a,.082),point(b,.082),.127,ochre,6)
    m.beam(point(a,.207),point(b,.207),.079,cream,8)
  }
  m.at(...start,yaw,()=>{
    m.box(0,-.217,.01,.237,.386,.152,ochre)
    angleBeam(m)
  })
  m.at(...point(.803,.271),yaw,()=>hipHead(m))
  m.detail(()=>{
    m.at(...point(.063,.281),yaw,()=>leader(m))
    for(let i=0;i<6;i++)m.at(...point(.163+.081*i,.28),yaw,()=>sitter(m))
  })
}
