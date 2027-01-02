import { Model, Skin, unit } from './mesh.ts'
import { reliefStroke } from './reliefStroke.ts'
import { lerp, shade, TAU, type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { panel, moulding } from './stoneRelief.ts'

const stone=0xccbea5,light=0xeadfc8,cut=0x978774,patina=0xb5a48c
const coat=0xd7cbb7,low=0xb6a894

// Sections along a curved spine in side elevation. The first two entries
// give the centre (outwards, up), followed by the width and profile radii.
function sweep(m:Model,sections:number[][],col:number,n:number,off=0) {
  const rows=reliefStroke(sections,i=>sections[i][3])
  const last=sections.length-1
  const at=(i:number,j:number):V3=>{
    const [z,y,w]=sections[i]
    const {u,v,left,right}=rows[i]
    const c=Math.cos(j*TAU/n),r=c*(c>0?left:right)
    return [off+w*Math.sin(j*TAU/n),y+r*v,z+r*u]
  }
  for(let i=0;i<=last;i++){
    const k=m.index()
    for(let j=0;j<n;j++){
      const a=at(Math.max(i-1,0),j),b=at(Math.min(last,i+1),j)
      const p=at(i,j-1),q=at(i,j+1)
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
      const normal=unit(y*w-z*v,z*u-x*w,x*v-y*u)
      m.vertex(at(i,j),normal,shade(col,.947+.085*normal[1]),Skin.carving)
      if(i){
        const l=k+j,h=k+(j+1)%n
        m.face(l-n,l,h)
        m.face(h,h-n,l-n)
      }
    }
  }
  const ring=(i:number)=>Array.from({length:n},(_,j)=>at(i,j))
  m.cap(ring(0),col,Skin.carving)
  m.cap(ring(last).reverse(),col,Skin.carving)
}

// The leading beast looks back along the hip. Separate the upper and
// lower jaws, leaving the dark cut on the cheek open towards the lip.
function leader(m:Model){
  // The ear and brow stand well above the bridge of the nose. The
  // lower jaw drops towards the lip, leaving the corner of the mouth open.
  sweep(m,[[.057,.358,.02,.013],[.044,.356,.046,.038],[.023,.353,.058,.048],
    [.001,.35,.066,.052],[-.024,.345,.065,.058],[-.044,.341,.063,.058],
    [-.059,.335,.059,.049],[-.071,.33,.052,.038],[-.088,.323,.044,.029],
    [-.104,.317,.039,.024],[-.122,.31,.035,.022],[-.137,.306,.023,.02],
    [-.142,.305,.011,.011]],coat,12)
  sweep(m,[[.002,.311,.036,.013],[-.038,.303,.052,.024],[-.062,.296,.046,.019],
    [-.088,.287,.037,.014],[-.112,.278,.031,.012],[-.129,.275,.019,.008]],low,9)
  for(const s of sides){
    const p=(x:number,y:number,z:number):V3=>[x*s,y,z]
    m.beam(p(.031,.368,.01),p(.057,.397,.04),.03,coat,8,.022)
    m.ellipsoid(s*.055,.395,.039,.026,.024,.031,coat,10,5)
    m.ellipsoid(s*.073,.396,.037,.011,.015,.017,cut,8,4)
    m.ellipsoid(s*.082,.389,.027,.005,.009,.012,light,7,4)
    m.ellipsoid(s*.035,.382,-.041,.024,.019,.032,coat,9,5)
    m.ellipsoid(s*.05,.38,-.044,.011,.012,.013,cut,8,4)
    m.ellipsoid(s*.058,.381,-.044,.005,.006,.006,0x574437,7,4)
    m.beam(p(.045,.378,-.065),p(.047,.394,-.04),.006,light,6,.008)
    m.beam(p(.047,.394,-.04),p(.046,.384,-.02),.008,stone,6,.004)
    m.ellipsoid(s*.021,.32,-.132,.016,.016,.018,stone,8,4)
    m.ellipsoid(s*.033,.322,-.137,.007,.008,.007,0x76583e,6,4)
    const lip=[p(.053,.345,-.073),p(.06,.351,-.056),p(.065,.344,-.042),
      p(.065,.325,-.043),p(.058,.314,-.056),p(.049,.31,-.078),
      p(.036,.294,-.105),p(.023,.284,-.131)]
    for(let j=1;j<lip.length;j++)m.beam(lip[j-1],lip[j],.005,light,6,.006)
    m.ellipsoid(s*.059,.334,-.057,.007,.015,.014,0x674c35,9,5)
    m.beam(p(.055,.328,-.061),p(.024,.286,-.134),.009,0x70543d,6,.005)
  }
}

function animal(m:Model,i:number,floor:(z:number)=>number){
  const lead=i===0,foot=[.133,.143,.136,.126,.113][i],hock=floor(-.133)
  const z=[.04,.067,.08,.104,.111][i],h=[.355,.397,.394,.401,.404][i]
  const shoulder=.047+z*.437
  const spine=[
    [-.177,hock+.069,.011,.012],[-.166,hock+.068,.036,.035],
    [-.143,hock+.066,.052,.049],[-.119,hock+.066,.059,.055],
    [-.076,hock+.078,.059,.052],[-.034,hock+.099,.058,.051],
    [.003,hock+.131,.056,.055],[shoulder-.037,.146,.056,.056],
    [shoulder-.012,.169,.056,.058],
  ]
  if(lead){
    // Three shallow folds below the head follow the bend in the neck.
    sweep(m,[...spine,[.057,.202,.054,.057],[.048,.238,.053,.055],
      [.043,.256,.054,.057],[.04,.267,.054,.057],[.038,.274,.05,.053],
      [.035,.285,.056,.06],[.033,.291,.055,.058],[.031,.298,.052,.054],
      [.029,.306,.057,.059],[.027,.314,.056,.057],[.025,.322,.052,.053],
      [.021,.338,.051,.052],[.017,.353,.034,.038]],coat,12)
    leader(m)
  }else{
    const tilt=[0,.024,.03,.04,.035][i]
    sweep(m,[...spine,[z-.004,.203,.055,.056],[z-.012,.231,.054,.054],
      [z-.012,h-.118,.055,.055],[z-.01,h-.088,.057,.059],[z-.003,h-.061,.056,.055],
      [z+.011,h-.043,.047,.047],[z+tilt-.009,h-.025,.037,.039],
      [z+tilt,h-.01,.03,.03],[z+tilt+.006,h-.001,.016,.016],
      [z+tilt+.008,h+.001,.007,.007]],coat,10)
    for(const s of sides){
      // Two rounded ears sweep back below the upturned muzzle.
      sweep(m,[[z-.016,h-.104,.014,.015],[z-.037,h-.099,.024,.026],
        [z-.054,h-.089,.022,.024],[z-.066,h-.076,.016,.018],
        [z-.067,h-.067,.009,.011]],coat,8,s*.046)
      m.ellipsoid(s*.065,h-.092,z-.049,.006,.014,.012,low,6,4)
      m.ellipsoid(s*.048,h-.055,z+.007,.009,.01,.011,low,6,4)
      m.ellipsoid(s*.053,h-.055,z+.007,.005,.006,.007,cut,6,4)
      m.beam([s*.041,h-.043,z+.019],[s*.023,h-.012,z+tilt+.006],.004,cut,5,.003)
      m.ellipsoid(s*.017,h-.005,z+tilt-.009,.004,.004,.004,cut,6,4)
    }
  }
  for(const s of sides){
    const f=floor(foot)
    const step=lead?.012:.007
    // The leader sits on the steepest part of the kick. Fit the wrist
    // and elbow between its raised paw and the shoulder, in that order.
    const wrist=f+Math.min(.044,(.155-f)*.49)
    sweep(m,[[foot+.009,f-.009,.019,.021],[foot+.004,f+.007,.022,.023],
      [foot-.007,lerp(f,wrist,.55),.02,.02],[foot-.014,wrist,.021,.021],
      [foot-.026,lerp(wrist,.155,.55),.022,.023],[shoulder+step*2,.155,.026,.029],
      [shoulder,.177,.026,.026],[shoulder-.006,.194,.014,.018]],coat,8,s*.032)
    // Fold the rear legs back at the heel and rest the claws on the coping.
    sweep(m,[[-.114,hock+.079,.017,.016],[-.13,hock+.069,.02,.022],
      [-.143,hock+.054,.022,.023],[-.145,hock+.042,.023,.022],
      [-.138,hock+.03,.022,.021],[-.121,hock+.024,.021,.019],
      [-.088,floor(-.088)+.024,.022,.018],[-.062,floor(-.062)+.025,.019,.016],
      [-.051,floor(-.051)+.023,.016,.015],[-.032,floor(-.032)+.018,.009,.01]],coat,8,s*.041)
    m.beam([s*.062,hock+.035,-.125],[s*.062,floor(-.056)+.024,-.061],.003,cut,5)
    m.ellipsoid(s*.043,floor(-.061)+.013,-.053,.021,.014,.026,stone,8,4)
    m.ellipsoid(s*.033,f+.004,foot+.009,.026,.021,.029,stone,7,4)
  }
  const tip=[.084,.151,.184,.207,.238][i]
  const u=[-.256,-.243,-.244,-.25,-.226][i]
  const start=hock+.055
  const p=(f:number)=>lerp(start,tip,f)
  sweep(m,[[-.13,start+.013,.02,.02],[-.168,start,.016,.016],
    [-.192,p(.024),.014,.014],[u+.033,p(.137),.012,.014],
    [u+.011,p(.245),.011,.012],[u+.001,p(.392),.01,.011],
    [u-.007,p(.562),.009,.009],[u-.008,p(.685),.008,.008],
    [u-.004,p(.814),.007,.007],[i===4?u+.016:u+.006,p(.951),.005,.005],
    [i===4?u+.041:u+.012,tip,.002,.002]],coat,6)
}

// Angular double cloud, stepped along the outline instead of two disks.
// Draw the matching relief on the two broad faces of the cap.
export function cloud(m:Model,scale:number) {
  const contour:V2[]=[[-1.714,-.012],[-1.714,.589],[-1.678,.589],[-1.678,.711],
    [-1.6,.711],[-1.6,.764],[-1.42,.764],[-1.42,.806],[-1.179,.806],
    [-1.179,.756],[-.968,.756],[-.968,.87],[-.824,.956],[-.703,1.113],
    [-.625,1.113],[-.625,1.161],[-.432,1.161],[-.432,1.125],[-.172,1.125],
    [-.172,1.18],[.041,1.18],[.041,1.139],[.122,1.139],[.122,1.076],
    [.198,1.076],[.198,.778],[.166,.73],[.166,.6],[.208,.569],[.208,.42],
    [.133,.351],[.076,.261],[-.086,.155],[-.153,-.012]]
  const z=Math.max(.159,.272*scale)
  const paths:V2[][]=[
    [[-1.462,.535],[-1.407,.593],[-1.218,.593],[-1.218,.54],[-1.139,.54],[-1.139,.456],
      [-1.113,.456],[-1.113,.348],[-1.517,.348],[-1.517,.533],[-1.561,.533],[-1.561,.673],[-1.468,.723]],
    [[-.197,.836],[-.305,.836],[-.305,.692],[-.517,.692],[-.517,.777],[-.631,.777],[-.631,.728],
      [-.702,.728],[-.702,.644],[-.75,.644]],
    [[-.346,.318],[-.445,.318],[-.445,.429],[-.502,.429],[-.502,.497],[-.671,.497],
      [-.671,.433],[-.754,.433],[-.754,.319],[-.602,.319]],
    [[.083,.336],[.045,.383],[.045,.869],[-.017,.869],[-.017,.928],[-.189,.928],
      [-.189,.967],[-.571,.967],[-.571,1.011],[-.679,1.011],[-.769,.9],[-.9,.846],[-.9,.215]]
  ]
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    const face=(p:V2[])=>p.map(([x,y]):V2=>[x*scale*s,y*scale])
    panel(m,face(contour),-.003,z,0xb7aa96,0x867763)
    m.detail(()=>{
      for(const path of paths){
        // A dark recessed stroke and its narrower raised inner lip.
        // The two faces meet below the summit of the angular scroll.
        const stroke=face(path)
        moulding(m,stroke,z+.003,.047*scale,.012*scale,0x584e43,0x796856)
        moulding(m,stroke,z+.016*scale,.022*scale,.026*scale,0xb6a791,0xddcfb9)
      }
    })
  })
}

// Each hip ends in a different, smaller pair of angular scrolls. The
// relief sits on the rake, one step higher on the side of the gable.
function hipScrolls(m:Model){
  const tablet:V2[]=[
    [0,-.211],[0,.002],[.015,.002],[.015,.053],[.039,.053],[.039,.078],
    [.116,.078],[.116,.057],[.207,.057],[.207,.128],[.225,.128],
    [.225,.174],[.251,.174],[.251,.206],[.334,.206],[.334,.188],
    [.438,.188],[.438,.207],[.501,.207],[.501,.181],[.527,.181],
    [.527,.145],[.557,.145],[.557,.108],[.581,.108],[.581,-.183],
    [.322,-.183],[.322,-.206],[.264,-.206],[.264,-.211]]
  const small:V2[]=[
    [0,.004],[.014,.004],[.014,.051],[.039,.051],[.039,.078],[.116,.078],[.116,.057],
    [.238,.057],[.238,-.065],[.209,-.065],[.209,-.091],[.126,-.091],[.126,-.073],
    [.091,-.073],[.091,-.006],[.123,-.011],[.158,-.037],[.207,-.037],[.207,.027],
    [.091,.027],[.091,.046],[.064,.046],[.064,.022],[.044,.022],[.044,-.021],
    [.027,-.021],[.027,-.061],[.052,-.061],[.052,-.184],[.163,-.184],[.163,-.202],
    [.224,-.202],[.224,-.169],[.252,-.169],[.252,-.211],[.018,-.211],[.018,-.087],[0,-.087]]
  const large:V2[]=[
    [.205,.078],[.205,.127],[.226,.127],[.226,.173],[.251,.173],[.251,.206],
    [.334,.206],[.334,.188],[.438,.188],[.438,.207],[.501,.207],[.501,.181],
    [.527,.181],[.527,.145],[.557,.145],[.557,.108],[.581,.108],[.581,-.183],
    [.322,-.183],[.322,-.155],[.281,-.155],[.281,-.126],[.259,-.126],
    [.259,.081],[.289,.081],[.289,.111],[.482,.111],[.482,.081],[.513,.081],
    [.513,-.064],[.484,-.064],[.484,-.099],[.367,-.099],[.367,-.065],
    [.338,-.065],[.338,.027],[.377,.016],[.413,-.023],[.461,-.023],
    [.461,.061],[.317,.061],[.317,.012],[.302,.012],[.302,-.078],[.323,-.078],
    [.323,-.106],[.353,-.106],[.353,-.139],[.547,-.139],[.547,.084],[.525,.084],
    [.525,.116],[.498,.116],[.498,.146],[.474,.146],[.474,.166],[.458,.166],[.458,.148],
    [.305,.148],[.305,.173],[.282,.173],[.282,.147],[.254,.147],[.254,.106],[.237,.106],[.237,.078]]
  for(const s of sides)m.at(0,0,0,s*Math.PI/2,()=>{
    const face=(pts:V2[])=>pts.map(([u,v]):V2=>[s*u,v])
    const rake=([u,v,z]:V3):V3=>[s*.026+.983*u-.183*v*s,.183*u*s+.983*v,z]
    panel(m,face(tablet),0,.145,patina,stone,rake)
    for(const outline of [small,large])panel(m,face(outline),.142,.168,light,cut,rake)
  })
}

// Local +Z points out along the diagonal, the origin is the last roll.
// The projecting nose curves up past it, and a little round boss hangs
// below. The top, reveal, rounded base and animals share the same curve.
export function hip(m:Model,length:number,level:(s:number)=>number,skew:number) {
  const reach=.506,first=-reach
  const cap=(s:number)=>level(s)+.424
  const edge:V2[]=[[.1,0],[.111,-.023],[.112,-.122],[.12,-.136],[.12,-.159],[.097,-.177],
    [.098,-.238],[.126,-.247],[.144,-.269],[.152,-.316],[.137,-.375],[.101,-.429]]
  const sections=[first,first+.019,first+.047,first+.076,first+.117,first+.161,first+.238,first+.389,0,
    ...Array.from({length:12},(_,i)=>length*(i+1)/12)]
  // Tuck the rounded belly up into the cap, ending in a single nose.
  // Only the short flat at the tip is closed by an upright face.
  const pt=(s:number,x:number,y:number):V3=>{
    const t=Math.min(1,(s-first)/.206)
    const h=cap(s),tuck=(1-t)**2*Math.max(0,-y-.128)
    return [x*(1-tuck*.76),h+y+tuck*.936,-s]
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    m.quad(pt(a,-.1,0),pt(a,.1,0),pt(b,.1,0),pt(b,-.1,0),light,Skin.granite)
    for(const sign of sides){
      for(let j=1;j<edge.length;j++){
        const [x,y]=edge[j-1],[u,v]=edge[j]
        const l=sign>0?a:b,r=sign>0?b:a
        m.quad(pt(l,sign*x,y),pt(l,sign*u,v),pt(r,sign*u,v),pt(r,sign*x,y),
          j===5||j===6?cut:j===1||j===8?light:stone,Skin.granite)
      }
    }
    m.quad(pt(b,-.101,-.429),pt(b,.101,-.429),pt(a,.101,-.429),pt(a,-.101,-.429),patina)
  }
  const y=level(0)
  for(let i=1;i<edge.length;i++){
    const [x,a]=edge[i-1],[u,b]=edge[i]
    m.quad(pt(first,-u,b),pt(first,u,b),pt(first,x,a),pt(first,-x,a),stone,Skin.granite)
  }
  const arm:V2[]=[[-3.453,3.851],[-2.447,4.09],[-1.346,4.642],[-.599,y-.133],
    [.043,y+.066],[.187,y+.115],[.146,y-.057],[.073,y-.133],[-.041,y-.179],
    [-.077,y-.292],[-.156,y-.365],[-.496,y-.527],[-1.256,4.192],
    [-2.488,3.576],[-2.668,3.601],[-2.759,3.562],[-2.865,3.54],[-3.371,3.534]]
  // The lower cantilever runs back to the corner post while the
  // coping above runs to the gable. Close both cheeks on this line.
  const offset=(z:number)=>-Math.min(z,0)*skew
  for(const s of sides)m.at(0,0,0,-s*Math.PI/2,()=>{
    panel(m,arm.map(([z,h])=>[z*s,h]),0,.118,patina,cut,
      ([u,h,v])=>[u,h,v-s*offset(u*s)])
  })
  m.detail(()=>{
    // Shallow oval relief in the sloping underside of the projecting tip.
    const oval=(t:number,r:number,h:number)=>{
      const section=first+.126+.043*r*Math.cos(t)
      const [x,y,z]=pt(section,.078*r*Math.sin(t),-.429)
      return [x,y-h*.52,z+h*.85] as V3
    }
    for(let j=0;j<16;j++){
      const a=j*TAU/16,b=(j+1)*TAU/16
      m.quad(oval(a,1,.011),oval(b,1,.011),oval(b,.881,.023),oval(a,.881,.023),cut)
      m.tri(oval(a,.881,.023),oval(b,.881,.023),oval(0,0,.043),stone,Skin.granite)
    }
    // One crosswise drum under the carved nose, with two concentric
    // disks on either end. The narrow bead follows the rake of the beam.
    m.beam([-.145,y-.062,.064],[.145,y-.062,.064],.092,stone,16)
    for(const s of sides){
      m.beam([s*.143,y-.062,.064],[s*.154,y-.062,.064],.092,stone,16,.089)
      m.beam([s*.148,y-.062,.064],[s*.174,y-.062,.064],.068,patina,16,.064)
      m.ellipsoid(s*.174,y-.062,.064,.007,.061,.061,stone,16,4)
      m.beam([s*.117,y-.121,.017],[s*.117+offset(-.724),y-.448,-.724],.016,stone,6)
    }
    for(let i=0;i<5;i++){
      const dist=[-.278,.207,.704,1.201,1.682][i]
      const h=cap(dist)
      m.at(0,h,-dist,0,()=>animal(m,i,z=>cap(dist-z)-h))
    }
    m.at(0,cap(2.089),-2.089,0,()=>hipScrolls(m))
  })
}
