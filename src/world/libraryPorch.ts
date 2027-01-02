import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { libraryPlan as plan } from './lionPlan.ts'
import { limestone, cement, highlight, weathered } from './heritage.ts'
import { universityPrint } from './campusLettering.ts'
import { carvedYear } from './libraryInscription.ts'

const step=plan.step,steel=0x4d534e,foot=0x988a76

// The long flags run across the walk. A square surround and two diamonds
// interrupt the joints in front of the main door and the two end rooms.
function lozenge(m:Model,x:number){
  const z=plan.archivesZ,y=step+.006,w=1.067
  const band=(r:number,d:number,col:number)=>{
    const p=(i:number,l:number):V3=>[x+[l,0,-l,0][i%4],y,z+[0,-l,0,l][i%4]]
    for(let i=0;i<4;i++)m.quad(p(i,r),p(i+1,r),p(i+1,r-d),p(i,r-d),col)
  }
  for(const s of sides){
    m.slab(x+s*w,y,z,.012,w*2,0x796e62)
    m.slab(x,y,z+s*w,w*2,.012,0x796e62)
    m.slab(x,y,z+s*(w+.367),w*3,.014,0x796e62)
    for(const t of sides){
      m.quad([x+s*w,y,z+t*w],[x+s*w,y,z+t*(w-.018)],[x+s*.526,y,z+t*.531],
        [x+s*.534,y,z+t*.542],0x776c60)
    }
  }
  band(w,.018,0x746857)
  band(.65,.039,0xc8bda6)
  band(.611,.013,0x827665)
  for(let i=-4;i<5;i++)for(let j=-4;j<5;j++){
    if(Math.abs(i)+Math.abs(j)>4)continue
    m.slab(x+i*.119,y+.002,z+j*.119,.112,.112,(i+j)%2?0xd0c8b7:0x80796d,Skin.granite)
  }
}

export function porchPaving(m:Model) {
  m.detail(()=>{
    const y=step+.004,z=plan.archivesZ,joint=0x7d7163
    for(const x of [-7.131,0,7.131])lozenge(m,x)
    for(let i=-18;i<=18;i++){
      const x=i*.548
      if(Math.abs(x)<1.081||Math.abs(Math.abs(x)-7.131)<1.084){
        m.slab(x,y,z-1.841,.012,.813,joint)
        m.slab(x,y,z+2.724,.012,2.578,joint)
        continue
      }
      m.slab(x,y,z+.875,.012,6.272,joint)
      for(let j=-1;j<=1;j++){
        m.slab(x+.274,y,z+.075+(i%2===0?0:.71)+j*1.625,.536,.012,joint)
      }
    }
    for(const s of sides) {
      const x=s*3.566
      for(const t of sides)m.slab(x,y,z+t*1.434,4.102,.012,joint)
    }
    // Align the staggered coursing by the entrance with the dark stone
    // stops and the horizontal joints at both benches.
    for(let i=0;i<=9;i++){
      const v=step+.358+.476*i
      if(i>6)m.wall(0,v,plan.mainDoor+.009,5.88,.013,0x605046)
      if(i>7)for(const x of [-.82,.82])m.wall(x*(i%2?1:2),v-.476,plan.mainDoor+.01,.013,.472,0x605046)
      for(const s of sides) {
        const mid=s*(plan.piers[0]+plan.piers[1])/2
        m.wall(mid,v,plan.mainDoor+.007,.541,.014,0x615144)
        if(i%2===1)m.wall(mid,v-.474,plan.mainDoor+.008,.014,.477,0x615144)
        m.wall(s*7.189,v,plan.mainDoor+.008,5.293,.015,0x645344)
        for(let j=0;j<3;j++)m.wall(s*(5.018+j*1.675+(i%2?.827:0)),v,plan.mainDoor+.008,.014,.47,0x645344)
      }
    }
  })
}

function base(m:Model,x:number,z:number,w:number,depth:number,back=false){
  const lo=z-depth/2
  const layer=(y:number,h:number,ex:number,color:number)=>{
    m.box(x,step+y,z+(back?ex/2:0),w+2*ex,h,depth+(back?ex:2*ex),color,Skin.granite)
  }
  layer(.007,.184,.079,foot)
  layer(.18,.056,.035,cement)
  layer(.233,.039,.066,limestone)
  layer(.27,.066,.086,cement)
  layer(.336,.017,.055,highlight)
  m.detail(()=>{
    const f=z+depth/2
    for(const s of sides){
      m.wall(x+s*(w/2-.027),step+.019,f+.082,.052,.082,0x564d44)
      m.ellipsoid(x+s*(w/2-.027),step+.097,f+.081,.026,.027,.006,0x564d44,8,3)
    }
    m.box(x,step+.32,(lo+f)/2+.016,w+.176,.021,depth+.148,highlight)
  })
}

export function hallPiers(m:Model,eave:number,clear:number){
  const {piers,pierWidth:w,mainDoor:z}=plan
  for(const s of sides){
    for(const x of piers){
      m.box(s*x,step-.007,plan.pierZ,w,eave-step-.351,.646,limestone,Skin.granite,.838)
      base(m,s*x,plan.pierZ,w,.646)
    }
    for(const u of piers.slice(0,2)){
      m.box(s*u,step,z+.051,w,clear-step+.06,.157,0xbba58c,Skin.granite,.861)
      base(m,s*u,z+.051,w,.157,true)
    }
    // Two cantilevered benches are fixed into the masonry behind the
    // outer bays. There are no matching seats across the central doorway.
    const x=s*(piers[1]+piers[2])*.5
    m.box(x,step+.293,z+.282,4.109,.107,.531,0x8b7e6c,Skin.granite)
    m.slab(x,step+.405,z+.275,4.101,.513,cement,Skin.granite)
    m.wall(x,step+.295,z+.552,4.1,.104,0xa39581,Skin.panel,27,1)
    const mid=(piers[0]+piers[1])*.5
    m.box(s*mid,clear-.028,plan.archivesZ,piers[1]-piers[0],.119,4.818,0xa3927d)
    for(const t of sides){
      m.box(s*mid+t*.563,clear-.257,plan.archivesZ,.283,.291,4.737,0xab9c88,Skin.granite)
      m.detail(()=>{
        m.box(s*mid+t*.567,clear-.028,plan.archivesZ,.367,.085,4.739,cement)
        m.box(s*mid+t*.562,clear-.173,plan.archivesZ,.302,.044,4.737,0x8e7e6a)
      })
    }
    for(const h of [.334,1.825])m.box(s*mid,step+h,z+.039,.572,.046,.094,cement)
    if(s===1)carvedYear(m,mid,z+.068)
  }
}

// A recessed Greek-key border follows all four sides of the lintel.
function keyBand(m:Model,x:number,y:number,a:number,b:number,n:number){
  const unit=Math.hypot(a,b)/n,dx=a/n,dy=b/n
  const stroke=(u:number,v:number):V3=>[x+dx*u-v*dy/unit,y+dy*u+v*dx/unit,.096]
  const path=[[0,.112],[0,0],[.789,0],[.789,.075],[.491,.075],[.491,.047]]
  for(let i=0;i<n;i++)for(let j=1;j<path.length;j++){
    const [u,v]=path[j-1],[w,h]=path[j]
    m.beam(stroke(i+u,v),stroke(i+w,h),.007,0x77694f,4)
    m.beam(stroke(i+1-u,.112-v),stroke(i+1-w,.112-h),.007,0x77694f,4)
  }
  m.beam(stroke(0,-.022),stroke(n,-.022),.011,foot,4)
  m.beam(stroke(0,.139),stroke(n,.139),.013,cement,4)
}

function archiveDoor(m:Model,east:boolean) {
  // Two leaves with a metal kick panel, a pleated curtain and a pair of
  // open grilles. Only the east door carries the legible 101 number.
  m.box(0,0,-.165,4.449,4.982,.333,0xbdb09b,Skin.ashlar,.848)
  m.box(0,0,.041,1.944,3.691,.098,0xcbbda5,Skin.granite,.862)
  m.box(0,.05,.079,1.176,2.307,.081,0x3f3f38)
  m.box(0,.024,.175,1.192,.083,.276,cement,Skin.granite)
  for(const s of sides) {
    const x=s*.265
    m.box(x,.115,.135,.521,2.171,.092,steel,Skin.metal)
    m.wall(x,.797,.185,.411,1.414,0x8c9190,Skin.grille,8,1)
    m.wall(x,.179,.185,.414,.511,0x85877f,Skin.granite)
    m.box(s*.777,.009,.131,.394,2.359,.192,limestone,Skin.granite,.812)
    m.box(s*.813,.29,.229,.199,2.077,.018,0xb0a187,Skin.granite)
    m.column(s*.603,.137,.226,.059,2.187,cement,10)
    m.detail(()=>{
      for(const d of sides){
        m.box(x+d*.204,.176,.192,.027,.534,.022,0x777769)
        m.box(x,.186+d*.245+.246,.19,.437,.022,.024,0x959080)
        m.box(x+d*.086,.751,.213,.014,1.441,.014,0x949484)
        m.box(s*.816+d*.096,.267,.243,.014,2.102,.012,0x78674e)
      }
      for(const h of [.795,2.07]){
        line(4,.357,t=>m.box(x+t,h-.06,.214,.023,.182,.033,steel))
        m.box(x,h,.214,.498,.021,.037,0x8e8b77)
        m.box(x,h+.06,.219,.498,.021,.037,0x888572)
      }
      m.ellipsoid(s*.073,.887,.242,.031,.031,.033,0xa29262)
      m.column(s*.603,2.295,.225,.068,.029,highlight,10)
    })
  }
  m.box(0,2.375,.088,1.884,.088,.263,limestone)
  m.box(0,2.676,.096,1.447,.762,.123,0x685847)
  m.box(0,2.713,.163,1.377,.689,.018,0x4a3e39,Skin.render)
  m.detail(()=>{
    line(43,.647,h=>m.wall(0,3.057+h,.175,1.365,.006,0x61524a))
  })
  if(east){
    const ink='#9ac681'
    m.label(0,3.179,.184,.687,.206,'武汉大学',ink,'transparent',undefined,c=>{
      c.translate(0,c.canvas.height*.5)
      c.fillStyle=ink
      universityPrint(c,c.canvas.width)
    })
    m.label(0,2.932,.183,1.097,.177,'档案馆  校史馆',ink,'transparent')
    m.label(0,2.543,.167,.192,.094,'101','#493118','#f4cf6a')
  }
  m.detail(()=>{
    keyBand(m,-.897,2.452,1.794,0,9)
    keyBand(m,.897,3.62,-1.794,0,9)
    keyBand(m,.897,2.58,0,.932,5)
    keyBand(m,-.897,3.512,0,-.932,5)
    m.box(0,3.507,.092,1.611,.025,.053,highlight)
    m.box(0,2.65,.095,1.571,.026,.059,cement)
    for(const s of sides)m.box(s*.79,2.651,.102,.028,.86,.079,cement)
  })
}

export function porticoEnds(m:Model){
  for(const s of sides) {
    m.at(s*plan.porchEnd,step,plan.archivesZ,-s*Math.PI/2,()=>archiveDoor(m,s>0))
    const z=plan.mainDoor
    m.box(s*10.081,step,z+.247,.583,5.019,.631,0xc7baa3,Skin.granite,.844)
    m.detail(()=>{
      // Return beam above the doorway, with a dark inset and small vent.
      m.box(s*9.943,step+4.579,plan.archivesZ,.421,.313,4.608,weathered)
      m.at(s*(plan.porchEnd-.021),step,plan.archivesZ,-s*Math.PI/2,()=>{
        m.wall(-s*1.516,4.005,.039,.319,.319,steel,Skin.grille,4,1)
      })
    })
  }
}
