import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import { lowSash21, wear21 } from './twentyOneSashes.ts'
import { roof21 } from './twentyOneRoof.ts'
import { piercedFace } from './villaMasonry.ts'
import { casements, reveal, rockBase, soldier } from './upperMasonry.ts'
import { hw, hz, step, paving, base, low, first, second, belt, eave, door, dw, dh,
  bay, width, depth, balcony, west, top } from './twentyOnePlan.ts'
import { ground21 } from './twentyOneGround.ts'

const grey=0x8e9093,stone=0xafa99f,trim=0xa59f95,red=0x64282d
const radius=dw/2,inner=.277
type Window=[number,number,number,number,number]

/** Semicircular brick reveal and recessed wood fanlight. The seven
 * spokes start at alternating radii, leaving the central light whole. */
function fanlight(m:Model){
  const r=radius,d=inner,n=33,head=dh+radius+.24
  const p=(j:number,t:number,z:number):V3=>[t*Math.cos(j),dh+t*Math.sin(j),z]
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    const A=p(a,r,0),B=p(b,r,0)
    m.quad(A,B,p(b,r,-d),p(a,r,-d),0x655f5c,Skin.bond)
    m.quad(A,[A[0],head,0],[B[0],head,0],B,grey,Skin.bond)
    const k=m.index()
    for(const q of [p(0,0,-d),p(a,r,-d),p(b,r,-d)]){
      m.vertex(q,[0,0,1],0x626f71,Skin.glass,.5+.72*q[0],.276+1.043*(q[1]-dh))
    }
    m.face(k,k+1,k+2)
    m.detail(()=>{
      const c=shade(grey,.924+(17*i%11)*.016)
      m.quad(p(a+.004,r,.003),p(a+.004,r+.233,.003),
        p(b-.004,r+.233,.003),p(b-.004,r,.003),c,Skin.render)
      for(const t of [.196,.392,.596]){
        m.quad(p(a,t-.018,-d+.012),p(a,t+.019,-d+.012),
          p(b,t+.019,-d+.012),p(b,t-.018,-d+.012),red)
      }
    })
  }
  m.box(0,dh-.063,.018-d,dw,.079,.066,red)
  m.detail(()=>{
    for(let i=1;i<8;i++){
      const a=i*Math.PI/8
      m.beam(p(a,i%2?.392:.196,.016-d),p(a,.589,.016-d),.017,red,5)
    }
  })
}

function entrance(m:Model){
  const d=inner,r=radius
  m.at(door,step,0,0,()=>{
    reveal(m,dw,dh,d,grey,true)
    fanlight(m)
    wear21(m,d)
    m.box(0,-.133,-.114,dw+.031,.134,.477,stone,Skin.granite)
    m.wall(0,0,-d-.073,dw,dh-.022,0x381f20)
    for(const s of sides){
      const x=s*(r/2-.013)
      m.box(x,.024,-d-.022,r-.036,dh-.092,.044,0x834546,Skin.weathered)
      m.detail(()=>{
        const lock=x-s*.249
        for(const [y,h] of [[.102,.672],[.924,.578],[1.579,.274]]){
          m.wall(x,y,.002-d,.382,h,0x53262a)
          m.wall(x,y+.018,.006-d,.342,h-.037,0x793d3f,Skin.render)
        }
        for(const u of [1.566,1.689,1.811])m.wall(x,u,.009-d,.189,.009,0x432422)
        m.ellipsoid(x,1.383,-d+.007,.031,.031,.017,0x312821,8,4)
        m.box(lock,.857,.021-d,.072,.269,.036,0xa38153)
        m.box(lock,.981,.064-d,.034,.033,.073,0x996f42)
        m.box(lock+s*.046,.985,.097-d,.134,.023,.031,0xd1baa0)
        m.wall(lock,.912,.041-d,.018,.034,0x422d2c)
      })
    }
    m.detail(()=>{
      m.box(.239,1.844,.019-d,.244,.054,.032,0xbdb8af,Skin.metal)
      m.wall(.285,1.512,.022-d,.207,.318,0xe6dfd3)
      line(9,.211,(y,j)=>m.wall(.285,1.677+y,-d+.025,j%4?.138:.08,.006,0x8a8783))
      m.box(-r+.014,1.245,-.141,.041,.207,.077,0x454041)
      m.wall(-r+.014,1.265,-.099,.027,.161,0xbdc2bb)
    })
    // The pale traces on the arch are separate from the side plates.
    m.label(0,dh+.746,.011,.425,.195,'2 1','#e9e3d6','transparent')
  })
  for(const s of sides){
    const x=door+s*1.212,y=step+dh-.453
    m.box(x,y,.019,.634,.413,.045,s<0?0xb1a080:0xdbd6cb,Skin.metal)
    if(s<0){
      m.label(x,y+.275,.048,.532,.089,'文化软实力研究','#2e2320','transparent')
      m.label(x,y+.107,.048,.198,.063,'编辑部','#352823','transparent')
    }else{
      m.ellipsoid(x,y+.268,.044,.071,.071,.011,0xa33532,12,4)
      m.ellipsoid(x,y+.268,.052,.047,.047,.011,0xdad1c7,10,4)
      m.label(x,y+.268,.064,.067,.022,'HBCIS','#603331','transparent')
      m.label(x,y+.139,.048,.457,.055,'湖北省文化产业学会','#352823','transparent')
    }
  }
}

function openings(m:Model,k:number){
  const apron:Window[]=[],w=1.205
  const light=(x:number,y:number,h:number,t=w,n=2)=>apron.push([x,y,t,h,n])
  const pair=(x:number)=>{
    light(x,first,1.708)
    light(x,second,1.58)
  }
  const half=k%2?hz:hw
  if(k===0){
    light(-3.145,low,1.246,.985)
    light(1.911,low,1.091,.985)
    pair(-3.037)
    pair(2.608)
  }else if(k===1){
    pair(1.34-hz)
    light(1.449,first,1.708,1.092)
    light(1.064,second,1.58)
    light(2.777,second,1.209,.918)
    light(1.02-hz,low+.207,.931,.586,1)
    light(-.142,low+.207,.931,.586,1)
  }else if(k===2){
    // Inferred back rooms follow the first two bays of the south wall.
    pair(3.037)
    pair(-2.608)
    light(.066,first+.314,1.084,.978)
    light(.066,second+.312,1.084,.978)
  }else pair(hz-2.123)
  const holes=[...apron]
  if(!k)holes.push([door,step,dw,dh+radius+.24,0])
  if(k===3)holes.push([bay,balcony,1.296,dh+.246,0])
  piercedFace(m,-half,half,eave,grey,holes)
  soldier(m,0,first-belt,2*half+.117,belt,.086,trim)
  for(const [x,y,u,t,n] of apron)m.at(x,y,0,0,()=>{
    soldier(m,0,t,u+.023,.22,.005,0x928f89)
    reveal(m,u,t,.248,grey)
    const panes=y<first?0xc5bfae:0x56646a
    if(!k&&y===low)lowSash21(m,u,t,x<0?.316:0)
    else casements(m,u,t,n,y>=first,y<first?2:0,red,panes)
    if(!k&&y===first)m.detail(()=>line(7,1.065,v=>{
      for(const s of sides)m.box(s*.286,v+.632,-.159,.484,.014,.015,0x302927)
    }))
    if(y!==first)soldier(m,0,-.137,u+(y===low?.202:.162),.139,.096,trim)
    if(k%2&&y===first)m.detail(()=>{
      line(10,1.161,y=>m.box(0,y+.672,-.08,u,.018,.022,0xa29f97))
    })
  })
  if(!k){
    rockBase(m,-hw,door-radius,paving,base)
    rockBase(m,door+radius,hw,paving,base)
    entrance(m)
  }
  if(k===3)m.at(bay,balcony,0,0,()=>{
    reveal(m,1.296,dh+.246,.191,grey)
    m.wall(0,0,-.191,1.296,dh+.246,0x592820)
    line(3,.811,x=>{
      m.box(x,.022,-.166,.401,dh+.158,.045,0x96492e)
      m.detail(()=>{
        for(const [y,t] of [[.105,.477],[.733,.922],[1.705,.336]]){
          m.wall(x,y,-.141,.267,t,0x713326)
          m.wall(x,y+.022,-.137,.226,t-.046,0xa15334)
        }
      })
    })
  })
}

function parapet(m:Model,w:number,n:number){
  m.box(0,-.12,-.097,w+.113,.136,.303,stone,Skin.stone)
  for(const s of sides)m.box(s*(w-.367)/2,0,-.14,.367,.851,.28,grey,Skin.bond)
  const spacing=(w-.734)/n
  line(n-1,spacing*(n-2),x=>m.box(x,.016,-.124,.132,.758,.167,0xd4c7b1,Skin.weathered))
  m.box(0,.762,-.121,w+.053,.098,.323,stone,Skin.weathered)
}

/** Two different openings in the projecting bay. An inward return
 * connects the recessed side door to the upper walk. */
function bayWindow(m:Model){
  const xDoor=-.837,xLight=.856,w=1.018,h=1.235
  m.at(west,0,bay,-Math.PI/2,()=>{
    m.box(0,-.624,-depth/2-.168,width-.076,balcony+.566,depth-.337,0x514038)
    piercedFace(m,-width/2,width/2,balcony,grey,[
      [xDoor,top,w,first+h-top],[xLight,first,w,h],
    ])
    for(const s of sides)m.at(s*width/2,0,-depth/2,s*Math.PI/2,()=>{
      m.wall(0,-.307,0,depth,balcony+.307,grey,Skin.bond)
      soldier(m,0,first-belt,depth+.134,belt,.084,trim)
      m.at(0,balcony,0,0,()=>parapet(m,depth,3))
    })
    m.at(0,balcony,0,0,()=>parapet(m,width,11))
    m.slab(0,balcony,-depth/2,width,depth,trim,Skin.paving)
    for(const x of [xDoor,xLight])soldier(m,x,first+h,w+.022,.207,.004,0x99918a)
    soldier(m,.708,first-belt,width-1.251,belt,.084,trim)
    m.at(xDoor,top,0,0,()=>{
      const t=first+h-top
      reveal(m,w,t,.231,grey)
      m.wall(0,0,-.229,w,t,0x332724)
      m.detail(()=>{
        line(10,t-.312,u=>m.wall(0,u+t/2,-.218,w-.153,.126,0x392a26))
        m.box(.077,1.018,-.16,.143,.028,.045,0x928065)
        m.box(.769,1.033,.031,.123,.128,.065,0x514c48)
        m.wall(.767,1.066,.067,.084,.044,0xa09886)
      })
    })
    m.at(xLight,first,0,0,()=>{
      reveal(m,w,h,.248,grey)
      lowSash21(m,w,h,.444,false)
    })
  })
}

export function twentyFirst(m:Model){
  m.box(0,-2.791,0,2*hw-.758,eave+2.559,2*hz-.758,0x4b3734)
  m.box(0,-2.846,0,hw*2,2.641,hz*2,0x877f72,Skin.rubble)
  facade(m,2*hw,2*hz,(_,k)=>openings(m,k))
  bayWindow(m)
  roof21(m)
  ground21(m)
}
