import { Model,Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { line,sides } from './details.ts'
import { wing,back,front } from './songyuanLabsPlan.ts'

// From the north the two outer decks are almost entirely behind
// the clay tiles of No. 8. Only the upper gallery and cowls show.
const white=0xe2ded3,edge=0xc7c5be,trim=0xafb5b7,sheet=0xc1b6a6
const shadow=0x373d41,glass=0x455562,slate=0x5c6871
const floor=28.204,canopy=31.697,tall=35.268

function apron(m:Model,w:number,d:number,rise:number,run:number){
  const a=w/2,b=d/2
  const slope=(u:number,v:number)=>{
    const p:V3=[-u,0,v],q:V3=[u,0,v],r:V3=[u-run,rise,v-run],s:V3=[-u+run,rise,v-run]
    m.quad(p,q,r,s,sheet,Skin.standingSeam,u*2,Math.hypot(run,rise),.884)
    m.beam(p,s,.093,trim,5)
    m.box(0,-.111,v,2*u,.186,.181,edge,Skin.washed)
    m.box(0,rise-.044,v-run,2*(u-run)+.121,.131,.194,white,Skin.metal)
  }
  for(const s of sides){
    m.at(0,0,0,s>0?0:Math.PI,()=>slope(a,b))
    m.at(0,0,0,s*Math.PI/2,()=>slope(b,a))
  }
}

// No solid cap on top of the frame. Like the original, the raised
// rectangle is carried by posts which are set in from the metal skirt.
function lantern(m:Model){
  const h=canopy-floor,z=.874,d=11.382
  m.at(-.103,floor,(2*z+d)/2,0,()=>{
    m.box(0,-.236,0,17.876,h+.265,d-1.618,white,Skin.render)
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>{
        m.wall(0,.022,d/2-.798,16.82,h-.142,glass,Skin.glass,15,1)
        line(6,16.781,u=>m.box(u,0,d/2-.724,.279,h,.226,white,Skin.render))
        m.detail(()=>{
          m.box(0,2.368,d/2-.683,16.828,.071,.086,trim)
          line(16,16.677,u=>m.wall(u,.17,d/2-.662,.056,3.131,trim))
          m.box(0,.009,d/2-.68,17.456,.227,.506,edge)
        })
      })
      m.at(0,0,0,s*Math.PI/2,()=>{
        m.wall(0,.234,8.951,8.507,2.864,glass,Skin.glass,8,1)
        line(4,8.328,x=>m.box(x,.227,9.03,.267,2.946,.184,edge))
      })
    }
    m.at(0,h,0,0,()=>apron(m,20.167,d+1.342,1.55,2.427))
    m.box(0,h-.178,0,20.124,.204,d+1.315,edge,Skin.render)
    m.box(0,h-.09,0,15.329,1.595,7.906,edge)
    m.slab(0,h+1.543,0,15.208,7.876,slate,Skin.membrane)
    const y=tall-floor
    for(const s of sides){
      for(const k of sides){
        m.box(s*5.185,h+.706,k*3.629,.381,y-h-.706,.372,white,Skin.render)
        m.beam([s*7.773,h+1.467,k*3.716],[s*5.185,y-.09,k*3.629],.206,white,4)
      }
      m.box(0,y-.349,s*3.629,10.755,.422,.411,white)
      m.box(s*5.185,y-.35,0,.394,.421,7.396,white)
    }
  })
}

function vents(m:Model){
  for(const s of sides){
    const h=30.195
    m.at(s*20.631,h,-.573,0,()=>{
      m.box(0,-2.51,0,4.635,2.52,7.873,white,Skin.render)
      m.wall(0,-1.706,3.971,1.394,1.317,shadow,Skin.glass,2,1)
      m.wall(.719,-1.776,-3.965,1.611,1.31,shadow,Skin.glass,2,1)
      apron(m,6.08,9.608,1.649,1.913)
      m.box(0,.028,0,2.176,1.459,5.824,shadow,Skin.louver)
      if(s>0){
        m.box(0,1.404,.828,2.21,1.509,2.847,0x795747,Skin.weathered)
        m.box(0,2.818,.828,2.368,.208,3.016,0x655048)
        m.detail(()=>line(4,1.619,x=>m.wall(x,1.876,-.609,.294,.943,0x342821)))
      }
    })
  }
}

export function farmRoof(m:Model){
  const z=(back+front)/2,d=front-back
  m.at(0,floor-.014,z,0,()=>apron(m,2*wing+1.875,d+1.857,1.133,1.987))
  m.slab(0,floor,z,2*wing-.179,d-.121,slate,Skin.membrane)
  m.box(0,floor-.32,back+3.211,36.771,.982,5.03,edge,Skin.sheet)
  for(const s of sides){
    // The glazed strips pass behind the short roof vents.
    m.at(s*14.635,floor,6.322,0,()=>{
      m.box(0,0,0,11.928,2.692,5.317,white,Skin.render)
      for(const k of sides)m.at(0,0,0,k>0?0:Math.PI,()=>{
        m.wall(0,.179,2.673,11.927,2.451,0x546877,Skin.glass,12,1)
        line(4,11.717,x=>m.box(x,0,2.731,.261,2.811,.178,white))
        m.quad([-6.119,2.697,3.397],[6.119,2.697,3.397],[6.119,3.627,0],[-6.119,3.627,0],
          0x749ec7,Skin.sheet,12.238,3.539)
        m.detail(()=>line(17,12.19,x=>m.beam([x,2.673,3.398],[x,3.636,0],.037,0xabc4cf,5)))
      })
    })
  }
  vents(m)
  lantern(m)
}
