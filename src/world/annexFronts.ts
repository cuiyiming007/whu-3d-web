import type { Block } from './contextPlan.ts'
import { type Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { line, sides } from './details.ts'
import { entrySteps } from './annexPlan.ts'
import { highestGround } from './hillsideWalls.ts'

const glass=0x4b6064,stone=0xdedbd0,steel=0x706f6a
type Edge=Block['edges'][number]
type Door=Block['doors'][number]

function pane(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,tint=glass){
  m.wall(x,y-.054,z,w+.104,h+.103,steel)
  m.wall(x,y,z+.027,w,h,tint,Skin.glass,n,2)
  m.detail(()=>{
    line(n+1,w,u=>m.box(x+u,y,z+.054,.065,h,.057,0x686967))
    m.box(x,y+h*.677,z+.047,w,.064,.073,0x88918c)
  })
}

// 珞珈山路. Each offset measured along the long wall starts at the same
// corner, so changes to the side wings cannot move a storefront.
export function facultyShops(m:Model,b:Block,e:Edge){
  const {y,h,pitch:p}=b,w=e.width
  m.wall(0,y,0,w,h-y,0xcfbda5,Skin.ceramic)
  for(const j of [1,2]){
    line(24,w-3.698,(x,i)=>{
      if(x<1.01){
        pane(m,x,y+j*p+.718,.063,2.523,1.876,3)
        m.box(x+1.694,y+j*p+.016,.189,.219,p-.024,.425,0xd0c1ad,Skin.render)
        m.detail(()=>{
          if(i%3!==1)m.box(x+.625,y+j*p+.06,.388,1.067,.586,.494,0xa9a6a0,Skin.compressor)
        })
      }else{
        pane(m,x,y+j*p+.476,.048,3.295,2.652,4,0x485155)
        m.box(x,y+j*p+.139,.126,3.641,.212,.317,0x73665c)
      }
    })
  }
  const spans=[-28.492,-19.684,-12.63,-6.83,4.626,10.65,19.811,34.86,w*.5]
  const colors=[0x937556,0x754632,0x807e66,0x3b5674,0x737655,0x805542,0x985b39,0x86744e]
  for(let i=0;i<spans.length-1;i++){
    const l=spans[i],r=spans[i+1],x=(l+r)/2,d=r-l,col=colors[i]
    const y0=highestGround(b,e,x,d*.496)+.263
    const top=y+3.026,n=Math.max(4,Math.round(d/1.065))
    m.box(x,y0-.893,.217,d,.904,.556,0xaca291,Skin.granite)
    pane(m,x,y0+.084,.095,d-.338,top-y0-.207,n)
    m.box(x,top-.049,.441,d,1.31,.918,col,Skin.panel)
    m.box(x,top+1.173,.896,d,.111,.186,shade(col,1.147))
    m.box(l+.048,y0-.425,.196,.281,top-y0+.473,.423,stone,Skin.ceramic)
    m.at(x,y0+.125,.142,0,()=>{
      m.wall(0,0,.024,2.14,2.438,0x395259,Skin.glass,2,1)
      for(const s of sides)m.box(.094*s,.667,.062,.046,.615,.057,0xc7c5b8)
    })
    if(i===1||i===3)m.label(x,top+.618,.929,d*.724,.792,i===1?'金麦坊':'兴业银行','#f8ede1','transparent')
  }
  m.box(0,h-.247,.224,w+.157,.286,.522,0xb4aa9e,Skin.panel)
}

function fifth(m:Model){
  // Aluminium trim, a rolling shutter at the right, and two pendant lamps.
  const red=0xb73537
  m.box(0,-.686,.909,13.342,.854,1.956,0x918f88,Skin.granite)
  m.box(0,.036,.723,13.231,.138,1.618,0xbfbab0,Skin.terrazzo)
  for(const s of sides){
    const x=s*4.244
    pane(m,x,.802,.113,4.718,2.24,3)
    m.box(s*1.876,-.4,.177,.405,3.653,.407,0xcfc6b7,Skin.granite)
    m.box(s*4.392,.214,.159,4.621,.53,.226,0xc4bdb2,Skin.ceramic)
    m.ellipsoid(s*4.816,2.857,.992,.258,.252,.258,0xcc5038)
    m.column(s*4.816,2.467,.992,.037,.606,0xe9c368)
  }
  m.box(4.062,2.294,.244,3.712,.792,.14,0xadaba5,Skin.louver)
  m.box(0,3.071,.649,13.864,2.005,1.488,red,Skin.panel)
  m.box(0,3.03,.702,13.851,.118,1.417,0x60382e)
  m.box(0,5.039,.654,13.934,.136,1.572,0x80322f)
  m.box(0,2.388,.207,3.222,.656,.138,0x85373b)
  m.label(.002,2.723,.286,2.64,.532,'超市入口','#f1e4d7','transparent')
  m.label(0,4.133,1.412,13.127,1.846,'珞珈自强超市 第五连锁店','#fff7e2','transparent',undefined,c=>{
    c.scale(c.canvas.width/1400,c.canvas.height/200)
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3,x=83+37*Math.sin(a),y=95-37*Math.cos(a)
      c.fillStyle=['#eab94c','#1e9b70','#5388aa'][j]
      c.beginPath()
      c.ellipse(x,y,33,33,0,0,Math.PI*2)
      c.fill()
      c.fillStyle='#31735b'
      c.beginPath()
      c.arc(x+5,y-5,29,0,Math.PI*1.68)
      c.fill()
    }
    c.textAlign='center'
    c.fillStyle='#f6eee0'
    c.shadowColor='#622220'
    c.shadowOffsetY=3.7
    c.font='bold 112px "Noto Sans CJK SC",sans-serif'
    Array.from('珞珈自强超市').forEach((a,i)=>c.fillText(a,301+i*195,126))
    c.font='bold 39px "Noto Sans CJK SC",sans-serif'
    Array.from('第五连锁店').forEach((a,i)=>c.fillText(a,1079+i*65,188))
  })
}

function collectionPorch(m:Model,h:number){
  // The curved metal apron rolls around both floor plates above the
  // recessed entrance. The wall above it returns to pale square tile.
  const w=13.418
  m.box(0,h-.291,.674,w,.461,1.578,0xb0afb0,Skin.panel)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12,r=.565
    const z=.967
    m.quad([-w/2,h+.217-r*Math.cos(a),z+r*Math.sin(a)],[w/2,h+.217-r*Math.cos(a),z+r*Math.sin(a)],
      [w/2,h+.217-r*Math.cos(b),z+r*Math.sin(b)],[-w/2,h+.217-r*Math.cos(b),z+r*Math.sin(b)],0xdedfd9,Skin.panel,w,1.17)
  }
  for(const k of sides){
    m.box(k*1.985,-.275,.109,.351,h+.084,.273,0x815a47,Skin.smallSlip)
    m.box(k*5.718,.026,.156,1.65,.406,.482,0xada799,Skin.granite)
  }
  m.box(0,h+.693,.27,w-.192,3.937,.866,0xdcdcd5,Skin.smallSlip)
  m.box(0,h+1.418,.706,w-1.169,1.856,.112,0xa09e98,Skin.ceramic)
  line(5,9.028,x=>pane(m,x,h+1.566,.777,1.278,1.548,2))
}

export function annexEntrance(m:Model,b:Block,d:Door,h:number){
  const {kind}=b.style.local!
  if(kind==='facultyShops')return fifth(m)
  if(kind==='collection')return collectionPorch(m,h)
  const width=kind==='branch'?15.34:kind==='guestHouse'?7.04:kind==='retired'?6.933:5.33
  const cream=kind==='mapleGallery'?0x6f8779:0xd9d1bf
  const color=kind==='branch'?0x327568:kind==='blueClinic'?0x4e75a8:cream
  if(kind==='guestHouse'){
    // A shallow returned stone base covers the exposed end of the
    // entrance projection as the driveway falls away.
    m.box(0,-.962,.426,6.742,.983,1.607,0x998d7b,Skin.ashlar)
    m.box(0,.021,.32,6.461,.132,1.523,0xb6aa96,Skin.terrazzo)
    m.box(0,h+.063,.629,width+.081,.228,1.534,0x887b69,Skin.metal)
    for(const x of [-2.763,2.763]){
      m.box(x,-.056,.517,.341,h,.694,0xc4b69e,Skin.washed)
      m.box(x,h*.683,.897,.227,.514,.166,0xe5d5aa,Skin.glassBlock)
    }
  }
  if(kind==='supplies'){
    const s=entrySteps,top=s.h-d.sill
    m.box(0,top-1.589,s.depth/2,2*s.half,1.589,s.depth,0xb9b096,Skin.granite)
    for(let i=1;i<=s.n;i++)
      m.box(0,top-1.975,s.depth+(i-.5)*s.tread,2*s.half,1.975-i*s.rise,s.tread,0xb5a68d,Skin.terrazzo)
    for(const k of sides){
      const x=k*(s.half-.141)
      for(let i=0;i<=s.n;i+=2)
        m.column(x,top-i*s.rise-.195,s.depth+i*s.tread,.041,1.142,0x656452,6)
      m.beam([x,top+.96,s.depth],[x,top+.96-s.n*s.rise,s.depth+s.tread*s.n],.063,0x565449)
    }
  }
  for(const k of sides)m.box(k*(d.width*.5+.271),-.318,.271,.353,h+.388,.647,cream,Skin.granite)
  m.box(0,h-.127,.82,width,.269,1.863,color,Skin.panel)
  if(kind==='branch'||kind==='supplies'||kind==='retired'){
    const title=kind==='supplies'?'饮食服务中心':kind==='branch'?'中国农业银行':'离退休工作处'
    const bank=kind==='branch'
    m.box(0,h+.08,.597,width,bank?.988:.694,1.268,bank?color:0x83705a,Skin.panel)
    m.label(0,h+(bank?.584:.407),1.25,bank?7.527:4.212,bank?.886:.555,title,'#f4efde','transparent')
  }
}

export function collectionWall(m:Model,b:Block,e:Edge){
  const {y,pitch:p,h}=b,w=e.width
  m.wall(0,y,0,w,h-y,0xe1e1db,Skin.smallSlip)
  const u=b.entries[0].center
  for(let i=0;i<2;i++){
    const sill=y+.864+p*i
    for(const k of sides){
      for(let j=0;j<3;j++){
        const x=u+k*(8.403+2.697*j)
        pane(m,x,sill,.083,1.223,1.954,2)
        m.box(x,sill-.125,.134,1.462,.102,.371,0xb6b6b0)
        if(i===1&&j===0)m.box(x,sill-.67,.294,.935,.53,.621,0xa2a59f,Skin.compressor)
      }
      if(!i){
        const x=u+4.051*k
        pane(m,x,sill+.207,.139,3.337,1.454,5)
        m.detail(()=>line(19,3.334,a=>m.box(x+a,sill+.165,.217,.033,1.608,.055,steel)))
      }
    }
  }
}
