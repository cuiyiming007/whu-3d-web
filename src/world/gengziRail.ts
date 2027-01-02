import { line, sides } from './details.ts'
import { type Model, Skin } from './mesh.ts'
import type { Relief } from './terrain.ts'
import type { V2, V3 } from './math.ts'
import { boundary, schoolhouse } from './gengziPlan.ts'

const iron=0x393c3d,tile=0xbcb7aa,base=0x9c9486

function post(m:Model,x:number,y:number,z:number){
  m.at(x,y,z,0,()=>{
    m.box(0,-.225,0,.295,2.12,.295,tile,Skin.smallSlip)
    m.box(0,1.889,0,.319,.047,.319,base)
    m.detail(()=>{
      for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,()=>{
        m.tri([-.158,1.936,.158],[.158,1.936,.158],[0,2.006,0],base)
      })
      m.column(0,1.998,0,.056,.079,iron,8,.029)
      m.ellipsoid(0,2.135,0,.083,.093,.083,0xece1c5,8,6)
    })
  })
}

// Two bands of paired scrolls lie between the rails. Use flat iron for
// the curls so their thin edges do not read as a solid dark band at dusk.
function ornament(m:Model,count:number,span:number){
  const dark=0x373534
  const strip=(x:number,y:number,dx:number,dy:number,width:number,z:number)=>{
    const k=width*.5/Math.hypot(dx,dy)
    const p=(t:number,u:number):V3=>[x+dx*t-dy*k*u,y+dy*t+dx*k*u,z]
    m.quad(p(0,-1),p(1,-1),p(1,1),p(0,1),dark)
  }
  const curl:V2[]=[[0,-.068],[.036,-.024],[.034,.022],[-.006,.051],[-.032,.029],[-.014,.01]]
  const pitch=span/(count-1)
  line(count-1,span-pitch,x=>{
    for(let i=1;i<curl.length;i++){
      const [u,v]=curl[i-1],[a,b]=curl[i]
      for(const s of sides)strip(x+s*u,(s>0?1.734:.716)+s*v,s*(a-u),s*(b-v),.014,.016)
    }
  })
  for(const s of sides)for(const t of sides){
    strip(0,1.229+t*.172,s*.173,-t*.172,.021,.041)
    strip(s*.044,1.229,s*.069,t*.113,.014,.046)
    strip(0,1.229+t*.044,s*.113,t*.069,.014,.046)
    strip(s*.113,1.229+t*.113,-s*.068,t*.061,.013,.047)
  }
  m.ellipsoid(0,1.229,.045,.034,.034,.026,0x766958,6,4)
}

export function railing(m:Model,r:Relief){
  const height=(x:number,z:number)=>r.meshHeight(...schoolhouse.world(x,z))-schoolhouse.base
  // Keep the bends in the surveyed boundary. Space the individual posts
  // along the whole curve, independently of the original map vertices.
  let [x,z]=boundary[0],y=height(x,z),offset=0
  const length=boundary.slice(1).reduce((d,[u,v],i)=>
    d+Math.hypot(u-boundary[i][0],v-boundary[i][1]),0)
  const count=Math.round(length/2.272)
  let next=1
  post(m,x,y,z)
  for(let i=1;i<boundary.length;i++){
    const [a,b]=boundary[i-1],[u,v]=boundary[i]
    const l=Math.hypot(u-a,v-b)
    while(next<=count&&next*length/count<=offset+l+.0001){
      const t=(next*length/count-offset)/l
      const end=a+(u-a)*t,back=b+(v-b)*t,h=height(end,back)
      const w=Math.hypot(end-x,back-z)
      m.at((x+end)/2,(h+y)/2,(z+back)/2,Math.atan2(z-back,end-x),()=>{
        m.box(0,-.36,0,w,.969,.218,tile,Skin.smallSlip)
        m.box(0,.587,0,w,.043,.272,base)
        const n=Math.round((w-.386)/.113)+1,span=w-.386
        line(n,span,(u,j)=>{
          m.wall(u,.614,0,j%6===0?.038:.022,1.243,iron)
          m.detail(()=>{
            m.tri([u-.023,1.843,0],[u+.023,1.843,0],[u,1.937,0],iron)
            m.wall(u,1.806,.008,.056,.026,iron)
          })
        })
        for(const v of [.634,.776,1.634,1.778])m.box(0,v,.002,w,.021,.043,iron)
        m.detail(()=>ornament(m,n,span))
      })
      post(m,end,h,back)
      x=end;z=back;y=h;next++
    }
    offset+=l
  }
}
