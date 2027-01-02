import { Model, Skin } from './mesh.ts'
import { DORM } from './terrain.ts'
import { archScroll } from './dormScroll.ts'
import { dormTablet } from './dormTablet.ts'
import { sides } from './details.ts'
import { shade, type V3 } from './math.ts'

// The two carved arch faces support a room over a flat, coffered passage.
// All levels relative to the avenue. The outer wall projects past the entry.
export const {archFront,archBack,archHalf,aisle}=DORM
export const thickness=DORM.archDepth

// The passage isn't a barrel vault. On the avenue side the opening is
// narrower and the round bosses sit farther down the curve than uphill.
// The traced relief is in the original 2.756 m reference arc. Fit it
// onto the two different intrados radii without stretching the flower.
const reference={r:2.756,rim:.938,angle:.956}
const uphill={crown:DORM.rearCrown,r:2.442,rim:.831,angle:.956,half:DORM.rearHalf}
const avenue={crown:12.136,r:2.297,rim:.807,angle:1.238,half:DORM.frontHalf}
type Arch={crown:number,r:number,rim:number,angle:number,half:number}
const stone=0xcac0ae,granite=0xb5a897,cut=0x948373,light=0xe1d3bd

function architrave(m:Model,arch:Arch){
  const {r,rim,angle}=arch
  const scale=rim/reference.rim
  const pt=(t:number,d:number,z:number):V3=>[(r+d)*Math.sin(t),-r+(r+d)*Math.cos(t),z]
  // Taper the edging where the stem turns into the end flower.
  const edge=(t:number,z:number)=>pt(t,rim-scale*(.143-.078*(t/angle)**4),z)
  // The two ends of the outer band curl into round bosses.
  for(let i=0;i<36;i++){
    const a=angle*(i/18-1),b=a+angle/18
    m.quad(pt(a,0,.154),pt(b,0,.154),pt(b,rim,.154),pt(a,rim,.154),granite,Skin.granite)
    m.quad(pt(a,0,0),pt(b,0,0),pt(b,0,.154),pt(a,0,.154),cut,Skin.granite)
    m.quad(pt(a,rim,.207),pt(b,rim,.207),pt(b,rim,0),pt(a,rim,0),light)
    m.quad(edge(a,.201),edge(b,.201),pt(b,rim,.207),pt(a,rim,.207),stone,Skin.granite)
    m.detail(()=>{
      m.quad(edge(a,.154),edge(b,.154),edge(b,.201),edge(a,.201),0x6e6254)
    })
  }
  for(const s of sides){
    const mid=pt(s*angle,rim/2,.154)
    const point=(i:number,z:number):V3=>{
      const t=angle+i*Math.PI/14
      return [mid[0]+s*Math.sin(t)*rim/2,mid[1]+Math.cos(t)*rim/2,z]
    }
    for(let i=0;i<14;i++){
      const a=s<0?i:i+1,b=s<0?i+1:i
      m.tri(mid,point(a,.154),point(b,.154),granite,Skin.granite)
      m.quad(point(a,.154),point(a,-.012),point(b,-.012),point(b,.154),cut,Skin.granite)
    }
  }
  m.detail(()=>{
    // Follow the two stepped mouldings right into the raised midpoint.
    // Each run turns down at the next cusp and dies back into the stone.
    const half=[
      [0,.078,1],[.007,.043,1],[.018,.022,1],[.033,.008,1],[.056,0,1],
      [.114,0,1],[.169,0,1],[.225,0,1],[.282,0,1],[.342,0,1],[.396,0,1],
      [.417,-.011,1],[.432,-.035,1],[.441,-.071,1],[.45,-.037,1],[.463,-.012,1],
      [.481,0,1],[.523,0,1],[.568,0,1],[.626,0,1],[.685,0,1],[.729,0,1],
      [.756,-.008,.97],[.781,-.031,.85],[.802,-.059,0],
    ]
    const path=half.slice(1).reverse().map(([t,h,f])=>[-t,h,f]).concat(half)
    for(let i=1;i<path.length;i++){
      const p=(k:number,d:number,z:number)=>{
        const [t,h,f]=path[k]
        return pt(t*angle/reference.angle,Math.max(0,d+h),.152+(z-.152)*f)
      }
      for(const d of [.076,.145]){
        const z=d<.1?.232:.191
        m.quad(p(i-1,d-.069,z),p(i,d-.069,z),p(i,d-.025,z),p(i-1,d-.025,z),stone,Skin.granite)
        m.quad(p(i-1,d-.025,z),p(i,d-.025,z),p(i,d-.012,z-.009),p(i-1,d-.012,z-.009),light)
        m.quad(p(i-1,d-.012,z-.009),p(i,d-.012,z-.009),p(i,d,.152),p(i-1,d,.152),0x67594d)
      }
      m.quad(p(i-1,.007,.152),p(i,.007,.152),p(i,.007,.232),p(i-1,.007,.232),0x7b6d60)
    }
    archScroll(m,([x,y,width])=>{
      // Lay the leaf outlines out by angle and offset above the intrados.
      // The central bud stays compact while the last sprays follow the
      // wider sweep of this arch. Form the normals after laying them out.
      const u=x/100,v=y/100+reference.r,t=Math.atan2(u,v)
      if(arch===uphill)return [x*scale,y*scale,width*scale]
      const a=t*(angle/reference.angle-.376/(1+(t/.248)**4))
      const rad=r+(Math.hypot(u,v)-reference.r)*(scale+.057/(1+(t/.216)**2))
      return [100*rad*Math.sin(a),100*(rad*Math.cos(a)-r),width*scale]
    })
  })
}

function portal(m:Model,arch:Arch) {
  const {crown,r,rim,half}=arch
  const edge=arch===uphill?DORM.stairHalf:aisle
  const spring=crown-r+Math.sqrt(r*r-half*half)
  const arc=Math.asin(half/r)
  const p=(i:number,z:number):V3=>[r*Math.sin(arc*i/16),crown+r*(Math.cos(arc*i/16)-1),z]
  for(let i=-16;i<16;i++) {
    const a=p(i,0),b=p(i+1,0),c=p(i+1,-thickness),d=p(i,-thickness)
    m.quad(a,b,[b[0],16,0],[a[0],16,0],stone,Skin.render)
    m.quad(c,d,[a[0],16,d[2]],[b[0],16,c[2]],0x81776a,Skin.render,1,1,.814)
    m.quad(a,d,c,b,0x978b79,Skin.granite)
  }
  for(const s of sides)
    m.box(s*(half+aisle)/2,1.87,-thickness*.5,aisle-half,14.13,thickness,stone,Skin.ashlar,.807)
  m.at(0,crown,0,0,()=>architrave(m,arch))
  for(let i=0;i<6;i++) {
    const y=crown+.135+i*(arch===uphill?.516:.579)
    const span=y>crown+rim?0:Math.sqrt((r+rim)**2-(y-crown+r)**2)
    for(const s of sides)m.wall(s*(aisle+span)/2,y,.004,aisle-span,.012,0xb3a695)
  }
  for(const s of sides) {
    m.box(s*(edge-.094),spring,.082,.106,15.986-spring,.152,0xbeb39f,Skin.granite)
    m.box(s*(edge-.094),2.484,.072,.106,spring-2.485,.147,granite,Skin.granite)
  }
}

// The date stone is set into the right-hand side of the landing,
// read down the three columns, from right to left.
function dedication(m:Model){
  m.at(archHalf,3.118,65.256,-Math.PI/2,()=>dormTablet(m))
}

export function archRoom(m:Model,central:boolean) {
  const mid=(archFront+archBack)/2
  m.at(0,0,archFront,0,()=>portal(m,avenue))
  m.at(0,0,archBack,Math.PI,()=>portal(m,uphill))
  const depth=archFront-archBack-2*thickness
  // Looking up from the avenue, a flat plaster panel surrounds the
  // suspension point. Two transverse ribs flank it, with the same
  // shallow recessed panels continuing towards the two arches.
  const soffit=0xa59b8e,beam=0x968e83,step=1.966
  m.box(0,13.019,mid,2*aisle,2.981,depth+.02,soffit,Skin.render)
  for(const s of sides) {
    m.box(s*(aisle-.296),12.785,mid,.598,.237,depth,beam,Skin.render)
    for(const offset of [.5,1.5]){
      const z=mid+s*offset*step
      m.box(0,12.798,z,5.603,.228,.314,beam,Skin.render,.858)
      m.detail(()=>m.box(0,12.943,z,5.52,.082,.433,soffit,Skin.render))
    }
  }
  // Narrow stepped reveals and their dark inside arrises. Leave the
  // centre of the plaster field untouched, including over the lamp.
  m.detail(()=>{
    for(const z of [mid-step,mid,mid+step])for(const s of sides){
      m.box(0,12.976,z+s*.728,4.633,.05,.175,beam,Skin.render)
      m.box(s*2.278,12.974,z,.227,.052,1.308,beam,Skin.render)
      m.box(0,12.967,z+s*.642,4.343,.056,.031,0x665f55)
      m.box(s*2.162,12.967,z,.031,.055,1.289,0x665f55)
    }
  })
  const metal=0x433c36,lip=11.214
  m.column(0,12.952,mid,.146,.073,metal,12)
  m.beam([0,lip+.38,mid],[0,13.021,mid],.019,metal)
  m.column(0,lip+.209,mid,.084,.18,metal,12)
  m.column(0,lip+.307,mid,.116,.073,metal,12,.093)
  m.column(0,lip+.19,mid,.151,.073,metal,16,.093)
  m.column(0,lip+.07,mid,.19,.123,metal,16,.151)
  m.column(0,lip,mid,.218,.071,metal,16,.19)
  m.column(0,lip-.01,mid,.222,.019,0x645443,16)
  // Close the underside of the rolled rim at the bulb. Viewed from
  // below, the top disc of a column would leave a floating edge.
  const ring=(i:number):V3=>[.222*Math.sin((i-.5)*Math.PI/8),lip-.01,mid+.222*Math.cos((i-.5)*Math.PI/8)]
  for(let i=0;i<16;i++)m.tri(ring(i+1),ring(i),[0,lip-.01,mid],0xbda884)
  m.ellipsoid(0,lip+.017,mid,.111,.092,.111,0xffe1a1,10,5)
  if(central)dedication(m)
}

export const dormStone=shade(stone,1.021)
