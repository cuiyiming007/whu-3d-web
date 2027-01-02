import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { tileApron, hippedTiles } from './campusEaves.ts'
import { officeWindow, parapet } from './campusFittings.ts'
import { lodge, lodgeBase, axis, guestWing, farWing, seam, pots, bays,
  leftEnd as left, rightEnd as right, leftBay as l, rightBay as r } from './lodgePlan.ts'
import { entranceCourt, lodgeEave, whiteCrest } from './lodgePorch.ts'
import { lodgeName } from './lodgeName.ts'

const wall=0xc3c2bc, pier=0xbab6ae,edge=0xf0ead9, metal=0x363638
const base=0x493e3d, dark=0x6c625e, glass=0x64747b, tiles=0x2a807b

function window(m:Model,u:number,y:number,w:number,h:number,n=3) {
  m.wall(u,y-.124,.018,w+.345,h+.269,edge,Skin.render)
  m.wall(u,y-.054,.041,w+.153,h+.094,dark)
  m.wall(u,y,.069,w,h,glass,Skin.glass,n,1)
  m.detail(()=>{
    for(const s of sides) {
      m.box(u+s*(w/2+.125),y-.12,.073,.102,h+.244,.164,edge)
      m.box(u,y+(s>0?h+.061:-.127),.071,w+.351,.082,.152,edge)
    }
    for(let j=0;j<=n;j++)m.wall(u+w*(j/n-.5),y,.092,.064,h,metal)
    for(const t of [.257,.786])m.wall(u,y+t*h,.096,w,.051,metal)
  })
}

function panels(m:Model,u:number,short:boolean) {
  m.at(u,0,short?24.971:25.088,0,()=>{
    m.box(0,.018,-.52,.674,9.792,1.04,pier,Skin.render,.8)
    m.box(0,4.571,-.947,.73,.32,1.929,pier,Skin.render,.72)
    m.box(0,.03,-.526,.731,1.57,1.116,base,Skin.granite)
    m.box(0,9.117,-.351,.224,.978,.764,edge)
    for(const [y,h] of [[1.927,4.397],[7.218,1.022]]){
      m.wall(0,y,.016,.331,h,edge)
      m.detail(()=>{
        m.wall(0,y+.051,.025,.253,h-.102,0xc0ad8d)
        for(const s of sides)m.wall(0,y+(s<0?-.04:h-.123),.029,.214,.152,0xc0ad8d)
      })
    }
  })
}

function front(m:Model) {
  const c=(right+left)/2,w=right-left
  // The recessed ground floor continues on both sides of the porte-cochère.
  m.box(c,-1,6.583,w,10.822,33.394,wall,Skin.render,.76)
  m.box(c,-.44,23.29,w,1.842,.091,base,Skin.granite)
  m.box(c,4.876,24.052,w,4.863,1.591,wall,Skin.render,.83)
  m.box(c,4.59,24.053,w,.31,1.608,0x8b8276,Skin.render)
  m.box(c,4.893,24.806,w,.21,.211,pier)
  m.box(c,5.173,24.819,w,.115,.169,edge)
  m.box(c,9.132,24.851,w,.154,.179,pier)
  for(const x of pots){
    m.box(x,.088,25.452,.74,.641,.65,0xb44b2a,Skin.render)
    m.box(x,.68,25.452,.808,.093,.734,0xd26335)
    m.detail(()=>{
      for(let j=0;j<5;j++){
        const t=j*2.513
        m.ellipsoid(x+.182*Math.cos(t),.981+.144*Math.sin(2*t),25.451+.153*Math.sin(t),
          .254,.349,.232,j%2?0x607b47:0x486037,7,4,false,Skin.foliage)
      }
    })
  }
  bays.forEach((x,j)=>{
    if(j<4||j>7)panels(m,x,j===0||j===13)
    else m.box(x,4.876,24.92,.203,5.044,.392,pier,Skin.render)
    if(!j)return
    const u=(x+bays[j-1])/2,a=Math.abs(u-axis)
    m.at(u,0,24.852,0,()=>{
      if(j===1||j===4||j===8||j===13){
        for(const s of sides)window(m,s*.542,6.556,.619,2.289,1)
      }else window(m,0,6.586,Math.min(2.095,x-bays[j-1]-1.057),2.112)
    })
    if(a>5.727)m.at(u,0,23.288,0,()=>window(m,0,1.771,1.604,2.185,2))
  })
  // Long tiled strip broken into three fields over the pilasters.
  for(const [a,b,mid] of [[left-.49,l,0],[l,r,1],[r,right+.49,0]]){
    const u=(a+b)/2,h=mid?10.177:9.955
    m.at(u,h,25.873+mid*.395,0,()=>{
      tileApron(m,b-a,1.88,1.228,tiles,edge)
      m.box(0,-.494,-1.116,b-a,.319,2.19,edge,Skin.render)
      for(const s of sides){
        const v=s*(b-a)/2
        m.box(v,-.574,-.983,.337,.568,2.167,edge,Skin.render)
        whiteCrest(m,v,1.88,1.228)
      }
    })
  }
  m.at(c,9.838,4.646,0,()=>parapet(m,w,29.32,.564,pier))
  // The two flat green roof terraces are visible from the stands to
  // the north. The taller rear range has a different, red-brown roof.
  for(const [a,b] of [[left,axis-6.973],[axis+6.973,right]]){
    const x=(a+b)/2
    m.platform(x,9.861,17.216,b-a-.116,.368,13.489,0xbbbaa9,Skin.render,0x729268,Skin.membrane)
    m.box(x,10.223,10.521,b-a,.194,.189,pier,Skin.render)
    m.box(x,10.218,23.728,b-a,.19,.204,edge,Skin.render)
    if(a===left)m.box(a+.084,10.211,17.093,.183,.244,13.088,edge,Skin.render)
    else m.box(b-.072,10.211,17.093,.185,.244,13.088,edge,Skin.render)
  }
  m.at(7.474,10.46,.116,0,()=>hippedTiles(m,10.33,20.116,.88,0x977263,edge))
  m.at(36.989,0,0,0,()=>{
    const w=17.649
    m.box(0,9.864,.013,w,2.859,20.997,wall,Skin.render)
    m.at(0,11.832,10.541,0,()=>line(6,w-3.165,u=>officeWindow(m,u,-1.243,1.245,1.669,2)))
    m.at(0,12.853,10.642,0,()=>tileApron(m,w+.374,2.131,1.073,tiles,edge))
    m.box(0,12.713,5.987,w-.085,.189,4.959,0x8f8880,Skin.membrane)
    // Pale glazed cover above the atrium. The support pattern is
    // inferred from the crossing members visible in the courtyard.
    const h=12.863,d=12.426,z=-2.73,l=w/2-.367
    m.box(0,12.489,z,l*2+.362,.384,d+.364,pier,Skin.panel)
    for(const s of sides){
      const b=z+s*d*.5,a=h+.625
      m.quad([-s*l,h,b],[s*l,h,b],[s*l,a,z],[-s*l,a,z],0xb4c3c4,Skin.skylight,14,6)
      m.beam([-l,h,b],[l,h,b],.096,edge,5)
      for(const x of [-l,l])m.tri([x,h,b],[x,h,z],[x,a,z],pier)
    }
    m.beam([-l,h+.619,z],[l,h+.619,z],.103,edge,5)
    m.detail(()=>line(8,2*l,u=>{
      for(const s of sides)m.beam([u,h,z+s*d/2],[u,h+.64,z],.049,0xbac0b9,5)
    }))
  })
  m.at(axis,0,14.768,0,()=>{
    m.box(0,9.773,0,13.813,4.23,14.18,wall,Skin.render)
    m.wall(0,11.522,7.118,12.788,2.174,glass,Skin.glass,7,2)
    line(8,12.522,x=>m.box(x,11.251,7.122,.08,2.797,.146,metal))
    for(const s of sides){
      m.box(4.836*s,11.132,7.186,.381,2.641,.416,pier)
      m.at(s*6.932,0,0,s*Math.PI/2,()=>line(4,10.084,u=>officeWindow(m,u,11.432,1.671,1.779,2)))
    }
    m.at(0,14.166,-.028,0,()=>lodgeEave(m,15.239,15.587,1.727,1.663))
    lodgeName(m)
  })
}

function outbuildings(m:Model) {
  // Additional wings step back twice along the contour. The two east
  // ranges have separate axes, with a band of glazing on the upper floor.
  for(const [f,w,d,n] of [[guestWing,28.431,23.756,8],[farWing,31.943,18.034,9]] as const){
    m.at(f.x,0,f.z,f.yaw,()=>{
      m.box(0,-1,-d/2,w,11.638,d,wall,Skin.render,.8)
      m.box(0,0,0,w,1.251,.119,base,Skin.granite)
      m.box(0,7.295,.397,w+.037,3.22,.817,wall,Skin.render)
      m.wall(0,8.056,.826,w-.566,1.991,glass,Skin.glass,n*3,1)
      m.box(0,7.998,.847,w-.151,.142,.179,pier)
      m.box(0,10.141,.853,w,.142,.179,pier)
      m.at(0,10.701,1.307,0,()=>tileApron(m,w+.477,2.177,.905,0x57897f,edge))
      m.box(0,10.629,-d*.488,w-.051,.128,d-.403,0x857566,Skin.sheet)
      m.at(0,11.132,-d*.58,0,()=>hippedTiles(m,w-.132,d*.703,1.067,0x956249,edge))
      line(n+1,w,x=>m.box(x,7.67,.848,.191,2.912,.186,edge))
      line(n,w-w/n,x=>{
        for(const h of [1.422,4.787])window(m,x,h,1.638,1.954,2)
        m.box(x+w/(2*n),.321,.018,.34,7.014,.226,pier,Skin.render)
      })
      m.at(0,0,-d,Math.PI,()=>line(n,w-w/n,x=>officeWindow(m,x,6.63,1.583,1.955,2)))
      for(const s of sides)m.at(s*w/2,0,-d/2,s*Math.PI/2,()=>{
        line(4,d-4,x=>officeWindow(m,x,6.616,1.796,2.007,2))
      })
    })
  }
  // A diagonal service wall closes the gap behind the second range.
  m.polygon(seam,10.35,0x908676,Skin.sheet)
  seam.forEach(([x,z],i)=>{
    const [u,v]=seam[(i+1)%seam.length]
    m.quad([u,0,v],[x,0,z],[x,10.35,z],[u,10.35,v],wall,Skin.render,Math.hypot(x-u,z-v),10.35,.8)
  })
  m.at(51.537,0,4.369,0,()=>{
    m.box(0,-1,0,11.744,10.29,28.158,wall,Skin.render,.812)
    m.at(0,9.414,0,0,()=>lodgeEave(m,13.148,29.391,1.611,1.018))
    m.at(0,0,14.084,0,()=>line(3,7.74,x=>{
      window(m,x,1.525,1.893,2.265,2)
      window(m,x,6.248,2.619,2.156)
      m.box(x-1.81,.164,.03,.266,9.055,.19,pier)
    }))
  })
  // Raised tiled spine running down the depth of the complex.
  m.at(20.249,0,-7.752,0,()=>{
    m.box(0,9.383,0,16.717,2.696,32.051,wall,Skin.render)
    m.at(0,12.399,-.133,0,()=>hippedTiles(m,17.204,32.146,1.248,0x955e47,edge))
  })
  for(const [x,z,w,d,n,h] of [[19.588,-16.441,62.083,13.444,17,11.28],[34.022,-27.319,16.242,8.707,4,11.759]]){
    m.at(x,0,z,0,()=>{
      m.box(0,0,0,w,h,d,wall,Skin.render,.79)
      parapet(m,w,d,h+.569,pier)
      m.at(0,0,-d/2,Math.PI,()=>line(n,w-w/n,u=>officeWindow(m,u,7.49,1.75,2.014,2)))
      for(const s of sides)m.at(s*w/2,0,0,s*Math.PI/2,()=>line(3,d-3.3,u=>officeWindow(m,u,7.49,1.45,2.014,2)))
    })
  }
}

export function mountainLodge(m:Model){
  m.at(lodge.x,lodgeBase,lodge.z,lodge.yaw,()=>{
    front(m)
    outbuildings(m)
    entranceCourt(m)
  })
}
