import { Model, Skin } from './mesh.ts'
import { lerp, type V3 } from './math.ts'
import { sides } from './details.ts'
import { canted, cement, highlight, limestone } from './heritage.ts'
import { clubBody, courtLevel, landing, hillLevel } from './clubPlan.ts'

const {door,head,foot,risers,rail}=clubBody
const high=landing-courtLevel,low=hillLevel-courtLevel
const metal=0x353539

export function clubPier(m:Model,x:number,y:number,z:number,h:number) {
  m.at(x,y,z,0,()=>{
    // A square foot rises above the stringer. The stop chamfers end
    // at a short neck below the four raised square tablets on the cap.
    const foot=h>1.5?.147:.383
    canted(m,-.162,.242,.24,.162+foot,.014,cement,Skin.ashlar)
    canted(m,foot,.242,.24,.027,.014,limestone,Skin.render,.013,.037)
    canted(m,foot+.027,.216,.214,h-foot-.196,.037,cement,Skin.render)
    canted(m,h-.169,.216,.214,.025,.037,limestone,Skin.render,.013)
    canted(m,h-.144,.19,.188,.045,.035,cement)
    canted(m,h-.099,.222,.224,.171,.012,limestone)
    canted(m,h+.072,.222,.224,.041,.012,highlight,Skin.granite,.042)
    m.detail(()=>{
      for(let j=0;j<4;j++)m.at(0,h,0,j*Math.PI/2,()=>{
        m.box(0,-.092,.113,.173,.157,.014,0x9e9284)
        m.box(0,-.083,.119,.154,.141,.021,limestone,Skin.render)
      })
    })
  })
}

// Each panel has a full diamond with a smaller one pinned to the upright.
// Square-ended diagonals in the corners meet the bars below the handrail.
export function clubRail(m:Model,l:number,r:number,ya:number,yb:number,z:number,count:number){
  const p=(t:number,h:number):V3=>[lerp(l,r,t),lerp(ya,yb,t)+h,z]
  const rail=(a:V3,b:V3,w=.017)=>m.beam(a,b,w,metal,4)
  for(const h of [.104,.884,1.049])rail(p(0,h),p(1,h),h>1?.027:.019)
  for(let j=0;j<count;j++) {
    const q=(t:number,h:number)=>p((j+t)/count,h)
    rail(q(0,.035),q(0,1.057),.022)
    rail(q(.5,.111),q(.5,1.056),.019)
    for(const s of sides)for(const k of sides){
      const u=.5+.5*s,h=.494+k*.389
      rail(q(.5,h),q(u,.494))
      m.detail(()=>{
        rail(q(.5,.494+k*.137),q(.5+s*.175,.494),.015)
        rail(q(u-s*.197,h),q(u,.494+k*.191),.016)
        if(k>0){
          rail(q(u-s*.291,.88),q(u-s*.291,1.043))
          rail(q(u-s*.291,.882),q(u-s*.39,.798),.014)
        }
      })
    }
  }
  rail(p(1,.042),p(1,1.052),.022)
}

export function upperEntrance(m:Model) {
  const half=rail+.121
  const depth=head-door
  m.box(door+depth*.5,high-.346,0,depth+.119,.338,half*2,limestone,Skin.render)
  m.slab(door+depth*.5,high,0,depth+.119,half*2,0xd7cdbd,Skin.paving)
  m.box(door+depth*.5,high-.625,0,depth+.074,.281,.81,cement,Skin.render)
  const run=(foot-head)/(risers-1),rise=(high-low)/risers
  for(let i=0;i<risers-1;i++){
    const x=head+run*i,y=high-rise*(i+1)
    m.box(x+.5*run,y-rise-.262,0,run+.008,rise+.262,2*half-.2,limestone,Skin.ashlar)
    m.slab(x+.5*run,y+.002,0,run+.011,2*half-.2,0xc6bdad,Skin.paving)
    m.detail(()=>m.box(x+run,y-.041,0,.041,.044,2*half-.2,highlight))
  }
  const p=(s:number,t:number,h:number):V3=>[lerp(head,foot,t),lerp(high,low+rise,t)+h,s*half]
  for(const s of sides){
    const z=rail*s
    m.quad(p(s,0,-.719),p(s,1,-.719),p(s,1,.037),p(s,0,.037),cement,Skin.render)
    m.beam(p(s,0,-.378),p(s,1,-.378),.26,cement,4)
    m.box(door+.5*depth,high-.456,z,depth,.519,.211,cement,Skin.render)
    m.box(door+.5*depth,high+.049,z,depth,.047,.214,limestone)
    m.box(head,high-.689,z,.234,.736,.236,cement)
    m.box(foot,low-.35,z,.296,.634,.252,cement)
    clubRail(m,door+.093,head,high+.085,high+.085,z,3)
    clubRail(m,head,foot,high+.047,low+.151,z,4)
    clubPier(m,head,high,z,1.688)
    clubPier(m,foot,low,z,1.245)
    m.beam(p(s,0,.048),p(s,1,.048),.082,limestone,4)
  }
  m.quad(p(-1,0,-.719),p(1,0,-.719),p(1,1,-.719),p(-1,1,-.719),cement)
}
