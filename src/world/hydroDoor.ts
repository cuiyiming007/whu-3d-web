import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { hydroYard } from './heritageSites.ts'
import { random, shade, smooth, type V3 } from './math.ts'
import { headerBrackets, pilaster } from './hydroSash.ts'

const metal=0x353130, rust=0x633c29
const opening=1.751, foot=hydroYard.foot, split=2.597, head=4.052

function ironLeaf(m:Model,s:number){
  const w=opening/2-.053,h=split-foot-.071,x=s*(w*.5+.009)
  m.box(x,foot,-.168,w,h,.076,0x494645,Skin.render)
  m.detail(()=>{
    // Streaks of paint over the original, rusted sheet. The lower half
    // of the right leaf has lost more paint than the left.
    const N=38,M=76,r=random(1883+72*s)
    for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
      const u=(i+(i&&i<N?(r()-.5)*.59:0))/N
      const t=(j+(j&&j<M?(r()-.5)*.59:0))/M
      const edge=Math.min(u,1-u)
      const ripple=.045*Math.sin(u*18.3+7*s)+.028*Math.cos(u*49.14-t*3.41)
      const d=t+ripple+.081*r()
      const stain=1-smooth(.186,.529,d)
      const seam=1-smooth(.009,.088,edge)
      const chip=r()<.027+.481*seam+.163*stain+(s<0&&u<.37?.183:0)
      const exposed=t<.036||(d<.357&&chip)
      const c=exposed?rust:shade(0x91938f,.778+.477*stain-.105*t-.203*seam)
      const k=m.index()
      m.vertex([x+(u-.5)*w,foot+t*h,-.126],[0,0,1],shade(c,.814+.291*r()),Skin.render,u*w,t*h)
      if(i&&j){
        m.face(k-N-2,k-N-1,k)
        m.face(k-N-2,k,k-1)
      }
    }
    for(const a of sides){
      m.box(x+a*(w/2-.024),foot,-.11,.043,h,.046,0x403936)
      m.box(x,foot+(a+1)*(h-.067)*.5,-.104,w,.057,.051,metal)
    }
    m.box(s*.077,1.313,-.076,.04,.26,.082,0x87755e)
  })
}

// Three rows of interlocking volutes, framed at the foot of the two
// pilasters. Relief is only a few centimetres proud of the backing.
function volutes(m:Model,x:number){
  const w=1.308,h=.584
  m.box(x,.531,.217,w,h,.119,0x928776,Skin.render)
  m.detail(()=>m.at(x,.553,.282,0,()=>{
    m.box(0,.017,0,w-.082,h-.073,.027,0xa99c88,Skin.granite)
    for(const s of sides){
      m.box(s*(w/2-.024),.004,.022,.048,h-.052,.05,cement)
      m.box(0,s>0?.499:-.016,.018,w-.077,.04,.057,limestone)
    }
    // Alternate the direction between adjacent rows.
    for(let j=0;j<3;j++)line(7,1.038,(u,i)=>{
      const side=(j+i)%2?1:-1
      const p=(k:number,r:number):V3=>{
        const a=.173+side*k*8.376,l=.087-.066*k+r
        return [u+l*Math.cos(a),.088+j*.167+l*Math.sin(a),.042+.007*Math.sin(a)]
      }
      for(let k=0;k<15;k++){
        const a=side>0?k/15:1-k/15,b=a+side/15
        m.folded(p(a,-.012),p(a,.012),p(b,.012),p(b,-.012),Math.sin(a*8.376)<0?limestone:highlight)
      }
    })
  }))
}

function staples(m:Model,x:number,s:number) {
  const c=0x46372c
  for(let j=0;j<4;j++){
    const y=1.971+j*.527
    for(const k of sides)m.box(x+.264*k,y,.253,.028,.027,.199,c)
    m.box(x,y,.345,.549,.032,.027,c)
  }
  if(s<0){
    m.box(x-.073,2.011,.215,.144,.311,.179,0x242221)
    m.wall(x-.074,2.134,.309,.112,.16,0x293a3c)
    m.wall(x-.051,2.25,.314,.033,.014,0xd9d5b7)
  }
}

/** The yard door sits flush with the pilasters. Its solid steel leaves
 * and blind transom differ from the glazed doors in the front elevation. */
export function yardDoor(m:Model,width:number){
  const a=opening/2,side=(width-opening)*.5
  m.wall(0,.173,-.191,opening+.136,head,0x282222)
  m.box(0,split,-.122,opening,head-split,.091,0x282226,Skin.grille)
  m.box(0,split-.057,-.036,opening,.089,.143,metal)
  m.box(0,head-.159,-.067,opening,.088,.094,metal)
  m.box(0,head-.092,-.061,opening,.124,.136,0x544740)
  m.box(0,head,-.063,width,.661,.304,limestone,Skin.washed)
  m.box(0,head,.088,3.362,.083,.105,weathered)
  m.box(0,4.452,.09,3.663,.089,.197,cement)
  m.box(0,.095,.009,hydroYard.door*2,foot-.095,.858,0x978e81,Skin.granite)
  for(const s of sides){
    const x=s*(a+side/2)
    m.box(x,.114,-.082,side,head-.115,.322,limestone,Skin.washed,.751)
    m.box(s*1.284,.136,.029,.813,3.972,.154,limestone,Skin.washed,.77)
    m.box(s*1.302,.112,.026,.846,.396,.279,0x9f9b8f,Skin.granite)
    m.box(s*.94,.262,.061,.124,3.836,.175,highlight,Skin.granite)
    m.box(s*1.716,.111,.047,.133,4.632,.223,cement,Skin.washed)
    m.box(s*1.746,.551,.109,.063,3.818,.201,limestone)
    m.box(s*2.041,.114,.018,.736,1.206,.367,cement,Skin.washed)
    pilaster(m,s*(width-.573)*.5)
    ironLeaf(m,s)
    volutes(m,s*2.323)
    m.detail(()=>{
      m.box(s*1.327,.51,.118,.529,3.583,.033,0xd6c8b3,Skin.washed)
      m.box(s*1.587,4.245,.167,.134,.169,.082,weathered)
      m.box(s*1.479,4.345,.165,.154,.076,.105,weathered)
      staples(m,s*width*.5,s)
    })
  }
  headerBrackets(m,3.212,4)
  m.detail(()=>{
    m.box(0,4.088,.136,.215,.057,.138,0x61564a)
    m.box(0,4.118,.125,.097,.15,.189,0x594d42)
    m.wall(0,4.186,.224,.047,.041,0xc2c7bc)
  })
}
