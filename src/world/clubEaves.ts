import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { type V2, type V3 } from './math.ts'
import { cement, highlight, limestone } from './heritage.ts'
import { moulding, panel } from './stoneRelief.ts'

const pale=0xe3d7bf,aged=0xb4a48f,shade=0x907f6d

// The four lower hips each have five seated figures. Their forelegs
// stand on the rising ridge, with a loop of tail behind the haunch.
function animal(m:Model,lead:boolean,slope:number) {
  const warm=0xd1c4af,light=0xe9e0ce
  // Keep the seated haunch on the sloping cap. The back pitches up
  // into the mane, while the head stays upright.
  const hind=.081-slope*.071
  m.ellipsoid(0,hind,-.073,.078,.077,.097,warm,10,6)
  m.beam([0,hind,-.075],[0,.168,.039],.078,warm,11,.067)
  m.ellipsoid(0,.091,-.02,.075,.071,.068,warm,10,5)
  m.ellipsoid(0,.159,.041,.07,.086,.066,warm,10,5)
  m.ellipsoid(0,.204,.059,.062,.104,.062,light,11,5)
  const far=lead?.014:0
  m.ellipsoid(0,.247,.083,.062+far,.063,.063,warm,11,6)
  m.ellipsoid(0,.234,.132,.043,.044,.049+far,warm,10,5)
  m.ellipsoid(0,.244,.171+far,.026,.023,.021,aged,8,4)
  m.beam([0,.189,.113],[0,.199,.162+far],.024,light,7,.018)
  for(const s of sides){
    const foot=s*.044
    m.beam([foot,.006+slope*.128,.128],[s*.05,.156,.047],.019,light,7,.028)
    m.ellipsoid(foot,.014+slope*.131,.133,.024,.021,.036,warm,8,4)
    m.ellipsoid(s*.049,.142,.048,.027,.042,.036,light,9,4)
    m.ellipsoid(s*.044,hind-.016,-.077,.043,.069,.064,light,9,5)
    m.ellipsoid(s*.043,.026-slope*.037,-.034,.038,.028,.065,warm,8,4)
    m.ellipsoid(s*(.047+far*.72),.255,.123,.008,.009,.009,shade,6,3)
    m.ellipsoid(s*.041,.268,.118,.023,.014,.018,light,7,4)
    m.beam([s*.04,.271,.06],[s*.051,.316,.041],.024,warm,7,.009)
    m.ellipsoid(s*.048,.219,.039,.027,.052,.035,warm,8,4)
    m.ellipsoid(s*.064,.245,.037,.017,.027,.02,light,7,4)
  }
  const tail:V2[]=[[-.111,.044],[-.169,.067],[-.191,.104],[-.19,.15],[-.161,.179],[-.124,.181],[-.108,.16]]
  for(let i=1;i<tail.length;i++){
    const [a,b]=tail[i-1],[x,y]=tail[i]
    const r=.022-i*.0019
    m.beam([0,b,a],[0,y,x],r+.002,light,7,r)
    m.ellipsoid(0,y,x,r,r,r,light,6,3)
  }
}

// Fan rafters meet on a single much deeper white beam. Its rounded
// heel projects down past the corner of the brick dining hall.
function support(m:Model) {
  const silhouette:V2[]=[
    [.006,-.087],[-.386,-.28],[-1.011,-.633],[-1.716,-1.064],[-2.213,-1.285],
    [-3.498,-1.56],[-3.554,-1.843],[-2.816,-1.822],[-2.449,-1.846],
    [-2.112,-1.907],[-1.969,-1.956],[-1.851,-1.943],[-1.775,-1.902],
    [-1.739,-1.819],[-1.744,-1.742],[-1.788,-1.683],[-1.915,-1.609],
    [-1.626,-1.441],[-1.133,-1.098],[-.751,-.813],[-.292,-.47],[.004,-.284],
  ]
  panel(m,silhouette,-.157,.157,0xeee6d8,0xded6c9,([z,y,d])=>[-d,y,z],Skin.render,true)
}

// An upturned stone cap extends beyond the last pair of round tiles.
function endCap(m:Model){
  const nose:V2[]=[
    [-.362,-.141],[-.256,.293],[-.213,.4],[.143,.541],[.137,.492],[.099,.445],
    [.079,.313],[.091,.269],[.084,.193],[.051,.099],[-.036,.043],[-.055,-.021],
    [.019,-.041],[.032,-.098],[.018,-.146],[-.092,-.176],[-.197,-.156],
  ]
  panel(m,nose,-.142,.142,aged,limestone,([z,y,d])=>[-d,y,z],Skin.render,true)
  m.detail(()=>{
    // The little curl over the roundel is stepped in section. At its
    // foot the scroll runs crosswise, with a visible roll on each side.
    const curl:V2[]=[[-.078,.448],[.11,.453],[.102,.524],[.15,.548],[.176,.541],
      [.186,.558],[.16,.583],[.105,.603],[.031,.597],[-.026,.569],[-.054,.535]]
    panel(m,curl,-.11,.11,limestone,pale,([z,y,d])=>[-d,y,z],Skin.render,true)
    for(const [y,w] of [[.303,.315],[.416,.281]])m.box(0,y,.08,w,.048,.103,limestone)
    m.beam([-.184,-.104,.011],[.184,-.104,.011],.111,aged,15)
    for(const s of sides){
      m.ellipsoid(s*.184,-.104,.011,.017,.092,.092,pale,12,5)
      m.ellipsoid(s*.201,-.104,.011,.011,.071,.071,aged,12,5)
    }
    const ring=(r:number,a:number,b:number,col:number)=>m.beam([0,.14,a],[0,.14,b],r,col,22)
    ring(.165,-.101,.084,aged)
    ring(.139,.084,.095,pale)
    ring(.114,.095,.104,shade)
    ring(.093,.104,.115,aged)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      m.ellipsoid(.059*Math.cos(a),.14+.059*Math.sin(a),.115,.023,.023,.011,limestone,7,4)
    }
    m.ellipsoid(0,.14,.117,.03,.03,.018,pale,8,4)
  })
  support(m)
}

function ridgeKey(m:Model) {
  const path:V2[]=[[-.291,-.17],[-.291,.012],[-.233,.012],[-.233,.079],[-.178,.079],
    [-.178,.124],[.157,.124],[.157,.093],[.238,.093],[.238,.036],[.302,.036],[.302,-.17],
    [.249,-.17],[.249,-.227],[-.246,-.227],[-.246,-.17]]
  panel(m,path,-.173,.019,limestone,cement)
  for(const s of sides){
    const q:V2[]=[[.275,-.124],[.275,-.002],[.225,-.002],[.225,.065],[.153,.065],[.153,.1],
      [.021,.1],[.021,-.174],[.194,-.174],[.194,-.012],[.111,-.012],[.111,-.081]]
    moulding(m,q.map(([x,y])=>[s*x,y]),.024,.019,.024,highlight,shade)
  }
}

export function clubHip(m:Model,edge:(t:number)=>V3) {
  const a=edge(0),b=edge(1),yaw=Math.atan2(a[0]-b[0],a[2]-b[2])
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const raised=(t:number)=>.44+.281*t-.146*t*t
  const p=(t:number,w:number,d:number):V3=>{
    const [x,y,z]=edge(t)
    return [x+w*c,y+d,z-w*s]
  }
  const top=(t:number,w=0,d=0)=>p(t,w,raised(t)+d)
  for(let j=0;j<24;j++){
    const l=j/24,r=(j+1)/24
    m.quad(top(l,-.155),top(l,.155),top(r,.155),top(r,-.155),pale,Skin.granite)
    for(const sign of sides){
      const a=sign<0?r:l,b=sign<0?l:r
      const profile=[[.121,-.294],[.138,-.239],[.13,-.162],[.125,-.134],[.157,-.115],[.155,0]]
      let u=p(a,sign*.121,-.112),v=p(b,sign*.121,-.112)
      for(const [i,[w,d]] of profile.entries()){
        const A=top(a,sign*w,d),B=top(b,sign*w,d)
        m.quad(u,v,B,A,[aged,pale,aged,shade,pale,limestone][i],Skin.granite)
        u=A
        v=B
      }
    }
  }
  m.at(...a,yaw,()=>endCap(m))
  m.detail(()=>{
    for(const [j,t] of [.038,.131,.227,.324,.418].entries()){
      const slope=(top(t-.01)[1]-top(t+.01)[1])/(.02*Math.hypot(a[0]-b[0],a[2]-b[2]))
      m.at(...top(t),yaw+[.07,-.055,.108,-.063,.023][j],()=>animal(m,j===0,slope))
    }
    for(const sign of sides)m.at(...top(.611,sign*.156,-.014),yaw+sign*Math.PI/2,()=>ridgeKey(m))
  })
}
