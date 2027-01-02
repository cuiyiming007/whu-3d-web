import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone, weathered } from './heritage.ts'
import { frontEdges, lowerEntry as door, stairCourt as p } from './scienceTerrace.ts'
import { condenser } from './campusFittings.ts'
import { lowerWall } from './scienceLower.ts'
import { type V3 } from './math.ts'

const stone=0xb7ab97,tread=0xbfb2a0,basalt=0x918474,iron=0x424944
const {high,low,foot,corner,side,lab,upper,bottom,wall,edge,rim,toe,landing,level,halfWidth}=p

function steps(m:Model,x:number,y:number,z:number,w:number,rise:number,run:number,n:number){
  const d=run/n,h=rise/n
  for(let i=0;i<n;i++){
    const a=z-(i+.5)*d,b=y+i*h
    m.platform(x,y-.45,a,w-.026,b-y+h+.407,d+.009,basalt,Skin.ashlar,basalt,0,.768)
    m.platform(x,b-.022,a,w,h+.022,d+.008,0x9f9082,Skin.granite,i%2?tread:stone,Skin.granite,.751)
    m.detail(()=>m.wall(x,b+h-.029,a+d*.5+.011,w,.028,limestone))
  }
}

// Pierced balustrades. The recessed post heads, short projecting feet and
// double T cut-outs are visible from the lower court as well as from above.
const rail={stone,cement,limestone,weathered}
const courtRail={stone:0x8d8175,cement:0x9f9386,limestone:0x958a7e,weathered:0x615854}
export function carvedRail(m:Model,a:V3,b:V3,n:number,court=false) {
  const {stone,cement,limestone,weathered}=court?courtRail:rail
  const l=Math.hypot(a[0]-b[0],a[2]-b[2]),k=(b[1]-a[1])/l
  m.at(a[0],a[1]-(court?.143:0),a[2],Math.atan2(a[2]-b[2],b[0]-a[0]),()=>{
    const pt=(x:number,y:number,z=0):V3=>[x,y+k*x,z]
    const run=(y:number,h:number,d:number,c:number)=>{
      for(const s of sides){
        const u=s===1?0:l,v=l-u
        m.quad(pt(u,y,d*s),pt(v,y,d*s),pt(v,y+h,d*s),pt(u,y+h,d*s),c,Skin.granite,l,h,.788)
      }
      m.quad(pt(0,y+h,d),pt(l,y+h,d),pt(l,y+h,-d),pt(0,y+h,-d),c,Skin.granite,l,d*2)
    }
    run(-.036,.444,.114,stone)
    run(.811,.126,.141,cement)
    if(!k)run(-.124,.108,.214,basalt)
    for(let i=0;i<=n;i++){
      const x=i*l/n,y=k*x
      m.box(x,y-.247,0,.253,1.214,.327,cement,Skin.granite)
      m.box(x,y+.924,0,.331,.327,.352,limestone,court?Skin.washed:Skin.granite,court?.762:1)
      m.detail(()=>{
        m.box(x,y-.255,0,.283,.103,.425,stone,Skin.granite)
        m.box(x,y+1.24,0,.318,.036,.331,limestone)
        m.box(x,y+1.269,0,.284,.027,.296,cement)
        for(const s of sides){
          // Carve the panel by framing the recessed, darker face.
          m.wall(x,y+.973,s*.179,.235,.224,weathered,court?Skin.washed:0,.235,1,court?.812:1)
          for(const t of sides){
            m.box(x+t*.131,y+.959,s*.188,.049,.265,.035,cement,Skin.granite)
            m.box(x,y+1.074+t*.112,s*.189,.249,.041,.034,cement)
          }
          m.box(x,y+.009,s*.166,.224,.855,.034,stone,Skin.granite)
          m.box(x,y+.055,s*.188,.178,.751,.027,cement,Skin.granite)
        }
        if(!i)return
        const pitch=l/n
        if(k){
          line(2,pitch*.535,t=>{
            const u=x-pitch*.5+t
            m.box(u,u*k+.395,0,.127,.442,.174,stone,Skin.granite)
            for(const h of [.406,.75]){
              m.box(u,u*k+h,0,.362,.074,.201,cement,Skin.granite)
              m.box(u,u*k+(h<.54?h+.053:h-.097),0,.216,.111,.193,stone)
            }
          })
          return
        }
        // Three horizontal stone courses below the perforated part. The
        // brackets at the posts are half the width of the middle bracket.
        for(const y of [.049,.172,.295])for(const s of sides)
          m.wall(x-pitch*.5,y,s*.119,pitch-.279,.011,0x80725e)
        if(pitch<1.065)return
        const size=Math.min(1.169,pitch/2.051)
        for(const t of [-1,0,1]){
          const u=x+pitch*(.407*t-.5)
          m.box(u,.411,0,.158,.404,.187,stone,Skin.granite)
          for(const side of sides){
            if(t===side)continue
            m.box(u+side*.125*size,.399,0,.27*size,.062,.236,cement,Skin.granite)
            m.box(u+side*.121*size,.729,0,.259*size,.086,.227,stone,Skin.granite)
            m.box(u+side*.214*size,.69,0,.087*size,.051,.169,stone)
          }
          for(const h of [.541,.592])m.box(u,h,0,.208*size,.046,.235,limestone)
        }
      })
    }
  })
}

function basementWindow(m:Model,x:number,z:number,w=.57,bars=false){
  const y=-2.078
  m.wall(x,y,z+.008,w+.097,1.672,0x665344)
  m.wall(x,y+.043,z+.019,w,1.627,0x753529)
  m.wall(x,y+.104,z+.033,w-.092,1.476,0x434646,Skin.glass,2,4,.584)
  m.detail(()=>{
    m.box(x,y+1.645,z+.054,w+.157,.132,.181,stone,Skin.granite,.772)
    m.box(x,y-.063,z+.017,w+.106,.094,.193,cement)
    if(bars){
      line(4,w-.116,t=>m.box(x+t,y,z+.061,.025,1.657,.033,iron))
      m.wall(x,y+.842,z+.082,w,.026,iron)
    }
  })
}

/** Beneath the long laboratory gallery, the short basement casements
 * have two leaves and a narrow, separately glazed transom. On the west
 * the garden path climbs until it reaches the upper level. */
function labBasement(m:Model,s:number) {
  const count=s>0?12:9,frame=0x434449
  m.at(0,0,lab+.026,0,()=>{
    m.box(s*44.443,-.131,0,37.814,.167,.318,cement,Skin.granite)
    m.box(s*44.443,-.231,-.037,37.714,.117,.261,weathered,Skin.granite)
    for(let i=0;i<count;i++){
      const x=s*(29.353+2.627*i),height=s>0?2.035:2.035-.181*i
      const y=-.511-height
      m.wall(x,y-.127,.012,1.562,height+.204,0x705f4e)
      m.wall(x,y-.018,.027,1.394,height+.034,frame)
      m.wall(x,y+.081,.049,1.232,height-.176,0x425761,Skin.glass,4,i>=6&&s<0?2:4,.728)
      m.box(x,y-.157,.038,1.569,.129,.173,stone,Skin.granite)
      m.detail(()=>{
        m.wall(x,y,.067,.082,height,frame)
        m.box(x,-1.026,.09,1.414,.107,.112,frame)
        m.box(x,-.497,.061,1.636,.141,.186,cement,Skin.granite)
        for(const k of sides){
          m.wall(x+k*.607,y,.083,.033,height,frame)
          m.wall(x+k*.31,y,.091,.029,height,frame)
        }
        if(height>1.87)for(const h of [.538,1.002])m.wall(x,y+h,.081,1.318,.046,frame)
      })
    }
    if(s>0){
      m.box(44.517,-2.821,.014,36.886,.134,.201,weathered,Skin.render)
      for(const x of [32.144,34.09,49.026,50.227,57.502])condenser(m,x,-3.769)
    }
    for(let i=0;i<15;i++){
      const x=s*(27.109+i*2.318)
      m.box(x,-.522,.104,.236,.389,.253,cement,Skin.granite)
      m.box(x,-.31,.117,.348,.193,.288,stone,Skin.granite)
    }
  })
}

function flankSteps(m:Model){
  for(const s of sides){
    for(let j=0;j<door.count;j++){
      const d=door.run/door.count
      m.box(.882*s,low,door.bottom-corner-(j+.5)*d,.169,.259+door.height*(j+1)/door.count,d+.021,stone,Skin.ashlar)
    }
  }
  m.box(0,low-.125,.359,door.width,.125+door.height,.723,stone,Skin.granite)
  steps(m,0,low,door.bottom-corner,door.width-.225,door.height,door.run,door.count)
}

/** Between each side door and the long laboratory wall a convex arc
 * replaces the square corner. The parapet is solid on this short return. */
function roundedCorner(m:Model,s:number){
  const r=p.curve
  const point=(k:number,y:number,dr=0):V3=>{
    const a=(s>0?k:10-k)*Math.PI/20
    return [s*(corner+(r+dr)*Math.sin(a)),y,lab+(r+dr)*Math.cos(a)]
  }
  for(let i=0;i<10;i++){
    m.quad(point(i,low-.368),point(i+1,low-.368),point(i+1,high),point(i,high),stone,Skin.ashlar,.239,4.446,.72)
    m.tri([s*corner,high,lab],point(i,high),point(i+1,high),0xc1b6a7,Skin.flagstone)
    for(const [y,h,d,c] of [[-.218,.289,.121,weathered],[.07,.793,.068,cement],[.861,.114,.141,limestone]]){
      m.quad(point(i,y,d),point(i+1,y,d),point(i+1,y+h,d),point(i,y+h,d),c,Skin.granite)
      m.quad(point(i,y+h,d),point(i+1,y+h,d),point(i+1,y+h,-d-.113),point(i,y+h,-d-.113),c,Skin.granite)
    }
    m.quad(point(i+1,high,-.18),point(i,high,-.18),point(i,.964,-.18),point(i+1,.964,-.18),cement,Skin.render)
    m.detail(()=>{
      for(const y of [.039,.299,.732,.911])
        m.beam(point(i,y,.109),point(i+1,y,.109),.033,y>.8?limestone:weathered,4)
    })
  }
}

// The continuous front wall carries the gallery above. The paved middle
// walk turns around its ends to descend to two more doors on the sides.
function plinth(m:Model){
  m.platform(0,-4.537,(side+lab)*.5,(corner-.335)*2,high+4.537,side-lab+.004,stone,Skin.ashlar,
    0xc1b6a7,Skin.flagstone,.756)
  m.platform(0,-4.54,(wall+side)*.5,upper*2,high+4.54,wall-side+.002,stone,Skin.ashlar,
    0xc4b9aa,Skin.flagstone,.687)
  m.wall(3.89,-2.254,wall+.007,1.161,.443,0x948673,Skin.granite)
  for(const s of sides){
    m.platform(s*40.327,-4.58,lab-.396,46.039,4.626,.787,stone,Skin.ashlar,stone,Skin.paving,.747)
    // Each end of the cross stair has four full panels, followed by
    // the curved solid section. The long gallery has a slightly wider pitch.
    for(const [i,[a,b,c,d]] of frontEdges.entries())
      carvedRail(m,[s*a,high,b],[s*c,high,d],[4,4,4,21,1][i])
    roundedCorner(m,s)
    if(s>0)m.detail(()=>{
      const x=23.642,z=lab+.226
      m.column(x,-2.88,z,.071,5.887,0xb2b7b7,8,.055)
      for(const y of [-.577,.657])m.box(x,y,z-.096,.141,.086,.243,iron)
      m.box(x-.21,2.867,z,.471,.061,.054,0xcdd3d2)
      m.box(x-.406,2.921,z,.044,.147,.046,iron)
      m.beam([x-.391,3.091,z],[x-.501,3.033,z+.143],.084,0xe4e4de,9)
      m.beam([x-.492,3.038,z+.136],[x-.513,3.027,z+.169],.058,iron,8)
    })
    const pipe=s*(corner+p.curve+.19)
    m.column(pipe,low+.444,lab+.189,.091,3.049,iron,10)
    m.detail(()=>{
      m.beam([pipe,low+.454,lab+.189],[pipe,low+.141,lab+.476],.093,iron,9)
      m.beam([pipe,-.628,lab+.189],[pipe,-.464,lab-.061],.095,iron,9)
      for(const h of [-3.558,-2.578,-.786])m.column(pipe,h,lab+.189,.117,.067,basalt,10)
    })
    labBasement(m,s)
    basementWindow(m,s*8.72,wall,.733,true)
    m.at(s*corner,0,door.z,s*Math.PI/2,()=>{
      lowerWall(m,s)
      flankSteps(m)
    })
    for(const [i,w] of [[0,1.205],[1,1.054],[2,.812],[3,.803],[4,.786]])
      basementWindow(m,s*(19.74+i*1.93),lab,w,i>2)
    // Transverse stairs have full-height outer cheeks, with the same
    // inset cap as the adjoining stone balustrade.
    const z=(side+wall)*.5
    m.at(0,0,z,s*Math.PI/2,()=>steps(m,0,low,bottom,wall-side-.116,high-low,bottom-upper,p.risers))
    m.platform(s*(corner+upper)*.5,low-.461,wall-.15,corner-upper+.025,.524,.357,stone,Skin.ashlar,stone,0)
    for(const t of sides){
      const a=s*upper,b=s*bottom,v=wall-.102+.144*t
      const upperEdge:V3=[a,high+.374,v],footEdge:V3=[b,low+.294,v]
      if(s*t>0)m.quad([a,low,v],[b,low,v],footEdge,upperEdge,cement,Skin.ashlar,bottom-upper,high-low,.785)
      else m.quad([b,low,v],[a,low,v],upperEdge,footEdge,cement,Skin.ashlar,bottom-upper,high-low,.785)
    }
    m.beam([s*upper,high+.389,wall-.102],[s*bottom,low+.313,wall-.102],.228,limestone,4,.228,Skin.granite)
    m.box(s*bottom,low-.037,wall-.099,.348,.661,.388,cement,Skin.granite)
  }
}

function slopingSlab(m:Model,x:number,w:number,z:number,l:number,y:number,h:number,c:number){
  const a=x-w/2,b=x+w/2,total=Math.hypot(l,h)
  m.quad([a,y,z],[b,y,z],[b,y+h,z-l],[a,y+h,z-l],c,Skin.granite,w,total,.881)
  if(w>1.3)m.detail(()=>{
    const k=l>4?.516:.567
    const u=(x:number,t:number):V3=>[x,y+h*t+.008,z-l*t]
    m.quad(u(a,k),u(b,k-.021),u(b,k-.014),u(a,k+.005),0x716459)
  })
  for(const s of sides){
    const u=x+s*w/2
    m.quad([u,y-.554,z],[u,y-.554,z-l],[u,y+h,z-l],[u,y,z],c,Skin.granite,l,h,.78)
  }
  m.wall(x,y-.552,z,w,.552,c,Skin.granite)
}
function volute(m:Model,s:number,large:boolean){
  // Rounded stone scrolls on the inclined curbs either side of the
  // avenue steps. The larger pair faces the intermediate landing.
  const a=large?.387:.262,face=.185*s
  m.at(0,a*.842,0,Math.PI/2,()=>{
    m.ellipsoid(0,0,0,a*1.346,a,.184,stone,12,6,false,Skin.granite)
    m.box(-.089,-.981*a,0,a*2.153,.711*a,.321,stone,Skin.granite,.812)
    m.detail(()=>{
      for(const j of [0,1,2])m.ellipsoid((j-.844)*a*.921,-a*.395*j,0,.481*a,a*.433,.151,limestone,8,4)
      const q=(j:number):V3=>{
        const t=j*.437-.942,r=a*(1.073-.046*j)
        return [r*Math.cos(t),r*Math.sin(t),face]
      }
      for(let j=0;j<19;j++)m.beam(q(j),q(j+1),.043,0x827560,5)
    })
  })
}
function lantern(m:Model){
  m.column(0,low,0,.063,2.96,iron,7,.047)
  m.column(0,low,0,.144,.773,iron,7,.087)
  for(const s of sides){
    const x=s*.366
    m.beam([0,low+2.213,0],[x,low+2.459,0],.034,iron,6)
    m.column(x,low+2.451,0,.099,.47,0xd5caac,4,.171)
    m.column(x,low+2.915,0,.224,.185,iron,4,.024)
    for(const a of sides)for(const b of sides)
      m.beam([x+a*.069,low+2.454,.069*b],[x+a*.117,low+2.915,.117*b],.016,iron,4)
  }
}

function approach(m:Model){
  const w=halfWidth-.101
  for(const [z,a,y,h,n] of [[toe,landing,foot,level-foot,p.first],[p.break,rim,level,low-level,p.second]]){
    for(const s of sides){
      steps(m,s*2.094,y,z,2.311,h,z-a,n)
      slopingSlab(m,s*3.523,.563,z,z-a,y+.046,h,tread)
    }
    slopingSlab(m,0,1.872,z,z-a,y+.076,h,0x928278)
  }
  m.platform(0,level-1.462,(p.break+landing)/2,2*w,1.462,landing-p.break+.019,
    stone,Skin.ashlar,tread,Skin.granite)
  m.platform(0,foot-.564,(toe+p.end)/2,2*w,.564,p.end-toe+.019,stone,Skin.ashlar,basalt,Skin.granite)
  for(const s of sides){
    const a=s*w
    slopingSlab(m,a,.24,toe,toe-landing,foot+.309,level-foot,basalt)
    m.at(a,foot+.304,toe-.197,0,()=>volute(m,s,false))
    m.at(a,level+.283,landing-.037,0,()=>volute(m,s,true))
    carvedRail(m,[a,level,landing],[a,level,p.break],1)
    carvedRail(m,[a,level,p.break],[a,low,rim],2)
    m.at(s*4.517,0,23.954,0,()=>lantern(m))
  }
  steps(m,p.leftPath,foot,toe,2.362,low-foot,toe-rim,23)
  for(const s of sides)slopingSlab(m,p.leftPath+s*1.127,.196,toe,toe-rim,foot+.146,low-foot,basalt)
  for(const [a,b] of [[halfWidth,edge],[-edge,p.leftPath-1.259],[p.leftPath+1.259,-halfWidth]]){
    carvedRail(m,[a,low,rim],[b,low,rim],Math.max(1,Math.round((b-a)/2.52)))
  }
}

export function scienceTerraces(m:Model) {
  m.platform(0,low-1.481,(wall+rim)*.5,edge*2,1.481,rim-wall+.055,stone,Skin.ashlar,
    0xc0b29e,Skin.paving)
  for(const s of sides)m.platform(s*(edge+corner)*.5,low-1.237,(lab+wall)*.5,edge-corner+.023,1.237,
    wall-lab+.006,stone,Skin.ashlar,0xbbaa96,Skin.paving)
  plinth(m)
  approach(m)
}
