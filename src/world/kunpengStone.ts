import { Model, Skin, unit } from './mesh.ts'
import { clamp, lerp, shade, smooth, TAU, type V3 } from './math.ts'
import { head } from './kunpengHead.ts'
import { dedication } from './kunpengScript.ts'
import { sides } from './details.ts'

const marble=0xdfded9, ivory=0xeae9e1

function surfaceNormal(a:V3,b:V3,p:V3,q:V3):V3 {
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
  return unit(y*w-z*v,z*u-x*w,x*v-y*u)
}

// Horizontal profiles of the central carving in metres, from the stream of
// water under the fish to the raised head of the bird. Centre is on the yz
// plane. Offsetting successive profiles produces the S in the side elevation.
type Section=[y:number,z:number,rx:number,rz:number,tilt?:number,forward?:number,value?:number,seam?:boolean]
function carve(m:Model,sections:Section[],close=true,scaled=false) {
  const base=m.index()
  const count=32, last=sections.length-1
  // Section of the bird's back under the three short feather tips.
  // Flatten the sides of the arc where the returns merge into the wing.
  const shoulder=sections.map(([y])=>scaled?smooth(2.248,2.453,y)*smooth(2.612,2.496,y):0)
  const sample=(i:number,j:number):V3=>{
    const [y,z,rx,rz,tilt=0,forward=0,,seam]=sections[i]
    const a=j*TAU/count,c=Math.cos(a)
    // The breadth of the breast is forward of the wing root.
    // The line below the cheek wanders up and down on the stone.
    const shift=seam?Math.abs(c)*(.009*Math.cos(7*a)-.012)-.022*Math.max(0,c)**2:0
    const back=shoulder[i]*Math.max(0,-c)
    return [rx*Math.sin(a),y+tilt*c+shift,z+rz*c+(forward-.238*back)*(1-c*c)-.04*back]
  }
  for(let i=0;i<=last;i++) {
    if(scaled&&i>11&&i<21)continue
    const row=m.index()
    for(let j=0;j<count;j++) {
      const a=sample(i,j-1),b=sample(i,j+1),p=sample(Math.max(i-1,0),j),q=sample(Math.min(i+1,last),j)
      const n=surfaceNormal(a,b,p,q)
      const at=sample(i,j)
      m.vertex(at,n,shade(marble,tint(at,n)*(sections[i][6]??1)),Skin.carving)
      if(i>0&&(!scaled||i!==21)) {
        const l=row+j,r=row+(j+1)%count
        m.face(l-count,r-count,r)
        m.face(l-count,r,l)
      }
    }
  }
  const ring=(i:number)=>Array.from({length:count},(_,j)=>sample(i,j))
  m.cap(ring(0).reverse(),marble,Skin.carving)
  if(close)m.cap(ring(last),marble,Skin.carving)
  if(scaled)scaledBack(m,sample,base+11*count)
}

// Each row of scales follows a different arc round the back. Positions
// are measured in section numbers, with angular offsets in 32nds of a
// turn for each scale centre, followed by the extent of the carving.
// The narrowing at the foot is visible above the folded fin.
const scales=[
  [11,2,4,6,8,10,0],
  [11.71,2,3.74,5.37,7.03,9.12,6],
  [12.2,2.05,3.67,5.03,6.45,8.77,6.4],
  [12.56,2.1,3.71,5.13,6.58,8.91,6.58],
  [12.95,2.18,3.87,5.33,6.75,9.01,6.73],
  [13.43,2.28,4.03,5.55,6.99,9.12,6.87],
  [13.98,2.36,4.2,5.73,7.12,9.19,7.04],
  [14.57,2.45,4.36,5.9,7.33,9.36,7.19],
  [15.09,2.55,4.47,6.07,7.53,9.5,7.44],
  [15.62,2.78,4.77,6.46,8.08,9.86,7.76],
  [16.22,3.02,5.18,7.03,8.86,10.45,8.44],
  [16.87,3.09,5.36,7.27,9.1,10.62,9.54],
  [17.66,3.1,5.32,7.18,9.01,10.54,10.64],
  [18.64,2.85,4.67,6.13,7.56,9.16,9.26],
  [19.61,2.47,3.93,5.17,6.57,8.4,7.68],
  [20.52,2.18,3.63,5.28,7.21,9.41,.25],
  [21,2,4,6,8,10,0],
]
function tint(at:V3,n:V3) {
  const under=clamp((at[2]-.142)*3)*clamp((2.47-at[1])*5)*clamp((at[1]-2.04)*9)
  const stain=under*clamp(-n[1]*1.394)*clamp(1.227-4.197*Math.abs(at[0]))
  return .98+n[1]*.067-.122*under-.185*stain
}

// Replaces the band between sections 11 and 21, sharing both rings with
// the simpler profiles. Eight cuts across a scale define its curved lip.
// Shift alternate rows by half a scale so the ends meet the row above.
function scaledBack(m:Model,sample:(i:number,j:number)=>V3,lo:number) {
  const steps=[0,.04,.154,.376,.75]
  const lip=[
    // distance from the notch, relief in mm, value
    [0,-1.96,.732],[.054,.9,.961],[.138,2.08,1.035],[.5,.7,1],[.94,.24,1],
  ]
  const cols=104,top=scales.length-1
  function point(row:number,j:number){
    const u=Math.abs(j-52),s=Math.min(6,u/8),k=Math.min(5,Math.floor(s))
    const edge=(r:number)=>{
      const at=(u+4*r)%8
      return r+steps[Math.min(at,8-at)]*clamp(6-s)*clamp(r)*clamp(top-r-1.45)*clamp((scales[r][6]+2.5-s*2)/3)
    }
    const r=Math.floor(row/lip.length)
    const [t,d,tone]=lip[row%lip.length]
    const lower=edge(r),upper=edge(r+1),pitch=upper-lower
    const radius=Math.min(1,pitch*1.53)
    const h=t<.5?lower+t*radius:t>.5?upper+(t-1)*radius:(lower+upper)*.5
    const i=Math.floor(h),a=scales[i],b=scales[i+1]
    const read=(i:number)=>lerp(a[i],b[i],h%1)
    const angle=u>=48?u-36:lerp(k===0?0:read(k),k===5?12:read(k+1),s-k)
    const section=read(0),n=Math.floor(section)
    const theta=16+Math.sign(j-52)*angle
    const p=sample(n,theta),q=sample(n+1,theta),f=section-n
    const w=(.52+.48*radius)*clamp((read(6)-angle+.18)*1.42)*clamp(h)*clamp(top-h)
    const pre=sample(n-1,theta),post=sample(n+2,theta)
    const at:V3=[0,0,0],along:V3=[0,0,0]
    for(let k=0;k<3;k++){
      const l=(q[k]-pre[k])/2,r=(post[k]-p[k])/2
      const s=2*(p[k]-q[k])+l+r,t=3*(q[k]-p[k])-l*2-r
      at[k]=p[k]+f*(l+f*(t+f*s))
      along[k]=l+f*(2*t+3*f*s)
    }
    const around=(j:number)=>{
      const a=sample(n,j),b=sample(n+1,j)
      return a.map((v,k)=>lerp(v,b[k],f)) as V3
    }
    const normal=surfaceNormal(around(theta-.05),around(theta+.05),[0,0,0],along)
    for(let k=0;k<3;k++)at[k]+=normal[k]*w*d*.001
    return {at,value:lerp(1,tone,w),normal,w}
  }
  const last=top*lip.length-1
  const grid=Array.from({length:last},(_,i)=>Array.from({length:cols},(_,j)=>point(i+1,j)))
  const span=(a:V3,b:V3)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
  const first=m.index()
  for(let i=0;i<last;i++){
    const line=grid[i],row=m.index()
    for(let j=0;j<cols;j++){
      const {at,value,normal,w}=line[j]
      const k=(j+1)%cols
      const g=surfaceNormal(line[(j+cols-1)%cols].at,line[k].at,
        grid[Math.max(0,i-1)][j].at,grid[Math.min(last-1,i+1)][j].at)
      const n=unit(lerp(normal[0],g[0],w),lerp(normal[1],g[1],w),lerp(normal[2],g[2],w))
      m.vertex(at,n,shade(marble,tint(at,n)*value),Skin.carving)
      if(i){
        if(span(grid[i-1][j].at,line[k].at)<span(grid[i-1][k].at,line[j].at)) {
          m.face(row+j-cols,row+k-cols,row+k)
          m.face(row+j-cols,row+k,row+j)
        }else{
          m.face(row+j-cols,row+k-cols,row+j)
          m.face(row+k-cols,row+k,row+j)
        }
      }
    }
  }
  // The front retains its original spacing. Around the back, stitch
  // four fine intervals into one coarse interval without T-junctions.
  for(let i=0,j=0;i<32;i++) {
    const left=j,span=i>=4&&i<28?4:1
    const hi=lo+32,end=first+(last-1)*cols
    const a=i,b=(i+1)%32
    const centre=(j+Math.round(span/2))%cols
    m.face(lo+a,lo+b,first+centre)
    m.face(hi+b,hi+a,end+centre)
    for(;j<left+span;j++){
      const c=j-left<span/2?a:b,d=(j+1)%cols
      m.face(lo+c,first+d,first+j)
      m.face(hi+c,end+j,end+d)
    }
  }
}

// Each station has a leading and a trailing edge (x, height, depth).
// The two edges have different curvature. At the top the shape hooks
// forward sharply, then rolls back to join the fan of cut lines.
function wing(m:Model,side:number) {
  const stations=[
    [.052,2.326,.321,.061,2.332,-.064,.034],
    [.099,2.434,.413,.076,2.399,-.086,.049],
    [.146,2.589,.488,.093,2.475,-.111,.059],
    [.185,2.772,.54,.124,2.552,-.131,.074],
    [.197,2.921,.547,.149,2.734,-.144,.08],
    [.218,3.228,.551,.174,3.063,-.164,.083],
    [.231,3.557,.546,.193,3.37,-.207,.081],
    [.246,3.849,.517,.208,3.525,-.247,.08,.218,3.593,-.043],
    [.255,3.954,.508,.215,3.646,-.304,.079,.23,3.666,-.076],
    [.277,4.068,.498,.224,3.744,-.369,.079,.242,3.743,-.096],
    [.307,4.166,.506,.23,3.84,-.48,.077,.249,3.81,-.112],
    // The projecting block above the leading edge and the seven
    // increasingly long grooves from the shoulder to the rear lip.
    [.308,4.17,.581,.231,3.852,-.494,.077,.25,3.821,-.112],
    [.323,4.236,.589,.236,3.901,-.503,.076,.254,3.881,-.12],
    [.345,4.326,.589,.279,4.05,-.525,.075,.287,4.027,-.127],
    [.362,4.418,.586,.321,4.196,-.557,.073,.319,4.169,-.133],
    [.377,4.509,.58,.356,4.354,-.613,.073,.351,4.311,-.138],
    [.392,4.597,.573,.399,4.526,-.709,.072,.388,4.463,-.147],
    [.408,4.69,.566,.458,4.745,-.895,.071,.431,4.621,-.159],
    [.422,4.777,.551,.523,5.031,-1.175,.07,.469,4.783,-.161],
    [.431,4.804,.531,.548,5.054,-1.195,.07,.477,4.85,-.177],
    [.436,4.827,.507,.557,5.085,-1.207,.069,.491,4.903,-.192],
  ]
  // Rounded return at the rear. The final two cross sections follow
  // this contour and carry the inset lip right around the tip.
  const rim=[
    [.438,4.852,.436],[.446,4.855,.407],[.452,4.857,.366],[.465,4.862,.287],
    [.483,4.884,.132],[.505,4.928,-.049],[.537,4.989,-.235],[.542,5.003,-.289],
    [.57,5.077,-.584],
    [.589,5.141,-.791],[.605,5.201,-.957],[.613,5.221,-1.017],
    [.62,5.265,-1.036],[.625,5.363,-1.043],[.63,5.402,-1.038],
    [.643,5.434,-1.078],[.653,5.422,-1.142],[.649,5.354,-1.194],
    [.637,5.26,-1.224],[.617,5.166,-1.228],[.596,5.118,-1.217],
  ]
  const cuts=[0,.015,.037,.084,.179,.29,.429,.455,.598,.736,.822,.899,.934,.953,.963,.971,.976,.982,.987,.993,1]
  const last=stations.length+2
  const at=(i:number,j:number,outer:number):V3=>{
    const t=cuts[j],smooth=t*(1-t),g=Math.min(i,stations.length-1)
    const [u,v,w,x,y,z,h,mx,my,mz]=stations[g]
    const pct=i===last?1:i===last-1?.853:i===last-2?.526:0
    const [r,s,d]=rim[j]
    const b=h*(1+.071*smooth)*Math.min(1,.834+9*t,.813+8*(1-t))*(i===last?.86:1)
    let centre=lerp(u,x,t)+(g<5?.185:g===5?.083:.033)*smooth
    let level=lerp(v,y,t)-.06*smooth,reach=lerp(w,z,t)
    if(mx!==undefined){
      const t0=.429
      if(t<t0){
        const f=t/t0
        const lip=clamp((t-.081)/(t0-.081))
        centre=lerp(u,mx,f)
        level=lerp(v,my,g<8?f:g===20?lip**1.46:lip)
        reach=g===11?lerp(.506,mz,f)+.075*clamp(1-t/.081):lerp(w,mz,f)
      }else{
        const f=(t-t0)/(1-t0)
        centre=lerp(mx,x,f)
        level=lerp(my,y,f)
        reach=lerp(mz,z,f)
      }
    }
    const a=lerp(centre,r,pct)
    const height=lerp(level,s,pct),depth=lerp(reach,d,pct)
    if(outer>0)return [side*(a+b),height,depth]
    // The halves share the middle of the stone until they divide. Keep
    // the two narrow raised leading edges either side of the central fan.
    const gap=Math.min(a-b,.36*Math.max(0,height-3.976+.028*depth))
    const rimWidth=1-Math.min(1,t/.081,(1-t)/.089)
    return [side*lerp(gap,a-b,rimWidth),height,depth]
  }
  // Seven channels start just behind the shoulder. Trace both lips
  // of each channel and cut its centre into the stone on the two faces.
  const rows:number[][]=[]
  for(let i=0;i<=last;i++){
    if(i>=12&&i<=18){
      rows.push([i,-.009,0,0],[i,-.003,.004,.088],[i,0,.006,.287],
        [i,.003,.004,.149],[i,.009,0,0])
    }else rows.push([i,0,0,0])
  }
  const cols=cuts.length
  const grid=(face:number)=>rows.map(([i,offset,recess,stain])=>cuts.map((t,j)=>{
    const p=at(i,j,face)
    if(offset){
      const q=at(i+Math.sign(offset),j,face)
      const u=Math.min(.36,Math.abs(offset)/Math.hypot(q[1]-p[1],q[2]-p[2]))
      for(let k=0;k<3;k++)p[k]=lerp(p[k],q[k],u)
    }
    const fade=clamp((t-.429)/.039)*clamp((Math.abs(p[0])-.015)*55)
    p[0]-=side*face*fade*recess
    return {p,shade:1-stain*fade}
  }))
  const inside=grid(-1),outside=grid(1),end=rows.length-1
  for(const face of sides){
    const sheet=face>0?outside:inside,sign=face*side
    for(let i=0;i<=end;i++) {
      const row=m.index()
      for(let j=0;j<cols;j++){
        const {p,shade:value}=sheet[i][j]
        const n=surfaceNormal(sheet[i][clamp(j-sign,0,cols-1)].p,sheet[i][clamp(j+sign,0,cols-1)].p,
          sheet[Math.max(i-1,0)][j].p,sheet[Math.min(end,i+1)][j].p)
        const middle=p[0]===0?unit(0,n[1],n[2]||(p[2]>0?1:-1)):n
        m.vertex(p,middle,shade(face>0?marble:0xd1cec5,value),Skin.carving)
        if(i&&j){
          // Mirror the same diagonal. Both sides meet on the same
          // edges even where the fan tapers to a single point.
          const a=row+j-1,b=row+j
          const open=face>0||sheet[i-1][j-1].p[0]||sheet[i][j].p[0]
          if(open||sheet[i-1][j].p[0]){
            if(sign>0)m.face(a-cols,b-cols,b)
            else m.face(a-cols,b,b-cols)
          }
          if(open||sheet[i][j-1].p[0]){
            if(sign>0)m.face(a-cols,b,a)
            else m.face(a-cols,a,b)
          }
        }
      }
    }
    const a=sign>0?inside:outside,b=sign>0?outside:inside
    const j=face===1?0:cols-1
    for(let i=1;i<=end;i++)
      m.quad(a[i-1][j].p,b[i-1][j].p,b[i][j].p,a[i][j].p,ivory,Skin.carving)
    const i=face>0?end:0
    for(let j=1;j<cols;j++)
      m.quad(a[i][j-1].p,b[i][j-1].p,b[i][j].p,a[i][j].p,ivory,Skin.carving)
  }
}

type Rib=[x:number,y:number,z:number,halfWidth:number,halfDepth:number]
function sweep(m:Model,profile:Rib[],color:number,count=12,bevel=0) {
  // Subdivide each fluted band before sampling its cross sections.
  const path:Rib[]=[]
  for(let i=0;i<profile.length;i++){
    const b=profile[i],c=profile[i+1]
    path.push(b)
    if(c){
      const a=profile[Math.max(0,i-1)],d=profile[Math.min(i+2,profile.length-1)]
      path.push(b.map((v,j)=>(9*(v+c[j])-a[j]-d[j])/16) as Rib)
    }
  }
  const end=path.length-1
  const axes=path.map((_,i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(end,i+1)]
    return unit(0,b[2]-a[2],a[1]-b[1])
  })
  const sample=(i:number,j:number):V3=>{
    const [x,y,z,w,h]=path[i],t=j*TAU/count,u=Math.cos(t)
    // The margin thins to a lip on the outer face of the carving.
    const v=h*Math.sin(t)*(1+Math.abs(bevel)*.153-bevel*.679*u)
    return [x+w*u,y+axes[i][1]*v,z+axes[i][2]*v]
  }
  for(let i=0;i<=end;i++){
    const row=m.index()
    for(let j=0;j<count;j++) {
      const n=surfaceNormal(sample(i,j-1),sample(i,j+1),sample(Math.max(0,i-1),j),sample(Math.min(end,i+1),j))
      m.vertex(sample(i,j),n,shade(color,.973+n[1]*.108),Skin.carving)
      if(i){
        const l=row+j,r=row+(j+1)%count
        m.face(l-count,r-count,r)
        m.face(l-count,r,l)
      }
    }
  }
  const ring=(i:number)=>Array.from({length:count},(_,j)=>sample(i,j))
  m.cap(ring(0).reverse(),color,Skin.carving)
  m.cap(ring(end),color,Skin.carving)
}

// The front view has a central incision, with flutes extending to either
// side. The rounded fan rises against the wing bridge and fades into it.
// Stations are (z, height, half-span, depth, relief, inclination).
function crown(m:Model) {
  const section=[
    [.794,3.144,.097,.069,0,.16],[.734,3.148,.108,.068,.006,.19],
    [.682,3.16,.113,.059,.013,.238],[.646,3.171,.119,.056,.018,.341],
    [.618,3.183,.125,.056,.022,.588],[.591,3.207,.131,.06,.024,.886],
    [.57,3.239,.14,.066,.025,1.161],[.557,3.283,.152,.071,.028,1.309],
    [.548,3.336,.165,.075,.031,1.428],[.541,3.389,.169,.077,.033,1.48],
    // Turn back into the wing bridge. The normal of each successive
    // section rotates towards the top and the fluting fades out on the
    // bend. Twisting the ring past vertical folds it inside the shoulder.
    [.535,3.422,.174,.075,.032,1.375],[.526,3.44,.18,.072,.027,1.251],
    [.517,3.451,.181,.067,.019,1.081],[.5,3.458,.177,.063,.007,.882],
    [.475,3.465,.165,.058,.004,.622],[.432,3.48,.145,.055,.003,.366],
    [.382,3.488,.121,.049,.001,.13],[.338,3.49,.081,.045,0,-.043],
  ]
  const n=96,last=section.length-1
  const cut=(t:number)=>(.5+.5*Math.cos(t*6*Math.PI))**2
  // The outermost grooves continue around the shoulders of the fan.
  const sideGroove=(c:number)=>clamp(1-((c-.23)/.18)**2)**2+clamp(1-((c+.09)/.15)**2)**2
  const sample=(i:number,j:number):V3=>{
    const [z,y,width,depth,h,angle]=section[i],a=j*TAU/n
    const u=Math.sin(a),c=Math.cos(a),v=Math.sign(c)*Math.abs(c)**.57
    const d=depth*v-h*Math.max(0,v)*cut(u)
    const arch=clamp((y-3.388)*7.55)*(.018-.052*u*u)
    return [u*(width-h*.36*sideGroove(c)),y+arch+d*Math.cos(angle),z+d*Math.sin(angle)]
  }
  for(let i=0;i<=last;i++) {
    const row=m.index()
    for(let j=0;j<n;j++) {
      const normal=surfaceNormal(sample(i,j-1),sample(i,j+1),sample(Math.max(0,i-1),j),sample(Math.min(i+1,last),j))
      const a=j*TAU/n,groove=cut(Math.sin(a))*Math.max(0,Math.cos(a))+.65*sideGroove(Math.cos(a))
      const c=shade(marble,.959+.037*normal[1]-groove*section[i][4]*6.85)
      m.vertex(sample(i,j),normal,c,Skin.carving)
      if(i) {
        const l=row+j,r=row+(j+1)%n
        m.face(l-n,r-n,r)
        m.face(l-n,r,l)
      }
    }
  }
}

function fish(m:Model) {
  // Follow the hooked outline, then each of the five incised rays.
  // Coordinates in mm start at the rim and fan out into the scales.
  const rays:V3[][]=[
    [[0,1194,-934],[0,1227,-930],[0,1246,-918],[0,1258,-904],[0,1264,-887],
      [0,1259,-867],[0,1248,-845],[0,1244,-819],[0,1253,-789],[0,1277,-759],
      [0,1324,-726],[0,1397,-699],[0,1494,-662],[0,1574,-609]],
    [[0,1131,-926],[22,1130,-921],[42,1131,-908],[56,1133,-890],[66,1135,-866],
      [71,1136,-839],[76,1147,-806],[79,1170,-776],[83,1203,-749],[90,1249,-716],
      [95,1295,-677],[102,1353,-655],[109,1423,-623],[113,1516,-572]],
    [[0,1002,-854],[34,1004,-850],[54,1007,-838],[66,1011,-819],[75,1019,-796],
      [83,1026,-770],[90,1052,-742],[96,1084,-718],[104,1127,-693],[112,1180,-665],
      [119,1237,-641],[126,1299,-618],[131,1368,-592],[131,1453,-535]],
    [[0,857,-776],[30,863,-770],[49,871,-756],[65,879,-738],[79,896,-727],
      [89,927,-708],[98,965,-692],[107,1005,-674],[113,1046,-659],[124,1092,-641],
      [127,1150,-625],[132,1217,-595],[139,1296,-568],[139,1372,-516]],
    [[0,747,-714],[31,750,-708],[51,756,-697],[64,770,-685],[76,798,-670],
      [86,840,-654],[96,887,-639],[105,932,-628],[114,977,-619],[121,1025,-608],
      [129,1077,-596],[137,1133,-580],[145,1194,-554],[147,1286,-504]],
    [[0,688,-648],[34,687,-646],[53,690,-631],[66,699,-610],[74,731,-596],
      [85,776,-589],[96,823,-583],[107,870,-578],[116,918,-572],[127,963,-563],
      [136,1017,-552],[142,1071,-542],[148,1127,-525],[152,1192,-494]],
    [[0,621,-516],[31,622,-517],[58,633,-516],[73,655,-515],[84,694,-515],
      [96,746,-517],[105,799,-518],[115,843,-523],[127,885,-521],[135,931,-517],
      [143,976,-513],[147,1023,-513],[153,1077,-506],[159,1136,-484]],
  ]
  const end=rays.length-1,count=rays[0].length
  const samples=[0,.04,.104,.223,.402,.624,.789,.904,.967]
  const last=end*samples.length
  const score=[0,1,.96,.68,.56,.49,0]
  const at=(j:number,i:number,side:number):V3=>{
    const k=clamp(i,0,count-1),c=Math.min(end-1,Math.floor(j/samples.length))
    const t=j===last?1:samples[j%samples.length]
    const a=rays[Math.max(0,c-1)][k],b=rays[c][k],d=rays[c+1][k],e=rays[Math.min(end,c+2)][k]
    const p:V3=[0,0,0]
    for(let l=0;l<3;l++){
      const s=c===0&&l===0?Math.sqrt(t*(2-t)):t
      p[l]=(b[l]+.5*s*((d[l]-a[l])+s*((2*a[l]-5*b[l]+4*d[l]-e[l])
        +s*(3*(b[l]-d[l])+e[l]-a[l]))))/1000
    }
    const cut=(score[c]*Math.max(0,1-8*t)+score[c+1]*Math.max(0,8*t-7))
    p[0]=side*(p[0]-.012*cut*clamp((k-1.85)/1.53)*clamp((12-k)/4))
    return p
  }
  for(const side of sides){
    for(let j=0;j<=last;j++){
      const row=m.index()
      for(let i=0;i<count;i++){
        let n=surfaceNormal(at(j,i-side,side),at(j,i+side,side),
          at(Math.max(0,j-1),i,side),at(Math.min(last,j+1),i,side))
        if(!i||!j){
          // Both sides meet along the rolled rim. Use its tangent to give
          // the matching vertices a shared normal, including the high lip.
          const p=i?at(0,i+1,side):j?at(j-1,0,side):at(0,1,side)
          const q=j?at(Math.min(last,j+1),0,side):i?at(0,i-1,side):at(1,0,side)
          n=unit(0,p[2]-q[2],q[1]-p[1])
        }
        const depth=j%samples.length===0?score[j/samples.length]*clamp((i-2)/2)*clamp((12-i)/4):0
        m.vertex(at(j,i,side),n,shade(marble,.963+.097*n[1]-.343*depth),Skin.carving)
        if(!i||!j)continue
        const r=row+i,l=r-1-count
        if(side>0){m.face(l,l+1,r);m.face(l,r,r-1)}
        else{m.face(l,r,l+1);m.face(l,r-1,r)}
      }
    }
  }
  // Three staggered tips. The two gaps are open on either side, then
  // close as the feathers broaden and turn into the scaled back.
  // Each blade has its own tip, outward flare and inclination.
  const tiers=[
    [-.649,2.168,.08,.049,.144,.017,.274,.15],
    [-.627,2.293,.081,.05,.122,.017,.245,.05],
    [-.586,2.404,.074,.049,.127,.014,.156,-.047],
  ]
  const distances=[.508,.423,.378,.314,.253,.188,.146,.109,.078,.053,.032,.018,.009,.004,.001,.00006]
  for(const [z,y,w,r,flare,h,slope,curve] of tiers){
    const blade=distances.map((t):Rib=>{
      const width=(w+flare*t)*Math.sqrt(1-Math.exp(-t/r))
      const thickness=h*(1+2.4*t)*Math.sqrt(1-Math.exp(-t/.039))
      return [0,y+slope*t+curve*t*t,z+t,width,thickness]
    })
    sweep(m,blade,y<2.2?0xddd9cd:marble,24)
  }
  // Both flanks carry short overlapping returns off the blades. They
  // stop on the shoulder, leaving the forward scales exposed.
  for(const s of sides){
    const leaf=(path:Rib[])=>sweep(m,path.map(([x,y,z,w,h])=>[s*x,y,z,w,h]),marble,24,s)
    leaf([
      [.112,2.352,.036,.039,.021],[.128,2.345,-.071,.055,.024],
      [.123,2.33,-.15,.063,.024],[.113,2.31,-.222,.067,.021],
      [.112,2.299,-.261,.065,.017],[.127,2.297,-.284,.042,.013],
      [.138,2.301,-.299,.021,.007],[.144,2.304,-.306,.003,.002],
    ])
    leaf([
      [.103,2.435,-.035,.043,.026],[.115,2.404,-.157,.065,.029],
      [.101,2.378,-.246,.073,.024],[.09,2.352,-.312,.076,.022],
      [.097,2.343,-.351,.061,.019],[.119,2.342,-.374,.033,.012],
      [.131,2.346,-.385,.004,.003],
    ])
    leaf([
      [.11,2.541,-.049,.051,.042],[.111,2.524,-.127,.076,.055],
      [.105,2.479,-.195,.081,.053],[.094,2.446,-.263,.081,.036],
      [.092,2.434,-.326,.071,.023],[.091,2.428,-.37,.057,.016],
      [.103,2.425,-.394,.033,.011],[.116,2.428,-.408,.004,.003],
    ])
  }
}

// The channel between the two scrolls turns under the stone at the
// lip. Take transverse sections here so the notch survives in silhouette.
// Depth, lower edge, half width, height at maximum girth, upper edge (mm).
function breaker(m:Model) {
  const profiles=[
    [-158,1725,95,1894,2033],[-112,1642,107,1856,2045],[-82,1549,119,1814,2049],
    [-57,1463,126,1775,2047],[-43,1440,132,1761,2045],[-29,1437,137,1756,2042],
    [-17,1441,139,1752,2040],[-5,1457,140,1750,2038],[6,1490,141,1746,2036],
    [16,1506,143,1743,2034],[38,1510,145,1737,2029],[72,1509,148,1733,2021],
    [103,1507,153,1730,2011],[128,1512,152,1730,2005],[151,1522,149,1731,1999],
    [173,1540,138,1732,1992],[188,1558,129,1734,1987],[196,1566,122,1736,1983],
    [204,1564,121,1738,1979],[215,1556,129,1740,1974],[233,1547,143,1743,1967],
    [251,1545,157,1744,1960],[269,1549,162,1745,1951],[293,1556,160,1745,1938],
    [317,1566,148,1745,1922],[341,1582,124,1745,1900],[362,1604,104,1745,1878],
    [380,1633,80,1745,1850],[393,1663,57,1745,1821],[401,1696,34,1745,1790],
    [405,1734,8,1745,1756],
  ]
  const count=32,last=profiles.length-1
  const point=(i:number,j:number):V3=>{
    const [z,base,w,mid,top]=profiles[clamp(i,0,last)]
    const a=j*TAU/count,c=Math.cos(a)
    return [w*Math.sin(a)/1000,(mid+(c>0?base-mid:mid-top)*c)/1000,z/1000]
  }
  for(let i=0;i<=last;i++){
    const off=m.index()
    for(let j=0;j<count;j++){
      const p=point(i,j)
      const n=surfaceNormal(point(i,j-1),point(i,j+1),point(i-1,j),point(i+1,j))
      const cut=clamp(1-Math.abs(p[2]-.205)/.044)*clamp((1.761-p[1])*12)
      m.vertex(p,n,shade(marble,tint(p,n)-.165*cut),Skin.carving)
      if(!i)continue
      const l=off+j,r=off+(j+1)%count
      m.face(l-count,r-count,r)
      m.face(l-count,r,l)
    }
  }
  const ring=(i:number)=>Array.from({length:count},(_,j)=>point(i,j))
  m.cap(ring(0).reverse(),marble,Skin.carving)
  m.cap(ring(last),marble,Skin.carving)
}

function wave(m:Model) {
  breaker(m)
  // One relief across both ridges. The three rails trace the back of the
  // wave, the hollow between the two curls, and the inside turn. Each
  // triple is height, depth and half-width in mm, followed by the two
  // crest widths. Let the relief run out into the stone at either end.
  const rails=[
    [269,-466,51,269,-267,182,269,-92,92,183,181],
    [369,-474,71,369,-298,186,369,-126,132,189,194],
    [506,-492,69,506,-312,197,506,-141,152,198,203],
    [665,-517,67,665,-323,184,665,-161,153,193,202],
    [846,-554,88,846,-335,179,846,-168,145,195,203],
    [1049,-544,95,1041,-352,176,1032,-198,129,197,202],
    [1231,-521,109,1214,-357,177,1199,-206,129,198,204],
    [1406,-494,121,1376,-346,179,1336,-213,128,201,204],
    [1561,-445,125,1514,-316,181,1454,-214,121,204,214],
    [1709,-384,132,1628,-265,181,1541,-181,117,208,211],
    [1821,-313,136,1717,-221,184,1612,-148,115,208,212],
    [1909,-225,131,1789,-156,176,1663,-114,114,209,212],
    [1978,-126,117,1838,-81,174,1696,-75,104,208,214],
    [2013,-27,114,1856,-6,167,1708,-42,94,206,213],
    [2004,62,54,1851,59,155,1703,-16,84,202,212],
    [1976,149,49,1824,126,149,1685,8,84,201,207],
    [1936,216,50,1779,174,146,1651,14,85,199,203],
    [1891,263,75,1724,204,135,1617,21,58,191,196],
    [1822,294,75,1664,219,118,1574,29,49,174,187],
    [1744,312,63,1611,216,89,1547,48,32,149,159],
    [1678,308,54,1584,202,59,1532,74,21,109,116],
    [1631,293,25,1572,193,11,1528,94,8,44,61],
  ]
  const rows:number[][]=[]
  rails.forEach((b,i)=>{
    const a=rails[Math.max(0,i-1)],c=rails[i+1],d=rails[Math.min(i+2,rails.length-1)]
    rows.push(b)
    if(c)rows.push(b.map((v,j)=>(9*(v+c[j])-a[j]-d[j])/16))
  })
  // Each half rises gently at the edges and drops into the centre cut.
  const steps=[
    [0,0],[.092,.293],[.206,.559],[.322,.76],[.455,.908],[.566,.974],
    [.664,1],[.747,.968],[.84,.861],[.927,.633],[.979,.307],[1,0],
  ]
  const last=steps.length-1,cols=2*last+1
  for(const side of sides){
    const at=(i:number,j:number):V3=>{
      const r=rows[clamp(i,0,rows.length-1)]
      const inner=j>last,k=inner?6:0
      const [t,lift]=steps[inner?Math.max(0,cols-j-1):Math.max(0,j)]
      const base=lerp(r[k+2],r[5],Math.min(1,t*1.44))
      const x=lerp(base,r[inner?10:9],lift)
      return [side*x/1000,lerp(r[k],r[3],t)/1000,lerp(r[k+1],r[4],t)/1000]
    }
    // Each lip has its own normal along the sharp centre cut.
    for(const start of [0,last])for(let i=0;i<rows.length;i++){
      const off=m.index()
      for(let k=0;k<=last;k++){
        const j=start+k
        const n=surfaceNormal(at(i-1,j),at(i+1,j),at(i,clamp(j-side,start,start+last)),at(i,clamp(j+side,start,start+last)))
        const depth=clamp((i-6)/16)
        const shadeCut=1-(.064+.104*depth)*clamp(1-Math.abs(last-j)/3)
        m.vertex(at(i,j),n,shade(marble,(.995+n[1]*.07)*shadeCut),Skin.carving)
        if(!i||!k)continue
        const b=off+k,a=b-last-2
        if(side>0){m.face(a,b-1,b);m.face(a,b,a+1)}
        else{m.face(a,b,b-1);m.face(a,a+1,b)}
      }
    }
  }
}

function sculpture(m:Model) {
  // Continuous profile from the stone toe, up the backward-bending fish,
  // forward into the breast, then almost vertical below the jaw.
  carve(m,[
    [0,-.01,.361,.499],[.068,-.013,.346,.499],[.148,-.04,.323,.476,-.014],
    [.223,-.068,.29,.448,-.031],[.267,-.112,.267,.404,-.029],
    [.321,-.173,.242,.338,-.025],[.38,-.218,.223,.29,-.026],
    [.487,-.242,.209,.282],[.622,-.249,.194,.287],[.743,-.283,.179,.291],
    [.884,-.319,.176,.307],[1.03,-.357,.171,.325],[1.171,-.377,.172,.338],
    [1.341,-.379,.175,.344],[1.483,-.355,.183,.34],
    [1.645,-.315,.183,.347],[1.816,-.281,.181,.352],
    [1.942,-.258,.18,.338],[2.048,-.202,.181,.353,-.022],
    [2.137,-.095,.189,.426,-.027,.059],[2.188,.006,.197,.502,-.047,.151],
    [2.212,.088,.207,.564,-.084,.215],[2.243,.159,.219,.61,-.084,.226],
    [2.291,.205,.233,.645,-.067,.231],[2.362,.256,.25,.666,-.049,.244],
    [2.434,.325,.273,.63,-.024,.214],[2.512,.388,.281,.581,0,.165],
    [2.585,.42,.275,.547,.017,.14],[2.638,.425,.253,.538,.026,.144],
    [2.689,.44,.214,.509,.037,.137],[2.736,.495,.168,.446,.032,.121],
    [2.79,.648,.127,.282,.019,.062],[2.824,.756,.114,.172,-.005],
    // Recess the hairline joint into the neck all the way around.
    [2.839,.792,.111,.137],[2.893,.799,.11,.13,0,0,1,true],[2.895,.799,.107,.127,0,0,.785,true],
    [2.897,.8,.11,.129,0,0,1,true],[2.903,.801,.11,.129],
  ],false,true)
  // The toe projects forward of the wave in a low dome.
  carve(m,[
    [.006,.161,.312,.34],[.089,.181,.299,.32],[.202,.188,.269,.282],
    [.285,.191,.219,.217],[.341,.174,.158,.155],[.383,.151,.088,.094],[.395,.15,.012,.019],
  ])
  wave(m)
  fish(m)
  for(const side of sides)wing(m,side)
  head(m)
  crown(m)
}

/** Dressed square ashlar with a splayed or chamfered edge. */
function course(m:Model,y:number,h:number,bottom:number,top:number,color:number) {
  const a=bottom/2,b=top/2
  for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
    m.quad([-a,y,a],[a,y,a],[b,y+h,b],[-b,y+h,b],color,Skin.granite,1,1,.965)
  })
  if(top>bottom)m.slab(0,y,0,top,top,color)
}

export const carvingHeight=5.02+5.434
export function kunpengStone(m:Model) {
  course(m,0,.285,1.873,1.873,0xb9afa0)
  course(m,.285,.173,1.873,1.475,0xe0d9ca)
  m.slab(0,.458,0,1.475,1.475,0xb8b2a5)
  const width=(y:number)=>1.406-(y-.458)*.064
  const cuts=[.458,1.854,2.784,3.71,4.366,4.643]
  course(m,.458,4.185,1.395,width(4.643)-.011,0x988f81)
  for(let i=1;i<cuts.length;i++) {
    const a=cuts[i-1],b=cuts[i]
    course(m,a,b-a-.008,width(a),width(b),i%2?0xcac4b8:0xcec9bc)
  }
  // The 2013 inscription is cut directly into the inclined face. The
  // smaller vertical dedication lies to the left of the two main columns.
  const inscription=(u:number,y:number,w:number,h:number,t:string)=>
    m.label(u,y,width(y)/2+.003,w,h,[...t].join('\n'),'#194a45','transparent',
      [[1,0,0],unit(0,1,-.032)],dedication(t))
  inscription(.139,3.243,.222,.862,'北冥深廣')
  inscription(.139,2.32,.222,.862,'鯤翼垂天')
  inscription(-.139,3.243,.222,.862,'雲摶九萬')
  inscription(-.139,2.32,.222,.862,'水擊三千')
  inscription(-.433,2.321,.081,.862,'一九八一屆一九八二屆畢業生立')
  course(m,4.643,.045,1.232,1.232,0xa29b89)
  m.slab(0,4.688,0,1.232,1.232,0xd7d3c7)
  course(m,4.688,.297,1.125,1.091,0xded8c9)
  course(m,4.985,.035,1.091,1.014,ivory)
  m.slab(0,5.02,0,1.014,1.014,ivory)
  m.at(0,5.02,0,0,()=>sculpture(m))
}
