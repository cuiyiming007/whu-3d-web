import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import type { V3 } from './math.ts'
import { cement, limestone, reveal, weathered } from './heritage.ts'
import { engineeringBalcony } from './engineeringBalcony.ts'

const wall=0xd9cbb5,pier=0xe1d5bf,stone=0xc6b7a1,metal=0x65605d,red=0xac5045
const sill=1.021,head=4.208,crown=5.253,upper=5.748,lintel=6.542
const axis=4.443,leaf=.913,panel=1.736

function steel(m:Model,x:number,w:number,tall:boolean,n:number,open=false){
  const y=tall?sill:upper,h=(tall?head:lintel)-y
  const glass=tall?0x62717e:0x6b7884
  m.wall(x,y,-.193,w,h,reveal)
  m.wall(x,y+.023,-.159,w-.046,h-.032,metal)
  m.wall(x,y+.056,-.141,w-.119,h-.11,glass,Skin.glass,tall&&n===2?1:n,tall?7:2,.873)
  m.detail(()=>{
    m.box(x,y-.069,-.067,w+.078,.094,.211,cement)
    if(tall){
      // Steel casements have narrow hinged sections at the foot,
      // a taller fixed middle pane and a second hinge above it.
      for(const k of [.211,.634,.968,1.724,2.221,2.882])
        m.wall(x,y+k,-.123,w-.09,k===.634||k===2.221?.069:.033,metal)
      if(n>2)for(const s of sides)m.box(x+s*w*.311,y+.054,-.129,.051,h-.102,.069,metal)
    }else{
      // A small bevel clips each upper corner of the clerestory.
      for(const s of sides){
        const a=x+s*w/2,b=a-s*.128
        m.tri([a,y+h,.003],[b,y+h,.003],[a,y+h-.129,.003],stone)
        m.quad([b,y+h,.003],[a,y+h-.129,.003],[a,y+h-.129,-.177],[b,y+h,-.177],weathered)
      }
      for(let j=1;j<n;j++)m.box(x+w*(j/n-.5),y+.027,-.127,.068,h-.07,.077,metal)
    }
    if(!open)return
    const width=tall?w-.114:w/n-.092,cx=tall?x:x+w*((n===4?1.5:.5)/n-.5)
    const b=y+(tall?.657:.073),rise=tall?.461:.51
    m.wall(cx,b,-.105,width,rise,0x302f30)
    const point=(s:number,k:number):V3=>[cx+s*width/2,b+k*rise,.217-.318*k]
    m.quad(point(-1,0),point(1,0),point(1,1),point(-1,1),glass,Skin.glass,tall?n:1,1)
    m.beam(point(-1,0),point(1,0),.027,metal,4)
    for(const s of sides)m.beam(point(s,0),point(s,1),.026,metal,4)
  })
}

// The fixed upper panel has four lights between two narrower strips.
// Below the heavy midrail the pair of leaves meet without a central pier.
function redDoor(m:Model,outer:boolean,back:boolean){
  const h=4.227,wood=0x7e382f,edge=0xa54a43
  m.wall(0,0,-.196,2*leaf,h,0x352d2a)
  m.wall(0,.089,-.163,2*leaf-.027,h-.106,red)
  for(const s of sides){
    m.box(s*(leaf-.049),.111,-.119,.099,h-.112,.095,wood)
    m.wall(s*.413,.624,-.142,.748,1.401,0x4a4447,Skin.glass,2,4)
    m.detail(()=>{
      m.box(s*.031,.101,-.096,.061,1.988,.076,red)
      m.box(s*.408,.632,-.095,.041,1.394,.072,edge)
      for(const j of [0,1,2,3])m.box(s*.419,.966+j*.353,-.097,.761,.037,.072,red)
      m.wall(s*.421,.222,-.118,.731,.298,wood)
      m.wall(s*.421,.247,-.102,.667,.248,red)
      m.box(s*.118,.939,-.018,.042,.377,.085,0x927756)
    })
  }
  m.box(0,2.041,-.104,2*leaf-.083,.258,.106,red)
  m.wall(0,2.289,-.121,2*leaf-.193,h-2.413,0x786668,Skin.glass,6,6)
  for(const s of sides)m.box(s*.543,2.295,-.071,.079,1.876,.089,red)
  m.detail(()=>{
    m.wall(0,2.098,-.041,1.208,.135,wood)
    m.wall(0,2.114,-.036,1.121,.102,red)
    for(const y of [2.492,3.819])m.box(0,y,-.069,1.649,.086,.092,red)
    line(3,.526,x=>m.box(x,2.512,-.093,.041,1.308,.072,edge))
    for(const y of [2.68,2.987,3.315,3.608])m.box(0,y,-.096,1.019,.041,.077,edge)
    // The narrow reveals turn once above each shoulder.
    for(const s of sides){
      m.box(s*1.191,.123,.072,.048,4.361,.054,stone,Skin.render)
      m.box(s*1.045,4.468,.071,.314,.055,.058,stone)
      m.wall(s*1.185,4.452,.102,.124,.106,cement)
    }
  })
  m.box(0,h,-.079,panel*2,crown-h,.288,pier,Skin.washed)
  for(const s of sides)m.box(s*(panel+leaf)/2,0,.007,panel-leaf,h,.117,pier,Skin.washed)
  if(outer)engineeringBalcony(m,2.963,.121,1.219)
  else{
    m.box(0,.011,.298,2.832,.128,.691,stone,Skin.granite)
    if(!back)m.detail(()=>{
      for(const y of [1.684,2.211]){
        m.box(-1.917,y,.111,.654,.409,.108,y<2?0x908a72:0xac935b)
        m.wall(-1.917,y+.076,.169,.482,.244,0x766551,Skin.grille,6,1)
      }
    })
  }
}

export function wingBays(m:Model,l:number,face:number,back:boolean){
  const short=face%2===0,n=short?3:5
  const span=short?axis*2:l-5.56
  function strip(left:number,right:number,y:number,h:number,front=0,color=wall){
    if(right>left)m.box((left+right)/2,y,(front-.229)/2,right-left,h,front+.229,color,Skin.render)
  }
  let start=-l/2
  line(n,span,(x,i)=>{
    const door=short&&i===1,w=door?leaf*2:short?.978:i===0||i===4?1.053:1.774
    const l=x-w/2,r=x+w/2
    strip(start,l,sill,crown-sill)
    strip(start,l,0,sill,.041,pier)
    if(door)redDoor(m,face===0,back)
    else{
      strip(l,r,0,sill,.041,pier)
      strip(l,r,head,crown-head)
      steel(m,x,w,true,w>1.5?3:2,short?face===0:i===1||i===3)
    }
    start=r
  })
  strip(start,l/2,sill,crown-sill)
  strip(start,l/2,0,sill,.041,pier)

  strip(-l/2,l/2,crown,upper-crown,.096,pier)
  strip(-l/2,l/2,lintel,7.207-lintel)
  start=-l/2
  line(n,span,(x,i)=>{
    const middle=i>0&&i<n-1
    const w=short?(middle?3.321:2.516):middle?2.795:2.141
    strip(start,x-w/2,upper,lintel-upper)
    steel(m,x,w,false,middle?4:3,short?i===1:i===0||i===2)
    start=x+w/2
  })
  strip(start,l/2,upper,lintel-upper)
  m.detail(()=>{
    line(n+1,l-1.396,(x,i)=>{
      for(const s of sides){
        if(!i&&s<0||i===n&&s>0)continue
        m.wall(x+s*.128,5.839,.011,.071,.656,weathered)
        m.wall(x+s*.221,6.409,.018,.275,.093,cement)
        m.wall(x+s*.186,6.228,.023,.182,.167,stone)
        m.wall(x+s*.172,6.259,.034,.107,.086,limestone)
      }
      m.wall(x,6.561,.023,.154,.124,limestone)
    })
    const count=n*3+1,gap=(l-.427)/count
    line(count,gap*(count-1),x=>{
      m.wall(x,6.775,.026,gap-.062,.232,cement)
      m.wall(x,6.806,.042,gap-.163,.175,pier)
    })
  })
}
