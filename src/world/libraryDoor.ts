import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import type { V2, V3 } from './math.ts'
import { weathered } from './heritage.ts'
import { scholar, windowScroll } from './libraryArts.ts'
import { libraryPlan as plan } from './lionPlan.ts'
import { brassPlate } from './protectionTablet.ts'
import { panel } from './stoneRelief.ts'

const wood=0x75433b,aged=0x4c2825,matte=0x985349,glass=0x465356,metal=0xc7b593

function lattice(m:Model){
  m.box(0,.058,.269,.707,1.837,.084,aged)
  m.wall(0,.199,.327,.519,1.521,glass,Skin.glass,1,1)
  for(const s of sides){
    m.box(s*.312,.131,.33,.098,1.723,.069,wood)
    m.box(s*.151,.222,.353,.025,1.455,.028,wood)
    m.box(s*.21,1.241,.351,.128,.025,.047,wood)
    m.box(s*.341,.061,.363,.026,1.808,.028,matte)
  }
  for(const h of [.353,.657,.789,1.599])m.box(0,h,.355,.546,.031,.033,wood)
  for(const y of [.215,1.62])m.box(0,y,.355,.026,.107,.041,wood)
  m.box(0,.025,.341,.718,.186,.044,0x4e453c,Skin.metal)
  m.detail(()=>{
    for(const u of [-.311,-.147,0,.147,.311])m.wall(u,.172,.367,.018,.019,metal)
  })
}

function ironwork(m:Model,x:number) {
  m.wall(x,.228,.307,.214,1.527,0x293a3b,Skin.glass,1,1)
  m.detail(()=>{
    for(const a of [-1,1]){
      // The two crossed rows alternate the direction of their long legs.
      const z=.341
      for(let i=0;i<5;i++){
        const y=.233+i*.303,s=(i%2?-1:1)*Math.sign(x)
        const p:V3=[x-s*.101,y,z],q:V3=[x+s*.101,y+.303,z]
        if(a<0)m.beam(p,q,.006,metal,4)
        else {
          m.beam([x,y,z],[x+s*.101,y+.1515,z],.006,metal,4)
          m.beam([x-s*.101,y+.1515,z],[x,y+.303,z],.006,metal,4)
        }
      }
      m.box(x+a*.105,.226,.344,.013,1.53,.013,metal)
    }
  })
}

function stoneFrame(m:Model) {
  // The opening is recessed behind the coursed wall, surrounded by an
  // unbroken granite architrave with a small step at the two shoulders.
  const curve:V2[]=[[1.818,0],[1.818,3.501],[1.811,3.545],[1.791,3.567],[1.756,3.571],
    [1.708,3.571],[1.695,3.624],[1.671,3.664],[1.636,3.676]]
  const path:V2[]=[[1.302,0],...curve,...[...curve].reverse().map(([x,y]):V2=>[-x,y]),
    [-1.302,0],[-1.302,3.149],[-1.26,3.149],[-1.26,3.192],
    [1.26,3.192],[1.26,3.149],[1.302,3.149]]
  panel(m,path,-.204,.059,0xbda891,0x897866)
  brassPlate(m,0,3.433,.082,'图　书　馆')
  for(const s of sides){
    // Stone returns are slightly splayed at the door. The woodwork
    // starts behind the front plane, without covering these chamfers.
    m.quad([s*1.302,0,.058],[s*1.262,0,-.154],[s*1.262,3.128,-.154],[s*1.302,3.149,.058],0x846d56,Skin.granite)
    m.box(s*2.067,.317,.011,.487,3.365,.047,0xa7917c,Skin.granite)
    m.box(s*2.068,.258,.048,.49,.095,.189,0x37403a,Skin.metal)
    m.detail(()=>{
      m.wall(s*1.823,.367,.042,.012,3.14,0x68594d)
      m.wall(s*2.313,.354,.039,.012,3.323,0x68594d)
      for(let i=0;i<=7;i++)m.wall(s*2.334,.358+.476*i,.041,1.008,.013,0x625243)
    })
  }
  m.quad([-1.26,3.192,.058],[1.26,3.192,.058],[1.26,3.134,-.15],[-1.26,3.134,-.15],0x856a53,Skin.granite)
  m.box(0,0,-.045,2.612,.039,.304,0x56493d,Skin.metal)
}

function transom(m:Model,x:number){
  const y=2.592
  m.wall(x,2.167,.315,.847,.856,0x96acb7,Skin.glass,1,1)
  m.label(x,y,.371,.683,.652,'花窗','#c8ae73','transparent',undefined,windowScroll)
  m.detail(()=>{
    for(const t of sides){
      m.box(x+t*.42,2.164,.337,.029,.864,.061,matte)
      m.box(x,y+t*.399,.336,.848,.029,.062,matte)
      m.box(x+t*.39,2.197,.356,.017,.782,.021,wood)
      m.box(x,y+t*.371,.355,.792,.017,.024,wood)
      for(const d of sides){
        m.ellipsoid(x+t*.362,y+d*.118,.35,.032,.071,.045,wood,7,4)
        m.ellipsoid(x+t*.129,y+d*.346,.349,.067,.029,.042,wood,7,4)
        m.box(x+t*.353,y+d*.312,.347,.075,.069,.049,aged)
      }
    }
  })
}

// Each corner of the rail ends in a stepped return and a double key.
function carvedRail(m:Model) {
  const key=[[0,0],[1.163,0],[1.2,.025],[1.2,.061],[1.222,.061],[1.222,.018],[1.106,.018],
    [1.106,.047],[1.191,.047],[1.191,.036],[1.139,.036],[1.139,.031]]
  const tooth=[[.908,0],[.944,.013],[.955,.024],[.997,.024],[.997,.008],
    [1.028,.008],[1.052,.036],[1.085,.036],[1.085,.011],[1.094,.011]]
  for(const s of sides)for(const t of sides){
    const edge=(a:number[][],y:number)=>{
      for(let i=1;i<a.length;i++){
        const pt=([x,v]:number[]):V3=>[s*x,1.999+t*(y-v),.366]
        m.beam(pt(a[i-1]),pt(a[i]),.005,aged,4)
      }
    }
    edge(key,.077)
    edge(tooth,.077)
    edge([[1.219,.01],[1.084,.01],[1.084,0]],0)
  }
}

export function redDoors(m:Model){
  m.at(0,plan.step,plan.mainDoor,0,()=>{
    stoneFrame(m)
    m.at(0,0,-.491,0,()=>{
      m.box(0,.018,.254,2.706,3.139,.061,wood)
      for(const s of sides){
        m.box(s*1.235,0,.306,.093,3.138,.092,aged)
        m.box(s*.794,.051,.315,.104,1.878,.108,wood)
        m.at(s*.361,0,0,0,()=>lattice(m))
        m.box(s*.057,.883,.401,.037,.326,.083,0x795439)
        m.box(s*.057,.896,.447,.019,.29,.013,metal)
        ironwork(m,s*.981)
        transom(m,s*.711)
      }
      m.box(0,1.871,.309,2.581,.249,.101,wood)
      m.box(0,1.883,.354,2.544,.026,.045,matte)
      m.box(0,2.118,.312,.316,.979,.084,aged)
      m.wall(0,2.155,.36,.229,.872,0x87979d,Skin.glass,1,1)
      m.label(0,2.587,.39,.207,.829,'人物纹饰','#ceb37b','transparent',undefined,scholar)
      m.detail(()=>{
        for(const x of [-1.169,-.254,.254,1.169])m.box(x,2.118,.333,.072,.969,.078,wood)
        carvedRail(m)
      })
    })
  })
}

// Crossed shallow joints under the three bays of the portico. Stop them
// at the returns so no diagonals poke through into daylight.
export function diamondCeiling(m:Model,x:number,w:number,y:number){
  const l=-w/2,r=w/2,f=-.486,b=plan.mainDoor
  // The ceiling is viewed from below. A pair of fine joints borders
  // each diagonal strip, leaving darker diamonds where two strips meet.
  m.quad([l+x,y,b],[r+x,y,b],[r+x,y,f],[l+x,y,f],0xa9927c,Skin.granite)
  m.detail(()=>{
    const run=.649,border=.07
    for(const s of sides){
      for(let j=-16;j<=16;j++){
        const d=b+j*run
        for(const t of sides){
          const z=d+t*border
          const a=Math.max(l,z-f+.007),c=Math.min(r,z-b-.007)
          if(c<=a)continue
          const pt=(u:number,k:number):V3=>[x+u*s,y-.005,z-u+k]
          m.quad(pt(a,-.008),pt(c,-.008),pt(c,.008),pt(a,.008),0x715e50)
        }
        for(let i=-8;i<=8&&s===1;i++){
          const u=(j-i)*run/2,v=d-u
          if(u<l+border||u>r-border||v<b+border||v>f-border)continue
          const pt=(du:number,dv:number):V3=>[x+u+du,y-.007,v+dv]
          m.quad(pt(0,-border),pt(border,0),pt(0,border),pt(-border,0),0x846c54,Skin.granite)
        }
      }
      m.box(x+s*w*.5,y-.081,(b+f)/2,.188,.092,f-b,weathered)
    }
    m.box(x,y-.054,b+.048,w,.078,.097,0x756454)
    m.box(x,y-.062,b+.104,w,.032,.034,0xb69f84)
  })
}
