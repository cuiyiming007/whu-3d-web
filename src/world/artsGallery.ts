import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, highlight, limestone, reveal, timber } from './heritage.ts'
import { TAU, type V2 } from './math.ts'
import { outdoorUnit } from './hallFittings.ts'

const iron=0x3c3630, lintel=0xb59465, gold=0xd5b581, bead=0xefe0c3
export const artsBevel=1.221
const sill=8.802

// The middle sash above the south door has a circle, opposed scrolls and
// crossing iron rods. The pattern is in front of the wood and glass.
function guard(m:Model,x:number,w:number){
  const y=sill+.083,h=1.273
  function rod(points:V2[],width=.018) {
    const base=m.index()
    points.forEach(([u,v],i)=>{
      const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(i+1,points.length-1)]
      const k=width*.5/Math.hypot(c-a,d-b)
      for(const t of [-1,1])m.vertex([x+w*u+(d-b)*k*t,y+h*v-(c-a)*k*t,.219],[0,0,1],iron)
      if(i){
        const p=base+i*2
        m.face(p-2,p-1,p)
        m.face(p,p-1,p+1)
      }
    })
  }
  for(const s of sides){
    rod([[s*.444,0],[s*.444,1]])
    rod([[s*.261,0],[s*.261,.58]])
    rod([[s*.414,.001],[s*.12,.257],[s*.416,.516]])
    rod([[s*.145,.003],[s*.412,.257],[s*.115,.514]])
    for(const t of sides){
      rod(Array.from({length:27},(_,j)=>{
        const a=-2.87+j*.335,r=.216-j*.0065
        return [s*(.261+r*Math.cos(a)),.738+t*(.127+r*.58*Math.sin(a))]
      }))
    }
    rod([[s*.27,1],[s*.061,.901],[s*.112,.831],[0,.754]])
  }
  for(const t of [.241,.51])rod([[-.49,t],[.49,t]])
  rod(Array.from({length:23},(_,i)=>[.108*Math.cos(i*TAU/22),.642+.063*Math.sin(i*TAU/22)]))
  rod([[0,.001],[0,.58]])
  rod([[0,.706],[0,1]])
}

// A double zigzag, with a rectangular stop at each end. It occupies only
// the frieze over the wooden frames. The brick bays use a stepped return.
function border(m:Model,x:number,w:number) {
  const y=10.253
  m.box(x,y,.094,w,.364,.154,lintel,Skin.render)
  m.detail(()=>{
    const span=w*.5
    for(const t of [y+.021,y+.329])m.wall(x,t,.18,w-.035,.027,bead)
    for(const s of sides){
      const u=(d:number)=>x+s*(span-d)
      for(const d of [.019,.184])m.wall(u(d),y+.01,.185,.03,.338,bead)
      for(const h of [.109,.224])m.wall(u(.271),y+h,.185,.077,.041,bead)
      // The short single sash at each end has room for just one chevron.
      for(const d of w<1.41?[.37]:[.361,.464]){
        const v=u(d)
        const path:V2[]=[[v,.035],[v-s*.066,.122],[v,.195],[v-s*.066,.258],[v,.344]]
        for(let i=1;i<path.length;i++){
          const [a,b]=path[i-1],[c,e]=path[i]
          m.quad([a-.029,y+b,.188],[a+.029,y+b,.188],[c+.029,y+e,.188],[c-.029,y+e,.188],bead)
        }
      }
    }
  })
}

function brickBay(m:Model,x:number,w:number,s:number){
  const width=Math.min(2.821,w-1.009)
  m.wall(x-s*artsBevel/2,8.613,.105,w-artsBevel,2.461,0x585555,Skin.limeBrick,1,1,1.78)
  m.wall(x,sill,.127,width,1.359,timber)
  m.wall(x,sill+.072,.14,width-.13,1.246,0x61747d,Skin.glass,4,1,.767)
  m.box(x,10.166,.139,width+.363,.357,.187,lintel,Skin.render)
  m.detail(()=>{
    for(const s of sides){
      const side=x+s*(width*.5+.16)
      m.box(side+.112*s,10.158,.166,.267,.154,.155,cement)
      m.box(side+.226*s,10.235,.173,.12,.181,.141,limestone)
      m.box(side+.175*s,10.351,.178,.182,.093,.143,highlight)
      m.wall(side,10.26,.253,.04,.268,bead)
    }
    for(const t of [10.194,10.491])m.wall(x,t,.244,width+.317,.031,bead)
    for(const t of [-1,0,1])m.box(x+width*t/4,sill,.165,.064,1.367,.044,timber)
  })
}

function post(m:Model,x:number) {
  m.column(x,sill,.109,.204,2.231,gold,14,.16,Skin.render)
  m.detail(()=>{
    m.column(x,sill-.018,.109,.228,.051,limestone,16,.234)
    m.column(x,sill+.032,.109,.234,.066,limestone,16,.2)
    m.column(x,sill+.09,.109,.213,.044,highlight,16,.208)
    m.box(x,10.903,.097,.427,.154,.426,lintel)
    m.box(x,11.035,.101,.514,.074,.514,gold)
    m.box(x,10.396,.314,.067,.103,.072,cement)
    m.box(x,10.454,.342,.084,.024,.056,bead)
  })
}

// The central grille is set in the three sashes. The two guards to its
// north make a different silhouette. Their rods bend out from the sill,
// meet at the top rail and turn back towards the transom.
function projectedGuard(m:Model,x:number,w:number){
  const span=w-.03
  for(const h of [.097,.643,1.056,1.338])
    m.box(x,sill+h,.447,span+.04,.018,.022,iron,Skin.metal)
  for(const s of sides){
    m.box(x+s*span/2,sill+.071,.455,.026,1.311,.028,iron,Skin.metal)
    for(const h of [.109,.667,1.337])
      m.box(x+s*span/2,sill+h,.301,.024,.024,.317,iron,Skin.metal)
  }
  line(19,span,(u,j)=>{
    const a=x+u
    m.quad([a-.009,sill,.166],[a+.009,sill,.166],[a+.009,sill+.104,.452],[a-.009,sill+.104,.452],iron,Skin.metal)
    m.wall(a,sill+.093,.456,.018,1.252,iron,Skin.metal)
    m.quad([a-.009,sill+1.337,.455],[a+.009,sill+1.337,.455],
      [a+.009,sill+1.456,.158],[a-.009,sill+1.456,.158],iron,Skin.metal)
    if(j%2)for(const s of sides){
      const path:V2[]=[[0,.638],[.052,.764],[.073,1.035],[.048,1.168],[0,1.201]]
      for(let k=1;k<path.length;k++){
        const [u,y]=path[k-1],[v,h]=path[k]
        m.quad([a+s*u-.007,sill+y,.457],[a+s*u+.007,sill+y,.457],
          [a+s*v+.007,sill+h,.457],[a+s*v-.007,sill+h,.457],iron,Skin.metal)
      }
    }
  })
}

// The two shorter facades read 3–5–3–5–3 lights between six posts.
// On the east a narrow extra light closes each end of the longer arcade.
export function artsGallery(m:Model,span:number,long:boolean,south:boolean,east:boolean) {
  const offsets=long?[-8,-7,-5,-3,-1,1,3,5,7,8]:[-6,-4,-1,1,4,6]
  const axis=offsets.map(n=>n*(long?1.537:1.506)),end=axis.at(-1)!
  const straight=2*(span-artsBevel)
  m.box(0,8.549,.065,straight,.263,.398,0xbbb4a6,Skin.ashlar)
  m.box(0,10.666,.027,straight,.183,.205,0xb69b6c)
  for(const s of sides){
    brickBay(m,s*(end+span)*.5,span-end,s)
    if(!long)diagonal(m,span,s,south)
  }
  for(const [i,x] of axis.entries()){
    post(m,x)
    if(!i)continue
    const left=axis[i-1],mid=(left+x)*.5,w=x-left-.491
    const n=long?(i===1||i===axis.length-1?1:3):i===2||i===4?5:3
    const pitch=(w-.083)/n
    m.wall(mid,sill,.065,w+.053,1.473,reveal)
    m.wall(mid,sill,.088,w,1.446,timber)
    m.wall(mid,sill+.067,.116,w-.124,1.298,n===5?0x859196:0x53646c,Skin.glass,n,1,.872)
    border(m,mid,w+.062)
    m.detail(()=>{
      for(const s of sides)m.box(mid+s*(w-.068)*.5,sill,.14,.071,1.445,.083,timber)
      m.box(mid,sill+1.349,.143,w,.099,.093,timber)
      if(east&&mid>1&&mid<7)projectedGuard(m,mid,w)
      line(n,pitch*(n-1),(u,j)=>{
        if(j)m.box(mid+u-pitch*.5,sill,.146,.081,1.407,.085,timber)
        if(!long&&south&&Math.abs(mid)<.01)guard(m,mid+u,pitch-.048)
        else if(long&&Math.abs(mid)<.1){
          for(const r of [-2,-1,0,1,2])m.wall(mid+u+pitch*r*.148,sill+.048,.193,.017,1.332,iron)
          for(const v of [.371,.994])m.wall(mid+u,sill+v,.192,pitch-.066,.024,iron)
        }
      })
    })
  }
}

// The grey brick face under each hip cuts across the corner. Both long
// walls stop at the mitre, so only the north and south walls add a return.
function diagonal(m:Model,span:number,s:number,south:boolean){
  const shift=(.105-artsBevel)*.5
  m.at(s*(span+shift),0,shift,s*Math.PI/4,()=>{
    const face=(depth:number)=>Math.SQRT2*(depth+artsBevel)
    const z=(depth:number)=>(depth-.105)/Math.SQRT2
    const band=(y:number,depth:number,h:number,paint:number)=>{
      m.box(0,y,z(depth)-.128,face(depth),h,.256,paint,Skin.render)
    }
    m.wall(0,8.613,0,face(.105),2.461,0x585555,Skin.limeBrick,1,1,1.78)
    band(8.549,.264,.263,0xbbb4a6)
    band(10.666,.1295,.183,0xb69b6c)
    band(10.913,.3195,.157,0xc7a971)
    band(11.052,.446,.129,0xedd09a)
    if(south&&s<0)m.detail(()=>m.at(.089,9.139,-.018,0,()=>outdoorUnit(m,0,0)))
  })
}
