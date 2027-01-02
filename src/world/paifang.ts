import { Model, Skin, unit } from './mesh.ts'
import { sides } from './details.ts'
import { random, shade, smooth, TAU, type V2, type V3 } from './math.ts'
import { GATE, gatePiers } from './terrain.ts'
import { gateAwning } from './gateTiles.ts'
import { inscription } from './gateLettering.ts'
import { moulding, panel } from './stoneRelief.ts'

const body=0xe4e1db, white=0xf4f1e9,stone=0xd2d0c9, grey=0xafa9a1
const court=.111

function carvedPanel(m:Model,points:V2[],base:number,z:number,col:number,side:number) {
  panel(m,points,base,z,col,side,undefined,Skin.carving)
}

type SurfaceVertex=(u:number,v:number,r:number,du:number,dv:number,col:number)=>void

function join(m:Model,count:number){
  const base=m.index()-count*2
  for(let k=base;k<base+count-1;k++){
    m.face(k,k+1,k+count)
    m.face(k+count,k+1,k+count+1)
  }
}

// Sample the centre and both shoulders of a rounded ridge. Share the
// vertices along it so light can move smoothly around the curl.
function stoneScroll(m:Model,path:V2[],base:number,top:number,width:number,emit:SurfaceVertex){
  path.forEach(([u,v],j)=>{
    const [a,b]=path[Math.max(0,j-1)],[c,d]=path[Math.min(j+1,path.length-1)]
    const length=Math.hypot(d-b,c-a),du=(d-b)/length,dv=(a-c)/length
    const end=Math.min(j,path.length-1-j),size=Math.min(1,.48+.08*end)
    for(const t of [-1,0,1]){
      const w=t*width*size
      emit(u+w*du,v+w*dv,t?base:top+size*.011,du*t*.91,dv*t*.91,t?0xcac6bc:body)
    }
    if(j)join(m,3)
  })
}

// The drum has a dished field inside the rounded edge. Include its face
// even at a distance, where the individual leaves drop out of the mesh.
function rosette(m:Model) {
  const p=(r:number,a:number,z:number):V3=>[r*Math.sin(a),r*Math.cos(a),z]
  const n=40
  m.beam([0,0,-.002],[0,0,.017],.397,stone,n)
  for(let i=0;i<n;i++){
    m.tri([0,0,.017],p(.397,(i+1)*TAU/n,.017),p(.397,i*TAU/n,.017),0xc9c5ba,Skin.carving)
  }
  m.detail(()=>{
    const rings=(steps:number,profile:[number,number,number][])=>{
      for(let j=1;j<profile.length;j++){
        const [a,h]=profile[j-1],[b,k,c]=profile[j]
        for(let i=0;i<steps;i++){
          const u=i*TAU/steps,v=(i+1)*TAU/steps
          if(b>0)m.quad(p(a,u,h),p(b,u,k),p(b,v,k),p(a,v,h),c,Skin.carving)
          else m.tri(p(a,u,h),[0,0,k],p(a,v,h),c,Skin.carving)
        }
      }
    }
    rings(n,[[.397,.017,stone],[.384,.031,body],[.359,.033,white],
      [.354,.025,grey],[.346,.029,body],[.339,.016,grey]])
    // Eight individual leaves turn around the scalloped centre.
    for(let i=0;i<8;i++){
      const a=i*TAU/8+.108
      const turn=([x,y]:V2):V2=>[y*Math.sin(a)+x*Math.cos(a),y*Math.cos(a)-x*Math.sin(a)]
      const leaf:V2[]=[[.076,.296],[.045,.322],[.008,.332],[-.025,.33],[-.064,.311],
        [-.086,.282],[-.088,.248],[-.072,.211],[-.038,.183],[-.007,.144],
        [.043,.129],[.077,.177],[.102,.237],[.099,.267]]
      const scroll:V2[]=[[.003,.258],[-.005,.269],[-.019,.269],[-.029,.259],
        [-.028,.245],[-.017,.232],[0,.228],[.022,.235],[.038,.251],[.04,.275],
        [.027,.296],[.005,.308],[-.02,.307],[-.043,.298],[-.057,.28],[-.063,.255],
        [-.058,.231],[-.044,.211],[-.023,.192],[.006,.179],[.031,.155]]
      carvedPanel(m,leaf.map(turn),.016,.031,body,grey)
      stoneScroll(m,scroll.map(turn),.029,.034,.018,(x,y,z,u,v)=>{
        m.vertex([x,y,z],unit(u,v,1),u||v?0xaaa69b:white,Skin.carving)
      })
    }
    const flower:V2[]=Array.from({length:64},(_,i)=>{
      const a=i*TAU/64,r=.143+.018*Math.cos(a*8)
      return [r*Math.sin(a),r*Math.cos(a)]
    })
    carvedPanel(m,flower,.016,.044,body,grey)
    moulding(m,[...flower,flower[0]],.043,.009,.008,white,grey)
    rings(20,[[.063,.043,stone],[.055,.052,stone],[.048,.056,white],
      [.036,.049,grey],[.027,.06,body],[.017,.062,white],[0,.06,body]])
  })
}

function cheek(m:Model) {
  // Trace in the side elevation from the toe, over the drum and into
  // the reverse curve below the little rolled shoulder against the shaft.
  const outline:V2[]=[[1.704,-.02],[1.704,.085],[1.697,.122],[1.68,.151],[1.644,.174],
    [1.615,.18],[1.604,.235],[1.577,.268],[1.536,.289],[1.489,.296],[1.481,.345],
    [1.453,.394],[1.394,.418]]
  for(let i=0;i<=14;i++){
    const a=-.445+i*1.887/14
    outline.push([1.014+.406*Math.cos(a),.594+.406*Math.sin(a)])
  }
  const crown:V2[]=[[1.072,1.038],[1.062,1.065],[1.02,1.088],[.934,1.138],
    [.851,1.204],[.808,1.262],[.782,1.341],[.781,1.405],[.805,1.468],
    [.778,1.493],[.733,1.497],[.679,1.481],[.635,1.54],[.58,1.569],[.516,1.58],[.314,1.58]]
  outline.push(...crown,[.314,-.02])
  for(const s of sides)m.at(0,0,0,s*Math.PI/2,()=>{
    const mirror=([z,h]:V2):V2=>[-s*z,h]
    carvedPanel(m,outline.map(mirror),0,.14,stone,body)
    m.detail(()=>{
      const lip:V2[]=[[1.512,.039],[.385,.039],[.385,1.547],[.508,1.547],
        [.567,1.533],[.62,1.504],[.656,1.446],[.706,1.461],[.753,1.445],[.742,1.398],
        [.746,1.325],[.772,1.242],[.822,1.176],[.912,1.103],[1.022,1.034],[1.027,.985]]
      moulding(m,lip.map(mirror),.139,.019,.012,white,grey)
      const curl:V2[]=[[1.355,.361],[1.406,.378],[1.439,.35],[1.444,.307],
        [1.421,.278],[1.381,.268],[1.329,.287],[1.302,.318],[1.286,.343]]
      carvedPanel(m,curl.map(mirror),.138,.165,body,grey)
      moulding(m,curl.slice(0,7).map(mirror),.164,.01,.007,body,grey)
    })
    m.at(-s*1.014,.594,.14,0,()=>rosette(m))
  })
}

// The faces are planar, with crisp arrises. Runoff starts at the joint
// below the circular carving. The darker deposits at pavement level are
// strongest close to the two upright cheeks, and taper up the shaft.
function shaft(m:Model,top:number,seed:number) {
  const rand=random(seed),n=8,count=9
  const rows=[.024,.063,.122,.231,.386,.676,1.239,1.644,2.392,top-.864,
    top-.448,top-.209,top-.103,top-.054,top-.025,top]
  const half=Math.sin(Math.PI/n),flat=Math.cos(Math.PI/n)
  for(let i=0;i<n;i++){
    const a=i*TAU/n,s=Math.sin(a),c=Math.cos(a)
    const apron=i%4===0
    const streak=Array.from({length:count},()=>rand()**3)
    const at=(y:number,t:number):V3=>{
      const r=.39-.004*(y-.024)/(top-.024)
      return [r*(flat*s+t*c),y,r*(flat*c-t*s)]
    }
    for(let j=0;j<rows.length;j++){
      const y=rows[j],t=top-y
      for(let k=0;k<count;k++){
        const u=2*k/(count-1)-1
        const stain=streak[k]+rand()*.13
        const wash=.096*(1-smooth(.046,.527,t))*stain+.041*(1-smooth(.016,.153,t))
        const soil=(1-smooth(.017,.603,y))*(.086+.096*stain)
        const edge=apron?(1-smooth(.895,1,Math.abs(u)))*(1-smooth(1.572,1.834,y))*.114:0
        const shadeAtJoint=(1-smooth(.002,.076,t))*(.081+.127*stain)
        const tint=t<.11?0xdbd7cb:y<.287?0xd9d3c7:body
        m.vertex(at(y,u*half),[s,0,c],shade(tint,.996+rand()*.019-soil-wash-edge-shadeAtJoint),Skin.carving)
      }
      if(j)join(m,count)
    }
    m.tri(at(top,-half),at(top,half),[0,top,0],stone,Skin.carving)
  }
}

// Two bands of opposed volutes on the round stone above each octagon.
// The shallow S-shaped grooves follow the cylinder instead of projecting
// from flat plaques. y and bend are measured within one half of the cap.
function capital(m:Model,y:number){
  m.column(0,y-.019,0,.33,1.08,0xbcb7ac,32,.33,Skin.carving)
  m.detail(()=>{
    const n=16,pitch=TAU/n
    // The upper curl is longer and narrower than its lower partner.
    // The stem joining them bends towards the next leaf at mid-height.
    const profile:V2[]=[[.005,0],[.023,0],[.053,0],[.114,0],[.145,.004],[.184,.016],
      [.224,.03],[.254,.036],[.278,.036],[.315,.029],[.366,.012],[.417,0],
      [.493,0],[.514,0],[.528,0]]
    const scroll:V2[]=[[-.065,.14],
      [-.064,.099],[-.061,.069],[-.051,.046],[-.034,.029],[-.014,.019],[.01,.018],
      [.03,.024],[.046,.039],[.055,.058],[.056,.08],[.052,.1],[.04,.117],
      [.023,.129],[.005,.132],[-.013,.127],[-.026,.115],[-.033,.097],[-.032,.081],
      [-.025,.068],[-.011,.059],[.004,.058],[.016,.064],[.022,.075],[.02,.087],
      [.011,.094],[.001,.094]]
    const bend=(v:number)=>{
      let k=1
      while(k<profile.length-1&&profile[k][0]<v)k++
      const [a,x]=profile[k-1],[b,u]=profile[k]
      return x+(u-x)*(v-a)/(b-a)
    }
    // Work in the unwrapped elevation. Join the two curls first, then
    // wrap the continuous raised edge around the shaft. Both eyes taper
    // into the stone. Keep normals shared along the shoulder of the ridge.
    const path:V2[]=[...scroll.slice().reverse().map(([u,v]):V2=>[u,v*.89]),
      [-.063,.153],[-.062,.184],[-.062,.224],[-.062,.254],[-.062,.278],[-.062,.315],
      ...scroll.map(([u,v]):V2=>[u,.53-v*1.412])]
    for(const p of path)p[0]+=bend(p[1])
    for(const q of [0,1])for(let i=0;i<n;i++){
      function emit(u:number,v:number,r:number,du:number,dv:number,c:number){
        const angle=i*pitch+u/.348,s=Math.sin(angle),t=Math.cos(angle)
        m.vertex([r*s,y+q*.533+v,r*t],unit(s+du*t,dv,t-du*s),c,Skin.carving)
      }
      for(const [v,d] of profile){
        const round=Math.min(1,Math.min(v,.533-v)*22)
        for(const [u,r,slope,col] of [[-.068,.328,-1,0x988f80],[-.045,.34,-.68,0xb8b1a5],
          [-.011,.346,.02,body],[.046,.341,.4,stone],[.068,.328,.99,grey]]){
          emit(u*(.64+.36*round)+d,v,.329+(r-.329)*(.22+.78*round),
            slope,(v<.26?-1:1)*(1-round)*.83,shade(col,.77+.23*round))
        }
        if(v>profile[0][0])join(m,5)
      }
      stoneScroll(m,path,.334,.348,.018,emit)
    }
  })
  m.column(0,y+1.045,0,.343,.022,stone,32,.335,Skin.carving)
  m.column(0,y+1.067,0,.093,.009,grey,12)
  m.column(0,y+1.076,0,.053,.013,stone,12,.039)
}

function lintel(m:Model,span:number,main:boolean) {
  const bottom=main?4.354:3.877,top=main?6.789:6.306
  const eave=top-1.027
  const w=span-.623
  m.box(0,bottom,0,w,top-bottom,.32,body,Skin.carving,.967)
  m.box(0,bottom-.029,0,w,.058,.285,stone)
  m.box(0,bottom+.022,0,w,.027,.34,white)
  for(const s of sides)m.at(0,0,0,s<0?Math.PI:0,()=>{
    m.box(0,eave-.239,.204,w,.142,.135,0xc5c1b7,Skin.carving)
    m.box(0,eave-.139,.236,w,.081,.16,white)
    m.box(0,eave-.204,.236,w,.029,.096,0xd8d3c9,Skin.carving)
    m.box(0,eave+.35,.168,w,.225,.045,body,Skin.carving)
    m.wall(0,eave+.57,.192,w,.009,grey)
    // A fine line crosses the top of the rear panel and turns down.
    // The returns fade out just before the sill. Keep its shadow clear
    // of the tops of the six characters when seen from Hanlin Square.
    const limit=eave-.235
    const shadeLine=(z:number,span:number,a:number,b:number,k:number,l:number)=>{
      m.wall(0,a,z,span,b-a,shade(body,l),Skin.carving,span,b-a,k/l)
    }
    shadeLine(.1618,w,eave-.626,limit,1,.829)
    if(main){
      if(s<0){
        const crown=eave-.431
        m.wall(0,crown,.163,w-.302,.012,0x928b7e)
        for(const sign of sides)m.wall(sign*(w-.316)*.5,bottom+.101,.163,.013,crown-bottom-.098,grey)
        shadeLine(.164,w-.33,eave-.659,crown,1,.924)
      }
      m.at(0,bottom+.631,.167,0,()=>inscription(m,s<0))
      for(const t of sides)m.wall(t*w/6,eave+.586,.162,.009,.441,grey)
    }
    m.at(0,eave,0,0,()=>gateAwning(m,main?26:11))
  })
}

export function gate(m:Model) {
  const [u,v]=gatePiers
  m.at(GATE.x,3+court,GATE.z,GATE.yaw,()=>{
    for(const s of sides){
      for(const d of gatePiers)m.at(s*d,0,0,0,()=>{
        const height=d===u?8.159:7.674
        m.column(0,-.033,0,.396,.063,stone,8,.389,Skin.carving)
        shaft(m,height-1.067,1777+Math.round(s*d*100))
        capital(m,height-1.067)
        for(const t of sides)m.at(0,0,0,t<0?Math.PI:0,()=>{
          cheek(m)
          for(const k of sides){
            m.slab(k*.461,.013,2.389,.347,.339,grey)
            m.column(k*.461,.014,2.389,.139,.01,0x747369,20)
            m.column(k*.461,.024,2.389,.126,.005,white,20)
            m.column(k*.461,.029,2.389,.094,.004,0x6f736e,16)
          }
        })
      })
      m.at(s*(u+v)*.5,0,0,0,()=>lintel(m,v-u,false))
    }
    lintel(m,2*u,true)
  })
}
