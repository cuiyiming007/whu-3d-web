import { Model, Skin, unit } from './mesh.ts'
import { TAU, shade, type V3 } from './math.ts'
import { sides, turns } from './details.ts'

// Agricultural College. Both lions have nearly rectangular faces and low,
// layered manes. Unlike the nearby hotel lions, the plinth is a single block
// with a clipped-corner recess cut into each face.
const stone=0xb7aa99,rim=0xc8beaf,shadeStone=0x96846e
// The ten risers give the scale. The base cap is a little over four
// risers high. The highest part of the mane is about thirteen risers up.
const scale=.856
function local([x,y,z]:V3):V3{return [x*scale,y*scale,z*scale]}
type Course=[height:number,z:number,halfWidth:number,halfDepth:number]
function form(m:Model,rows:Course[],color=stone,x=0,exponent=.75,n=12,fluted=false){
  const power=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),exponent)
  const at=(i:number,j:number):V3=>{
    const [y,z,w,d]=rows[i]
    return [x+w*power(Math.sin(TAU*j/n)),y,z+d*power(Math.cos(TAU*j/n))]
  }
  const bottom:V3[]=[],top:V3[]=[]
  for(let i=0;i<rows.length;i++){
    const start=m.index()
    for(let j=0;j<n;j++){
      const p=at(i,j-1),q=at(i,j+1),a=at(Math.max(0,i-1),j),b=at(Math.min(rows.length-1,i+1),j)
      const u=q[0]-p[0],v=q[2]-p[2],h=b[1]-a[1]
      const normal=unit(-v*h,v*(b[0]-a[0])-u*(b[2]-a[2]),u*h)
      const groove=fluted&&!(i%2)
      const t=at(i,j)
      if(fluted)t[1]+=(t[0]-x)*(.084*Math.sin(i*.5)-.149)*Math.sign(x)
      if(!i)bottom.push(local(t))
      if(i===rows.length-1)top.push(local(t))
      const under=Math.max(0,Math.min(1,(1.72-t[1])*2.45))*Math.max(0,1-3.62*Math.abs(t[0]))
      m.vertex(local(t),normal,shade(color,(groove?.736:.977)+normal[1]*.068-.35*under),Skin.weathered)
      if(i){
        const l=start+j,r=start+(j+1)%n
        m.face(l-n,r-n,r)
        m.face(l-n,r,l)
      }
    }
  }
  m.cap(bottom.reverse(),shade(color,.87),Skin.weathered)
  m.cap(top,color,Skin.weathered)
}

function bead(m:Model,x:number,y:number,z:number,a:number,b:number,c:number,col=stone,n=8){
  m.ellipsoid(x*scale,y*scale,z*scale,a*scale,b*scale,c*scale,col,n,Math.ceil(n*.55),false,Skin.weathered)
}

function ridge(m:Model,points:V3[],r:number,color=rim){
  for(let i=1;i<points.length;i++)m.beam(local(points[i-1]),local(points[i]),r*scale,color,5,r*scale,Skin.weathered)
}

function base(m:Model){
  const w=.422,d=.481
  m.box(0,0,0,w*2*scale,.772*scale,d*2*scale,0xb7ac9b,Skin.weathered)
  m.box(0,.765*scale,0,(w+.019)*2*scale,.175*scale,(d+.021)*2*scale,0xb2a48f,Skin.weathered)
  m.detail(()=>turns.forEach((yaw,k)=>m.at(0,0,0,yaw,()=>{
    const width=k%2?d:w,depth=k%2?w:d
    const edge=[[-.231,.12],[.231,.12],[.297,.19],[.297,.572],[.231,.64],[-.231,.64],[-.297,.572],[-.297,.19]]
    const vertex=(i:number,k:number,z:number):V3=>{
      const [x,y]=edge[i%8]
      return local([x*k*width/w,.38+(y-.38)*k,depth+z])
    }
    // A broad flat margin, bevel and shadow break around a sunken octagon.
    for(let i=0;i<8;i++){
      const outer=(j:number):V3=>local([Math.sign(vertex(j,1,0)[0])*(width+.018),
        j%8<3||j%8===7?0:.77,depth+.018])
      m.quad(vertex(i,1,.001),vertex(i,1.035,.012),vertex(i+1,1.035,.012),vertex(i+1,1,.001),shadeStone,Skin.weathered)
      m.quad(vertex(i,1.035,.012),vertex(i,1.069,.018),vertex(i+1,1.069,.018),vertex(i+1,1.035,.012),rim,Skin.weathered)
      m.quad(vertex(i,1.069,.018),outer(i),outer(i+1),vertex(i+1,1.069,.018),0xc0b6a7,Skin.weathered)
    }
  })))
}

// The underside of the muzzle arches over the stone in the mouth. The
// furrows follow the curve all the way round to the backs of the canines.
function muzzle(m:Model){
  const n=16
  // height, centre depth, half span, drop towards the sides, return
  const rings=[
    [2.431,.323,.213,.03,.008],[2.412,.407,.219,.047,.019],
    [2.401,.514,.214,.055,.086],[2.421,.537,.225,.063,.101],
    [2.498,.536,.243,.067,.106],[2.569,.511,.229,.072,.093],
    [2.623,.452,.146,.062,.038],[2.642,.403,.112,.036,.009],
  ]
  function point(i:number,j:number):V3{
    const t=i*2/n-1,[h,z,w,drop,d]=rings[j]
    return [t*w,h-drop*t*t,z-d*t*t]
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    m.folded(local(point(i,j-1)),local(point(i+1,j-1)),local(point(i+1,j)),local(point(i,j)),
      j<3?shadeStone:stone,Skin.weathered)
  }
  for(const s of sides){
    const i=s<0?0:n
    for(let j=2;j<rings.length;j++){
      const a=local(point(i,0)),b=local(point(i,j-1)),c=local(point(i,j))
      if(i)m.tri(a,b,c,shadeStone,Skin.weathered)
      else m.tri(a,c,b,shadeStone,Skin.weathered)
    }
  }
}

function mask(m:Model){
  form(m,[[2.08,.069,.216,.261],[2.358,.076,.245,.283],[2.586,.109,.266,.352],
    [2.739,.095,.263,.374],[2.849,.086,.219,.339],[2.889,.061,.169,.269]])
  // Lower jaw, disappearing into a deep, dark recess behind the ball.
  form(m,[[2.135,.316,.142,.119],[2.206,.37,.217,.173],
    [2.268,.379,.214,.174],[2.299,.371,.198,.15]],stone,0,.674)
  muzzle(m)
  bead(m,0,2.348,.345,.235,.104,.065,0x493f32)
  bead(m,0,2.325,.439,.083,.087,.081,0xb4a48c,12)
  for(const s of sides){
    form(m,[[2.199,.318,.049,.109],[2.283,.34,.072,.113],
      [2.477,.328,.059,.105],[2.56,.312,.036,.114]],stone,s*.202)
    bead(m,s*.262,2.805,.329,.089,.097,.083)
    form(m,[[1.986,-.009,.085,.177],[2.132,.007,.099,.267],[2.38,.031,.115,.312],
      [2.66,.047,.09,.259],[2.802,.063,.047,.193]],shadeStone,s*.312)
  }
  m.detail(()=>{
    for(const s of sides){
      const mane:Course[]=[]
      // Deep returning waves on the cheeks. They flatten into the
      // rounded ear and curl forward just above the gorget.
      for(let i=0;i<=40;i++){
        const t=i/40,k=Math.sin(Math.PI*t)**.54,lip=i%2?.016:0
        mane.push([1.987+t*.842,.124+.064*Math.cos(t*5)-.014*t,.079+.054*k+lip,.192+.085*k+lip])
      }
      form(m,mane,stone,.307*s,.85,12,true)
      bead(m,s*.264,2.801,.391,.058,.065,.031,0xb09e87)
      ridge(m,Array.from({length:9},(_,k)=>{
        const a=.55+k*.613
        return [s*(.267+.061*Math.cos(a)),2.798+.072*Math.sin(a),.414]
      }),.016)
      bead(m,s*.132,2.649,.476,.068,.049,.044,rim)
      bead(m,s*.099,2.779,.405,.121,.061,.067)
      bead(m,s*.054,2.615,.49,.085,.049,.049)
      ridge(m,[[0,2.724,.481],[.051*s,2.741,.479],[.138*s,2.755,.466],[.205*s,2.771,.426]],.022)
      ridge(m,[[.071*s,2.619,.49],[.124*s,2.683,.502],[.199*s,2.675,.452]],.013,shadeStone)
      bead(m,.068*s,2.601,.533,.034,.022,.013,0x6c5a4a)
      ridge(m,[[0,2.565,.54],[.053*s,2.581,.533],[.117*s,2.631,.512],[.125*s,2.596,.517],[.071*s,2.574,.531]],.014)
      for(let i=0;i<4;i++){
        const y=2.543-i*.036
        ridge(m,Array.from({length:8},(_,k)=>{
          const t=k/7,lip=.537+.0027*i
          return [s*.229*t,y-.057*t*t+.018*Math.exp(-26*t*t),lip-.098*t*t]
        }),.011)
      }
      bead(m,s*.159,2.388,.483,.027,.052,.042,rim)
      bead(m,s*.174,2.291,.508,.026,.035,.036,rim)
      ridge(m,[[0,2.275,.561],[s*.093,2.268,.544],[s*.152,2.255,.529],[s*.213,2.239,.488]],.011)
      for(let j=0;j<3;j++){
        const x=s*(.036+j*.074)
        bead(m,x,2.864-j*.014,.166,.065,.044,.168)
        ridge(m,[[x,2.892-j*.014,.262],[x,2.859-j*.014,.361],[x+.022*s,2.811-j*.018,.451]],.019)
      }
    }
    bead(m,0,2.648,.495,.061,.057,.029)
    ridge(m,[[-.043,2.651,.527],[0,2.629,.536],[.043,2.651,.527]],.012)
  })
}

function collar(m:Model,male:boolean){
  form(m,[[1.981,.081,.459,.42],[2.021,.086,.458,.422],
    [2.148,.097,.403,.406],[2.267,.123,.235,.292]],0xb9ac99)
  if(!male){
    // The left figure has a narrow strip running down to the cub.
    const path:V3[]=[[.087,2.183,.46],[.098,1.996,.524],[.117,1.87,.469],[.16,1.732,.448],[.196,1.618,.443]]
    ridge(m,path,.038)
    m.detail(()=>{
      for(const s of sides)ridge(m,path.map(([x,y,z])=>[x+.034*s,y,z+.018]),.009,stone)
    })
    return
  }
  // Small animal mask gripping a stone ring and a hanging bell.
  bead(m,0,1.998,.494,.111,.119,.068)
  bead(m,.037,1.731,.447,.091,.104,.091,stone,12)
  m.detail(()=>{
    for(const s of sides){
      bead(m,s*.054,2.046,.529,.052,.055,.034)
      ridge(m,[[0,2.043,.56],[s*.062,2.08,.55],[s*.091,2.091,.538]],.011)
      ridge(m,[[0,2.014,.567],[s*.043,2.043,.56],[s*.078,2.054,.549]],.009,shadeStone)
      bead(m,s*.052,2.047,.561,.014,.011,.007,0x675f4e)
      ridge(m,[[.081*s,2.028,.558],[.049*s,2.011,.57],[.073*s,1.986,.56]],.009)
      bead(m,.019*s,2.001,.582,.011,.009,.01,shadeStone)
      for(let k=0;k<3;k++)ridge(m,[[0,1.99-.018*k,.579],[s*.027,1.986-.018*k,.579],
        [s*.052,1.972-.018*k,.566],[s*.067,1.946-.018*k,.557]],.008)
    }
    bead(m,0,2.014,.566,.025,.036,.023)
    bead(m,0,1.934,.562,.052,.028,.024,shadeStone)
    const loop:V3[]=Array.from({length:17},(_,j)=>[.061*Math.sin(j*TAU/16),1.923+.061*Math.cos(j*TAU/16),.577])
    ridge(m,loop,.011)
    ridge(m,[[0,1.883,.59],[.003,1.848,.578],[.021,1.823,.524],[.028,1.816,.455]],.016)
    ridge(m,[[-.019,1.864,.586],[.022,1.864,.586]],.019)
    for(let k=0;k<5;k++){
      const angle=k*TAU/5
      ridge(m,Array.from({length:9},(_,j)=>{
        const a=(j-4)*.337
        return [.037+.09*Math.cos(a)*Math.sin(angle+.39*Math.cos(a*2)),
          1.734+.099*Math.sin(a),.448+.09*Math.cos(a)*Math.cos(angle+.39*Math.cos(a*2))]
      }),.009)
    }
  })
}

function cub(m:Model){
  // The little lion is upright, with its face turned towards the steps.
  form(m,[[1.138,.374,.066,.051],[1.202,.387,.097,.096],[1.297,.392,.083,.111],
    [1.417,.395,.104,.107],[1.53,.383,.084,.063]],stone,.293)
  m.at(.29*scale,1.545*scale,.423*scale,-.417,()=>{
    bead(m,0,0,0,.126,.132,.129,stone,12)
    m.detail(()=>{
      bead(m,0,-.021,.112,.087,.046,.049,rim)
      bead(m,0,-.059,.107,.067,.033,.042)
      bead(m,0,-.004,.147,.036,.019,.018,shadeStone)
      for(const s of sides){
        bead(m,s*.091,.093,.023,.047,.052,.047)
        bead(m,s*.091,.092,.066,.028,.036,.018,shadeStone)
        bead(m,s*.041,.028,.118,.026,.024,.016,rim)
        ridge(m,[[0,.038,.133],[s*.04,.06,.119],[s*.074,.044,.093]],.01,shadeStone)
        for(let j=0;j<3;j++)ridge(m,[[s*.091,.058-j*.027,.091],[s*.128,.038-j*.033,.052],[s*.123,.011-j*.037,-.031]],.011)
      }
    })
  })
  m.detail(()=>{
    for(const s of sides){
      bead(m,.277+s*.074,1.223,.444,.057,.092,.063)
      bead(m,.271+s*.073,1.156,.468,.052,.046,.051)
      bead(m,.275+s*.087,1.353,.464,.044,.066,.061)
      for(let i=-1;i<=1;i++)bead(m,.273+s*.077+.021*i,1.332,.517,.014,.028,.018,rim,6)
      ridge(m,[[.28+s*.071,1.438,.473],[.292+s*.088,1.4,.481],[.291+s*.088,1.358,.503]],.013)
    }
    ridge(m,[[.192,1.218,.398],[.156,1.234,.418],[.168,1.29,.444],[.181,1.303,.478]],.021)
  })
}

export function yageLion(m:Model,side:number){
  const male=side>0
  base(m)
  form(m,[[.934,-.286,.181,.132],[1.187,-.247,.239,.183],[1.346,-.189,.28,.25],[1.474,-.094,.342,.334],
    [1.664,-.026,.383,.343],[1.883,.052,.455,.379],[2.084,.079,.399,.339],[2.19,.064,.328,.293]])
  for(const s of sides){
    const x=s*.294,h=male&&s<0?.246:0
    bead(m,.268*s,1.206,-.214,.194,.329,.288)
    bead(m,.318*s,1.008,-.139,.133,.099,.173)
    form(m,[[.993+h,.31,.132,.124],[1.242+h*.7,.283,.137,.154],[1.447+h*.44,.227,.149,.172],
      [1.547+h*.42,.199,.155,.15],[1.853,.093,.149,.249],[2.019,.077,.093,.141]],stone,x)
    bead(m,x,1.029+h,.365,.152,.112,.147)
    m.detail(()=>{
      for(let i=0;i<4;i++){
        const u=x+(i-1.5)*.066
        const toe=1.027+h+.01*Math.sin(i)
        bead(m,u,toe,.468,.039,.091,.066,rim)
        bead(m,u,toe-.042,.505,.027,.049,.031,stone)
        ridge(m,[[u-.022,toe-.045,.529],[u-.011,toe-.018,.536],[u+.013,toe-.018,.536],[u+.023,toe-.045,.529]],.006,shadeStone)
      }
    })
  }
  if(male){
    bead(m,-.303,1.056,.385,.148,.154,.149,stone,14)
    bead(m,-.135,1.211,.355,.048,.174,.072)
    m.detail(()=>{
      for(const s of sides)ridge(m,Array.from({length:11},(_,j)=>{
        const a=(j-5)*.284
        return [-.303+s*.075*Math.cos(a),1.057+.151*Math.sin(a),.384+.136*Math.cos(a)]
      }),.011)
    })
  }else cub(m)
  m.at(0,0,-.004,-side*.18,()=>collar(m,male))
  m.at(side*.021,.071,-.04,-side*.245,()=>mask(m))
}
