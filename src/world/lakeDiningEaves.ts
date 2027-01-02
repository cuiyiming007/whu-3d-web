import { Model, Skin } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { sides } from './details.ts'
import { lakeName } from './lakeDiningName.ts'
import { screen } from './lakeDiningPlan.ts'

const ivory=0xe6e1d7,edge=0xe7e4d9,blue=0x3f8c90
const {corner,opening,end,rake,top,back}=screen
const face=(x:number)=>back+(x-corner)*rake
const rows=(h:number)=>Math.round(h*4.88)/15.67
const eave=8.053,peak=10.578,front=7.118
const width=corner+(front-back)/rake

/** Large, staggered, white facing tiles. Carry the bed joints out to
 * the end of each return. Only the outer two panels reach the paving. */
function screens(m:Model){
  const angle=Math.atan(rake),unit=Math.hypot(1,rake)
  const fin=(l:number,r:number,y:number,s:number)=>{
    const x=(l+r)/2,h=top-y,w=(r-l)*unit
    m.at(x*s,0,face(x),-angle*s,()=>{
      m.box(0,y,-.193,w,h,.38,ivory,Skin.render,.928)
      m.wall(0,y,0,w+.002,h,ivory,Skin.slip,w*.424,rows(h),.933)
      m.box(0,top-.023,-.185,w+.009,.042,.411,0xdad4c6)
      if(l===opening){
        if(s===1)m.at(-.021,0,.006,0,()=>lakeName(m))
        m.at(s*w/2,0,-.193,s*Math.PI/2,()=>{
          m.wall(0,y,.002,.382,h,ivory,Skin.slip,.162,rows(h),.908)
        })
        m.at(-s*w/2,0,-.193,-s*Math.PI/2,()=>{
          m.wall(0,y,.002,.382,7.341-y,ivory,Skin.slip,.162,rows(7.341-y),.871)
        })
      }
    })
  }
  for(const s of sides){
    fin(opening,end,-.118,s)
    fin(corner,opening,7.87,s)
  }
  const h=top-8.1
  m.box(0,8.1,back-.19,2*corner+.259,h,.38,ivory,Skin.render)
  m.wall(0,8.1,back+.005,2*corner+.037,h,ivory,Skin.slip,2*corner*.424,rows(h))
  m.box(0,top-.023,back-.193,2*corner+.266,.042,.411,0xdad4c6)
}

/** A 6 by 4 coffer plan with the four central coffers joined into one.
 * The rims and the sloped returns inside each recess are visible looking up. */
function ceiling(m:Model){
  const ax=opening/3,az=1.364,cy=3.306,beam=7.384,tray=7.596
  const dark=0x26272b
  m.box(0,tray,3.107,opening*2+.165,eave-tray,6.234,0xf4f0e7,Skin.render)
  m.detail(()=>{
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      if(i>=2&&i<4&&j>=1&&j<3)continue
      well((i-2.5)*ax,cy+(j-1.5)*az,ax,az)
    }
    well(0,cy,ax*2,az*2,true)
    // Five downlights in a quincunx on the large central panel.
    for(const [u,v] of [[0,0],[-1,-1],[-1,1],[1,-1],[1,1]]){
      const x=.214*u,z=cy+.216*v
      m.column(x,7.392,z,.101,.209,dark,12)
      m.column(x,7.379,z,.104,.019,0x151819,12)
      light(x,7.374,z,.079,12)
    }
  })
  function light(x:number,y:number,z:number,r:number,n:number){
    m.cap(Array.from({length:n},(_,i):V3=>{
      const angle=i*TAU/n
      return [x+r*Math.cos(angle),y,z+r*Math.sin(angle)]
    }),0xf8efdb)
  }
  function well(x:number,z:number,w:number,d:number,large=false){
    m.at(x,0,z,0,()=>{
      const lip=.126
      for(const s of sides){
        m.box(0,beam,s*(d-lip)/2,w,tray-beam,lip,edge,Skin.render)
        m.box(s*(w-lip)/2,beam,0,lip,tray-beam,d-2*lip,edge,Skin.render)
      }
      const rim=(depth:number,offset:number,y:number)=>{
        const u=w/2-depth,v=d/2-depth
        return [[-u,y,-v],[u,y,-v],[u,y,v],[-u,y,v]][offset%4] as V3
      }
      for(let i=0;i<4;i++){
        m.quad(rim(lip,i,beam),rim(lip,i+1,beam),
          rim(lip+.061,i+1,tray),rim(lip+.061,i,tray),0xd2cfc1,Skin.render)
      }
      if(!large){
        m.column(0,tray-.022,0,.087,.027,0xa8a694,9)
        light(0,tray-.026,0,.061,9)
      }
    })
  }
}

export function eastEaves(m:Model){
  screens(m)
  const d=front+.083,w=width+.03
  m.quad([-w,eave,d],[w,eave,d],[corner,peak,back],[-corner,peak,back],blue,Skin.membrane,2*w,3.652)
  for(const s of sides){
    m.tri([s*w,eave,d],[s*corner,peak,back],[s*corner,eave,back],blue)
    m.quad([s*w,eave,d],[s*corner,peak,back],[s*corner,peak-.151,back],[s*w,eave-.151,d],0x739b92)
    // The white soffit extends past the straight beam on each side
    // until it meets the diagonal screens.
    m.tri([s*opening,eave-.241,face(opening)],[s*w,eave-.241,d],[s*opening,eave-.241,d],edge)
    m.box(s*(opening-.09),7.309,3.079,.185,.57,6.164,ivory)
    m.box(s*4.492,7.287,2.387,1.927,.25,4.797,0xa8c9bf)
    m.box(s*4.492,7.537,2.399,1.962,.123,4.806,blue)
  }
  m.box(0,peak-.045,back+.01,corner*2+.043,.087,.109,0x386865)
  m.box(0,eave-.239,d-.088,2*w,.202,.222,0xdfd9ca,Skin.granite)
  m.box(0,eave-.047,d-.08,2*w+.019,.064,.24,0x376b68)
  m.box(0,eave-.241,6.658,2*opening,.229,1.046,edge)
  m.box(0,7.286,6.094,2*opening+.127,.721,.303,edge,Skin.render)
  ceiling(m)
}
