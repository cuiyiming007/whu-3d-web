import { Model,Skin } from './mesh.ts'
import type { V2,V3 } from './math.ts'
import { line,sides } from './details.ts'
import { universitySeal } from './universitySeal.ts'
import { tower,landing,door,glassFront,glassSide,west,side,sideEnd,
  step,tread,steps,path,plaza,bedAxis,bedRise,bedR,lawns } from './engineeringLibraryPlan.ts'

const stone=0xb0a99f,cream=0xddd5ca,black=0x343537,ceramic=0xd6d3cf
const head=4.842,lintel=3.729,gate=2.524

/** A single brass-clad pier carries both vertical titles. */
function brass(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas
  const gold=c.createLinearGradient(0,0,w,h)
  gold.addColorStop(0,'#e2d0b3')
  gold.addColorStop(.32,'#ffeabd')
  gold.addColorStop(.93,'#cdb38a')
  gold.addColorStop(1,'#a99576')
  c.fillStyle=gold
  c.fillRect(0,0,w,h)
  c.save()
  c.translate(.169*w,.046*h)
  c.scale(.662,.662*w/h)
  universitySeal(c,'#365b90','#2f4c78','#e0cea9')
  c.restore()
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#6f3022'
  c.font='bold '+Math.round(w*.327)+'px "Kaiti SC",KaiTi,STKaiti,serif'
  for(let j=0;j<7;j++)c.fillText('武汉大学图书馆'[j],w*.741,h*(.274+j*.088),w*.349)
  c.fillStyle='#262328'
  c.font='bold '+Math.round(w*.343)+'px sans-serif'
  for(let j=0;j<4;j++)c.fillText('工学分馆'[j],w*.262,h*(.273+j*.167),w*.357)
  c.font='bold '+Math.round(h*.021)+'px sans-serif'
  c.fillText('Wuhan University',.5*w,.896*h,.884*w)
  c.fillText('Engineering Library',.5*w,.94*h,.884*w)
}

function islands(m:Model){
  for(const [l,r] of lawns){
    const rim:V2[]=[],grass:V2[]=[]
    for(const s of sides){
      const x=s>0?r-bedR:l+bedR
      for(let i=0;i<=10;i++){
        const t=Math.PI*(i/10-.5),a=s*Math.cos(t),b=s*Math.sin(t)
        rim.push([x+a*bedR,bedAxis+b*bedR])
        grass.push([x+a*(bedR-.126),bedAxis+b*(bedR-.126)])
      }
    }
    for(let i=0;i<rim.length;i++){
      const [a,b]=rim[i],[u,v]=rim[(i+1)%rim.length]
      m.quad([u,0,v],[a,0,b],[a,bedRise+.034,b],[u,bedRise+.034,v],cream,Skin.granite)
    }
    m.polygon(rim,bedRise+.034,cream,Skin.granite,[grass])
    m.polygon(grass,bedRise,0x94ad57,Skin.lawn)
  }
  m.detail(()=>{
    for(const x of [-9.931,5.329]){
      m.column(x,bedRise,bedAxis,.123,.83,0x374649,8)
      m.column(x,.904,bedAxis,.149,.094,0xb4b2a9,8)
    }
  })
}

function stairs(m:Model){
  const toe=steps*tread
  const w=west-side,d=step-sideEnd
  m.platform((path+west)/2,-.629,(sideEnd+plaza)/2,west-path,.629,plaza-sideEnd,
    stone,Skin.ashlar,0xc8bfb3,Skin.paving)
  islands(m)
  m.platform((west+side)/2,0,(sideEnd+step)/2,w,landing,d,
    stone,Skin.washed,cream,Skin.granite)
  for(let i=0;i<steps;i++){
    const a=i*tread,b=a+tread,h=landing*(steps-i)/steps
    // Return the four treads round the corner, keeping one horizontal
    // landing all the way from the north to the side entrance.
    const z=step+(a+b)/2,x=side-(a+b)/2
    m.platform((side+west-b)/2,0,z,w+b,h,tread,stone,Skin.washed,cream,Skin.granite)
    m.platform(x,0,(sideEnd+step+a)/2,tread,h,d+a,stone,Skin.washed,cream,Skin.granite)
    m.detail(()=>{
      m.box((side+west-b)/2,h-.047,step+b,w+b,.036,.042,cream)
      m.box(side-b,h-.047,(sideEnd+step+b)/2,.046,.036,d+b,cream)
      m.box(0,h-.047,step+b-.054,4.683,.057,.161,0xd8b345)
    })
  }
  m.box(0,-.037,step+toe+.051,4.672,.038,.077,stone)
}

function cycad(m:Model,x:number){
  const z=door+.314
  m.column(x,landing,z,.204,.363,0x694c39,9,.286)
  m.column(x,landing+.311,z,.307,.099,0x89533c,9)
  m.column(x,landing+.394,z,.252,.027,0x49392d,9)
  m.detail(()=>{
    for(let i=0;i<21;i++){
      const a=i*2.4,s=Math.sin(a),c=Math.cos(a),d=.286+.014*i,y=landing+.982-.011*i
      const peak:V3=[x+s*d*.61,y,z+c*d*.61]
      for(const k of sides){
        const rib:V3=[peak[0]+k*c*.106,y-.091,peak[2]-s*k*.106]
        const color=i%3===1?0x668340:0x3e5c33
        m.tri([x,landing+.354,z],rib,peak,color)
        m.tri(peak,rib,[x+s*d,y-.14-.01*i,z+c*d],color)
      }
    }
  })
}

export function engineeringEntry(m:Model){
  stairs(m)
  const z=glassFront,y=landing,h=head-y-.275
  const d=z-sideEnd,w=tower-glassSide
  m.box((glassSide+tower)/2,y,(z+sideEnd)/2,w,h,d,0x494c46)
  m.box((glassSide+tower-1.096)/2,head-.317,(z+sideEnd+.701)/2,w+1.518,.323,d+.793,stone,Skin.panel)
  m.box((glassSide+tower-1.081)/2,head-.38,z+.638,w+1.544,.114,.134,black)
  m.box((glassSide+tower)/2,head-1,z+.081,w,.707,.172,0x50413a,Skin.metal)
  // Side wall with two dark doors, then a short glass return at the corner.
  m.at(glassSide,0,0,-Math.PI/2,()=>{
    m.box((sideEnd-1.457)/2,y,.038,-1.457-sideEnd,h,.084,ceramic,Skin.panel)
    for(const x of [-5.29,-3.065]){
      m.box(x,y,.091,1.391,2.961,.137,black)
      m.wall(x,y+.106,.172,1.174,2.731,0x333938,Skin.glass,2,1)
    }
    m.wall(-.061,y,.056,2.725,h,0x476064,Skin.glass,3,1)
    m.box(-.061,y+2.423,.093,2.725,.062,.101,black)
  })
  m.detail(()=>{
    // Dome light and its conduit against the plain stone strip.
    m.column(-3.665,head,.094,.026,1.653,0x999486,6)
    m.ellipsoid(-3.665,6.475,.152,.151,.117,.152,0xd7ccc1,7,4)
  })
  // The gold sign is on the corner of the glazing, away from the
  // white portal with the flexible strips at the head of the stairs.
  m.wall((glassSide+tower)/2,y,z+.023,w,3.285,0x63766b,Skin.glass,14,1)
  m.box((glassSide+tower)/2,y+2.417,z+.081,w,.081,.118,black)
  m.box(glassSide+.322,y,z+.123,.734,3.679,.286,0x96826d,Skin.metal)
  m.label(glassSide+.322,y+1.834,z+.278,.712,3.577,'武汉大学图书馆 工学分馆','#322620','#dac48c',undefined,brass)
  m.box(0,lintel-.255,(door+z)/2,gate*2,.278,door-z,ceramic,Skin.panel)
  for(const s of sides){
    m.box(s*(gate-.148),y,(door+z)/2,.296,lintel-y,door-z,ceramic,Skin.panel)
    m.box(s*(gate-.339),y,door-.128,.061,lintel-y-.193,.138,stone)
    m.wall(s*1.116,y+.033,z+.121,2.162,2.886,0x303c40,Skin.glass,2,1)
    m.box(s*1.096,y+1.048,z+.16,.051,.776,.086,0xb7b1a4)
    cycad(m,s*3.027)
    cycad(m,s*3.958)
    m.detail(()=>{
      for(let i=0;i<3;i++){
        m.box(s*(3.421+1.102*i),y,z+.098,.041,3.181,.079,0x626565)
        m.box(s*(3.302+1.101*i),y+.653,z+.174,.824,.104,.032,0x72a0a1)
      }
    })
  }
  m.detail(()=>{
    line(12,4.114,(x,i)=>{
      const a=x+.018*Math.sin(i*2.46)
      m.wall(a,y+.033,door-.073,.366,2.827,[0x817d78,0x9a958c,0x716b6a,0x85817e][i%4],Skin.glass,1,1)
      m.box(a-.169,y+.044,door-.038,.021,2.821,.038,0xc9c6c1)
      m.wall(a,y+.044,door-.036,.344,.099,0xaaadb1,Skin.metal)
      m.wall(a,y+1.273,door-.031,.043,.07,0x607e64)
      if(i===3||i===8)m.wall(a,y+1.612,door-.019,.147,.188,cream)
    })
    m.box(0,lintel-.367,door-.061,4.522,.092,.106,stone)
    m.wall(-4.611,2.87,z+.112,1.233,.411,0xbba582,Skin.metal)
    m.wall(-5.871,2.87,z+.112,.989,.406,0x675946,Skin.metal)
  })
}
