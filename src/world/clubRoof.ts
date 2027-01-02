import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lerp, shade as tint, type V2, type V3 } from './math.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { glaze, roofPanel, shift, tiledSlope, trim, type Slope, type TileRows } from './heritageRoof.ts'
import { clubCrest, clubRake } from './clubGable.ts'
import { moulding, panel } from './stoneRelief.ts'
import { clubEaveRun } from './clubEaveRun.ts'
import { clubHip } from './clubEaves.ts'
import { clubBody } from './clubPlan.ts'

const {door,arcade}=clubBody
const span=26.447,edge=12.689,hipZ=8.047
const end=[door,arcade,12.159],half=[hipZ,8.803,4.731],eave=[4.8,8.084,11.614]
const rows=[0,.103,.19,.321,.46,.618,.783,.91,1]
const plaster=0xeee6d8,pale=0xe3d7bf,aged=0xb4a48f,shade=0x907f6d
const pitch=(i:number,t:number)=>i===0?6.063+4.612*(.536*t+.464*t*t)
  :i===1?eave[i]+4.669*(.374*t+.626*t*t):eave[i]+2.084*(.702*t+.298*t*t)

// Tile rows on either side of the bridge turn at the same crease as
// the long eave. Carry the same surface through to the inner roof edge.
function lowerRoof(m:Model,east:boolean) {
  m.at(0,eave[0],0,0,()=>{
    // Measure the curl in metres from the seam. The same lift runs
    // along the short side and along the much longer south facade.
    const y=(t:number,d:number)=>1.263*(.241*t+.759*t*t)
      +1.588*Math.max(0,1-d/6.087)**3.26*(1-t)**2.35
    const p:Slope=(t,u)=>{
      const w=lerp(span,door,t)
      return [u*w,y(t,w*(1-Math.abs(u))),lerp(edge,hipZ,t)]
    }
    const grid=clubEaveRun(m,p,rows,104,sides)
    slopes(m,grid)
    for(const k of sides)clubHip(m,t=>p(t,k))
    m.at(0,0,0,Math.PI/2,()=>{
      // The west bridge descends between the two wings. At the east
      // entrance the landing is higher, leaving a short strip of eave
      // over the dining-room door, under the bridge deck.
      if(east){
        const hood:Slope=(t,u)=>[1.319*u,y(t,8),lerp(span,door,t)]
        clubEaveRun(m,hood,[0,.103,.19,.321,.46,.517],8,[])
        m.box(0,-.051,25.358,2.638,.525,2.133,cement,Skin.render)
        m.box(0,.284,25.449,2.652,.077,1.994,limestone,Skin.render)
      }
      for(const k of sides){
        const q:Slope=(t,u)=>{
          const width=lerp(edge,hipZ,t)
          const v=lerp(1.319,width,(1+k*u)*.5)
          return [v*k,y(t,width-v),lerp(span,door,t)]
        }
        clubEaveRun(m,q,rows,28,[k])
        // The exposed edge next to the iron bridge is cut square.
        for(let i=1;i<rows.length;i++){
          const a=q(rows[i-1],-k),b=q(rows[i],-k)
          const apron=(v:V3,t:number):V3=>[v[0],t<.166?-.096-.025*t/.166:t<.46?
            lerp(-.121,-.137,(t-.166)/.294):-.137,v[2]]
          m.quad(apron(a,rows[i-1]),apron(b,rows[i]),b,a,limestone)
        }
      }
    })
  })
}

function slopes(m:Model,grid:TileRows){
  for(let i=0;i<3;i++){
    const outer=end[i],inner=end[i+1]??0
    // The lower two slopes sit outside the lights of the next level.
    // At the centre of the building each is interrupted by a window band.
    for(const k of sides)m.at(0,pitch(i,0)-eave[0],0,0,()=>{
      const l=k>0?inner:-outer,r=k>0?outer:-inner
      const p:Slope=(t,u)=>[lerp(l,r,(1+u)*.5),pitch(i,t)-pitch(i,0),half[i]*(1-t)]
      if(i===0)roofPanel(m,p,rows,tint(glaze,.931),12,grid)
      else tiledSlope(m,p,rows,glaze,i===2?20:12,plaster,false,i===2?'clerestory':'plaster')
      if(i===2)return
      // Seal the tall flank between adjacent stepped roofs.
      const x=inner*k
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j]
        const q=(t:number,h:number):V3=>[x,h,half[i]*(1-t)]
        m.quad(q(a,-.41),q(b,-.41),q(b,p(b,k)[1]),q(a,p(a,k)[1]),limestone,Skin.render)
      }
    })
    if(i===1)m.at(0,eave[i]-eave[0],0,0,()=>{
      const height=pitch(1,1-4.004/half[1])-eave[1]
      const p:Slope=(t,u)=>[end[i+1]*u,height*(.321*t+.679*t*t),lerp(half[i],4.004,t)]
      tiledSlope(m,p,rows,glaze,39,plaster,false,'plaster')
    })
  }
}

function seal(m:Model,x:number,y:number,z:number,s:number,w:number) {
  const p:V2[]=[[-.49,-.036],[-.49,.668],[-.377,.668],[-.377,.816],[-.244,.816],[-.244,.939],
    [.287,.939],[.287,.817],[.409,.817],[.409,.682],[.504,.682],[.504,-.031]]
  const map=(points:V2[]):V2[]=>points.map(([a,b])=>[x+a*s*w,y+b*w])
  m.box(x,y-.081,z-.139,.972*w,.701*w,.257,aged)
  m.detail(()=>{
    panel(m,map(p),z-.186,z+.041,limestone,shade)
    moulding(m,map([[.45,.145],[.45,.661],[.309,.661],[.309,.814],[-.248,.814],
      [-.248,.68],[-.397,.68],[-.397,.064],[.269,.064],[.269,.588],[-.139,.588],[-.139,.283],[.043,.283]]),
      z+.049,w*.071,.038,pale,shade)
  })
}

// Profiles measured against the east elevation. The outside edge of
// the fire wall straightens below each of the two raised stone seals.
function crestLine(i:number,t:number) {
  if(!i)return pitch(0,t)+.569+.255*(1-t)**11
  if(i===1)return 9.018+4.633*(.126*t+.874*t*t)+.177*(1-t)**8
  return 12.159+1.932*(.578*t+.422*t*t)+.091*(1-t)**7
}

// Little fan-shaped stone reliefs grow out of the roof at the foot of
// a return. The upper panel is clipped on the same diagonal.
function footCarving(m:Model,s:number) {
  const p:V2[]=[[-.723,.079],[-.452,.133],[-.386,.299],[-.184,.358],[-.147,.469],
    [.061,.597],[.213,.591],[.348,.467],[.392,.287],[.531,.248],[.624,.112],[.73,.061],
    [.73,-.118],[-.723,-.118]]
  const map=(q:V2[]):V2[]=>q.map(([x,y])=>[s*x,y])
  panel(m,map(p),-.459,.01,limestone,cement)
  m.detail(()=>{
    moulding(m,map([[-.654,.114],[-.146,.091],[.124,.044],[.386,.093],[.573,.159]]),.017,.036,.031,pale,shade)
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3
      m.ellipsoid(s*(.091+Math.cos(t)*.126),.343+Math.sin(t)*.113,.043,.069,.079,.057,pale,6,3)
    }
    m.ellipsoid(.091*s,.342,.081,.084,.084,.051,trim,8,4)
  })
}

function firewall(m:Model,i:number) {
  const w=half[i],x=end[i]
  const height=(z:number)=>crestLine(i,1-z/w)
  const top=height(0)
  const front=i===0?x:x+.139
  for(const s of sides){
    const p=(t:number,h:number,d:number):V3=>[s*w*(1-t),h,front+d]
    const N=i===2?15:26
    for(let j=0;j<N;j++){
      const a=j/N,b=(j+1)/N
      const l=crestLine(i,a),r=crestLine(i,b),lo=i===0?4.747:eave[i]-.73
      const q=p(a,l,0),v=p(b,r,0)
      m.quad(p(a,lo,0),p(b,lo,0),v,q,i===0?limestone:0xd0c1ab,i===0?Skin.ashlar:Skin.render)
      m.quad(q,v,shift(v,0,-.316),shift(q,0,-.316),pale)
      m.quad(p(a,lo,-.316),p(b,lo,-.316),p(b,r,-.316),p(a,l,-.316),aged,Skin.render)
      m.beam(shift(q,-.102,.017),shift(v,-.102,.017),.109,aged,4)
      m.beam(shift(q,.004,.028),shift(v,.004,.028),.058,trim,4)
    }
    if(i===0)clubRake(m,s,front,w,t=>pitch(0,t)+.062)
    if(i){
      m.detail(()=>{
        // Recessed panels with a stepped corner inset instead of a
        // uniform strip along the changing pitch.
        const bars=i===1?[.31,1.689,3.118,4.57,6.021,7.592]:[.35,1.709,3.208,4.192]
        for(let j=1;j<bars.length;j++){
          const a=bars[j-1]+.061,b=bars[j]-.061
          const h=i===1?1.277:.814
          for(const k of [0,.107]){
            const l=a+k,r=b-k
            const f=(z:number,y:number):V2=>[s*z,height(z)-.397-y]
            const outline=[f(l,k+.102),f(l+.089,k+.102),f(l+.089,k),f(r-.094,k),
              f(r-.094,k+.102),f(r,k+.102),f(r,h-k-.08),f(r-.094,h-k-.08),f(r-.094,h-k),
              f(l+.089,h-k),f(l+.089,h-k-.08),f(l,h-k-.08),f(l,k+.102)]
            moulding(m,outline,front+.012,k?.023:.037,k?.029:.044,pale,shade)
          }
        }
      })
      // Turn the fire wall through a right angle. Both faces have
      // rectangular recesses, with keys of unequal size above them.
      m.at(s*(w-.173),height(w)-1.424,front-.59,s*Math.PI/2,()=>{
        m.box(0,0,0,1.344,1.491,.338,limestone,Skin.render)
        m.box(0,1.443,0,1.43,.143,.469,aged)
        seal(m,-s*.222,1.559,.214,-s,.771)
        seal(m,s*.429,1.556,.214,s,.499)
        m.detail(()=>{
          m.wall(0,.157,.176,1.182,1.197,aged)
          m.wall(0,.216,.183,1.066,1.077,limestone)
          const q:V2[]=[[-.45,.232],[.273,.232],[.513,.589],[.513,1.17],[.431,1.26],
            [-.431,1.26],[-.518,1.174],[-.518,.321],[-.45,.232]]
          moulding(m,q.map(([x,y])=>[x*s,y]),.19,.022,.032,pale,shade)
        })
        const y=i===1?-2.036:-1.113
        m.box(-s*.172,y-.111,0,1.066,.274-y,.292,limestone,Skin.render)
        m.at(.47*s,y,.293,0,()=>footCarving(m,s))

      })
      seal(m,s*(w-.393),height(w),front+.089,s,.771)
      seal(m,s*(w-1.068),height(w)-.034,front+.089,s,.519)
    }
  }
  m.at(0,top,front,0,()=>clubCrest(m,i))
}

function crown(m:Model){
  for(const s of sides)for(let j=0;j<2;j++){
    const l=end[j+1],r=end[j],w=r-l,x=s*(l+r)/2,y=pitch(j,1)
    m.box(x,y-.22,0,w,.852,.301,limestone,Skin.render)
    m.box(x,y+.594,0,w,.099,.341,aged)
    for(const k of sides)m.detail(()=>{
      m.wall(x,y+.096,k*.162,w-.137,.346,aged)
      m.wall(x,y+.138,k*.17,w-.231,.261,limestone)
    })
  }
  const top=pitch(2,1)
  m.box(0,top-.123,0,end[2]*2,.576,.241,limestone)
  m.box(0,top+.412,0,end[2]*2,.093,.323,aged)
  for(const z of sides)for(const j of [-1,0,1])m.at(j*7.416,top+.338,z*.181,z<0?Math.PI:0,()=>{
    m.box(0,0,-.193,1.973,.277,.409,cement)
    for(const s of sides)seal(m,s*.373,.041,0,s,.412)
  })
  m.detail(()=>line(8,2*end[2]-1,x=>m.box(x,top+.447,0,.108,.091,.357,highlight)))
}

export function clubRoof(m:Model) {
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>lowerRoof(m,s>0))
    m.at(0,0,0,s*Math.PI/2,()=>{for(let i=0;i<3;i++)firewall(m,i)})
  }
  crown(m)
}
