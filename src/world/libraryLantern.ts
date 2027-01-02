import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V2 } from './math.ts'
import { cement, highlight, limestone, weathered } from './heritage.ts'
import { moulding } from './stoneRelief.ts'
import { bracketBlock, halfMoon } from './libraryLintel.ts'

const ivory=0xe5d9c5,frame=0x766554,cut=0x927e69
export const upperEave=6.832
const beam=4.574,beamTop=5.316

function border(m:Model,x:number,y:number,z:number,a:number,b:number) {
  moulding(m,[[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b],[x-a,y-b]],z,.019,.021,highlight,cut)
}

// At each end a single narrow loop turns back into the woven centre.
// Short interruptions separate the over- and under-passes of the knot.
function straps(m:Model,x:number,w:number) {
  const y=(beam+beamTop)*.5,a=w*.5-.67
  border(m,x,y,.398,a+.078,.239)
  const knot:V2[][]=[
    [[.303,.033],[.866,.933],[.898,.929],[.946,.747],[.991,.685],[1,.502],[1,0]],
    [[.072,.699],[.213,.948],[.299,.948]],
    [[.177,.185],[.339,.612],[.412,.612]],
    [[.014,.049],[.152,.297],[.23,.155]]
  ]
  for(const s of sides){
    const u=x+(a+.199)*s
    border(m,u,y,.398,.075,.238)
    for(const d of sides)for(const p of knot)
      moulding(m,p.map(([u,v]):V2=>[x+u*a*s,y+v*.139*d]),.398,.014,.019,highlight,cut)
    moulding(m,[[x-.078,y+.061*s],[x,y+.098*s],[x+.078,y+.061*s]],.398,.014,.019,highlight,cut)
  }
}

// A three-lobed cloud below each opening, with a short herringbone
// ornament in the narrow strip on either side.
function clouds(m:Model,x:number,w:number) {
  const cy=3.204,a=w*.5-.626
  const arc:V2[]=[[0,1],[.26,.939],[.413,.759],[.528,.542],[.619,.68],[.724,.706],
    [.856,.587],[.944,.363],[1,0]]
  const side=arc.concat(arc.slice(0,-1).reverse().map(([u,v]):V2=>[u,-v]))
  const loop=side.concat(side.slice(0,-1).reverse().map(([u,v]):V2=>[-u,v]))
  moulding(m,loop.map(([u,v]):V2=>[x+u*a,cy+v*.137]),.389,.015,.02,highlight,cut)
  border(m,x,cy,.389,a+.161,.201)
  for(const s of sides){
    const u=x+s*(a+.277)
    border(m,u,cy,.389,.066,.197)
    for(let j=-2;j<=2;j++){
      const y=cy+j*.067,dy=(j%2?.026:-.026)*s
      m.beam([u-.042,y-dy,.401],[u+.042,y+dy,.401],.014,cement,4)
    }
  }
}

function lights(m:Model,x:number,w:number) {
  m.wall(x,3.426,.016,w,1.212,0x554538)
  m.wall(x,3.456,.044,w-.587,.922,0x686e68,Skin.glass,6,3,.811)
  m.box(x,2.93,.162,w,.55,.449,ivory,Skin.granite)
  m.box(x,beam,.175,w,beamTop-beam,.44,limestone,Skin.granite)
  m.detail(()=>{
    m.box(x,4.289,.116,w-.423,.264,.227,cement)
    m.box(x,4.242,.09,w-.422,.054,.156,frame)
    for(const s of sides)m.box(x+(w*.5-.342)*s,3.46,.118,.059,.946,.171,limestone)
    line(5,(w-.584)*2/3,u=>m.wall(x+u,3.504,.065,.022,.839,0xb7aba0))
    m.wall(x,4.064,.066,w-.607,.033,0xc8bfb0)
    clouds(m,x,w)
    straps(m,x,w)
    halfMoon(m,x,.35,beamTop+.02,.022)
  })
}

function bracket(m:Model,x:number){
  const y=beamTop
  m.box(x,y+.037,.192,.207,.906,.343,0x887258)
  m.box(x,y+.035,.23,.548,.156,.464,0xa5937c)
  m.box(x,y+.243,.249,1.127,.159,.294,0xaa9274)
  m.box(x,y+.633,.307,1.567,.137,.279,0x9d886b)
  m.detail(()=>{
    bracketBlock(m,x,y+.036,.256,.406,.243,.534)
    // Three separate cantilevers with a small saddle block over each.
    for(const s of sides){
      const a=x+.467*s,b=x+.714*s
      bracketBlock(m,a,y+.39,.252,.22,.208,.328)
      m.box(a,y+.538,.381,.149,.259,.571,0xae997b)
      bracketBlock(m,b,y+.76,.238,.259,.211,.371)
      m.box(b,y+.92,.299,.158,.173,.375,cement)
    }
    m.box(x,y+.247,.463,.174,.154,.765,0x9d856c)
    bracketBlock(m,x,y+.359,.712,.228,.183,.268)
    m.box(x,y+.531,.516,.169,.162,.719,0xae987f)
    bracketBlock(m,x,y+.641,.751,.237,.193,.281)
    m.box(x,y+.805,.645,.168,.21,1.021,0xae9879)
    bracketBlock(m,x,y+.923,1.063,.249,.212,.348)
    m.box(x,y+1.109,.692,.157,.148,1.08,0xa38d74)
  })
}

/** The octagonal reading room has square piers at the bends. Place the
 * cantilevers on these piers and the four (or one) round columns between. */
export function libraryLantern(m:Model){
  const r=10.171,flat=6.184
  const loop=(a:number,b:number):V2[]=>[[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]]
  const course=(y:number,h:number,out:number,color:number)=>{
    const p=loop(r+out,flat+out*.4142)
    for(let i=0;i<8;i++){
      const [x,z]=p[i],[a,b]=p[(i+1)%8]
      m.quad([a,y,b],[x,y,z],[x,y+h,z],[a,y+h,b],color,Skin.render,Math.hypot(x-a,z-b),h,.93)
    }
    m.polygon(p,y+h,color)
  }
  course(-.08,5.325,0,ivory)
  course(5.234,1.229,0,0x766552)
  course(.035,.355,.181,limestone)
  course(2.617,.242,.234,limestone)
  course(2.842,.11,.413,highlight)
  course(4.479,.123,.289,cement)
  course(5.267,.096,.406,weathered)
  course(6.19,.132,.672,cut)
  course(6.314,.207,1.086,cement)
  for(let i=0;i<8;i++){
    const diag=!!(i%2),n=diag?2:5,width=diag?(r-flat)*Math.SQRT2:flat*2
    const pitch=width/n,yaw=i*Math.PI/4,d=diag?(r+flat)/Math.SQRT2:r
    m.at(Math.sin(yaw)*d,0,Math.cos(yaw)*d,yaw,()=>{
      if(!diag)line(3,3.95,(x,j)=>{
        m.wall(x,1.812,.022,j===1?2.36:1.34,.432,highlight)
        m.wall(x,1.85,.044,j===1?2.225:1.218,.325,0x4a4342,Skin.grille,j===1?10:6,1)
      })
      else {
        // The terrace doors open on the diagonal faces, directly
        // below the two shorter window bays on each bevel.
        m.box(0,.179,.095,1.352,2.287,.147,ivory,Skin.granite)
        m.wall(0,.239,.178,1.115,2.12,0x604f40)
        m.wall(0,.267,.191,.993,2.026,0x6d8389,Skin.glass,2,4)
        m.detail(()=>{
          m.box(0,.263,.208,.045,2.044,.059,0x9c9f96)
          for(const y of [.707,1.64,1.978])m.box(0,y,.208,1.031,.041,.051,0xbcb8ae)
          m.box(0,.163,.216,1.356,.115,.386,cement,Skin.granite)
          for(const x of [-.071,.071])m.box(x,1.096,.253,.021,.146,.042,0x5a5248)
        })
      }
      line(n,width-pitch,x=>lights(m,x,pitch))
      for(const s of sides)m.box(s*(width/2-.047),3.168,.092,.492,1.562,.671,limestone,Skin.granite)
      for(let j=0;j<=n;j++){
        const x=pitch*(j-n/2),end=j===0||j===n
        if(!end)m.column(x,3.448,.082,.336,1.141,ivory,20,.318,Skin.granite)
        const post=end?Math.sign(x)*(width/2-.226):x
        if(!end)m.box(post,4.817,.443,.269,.221,.197,limestone)
        bracket(m,post)
      }
    })
  }
}
