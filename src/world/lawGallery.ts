import { Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { lawCasement, lawReturnLights } from './lawSteel.ts'
import { limestone } from './heritage.ts'

const iron=0x514f4c,frame=0x817a6c,brick=0x515052,ochre=0xdeb97a
const sill=8.857,head=10.301
export const lawBevel=1.057,lawSoffit=11.49

// The ashlar pier turns at right angles. Above its white scrolls the
// dark brickwork follows a short diagonal under the projecting beam.
// Bring the two eave bands around the same cut without a gap at the mitre.
function diagonal(m:Model,s:number,span:number){
  const face=.1295,back=(face-lawBevel)*.5
  m.at(s*(span+back),0,back,s*Math.PI/4,()=>{
    const width=(z:number)=>(lawBevel+z)*Math.SQRT2
    m.wall(0,8.668,0,width(face),lawSoffit-8.631,brick,Skin.limeBrick,1,1,1.734)
    const band=(y:number,z:number,h:number,tint:number)=>
      m.box(0,y,(z-face)/Math.SQRT2-.103,width(z),h,.206,tint,Skin.render)
    band(8.631,.213,.162,0x9b9488)
    band(lawSoffit,.3195,.197,0xc7a971)
    band(lawSoffit+.187,.446,.318,0xedd09a)
  })
}

export function lawGallery(m:Model,span:number,long:boolean,north:boolean) {
  const n=long?7:5,pitch=long?3.472:3.639,edge=pitch*n/2
  for(const s of sides){
    const centre=(long?14.948:12.36)*s
    const left=edge-.014,right=span-lawBevel
    if(!long)diagonal(m,s,span)
    m.box(s*(left+right)/2,8.68,.068,right-left,.176,.241,0x827d7b,Skin.limeBrick)
    m.box(s*(left+right)/2,10.287,.054,right-left,lawSoffit-10.263,.155,brick,Skin.limeBrick)
    for(const t of sides){
      const u=t<0?left:right,v=Math.abs(centre)+t*1.274
      m.box(s*(u+v)*.5,sill-.011,.054,Math.abs(v-u),head-sill+.018,.151,brick,Skin.limeBrick,1.663)
    }
    lawCasement(m,centre,2.548,true,!long)
    m.box(centre,10.294,.14,3.132,.527,.225,ochre,Skin.render)
    m.box(centre,10.808,.125,1.704,.124,.203,ochre,Skin.render)
    m.detail(()=>{
      m.box(centre,8.698,.159,3.646,.156,.181,0x93887a,Skin.render)
      line(45,3.56,(u,j)=>m.wall(centre+u,8.705,.253,.071,.144,j%3?0x665f5b:0x706761,Skin.render))
    })
  }
  // Open dark transoms over a stone lintel. The posts above the two
  // broad piers mark the ends of the arcade, beyond the square windows.
  const clear=(x:number)=>!north||Math.abs(x)>5.881
  line(n,pitch*(n-1),x=>{
    if(!clear(x))return
    if(north)lawReturnLights(m,Math.sign(x))
    else lawCasement(m,x,pitch-.435,false,false)
    m.box(x,10.284,.053,pitch-.335,.442,.294,0xd2ae70,Skin.render)
    m.wall(x,10.719,.038,pitch-.38,lawSoffit-10.712,0x231f1d)
    m.detail(()=>{
      m.wall(x,10.744,.075,pitch-.54,.664,0x383735,Skin.glass,3,2,.52)
      m.wall(x,11.053,.095,pitch-.504,.031,0x292420)
      for(const s of sides)m.wall(x+s*(pitch-.436)/6,10.732,.12,.029,.707,0x292420)
    })
    m.box(x,8.624,.079,pitch+.012,.237,.295,0xbaa996,Skin.ashlar)
  })
  line(n+1,edge*2,x=>{
    if(!clear(x))return
    m.column(x,8.769,.074,.202,lawSoffit-8.708,ochre,12,.175,Skin.render)
    m.box(x,lawSoffit-.109,.073,.466,.145,.373,ochre)
    m.detail(()=>{
      m.column(x,8.775,.074,.245,.079,limestone,14,.217)
      m.box(x,lawSoffit-.187,.079,.416,.079,.346,0xc59f62)
    })
  })
}

// Three leaves per bay on the projecting north wing. In the west view
// the side lights open out, retaining the fixed central light.
export function wingBay(m:Model,x:number,w:number,open:boolean){
  const y=8.837,h=1.727,sash=(w-.087)/3
  m.wall(x,y,.023,w,h,0x413833)
  if(open){
    m.wall(x,y+.042,.051,sash,h-.091,0x73818b,Skin.glass,1,1,.754)
    for(const s of sides)m.wall(x+sash*s,y+.042,.04,sash-.023,h-.091,0x464440,Skin.render)
  }else m.wall(x,y+.042,.051,w-.087,h-.091,0x73818b,Skin.glass,3,1,.754)
  m.detail(()=>{
    for(const i of [-1.5,-.5,.5,1.5]){
      const u=x+sash*i
      m.box(u,y,.082,.043,h,.04,iron)
      m.wall(u+.026,y,.111,.01,h,frame)
    }
    for(const z of [y+.029,y+h-.184,y+h-.042])m.box(x,z,.083,w,.027,.039,iron)
    if(open)for(const s of sides)m.at(x+s*(w-.128)*.5,y+.056,.115,s*.861,()=>{
      const d=sash-.06
      m.wall(-s*d/2,0,0,d,h-.256,0x869499,Skin.glass,1,1,.852)
      for(const t of [0,1])m.box(-t*s*d,0,0,.032,h-.258,.044,iron)
      for(const z of [0,h-.288])m.box(-s*d/2,z,0,d,.032,.046,frame)
      m.box(-s*(d-.056),.664,.036,.09,.026,.105,iron)
    })
  })
}
