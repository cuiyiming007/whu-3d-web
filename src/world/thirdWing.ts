import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { condenser, drain, parapet } from './campusFittings.ts'
import { eastFlights, wingSteps, project } from './thirdPlan.ts'
import { lerp, type V3 } from './math.ts'

const trim=0xd0c4ad,brown=0x9f907d,cream=0xf7efdf,lemon=0xecd084
const grille=0xa39f92
const level=wingSteps.level

function panel(m:Model,w:number,grade=0){
  const h=(x:number)=>grade*x/w
  for(const base of [0,.21,.632,.889]){
    const y=base+.081,b=base===.21?.473:.102,c=base===.21?0xdbc67e:trim
    const p=(s:number,t:number,z:number):V3=>[s*w/2,h(s*w/2)+y+t*b,z]
    for(const z of [-.085,.085])m.quad(p(-1,0,z),p(1,0,z),p(1,1,z),p(-1,1,z),c)
    if(base===.21){
      for(const z of [-.093,.093]){
        const q=(s:number,t:number):V3=>[s*(w/2-.066),h(s*(w/2-.066))+y+.066+t*.341,z]
        m.quad(q(-1,0),q(1,0),q(1,1),q(-1,1),cream)
      }
    }else m.quad(p(-1,1,-.085),p(1,1,-.085),p(1,1,.085),p(-1,1,.085),trim)
  }
}
function rail(m:Model,start:number,end:number,n:number,grade=0){
  const w=(end-start)/n
  for(let i=0;i<=n;i++){
    const x=start+w*i,y=grade*i/n
    m.box(x,y-.061,0,.126,1.112,.167,brown,Skin.washed)
    if(i%2===0||i===n){
      m.box(x,y,0,.217,1.323,.232,trim,Skin.washed)
      m.box(x,y+1.229,0,.243,.078,.248,cream)
    }
    if(i<n)m.at(x+w/2,y+grade/(2*n),0,0,()=>panel(m,w,grade/n))
  }
}

function steps(m:Model){
  const {x,half,back}=wingSteps
  function pad(lo:number,hi:number,h:number){
    const v=(lo+hi)/2
    m.box(x,-.462,v,half*2+.151,h+.34,hi-lo,0x968672,Skin.rubble)
    m.box(x,h-.132,v,half*2+.241,.132,hi-lo+.009,trim,Skin.granite)
  }
  pad(back,eastFlights[1].top,level)
  pad(eastFlights[1].foot,eastFlights[0].top,eastFlights[0].hi)
  for(const f of eastFlights){
    const {foot,top,lo,hi,n}=f,d=(foot-top)/n
    for(let i=0;i<n;i++){
      const z=foot-d*(i+.5),h=lerp(lo,hi,(i+1)/n)
      m.box(x,-.472,z,half*2+.157,h+.417,d+.004,0x94826e,Skin.rubble)
      m.box(x,h-.068,z,half*2+.186,.068,d+.015,0xb6ac9c,Skin.granite)
    }
  }
  m.at(x-half,0,0,-Math.PI/2,()=>{
    m.at(0,level,0,0,()=>rail(m,back,eastFlights[1].top,3))
    m.at(0,eastFlights[0].hi,0,0,()=>rail(m,eastFlights[1].foot,eastFlights[0].top,1))
    for(const {foot,top,lo,hi} of eastFlights){
      m.at(0,hi,0,0,()=>rail(m,top,foot,2,lo-hi))
      m.beam([top,hi-.061,.016],[foot,lo-.061,.016],.128,brown,4)
    }
  })
}

// The flights turn within the stair tower. Pair the framed openings with
// the two different landing heights, facing west across the cedar.
function screen(m:Model) {
  const c=0xeee6d3
  const outline=[[-.646,-.239],[-.289,-.373],[.289,-.373],[.646,-.239],[.646,.239],[.289,.373],[-.289,.373],[-.646,.239]]
  const p=(i:number,r:number,z:number):V3=>[outline[i%8][0]*r,outline[i%8][1]*r,z]
  for(let i=0;i<8;i++){
    m.tri([0,0,.031],p(i,1,.031),p(i+1,1,.031),0x24251f)
    m.quad(p(i,1,.024),p(i,1,.131),p(i+1,1,.131),p(i+1,1,.024),0x928977,Skin.washed)
    m.quad(p(i,1,.131),p(i,.915,.142),p(i+1,.915,.142),p(i+1,1,.131),c)
  }
  m.detail(()=>{
    // Paired rectangles at the ends flank four staggered lines of bricks.
    function bar(x:number,y:number,w:number,h:number) {
      m.box(x,y-h/2,.097,w,h,.067,c)
    }
    for(const s of sides){
      bar(s*.312,0,.041,.712)
      for(const t of sides){
        bar(s*.439,t*.147,.178,.038)
        bar(s*.439,t*.219,.036,.131)
        bar(s*(.439+t*.089),0,.038,.302)
      }
      bar(s*.568,.004,.124,.044)
    }
    for(let j=0;j<4;j++){
      const y=(j-1.5)*.17
      if(j<3)bar(0,y+.085,.624,.036)
      for(const s of sides)bar(s*.148+(j%2?.066:-.066),y,.038,.173)
    }
  })
}

export function stairTower(m:Model){
  // A low link in front of the four-storey wing. The near group has
  // two openings, with a third tucked under the cap nearer the gallery.
  const h=8.477,x=19.622,d=6.413,z=8.891
  m.box(x,-.634,z,2.886,h+.517,d,0xbeb5a4,Skin.washed,.846,true)
  m.at(18.166,0,0,-Math.PI/2,()=>{
    for(const b of [project+.056,10.674])m.box(b,.322,.041,.097,h-.364,.162,cream)
    for(const [u,y] of [[9.645,4.087],[9.645,5.801],[7.179,6.849]]){
      m.at(u,y,0,0,()=>screen(m))
    }
    line(7,6.124,u=>m.wall(8.337,4.269+u,.012,4.574,.019,0x807969))
    m.box(9.688,7.271,.093,1.977,.145,.392,trim,Skin.washed)
    m.box(9.688,7.404,.098,1.995,.056,.402,cream)
    m.wall(11.451,level,.035,1.286,3.126,0x41443c)
    line(11,1.271,u=>m.wall(11.451+u,level,.073,.035,3.122,grille))
    for(let j=0;j<5;j++)m.wall(11.451,level+.081+j*.61,.083,1.283,.051,grille)
    m.box(11.366,6.093,.247,1.488,.146,.826,brown)
  })
  m.at(x,0,z+d/2+.011,0,()=>{
    m.wall(0,4.342,.03,2.296,2.287,0x53616a,Skin.glass,4,3)
  })
  m.box(x,h-.339,z,3.247,.263,d+.412,trim,Skin.washed)
  m.box(x,h-.087,z,3.394,.132,d+.552,cream)
  m.slab(x,h+.061,z,3.091,d+.256,0x938e82,Skin.membrane)
}

function grating(m:Model,x:number,y:number,w:number,h:number) {
  m.wall(x,y,.02,w,h,0x4a5b58,Skin.glass,3,1)
  m.wall(x,y-.075,.067,w+.151,.081,cream)
  m.detail(()=>{
    line(12,h-.051,t=>m.wall(x,y+h/2+t,.085,w,.031,grille))
    for(const s of sides)m.wall(x+s*w*.171,y,.102,.035,h,grille)
  })
}

function doorway(m:Model,x:number,w:number) {
  m.wall(x,level,.026,w,2.47,0x52534b,Skin.glass,3,2)
  m.box(x,level+2.563,.41,w+.688,.128,.96,brown,Skin.washed)
  m.box(x,level+2.543,.41,w+.574,.064,.908,cream)
  m.detail(()=>{
    line(9,w-.041,u=>m.wall(u+x,level,.061,.031,2.461,0x7b8988))
    m.wall(x,level+2.111,.07,w,.081,grille)
  })
}

function pier(m:Model,x:number,w:number,base=level,top=10.157){
  m.box(x,base,.068,w,top-base,.218,0xbdae99,Skin.washed)
  for(let i=0;i<7;i++)if(9.067-i>base&&9.067-i<top)m.wall(x,9.067-i,.184,w,.026,0x8d806c)
}

export function lowWing(m:Model){
  // The yellow classroom has its own lower parapet, set inside the stone
  // platform. The open rail continues around its southwest corner.
  m.box(31.791,-2.027,15.907,27.137,4.653,15.741,0xa79886,Skin.rubble,.712,true)
  m.box(31.75,2.599,15.91,27.218,.341,15.872,trim,Skin.washed)
  m.box(32.54,level-.046,15.975,23.38,7.355,12.744,lemon,Skin.render,.902)
  m.box(32.565,10.155,15.957,24.936,.544,14.21,cream,Skin.washed)
  m.box(32.565,10.669,15.957,25.123,.084,14.402,0xa39988)
  m.at(32.565,0,15.957,0,()=>parapet(m,24.69,14.092,11.313,0xcac4b7))
  m.at(20.85,0,0,-Math.PI/2,()=>{
    for(const z of [12.866,17.421,19.848])for(const y of [5.52,8.126])grating(m,z,y,1.561,1.364)
    for(const z of [14.821,21.534])doorway(m,z,.984)
    for(const [z,w] of [[14.02,.733],[15.728,.939],[18.638,.898],[20.895,.546],[22.167,.396]])
      pier(m,z,w,z<16||z>20.812?5.449:level)
    for(const z of [14.08,15.654,20.813,22.218])pier(m,z,.504,level,5.449)
    condenser(m,18.641,5.819)
  })
  for(const s of sides){
    m.at(32.54,0,15.975+s*6.373,s<0?Math.PI:0,()=>{
      for(let i=0;i<7;i++){
        const u=3.358*(i-3)
        for(const y of [5.463,8.144])grating(m,u,y,2.228,1.393)
        pier(m,u-1.647,.901)
        if(i===3||i===5)condenser(m,u,4.133)
      }
      pier(m,11.29,.81)
      doorway(m,-9.804,2.12)
      drain(m,-11.195,10.102,0xe9dfcc)
    })
  }
  m.at(44.23,0,15.975,Math.PI/2,()=>{
    for(const z of [-4.86,-1.62,1.62,4.86])for(const y of [5.463,8.144])grating(m,z,y,2.213,1.415)
    for(let i=-2;i<=2;i++)pier(m,i*3.042,.817)
  })
  m.at(18.231,level,0,-Math.PI/2,()=>rail(m,12.258,23.754,9))
  m.at(0,level,23.732,0,()=>rail(m,18.21,45.254,20))
  m.at(45.246,level,15.92,Math.PI/2,()=>rail(m,-7.672,7.811,11))
  steps(m)
}
