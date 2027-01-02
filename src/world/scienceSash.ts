import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone } from './heritage.ts'

const rust=0x8e332d,wine=0x642825,edge=0xa44941,iron=0x584142
export const jamb={bottom:1.961,meeting:3.616,head:5.201,base:5.612,top:6.677}
const {bottom,meeting,head,base,top}=jamb

/** Three unequal bands of glazing. Only the bottom band has two
 * separately framed leaves. The thin vertical rods stand in front of
 * the glass and continue across its horizontal glazing bar. */
export function scienceWindow(m:Model,width:number,pale=false,guard=false) {
  const w=width-.169,h=meeting-bottom-.141,a=w/2
  const lower=pale?0xb9c4c7:0x838e98,upper=pale?0xa6bac3:0x536775
  m.wall(0,bottom-.043,-.037,width+.08,head-bottom+.085,0x392f2d)
  m.wall(0,bottom,-.009,width,head-bottom,rust)
  m.wall(0,meeting+.068,.006,w,head-meeting-.162,upper,Skin.glass,3,2,.769)
  for(const s of sides){
    m.wall(s*a/2,bottom+.1,.006,a-.083,h-.105,lower,Skin.glass,2,2,.802)
    m.box(s*(width/2-.041),bottom,.021,.082,head-bottom,.079,rust)
  }
  m.box(0,bottom,.025,.109,h+.123,.075,wine)
  m.box(0,meeting-.088,.033,width,.156,.091,rust)
  m.box(0,bottom-.109,.074,width+.112,.095,.324,limestone)
  m.detail(()=>{
    for(const s of sides){
      m.wall(s*w/6,meeting+.046,.028,.033,head-meeting-.098,rust)
      m.box(s*a/2,bottom+.071,.027,.032,h-.045,.049,rust)
      m.wall(s*.027,bottom+.025,.068,.042,h+.082,edge)
      m.box(s*(a-.03),bottom+.039,.034,.055,h+.027,.053,wine)
      for(const u of [.23,.77])m.box(s*a*u,bottom+.093,.096,.021,h-.089,.022,iron)
      if(guard)m.box(s*a/2,bottom+.433,.096,a,.021,.029,iron)
    }
    m.wall(0,(head+meeting)/2-.027,.031,w,.036,rust)
    m.box(0,bottom+.064+h*.49,.05,w,.048,.059,wine)
    m.box(0,bottom+.046,.013,width,.106,.096,rust)
    m.box(0,head-.079,.023,width,.072,.076,rust)
    m.wall(0,meeting+.032,.084,width,.019,edge)
    m.box(0,bottom-.148,.102,width+.153,.041,.253,cement)
  })
  upperLights(m,width,3,pale,guard)
}

/** The opening above the door has seven lights. In the frontal views
 * the sash pivots up over the short guard, leaving the inside dark. */
export function upperLights(m:Model,width:number,n:number,pale=false,guard=false,open=false) {
  const w=width-.156,h=top-base
  m.wall(0,base-.04,-.037,width+.058,h+.08,0x392f2d)
  m.wall(0,base,-.011,width,h,rust)
  m.wall(0,base+.087,.003,w,h-.177,open?0x262025:pale?0x9fb2c1:0x576671,open?0:Skin.glass,open?1:n,1,.788)
  m.detail(()=>{
    for(const s of sides)m.box(s*(width/2-.039),base,.017,.077,h,.074,rust)
    m.box(0,base,.021,width,.086,.073,rust)
    m.box(0,top-.08,.021,width,.081,.073,rust)
    if(!open)for(let i=1;i<n;i++)m.wall(w*(i/n-.5),base+.061,.026,.028,h-.134,rust)
    if(guard){
      // The lower guard has seventeen rods across the transom. It
      // has its own spacing, independent of the glazing bars behind it.
      const bars=open?17:5
      line(bars,w*(bars-1)/(bars+1),u=>m.box(u,base+.069,.079,.019,.389,.021,open?rust:iron))
      m.box(0,base+.423,.071,width-.116,.036,.038,open?rust:iron)
    }
    if(open){
      // Seven panes above the guard, hung from a common header. The
      // projecting bottom rail casts a narrow shadow across the rods.
      const y=base+.542,z=.298,t=top-.081,d=.053,x=w/2
      m.quad([-x,y,z],[x,y,z],[x,t,d],[-x,t,d],0x3c4149,Skin.glass,n,1,.696)
      m.quad([-x,t,d-.026],[x,t,d-.026],[x,y,z-.026],[-x,y,z-.026],0x322628)
      m.box(0,y-.047,z,width-.102,.069,.081,wine)
      m.box(0,y+.002,z+.036,width-.077,.019,.038,edge)
      m.box(0,t-.012,d,w+.112,.053,.079,rust)
      for(let i=0;i<=n;i++){
        const u=w*(i/n-.5)
        m.beam([u,t,d],[u,y,z],i===0||i===n?.031:.015,rust,5)
      }
      for(const s of sides)m.beam([s*x,base+.397,.046],[s*x,y-.013,z],.014,iron,5)
    }
  })
}
