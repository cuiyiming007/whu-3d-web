import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { shade, TAU, type V2, type V3 } from './math.ts'
import { panel, moulding } from './stoneRelief.ts'

// Seal in the centre of a scalloped drip. The edge is the silhouette
// of the clay, not a rectangular decal. Keep the tip normal to the eave.
export function sealDrip(m:Model,pt:V3,w:number,tilt:number,dorm=false) {
  const offset=dorm?-12:-6,glaze=dorm?0x459ea1:0x82bcbb
  const edge=dorm?0x256f73:0x4e8d91
  const [x,y,z]=pt,c=Math.cos(tilt),s=Math.sin(tilt)
  const profile=[[0,-1],[.22,-.878],[.34,-.857],[.44,-.747],[.6,-.695],
    [.66,-.554],[.85,-.477],[.86,-.363],[.96,-.205],[1,.091],[.86,.83],[.4,.61],[0,.587]]
  const outline=profile.concat(profile.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
  const at=(u:number,v:number,d:number):V3=>{
    const a=w*u,b=w*(v*.94-.514)
    return [x+c*a-s*b,y+s*a+c*b,z+d]
  }
  const g=m.index()
  m.vertex(at(0,0,.04),[0,0,1],glaze,Skin.tileEnd,offset,0)
  for(let j=0;j<outline.length;j++){
    const [u,v]=outline[j]
    m.vertex(at(u,v,.035),[0,0,1],glaze,Skin.tileEnd,u+offset,v)
    m.face(g,g+1+j,g+1+(j+1)%outline.length)
  }
  for(let j=0;j<outline.length;j++){
    const [u,v]=outline[j],[a,b]=outline[(j+1)%outline.length]
    m.quad(at(u,v,.035),at(u,v,-.012),at(a,b,-.012),at(a,b,.035),edge)
  }
}

// Convex, round tile heads, and an inverted petal drip between rolls.
// Keep the motif in local UV coordinates on curved as well as straight eaves.
export function tileEnd(m:Model,p:V3,drip:V3|null,back:V3|null,r:number,col:number,flower:boolean | 'sakura'=false) {
  const [x,y,z]=p,base=m.index()
  const dorm=flower==='sakura'
  const n=dorm?16:flower?24:10,offset=dorm?-9:flower?-3:0
  m.vertex([x,y,z+(flower?.018:.046)],[0,0,1],shade(col,flower?.957:1.118),Skin.tileEnd,offset,0)
  for(let j=0;j<n;j++){
    const t=j*TAU/n,u=Math.cos(t),v=Math.sin(t)
    m.vertex([x+r*u,y+r*v,z+.016],[u*.298,v*.298,.954],shade(col,.983+.088*v),Skin.tileEnd,u+offset,v)
    m.face(base,base+1+j,base+1+(j+1)%n)
  }
  if(flower){
    const at=(i:number,d:number,scale:number):V3=>[x+Math.cos(i*TAU/n)*r*scale,y+Math.sin(i*TAU/n)*r*scale,z+d]
    for(let i=0;i<n;i++){
      m.quad(at(i,-.02,.963),at(i+1,-.02,.963),at(i+1,.016,1),at(i,.016,1),shade(col,.884))
    }
  }
  // Carry the curved tile across the otherwise flat last course and
  // taper it into the shaded rolls. Without this the round end floats
  // when viewed obliquely against the soffit.
  // Keep the medallion UVs off the barrel. Each triangle must have
  // just one material ID, including those shared by the two renderers.
  if(back)for(let j=0;j<=5;j++){
    const t=j*Math.PI/5,u=Math.cos(t),v=Math.sin(t),k=m.index()
    m.vertex([x+r*u,y+r*v,z+.016],[u,v,.122],shade(col,.748+.311*v))
    m.vertex([back[0]+r*u,back[1]-.025+.022*v,back[2]],[u*.73,v,.08],shade(col,.83+.244*v))
    if(j){
      m.face(k-2,k-1,k)
      m.face(k,k-1,k+1)
    }
  }
  if(drip)tileDrip(m,drip,r,col)
}

export function tileDrip(m:Model,drip:V3,r:number,col:number,tilt=0){
  const [a,b,c]=drip,cos=Math.cos(tilt),sin=Math.sin(tilt)
  const pt=(t:number,h:number,d:number):V3=>[a+cos*t*r*.978-sin*h,b+sin*t*r*.978+cos*h,c+d]
  const edge=(t:number)=>pt(t,-r*(1.644-.849*Math.abs(t)**.59),.023)
  const k=m.index()
  for(let j=0;j<=4;j++){
    const t=(j-2)*.5
    m.vertex(pt(t,-.031,.013),[-sin*.112,cos*.112,.99],col,Skin.tileEnd,t+3,1.05)
    m.vertex(edge(t),[sin*.183,-cos*.183,.98],shade(col,1.06),Skin.tileEnd,t+3,-1)
    if(j){
      const u=k+2*j
      m.face(u-2,u-1,u)
      m.face(u,u-1,u+1)
    }
  }
}

const light=0xd5c4a2,stone=0xb39e7e,edge=0x826d53
function hipAnimal(m:Model,lead:boolean) {
  // The library has a horse laden with books ahead of the little
  // seated animals. Its trunk is horizontal, with two short ears.
  if(lead){
    m.ellipsoid(0,.197,-.011,.086,.093,.164,stone,8,4)
    m.beam([0,.185,.084],[0,.346,.149],.08,light,7,.053)
    m.beam([0,.346,.13],[0,.322,.254],.061,stone,7,.04)
    m.ellipsoid(0,.343,.163,.059,.063,.073,light,8,4)
    m.ellipsoid(0,.316,.255,.048,.044,.039,stone,8,4)
    m.ellipsoid(0,.292,-.171,.078,.116,.108,stone,10,4)
    m.beam([0,.204,-.135],[0,.055,-.207],.052,edge,6,.022)
    for(const s of sides){
      m.beam([s*.036,.373,.14],[s*.048,.44,.121],.015,edge,5,.006)
      for(const t of sides)m.beam([s*.056,.026,t*.113],[s*.052,.167,t*.087],.022,light,6,.034)
      m.ellipsoid(s*.055,.359,.173,.009,.01,.011,edge,6,3)
      m.beam([s*.042,.322,.237],[s*.071,.303,.083],.008,edge,4)
      m.box(s*.083,.171,-.006,.072,.122,.166,light)
      m.beam([s*.123,.148,.056],[s*.123,.292,-.073],.027,stone,6)
    }
    m.box(0,.255,-.039,.213,.055,.132,edge)
    m.box(0,.301,-.039,.24,.034,.152,stone)
    m.ellipsoid(0,.358,-.016,.063,.084,.078,light,9,4)
    m.ellipsoid(0,.447,-.001,.047,.057,.048,stone,9,4)
    m.column(0,.486,-.001,.047,.034,edge,8,.03)
    for(const s of sides){
      m.beam([s*.043,.376,.001],[s*.069,.339,.091],.026,stone,5,.014)
      m.beam([s*.061,.312,-.011],[s*.127,.236,.036],.042,stone,6,.023)
    }
    return
  }
  m.beam([0,.069,-.069],[0,.177,.052],.079,stone,7,.063)
  m.ellipsoid(0,.093,-.054,.083,.085,.082,stone,8,4)
  m.beam([0,.149,.034],[0,.246,.077],.067,light,6,.054)
  m.ellipsoid(0,.252,.088,.061,.062,.074,stone,9,4)
  m.beam([0,.25,.132],[0,.239,.178],.048,stone,7,.033)
  m.beam([0,.053,-.084],[0,.103,-.175],.023,light,5,.014)
  m.beam([0,.103,-.175],[0,.174,-.167],.016,light,5,.007)
  for(const s of sides){
    m.ellipsoid(s*.058,.267,.105,.008,.012,.01,edge,6,3)
    m.beam([s*.045,0,.132],[s*.042,.14,.069],.016,light,5,.024)
    m.beam([s*.039,.265,.055],[s*.055,.328,.045],.021,edge,5,.002)
  }
}

function terminal(m:Model) {
  // Thin upward hooked finial after the last animal.
  const path:V2[]=[[-.391,.111],[-.44,.272],[-.323,.303],[-.373,.457],[-.252,.633],
    [-.063,.731],[-.098,.5],[.135,.361],[.311,.377],[.425,.226],[.32,.284],[.218,.117],
    [.283,.002],[-.19,.003]]
  m.at(0,0,0,-Math.PI*.5,()=>{
    panel(m,path,-.098,.098,stone,light)
    for(const s of sides){
      moulding(m,[[-.32,.118],[-.092,.086],[.039,.238],[.079,.322],[.193,.371]],s*.106,.033,s*.039,light,edge)
      moulding(m,[[-.27,.073],[-.356,.212],[-.267,.296],[-.303,.459],[-.21,.636],
        [-.079,.703]],s*.105,.024,s*.03,light,edge)
      m.ellipsoid(.092,.347,s*.116,.108,.117,.043,edge,10,4)
      m.ellipsoid(.11,.368,s*.154,.068,.071,.041,light,10,4)
      m.beam([.097,.373,s*.053],[.15,.642,s*.124],.022,edge,6,.018)
      m.beam([.15,.634,s*.124],[.29,.775,s*.145],.018,edge,6,.003)
    }
  })
}

// A rectangular cast hip with separate bed, side faces and a raised
// coping. The thin line follows the riders before dropping to the tiles.
export function bookHip(m:Model,at:(t:number)=>V3,yaw:number,steps:number,length:number) {
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const q=(i:number,x:number,h:number):V3=>{
    const [a,b,d]=at(i/steps)
    return [a+c*x,b+h,d-s*x]
  }
  const rise=(t:number)=>.313+.213*t*t
  for(let i=0;i<steps;i++){
    const a=rise(i/steps),b=rise((i+1)/steps)
    m.quad(q(i,-.174,a),q(i,.174,a),q(i+1,.174,b),q(i+1,-.174,b),light,Skin.granite)
    for(const k of sides) {
      const x=.139*k
      m.quad(q(i,x,-.127),q(i+1,x,-.127),q(i+1,x,b-.067),q(i,x,a-.067),stone,Skin.granite)
      m.quad(q(i,x,a-.072),q(i+1,x,b-.072),q(i+1,.174*k,b),q(i,.174*k,a),edge)
      m.beam(q(i,x,a-.054),q(i+1,x,b-.054),.036,light,4)
    }
  }
  m.quad(q(0,-.132,0),q(0,.132,0),q(0,.132,.316),q(0,-.132,.316),stone)
  m.detail(()=>{
    const step=Math.min(.094,.363/length),key=step*8.294
    const line=(t:number,h:number):V3=>q(t*steps,.069,h)
    for(const [u,v,h,k] of [[.286*step,step,.892,.864],[step,3*step,.864,.772],
      [3*step,key-.456*step,.772,.862],[key-.456*step,key+.533*step,.862,1.053],
      [key+.533*step,key+.98*step,1.053,.612],[key+.98*step,(1+key)*.5,.612,.545],
      [(1+key)*.5,1,.545,.732]])
      m.beam(line(u,h),line(v,k),.008,0x5c584c,5)
    for(const [u,h] of [[.286*step,.89],[key+.533*step,1.057],[1,.733]])
      m.beam(line(u,rise(u)-.044),line(u,h),.012,0x6e6657,5)
  })
}

export function bookRidge(m:Model,at:(t:number)=>V3,yaw:number,length:number) {
  const step=Math.min(.094,.363/length)
  for(let i=0;i<7;i++){
    const [u,y,v]=at((i?i+.708:.68)*step)
    m.at(u,y+.289,v,yaw,()=>hipAnimal(m,i===0))
  }
  const [x,y,z]=at(8.294*step)
  m.at(x,y+.254,z,yaw,()=>terminal(m))
}

// The wide animal head belongs to the diagonal timber below the eave.
// Its jaw and scalloped cloud brace are continuous with the hip rafter.
export function angleBeam(m:Model) {
  const outline:V2[]=[[.048,-.198],[-.256,-.264],[-.776,-.541],[-1.65,-.955],[-2.701,-1.051],
    [-2.763,-1.358],[-1.73,-1.358],[-1.598,-1.446],[-1.447,-1.469],[-1.297,-1.429],
    [-1.209,-1.351],[-1.124,-1.237],[-.976,-1.243],[-.837,-1.188],[-.75,-1.103],
    [-.663,-1.105],[-.51,-1.07],[-.422,-1.003],[-.364,-.909],[-.222,-.902],[-.108,-.863],
    [-.057,-.789],[.109,-.733],[.179,-.68],[.186,-.512],[.131,-.43],[.048,-.384]]
  for(const s of sides){
    const mirror=(xs:V2[])=>xs.map(([u,v]):V2=>[s*u,v])
    m.at(0,0,0,-s*Math.PI/2,()=>panel(m,mirror(outline),0,.144,stone,edge))
  }
  m.ellipsoid(0,-.482,-.062,.163,.202,.153,stone,12,5)
  m.ellipsoid(0,-.573,.029,.204,.191,.19,stone,14,6)
  m.ellipsoid(0,-.72,-.061,.175,.105,.222,stone,12,5)
  m.detail(()=>{
    m.ellipsoid(0,-.684,.105,.183,.021,.102,edge,14,4)
    for(const s of sides)m.at(0,0,0,-s*Math.PI/2,()=>{
      const cut=(p:V2[],z=.148,w=.023,h=.039,base=light,low=edge)=>
        moulding(m,p.map(([u,v])=>[u*s,v]),z,w,h,base,low)
      m.ellipsoid(.078*s,-.536,.189,.052,.048,.027,light,10,5)
      m.ellipsoid(.086*s,-.536,.212,.029,.028,.011,edge,9,4)
      m.ellipsoid(-.109*s,-.485,.155,.051,.048,.026,light,8,4)
      m.ellipsoid(-.134*s,-.415,.157,.053,.059,.039,light,8,4)
      cut([[-.269,-.739],[-.283,-.689],[-.239,-.647],[-.154,-.633],[-.073,-.636],
        [.052,-.65],[.153,-.694]],.18,.012,.023,edge,0x614a36)
      cut([[-.296,-.769],[-.095,-.744],[-.057,-.708],[.112,-.737]],.169,.016,.023)
      cut([[-1.789,-1.221],[-1.445,-1.207],[-1.279,-1.158],[-1.219,-1.021],
        [-1.049,-.968],[-.853,-.951],[-.788,-.829],[-.59,-.783],[-.506,-.684],
        [-.414,-.667],[-.29,-.456],[-.22,-.429]],.147,.019,.019)
      for(let i=0;i<3;i++){
        const a=.13+i*.021
        cut(Array.from({length:18},(_,k)=>{
          const t=-1.227-.441*k,r=a*(1-k/19)
          return [-.73-.431*i+r*Math.cos(t),-.761-.178*i+r*Math.sin(t)] as V2
        }),.15,.018,.022)
      }
    })
  })
}

// On the low laboratories the projecting end of each diagonal rib
// has a concave top and two square shoulders. Local +z is down the hip.
export function saddleCap(m:Model){
  const profile:V2[]=[[-1.739,.333],[-1.658,.758],[-1.447,.776],[-1.392,.606],[-1.218,.467],
    [-1.064,.426],[-.697,.408],[-.524,.457],[-.337,.576],[-.255,.762],[.058,.762]]
  for(const s of sides){
    const cap=profile.map(([u,v]):V2=>[u*s,v])
    m.at(0,0,0,-s*Math.PI/2,()=>{
      panel(m,[[-1.737*s,-.089],...cap,[.058*s,-.164]],0,.146,stone,edge)
      m.detail(()=>moulding(m,cap,.145,.024,.017,stone,edge))
    })
  }
  for(const z of [-1.554,-.095]){
    m.box(0,.641,z,.344,.171,.321,stone,Skin.granite)
    m.box(0,.557,z,.354,.067,.327,edge)
  }
}
