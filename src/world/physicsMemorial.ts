import { Vector3 } from 'three'
import { Model, Skin, unit } from './mesh.ts'
import { random, shade, TAU } from './math.ts'
import { sides } from './details.ts'

const bronze=0x7e7b72,shadow=0x504f4b,silver=0x8d8a80,dark=0x47433e
type Knot=[x:number,y:number,z:number,r:number]

/** Carved strands taper and turn together, in particular over the right ear. */
function ridge(m:Model,path:Knot[],tone:number) {
  if(path.length>=5){
    const knots=path
    path=[knots[0]]
    for(let i=1;i<knots.length;i++){
      const a=knots[i-1],b=knots[i]
      for(const t of [.27,.73])path.push(a.map((v,j)=>v+(b[j]-v)*t) as Knot)
    }
    path.push(knots[knots.length-1])
  }
  // Parallel transport keeps neighbouring cross-sections in phase when
  // a curl turns through the depth axis. Using a fixed planar normal
  // here turned some of the strands inside out behind the ear.
  const last=path.length-1,n=7
  const points=path.map(([x,y,z])=>new Vector3(x,y,z))
  const steps=points.slice(1).map((b,i)=>b.clone().sub(points[i]))
  const axis=steps.map(d=>d.clone().normalize())
  const tangents=points.map((_,i)=>(axis[i-1]??axis[0]).clone().add(axis[i]??axis[last-1]).normalize())
  const radial=new Vector3(0,0,1).cross(tangents[0])
  if(radial.lengthSq()<1e-10)radial.set(1,0,0).cross(tangents[0])
  radial.normalize()
  const rays=tangents.map((t,i)=>{
    if(i){
      const mid=t.clone().add(tangents[i-1])
      radial.addScaledVector(mid,-radial.dot(t)/mid.dot(t)).normalize()
    }
    const v=t.clone().cross(radial)
    return Array.from({length:n},(_,j)=>{
      const a=j*TAU/n
      return radial.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a)).multiplyScalar(path[i][3])
    })
  })
  for(const [i,step] of steps.entries()){
    // Trim just the inside of a tight turn, before either section
    // crosses the other one's plane or the two meet along the spine.
    for(let j=0;j<n;j++){
      const a=rays[i][j],b=rays[i+1][j],u=tangents[i],v=tangents[i+1]
      const x=a.dot(v),y=-b.dot(u)
      if(x>0)a.multiplyScalar(Math.min(1,.84*step.dot(v)/x))
      if(y>0)b.multiplyScalar(Math.min(1,.84*step.dot(u)/y))
      const left=a.dot(step),right=-b.dot(step)
      const overlap=Math.max(0,left)+Math.max(0,right)
      if(overlap>.82*step.lengthSq()){
        const ratio=.82*step.lengthSq()/overlap
        if(left>0)a.multiplyScalar(ratio)
        if(right>0)b.multiplyScalar(ratio)
      }
    }
  }
  const rings=rays.map((row,i)=>row.map(r=>r.clone().add(points[i])))
  for(const [i,ring] of rings.entries()){
    const row=m.index()
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      const around=ring[k].clone().sub(ring[(j+n-1)%n])
      const along=rings[Math.min(last,i+1)][j].clone().sub(rings[Math.max(0,i-1)][j])
      // The inner edge can be extremely short. Balance its measured
      // slope with the radial normal so the highlight follows the curl.
      const normal=around.cross(along).normalize().lerp(rays[i][j].normalize(),.57).normalize()
      m.vertex(ring[j].toArray(),normal.toArray(),shade(tone,.94+normal.y*.131),Skin.carving)
      if(i){
        m.face(row+j-n,row+k-n,row+k)
        m.face(row+j-n,row+k,row+j)
      }
    }
  }
  m.cap(rings[0].map(p=>p.toArray()).reverse(),tone,Skin.carving)
  m.cap(rings[last].map(p=>p.toArray()),tone,Skin.carving)
}

function head(m:Model) {
  m.column(0,-.01,-.067,.284,.502,bronze,12,.239)
  // Height, half width, depth at the face and at the back of the head.
  const sections=[
    [.146,.095,.354,-.11],[.211,.199,.464,-.214],[.323,.262,.448,-.301],
    [.487,.318,.446,-.361],[.611,.334,.427,-.418],[.722,.335,.409,-.433],
    [.794,.328,.453,-.457],[.919,.336,.429,-.434],[1.059,.296,.348,-.358],
    [1.172,.218,.184,-.204],[1.186,.014,.034,-.028],
  ]
  const n=18
  sections.forEach(([y,rx,f,b],i)=>{
    const k=m.index(),d=(f-b)/2
    for(let j=0;j<n;j++){
      const a=TAU*j/n,x=Math.sin(a),z=Math.cos(a)
      const v=z>0?Math.sqrt(z):z
      m.vertex([x*rx,y,(f+b)/2+d*v],unit(x,i===0?-.88:i>7?(i-7)*.39:0,z),bronze,Skin.carving)
      if(i){
        const l=k+j,h=k+(j+1)%n
        m.face(l-n,h-n,h)
        m.face(l-n,h,l)
      }
    }
  })
  m.ellipsoid(.029,.746,-.165,.486,.493,.417,shadow,12,7)
  m.ellipsoid(-.331,.667,-.081,.238,.398,.32,shadow,10,7)
  m.ellipsoid(.362,.623,-.138,.257,.366,.391,shadow,10,7)
  ridge(m,[[0,.824,.418,.022],[0,.653,.445,.058],[0,.587,.493,.062],[0,.552,.516,.072],[0,.51,.479,.051]],bronze)
  m.ellipsoid(0,.272,.412,.142,.082,.068,bronze,9,5)
  for(const s of sides){
    m.ellipsoid(s*.059,.527,.458,.073,.053,.069,bronze,8,5)
    m.ellipsoid(s*.338,.555,.046,.073,.144,.094,bronze,8,5)
    ridge(m,[[0,.44,.468,.039],[s*.049,.427,.476,.058],[s*.106,.421,.455,.079],[s*.161,.408,.441,.058],[s*.203,.362,.38,.018]],silver)
  }
  m.detail(()=>{
    for(const s of sides){
      m.ellipsoid(s*.068,.5,.498,.032,.017,.015,shadow,8,4)
      m.ellipsoid(s*.146,.692,.385,.104,.041,.04,0x625f57,10,6)
      m.ellipsoid(s*.138,.686,.419,.068,.024,.037,silver,9,5)
      ridge(m,[[s*.059,.68,.427,.004],[s*.113,.69,.452,.011],[s*.159,.693,.452,.011],[s*.247,.674,.368,.009]],dark)
      ridge(m,[[s*.015,.757,.449,.013],[s*.085,.769,.448,.043],[s*.151,.78,.423,.048],[s*.235,.758,.376,.035],[s*.29,.714,.272,.007]],silver)
      for(let k=0;k<2;k++)ridge(m,[[s*.083,.667-k*.031,.407,.001],[s*.144,.635-k*.036,.417,.008],
        [s*.218,.636-k*.034,.387,.009],[s*.275,.656-k*.027,.345,.002]],silver)
      ridge(m,[[s*.097,.542,.456,.013],[s*.194,.483,.432,.022],[s*.239,.399,.36,.017],[s*.196,.308,.369,.002]],bronze)
      for(let k=0;k<5;k++){
        const x=s*(.021+k*.029),z=.541-.008*k,y=.457-.01*k
        ridge(m,[[x,y,z-.022,.007],[x*1.04,y-.047,z,.014],[x*1.118,y-.077,z-.023,.003]],shade(silver,.87+k*.045))
      }
    }
    m.ellipsoid(0,.35,.447,.12,.018,.019,shadow,10,5)
    for(let i=0;i<3;i++){
      const a=.851+i*.059
      ridge(m,[[-.23,a-.014,.37,.001],[-.089,a,.433,.008],[.059,a-.011,.437,.008],[.157,a+.004,.407,.006],[.244,a-.017,.343,.001]],silver)
    }
    for(const s of sides){
      const length=s>0?.958:.836
      for(let i=0;i<6;i++){
        const a=.51+i*.12,spine=.702-.021*i+.063*Math.sin(1.37*i+.2),r=i%2?.087:.119
        const k=.038*Math.sin(i*4+s),tail=i===0?-.181:i===1?-.049:.044*Math.cos(i*3.6)
        const curl:Knot[]=[
          [.254-i*.014,a+.035,.155,.098],[.311,a+.071,.166,r],
          [.413+k,a+.015,.151,r*.926],[spine-.157,a-.064,.096,r],
          [spine-.097,a-.057+k,.035,.098],[spine+tail*.51,a-.135,-.094,.104],
          [spine+.04+tail,a-.168+k,-.223,.088],[spine+.081+tail,a-.199,-.313,.046],[spine-.062+tail,a-.161,-.49,.003],
        ]
        const locks=curl.map(([x,y,z,w],j)=>[
          s*x*length,y+(j>3?k:0),z+(s<0?.057:0),w,
        ] as Knot)
        ridge(m,locks,i%2?silver:0x75726a)
        ridge(m,locks.map(([x,y,z,w],j)=>[x+w*.343*s,y+w*.128,z+w*.869,(j===0||j===8)?.002:w*.214] as Knot),silver)
      }
    }
    for(let i=-4;i<=4;i++){
      const x=i*.068,y=1.16-.007*i*i+.021*Math.sin(i*1.638)
      ridge(m,[[x,y-.106,.348,.028],[x+.031,y,.351,.077],[x+.072,y+.062,.255,.077],[x+.103,y+.066,.177,.089],
        [x+.173,y+.033,-.082,.101],[x+.211,y-.114,-.282,.008]],i%2?0x72736c:silver)
    }
  })
}

function equations(c:CanvasRenderingContext2D) {
  c.scale(c.canvas.width/340,c.canvas.height/180)
  c.textAlign='center'
  c.fillStyle='#f5d799'
  const write=(str:string,x:number,y:number,px=36)=>{
    c.font='italic '+px+'px "Times New Roman",serif'
    c.fillText(str,x,y)
  }
  write('R',39,52)
  write('μν',68,66,22)
  write('−',101,52)
  write('1',129,31,29)
  c.fillRect(116,37,26,2)
  write('2',129,67,29)
  write('g',159,52)
  write('μν',181,65,22)
  write('R = kT',250,52)
  write('μν',316,66,22)
  write('eV = hν − A',170,116)
  write('E = mc²',170,166)
}

/** The writing on the inclined stone is below the resolution of the
 * photograph. Retain the columns and spacing, without inventing a quote. */
function inscription(m:Model){
  const w=1.536,a=2.23,b=2.831,h=.239,low=-.055
  m.quad([-w,low,b],[w,low,b],[w,h,a],[-w,h,a],0x565857,Skin.granite,2*w,.642)
  m.quad([w,-.31,a],[-w,-.31,a],[-w,h,a],[w,h,a],0x4c504b,Skin.granite,2*w,h+.31)
  for(const s of sides){
    const x=s*w
    m.quad([x,-.31,a],[x,h,a],[x,low,b],[x,-.31,b],0x434846)
  }
  m.quad([-w,-.31,b],[w,-.31,b],[w,low,b],[-w,low,b],0x4e524e)
  m.detail(()=>{
    const mark=random(507)
    for(let i=0;i<25;i++){
      const x=1.242-i*.104
      for(let j=i===23?1:0;j<(i===0?5:6);j++){
        const z=a+.086+j*.086+mark()*.016
        const y=h-(z-a)*(h-low)/(b-a)+.004
        const d=.014+.024*mark()
        m.quad([x-d,y,z],[x+d,y,z],[x+d+.006,y+.019,z-.039],[x-.014,y+.019,z-.039],
          0xb79565,Skin.grille,.109,.113)
      }
    }
  })
}

export function pedestal(m:Model) {
  const red=0x985543
  m.box(0,-.442,0,2.635,.906,2.247,red,Skin.granite)
  m.box(0,.452,0,1.174,1.761,1.174,0xa65b4c,Skin.granite)
  m.box(0,1.319,.612,.732,.563,.072,0x535452)
  m.label(0,1.461,.665,.628,.204,'爱因斯坦','#d5c9a9','transparent')
  m.label(0,1.776,.665,.603,.123,'A. Einstein','#bdba9f','transparent')
  m.label(0,1.643,.665,.376,.062,'1879 — 1955','#dbceac','transparent')
  m.label(0,.766,.596,.906,.479,'Rμν − ½ gμν R = kTμν\neV = hν − A\nE = mc²','#dbbc85','transparent',undefined,equations)
  inscription(m)
  m.box(0,1.034,0,1.179,.015,1.182,0x6d382b)
  m.at(0,2.211,.013,-.062,()=>head(m))
}
