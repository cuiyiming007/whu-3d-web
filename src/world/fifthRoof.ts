import { type Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { parapet } from './campusFittings.ts'
import { roof } from './fifthWings.ts'

const tile=Skin.ceramic,white=0xe9e8df,metal=0xa9a79d,seal=0x484744
const hall=25.253

// The narrow dark patches in the overhead view sit flat on the cement.
// They wander across the grid, unlike the cables hanging from the walls.
function sealant(m:Model,base:number,route:V2[],width=.274) {
  const edges=route.map(([x,z],i)=>{
    const [u,v]=route[Math.max(0,i-1)],[a,b]=route[Math.min(i+1,route.length-1)]
    const w=width*(.873+.221*Math.sin(i*2.683+x))/Math.hypot(a-u,b-v)
    return (s:number):V3=>[x+(b-v)*w*s,base+.044,z-(a-u)*w*s]
  })
  for(let j=1;j<edges.length;j++){
    const p=edges[j-1],q=edges[j]
    m.quad(p(-1),q(-1),q(1),p(1),0x84716b,Skin.weathered)
  }
}

// The rear wing of the hall is a tall, narrow screen. It is separated
// from the small tank platform on the left and the stair door on the right.
function centralRoof(m:Model){
  m.box(0,roof,-.491,24.784,hall-roof,21.175,white,tile)
  m.at(0,0,-.619,0,()=>parapet(m,24.794,20.981,26.627,white,1.374))
  m.slab(0,hall+.031,-.368,24.338,20.207,0xbebbb6,Skin.render)
  m.box(0,hall,-9.931,13.117,3.002,.895,white,tile)
  m.box(0,28.186,-9.919,11.876,.387,.926,white,tile)
  m.box(0,hall,-9.454,13.149,.471,.072,seal)
  m.box(-9.431,hall+.684,-.384,5.221,2.081,2.818,white,tile)
  for(const s of sides){
    m.box(-9.427+2.342*s,hall,.093,.507,.737,1.869,white,tile)
    m.box(-9.427+2.342*s,hall,.198,.544,.247,1.699,seal)
  }
  m.box(-9.413,27.985,-.373,5.299,.172,2.901,metal,Skin.granite)
  m.slab(-9.413,28.162,-.373,5.026,2.644,0x85817b,Skin.render)
  for(const x of [-10.892,-9.751]){
    m.box(x,28.128,-1.14,.699,.354,.747,metal)
    m.box(x,28.477,-1.14,.664,.032,.736,0x726f68)
  }
  const x=7.861,z=-1.901
  m.box(x,hall,z,2.476,2.043,5.698,white,tile)
  m.box(x,hall+.032,z,2.498,.329,5.735,seal)
  m.at(x,0,z,0,()=>parapet(m,2.559,5.791,27.548,seal,.248))
  m.wall(x-.384,hall+.043,.994,.741,1.722,0x382d25)
  m.box(x-.383,26.992,1.081,.924,.082,.331,white)
  m.box(x+.428,hall+.798,1.016,.333,.382,.163,metal,Skin.louver)
  for(const s of sides){
    m.box(s*7.017,hall,8.01,.284,2.916,4.084,white,tile)
    m.box(s*6.553,hall,6.509,.344,2.782,5.512,white,tile)
    m.box(s*6.346,hall,8.619,.418,2.662,2.639,white,tile)
    m.box(9.881*s,hall,-9.878,2.821,1.861,.773,white,tile)
    m.box(8.116*s,hall,-9.42,.768,1.112,.794,metal)
    m.wall(8.116*s,hall+.594,-9.014,.518,.438,0x5a584e,Skin.louver)
  }
  for(const [u,v,h] of [[11.474,-5.617,3.953],[11.195,-8.792,2.691],[10.921,1.474,2.449]]){
    m.column(u,hall,v,.101,h,white,9)
    m.column(u,hall+h-.104,v,.122,.113,metal,9)
  }
  m.detail(()=>{
    // Conduits drape from the higher anchor points on the rear wall.
    for(let i=0;i<6;i++){
      const p=(j:number):V3=>{
        const t=j/16
        return [t*20-10,27.235+.087*i-4*t*(1-t)*(1.716+.531*Math.sin(i*3.893)), -9.162+i*.13]
      }
      for(let j=0;j<16;j++)m.beam(p(j),p(j+1),.031,i%3?0x393936:0x8f8476,5)
    }
    m.beam([-11.236,27.012,-4.266],[-5.362,26.118,5.631],.018,seal,4)
    m.beam([-5.01,28.733,9.521],[11.26,28.152,-5.463],.021,seal,4)
    for(const z of [-5.078,3.35])m.slab(0,hall+.04,z,23.781,.034,0x837e78)
    sealant(m,hall,[[-6.249,-.128],[-5.128,-1.403],[-4.288,-1.651],[-3.841,-1.248]],.364)
    sealant(m,hall,[[-1.337,-3.522],[-.825,-2.372],[-.341,-1.916],[-1.093,-1.074],[-.89,-.239]],.418)
    sealant(m,hall,[[1.167,.269],[2.834,-.318],[3.782,-1.512],[4.456,-1.116],[4.174,.001],[5.407,1.467]],.377)
  })
}

// Two corrugated covers, at right angles to the west wall. The dark
// shafts continue below the lighter parapets along the open side.
function westCourt(m:Model){
  m.box(-45.965,roof,-4.872,3.386,3.118,9.366,0xc4b295,tile)
  m.slab(-45.965,25.284,-4.872,3.513,9.454,0x857c70,Skin.membrane)
  m.box(-47.779,roof,-4.902,.226,3.413,9.426,white,tile)
  for(const [i,[x,z,w,d]] of [[-50.311,-.937,5.423,2.774],[-48.454,5.18,4.563,3.452]].entries()){
    m.box(x,roof,z,w-.264,2.486,d-.322,white,tile)
    m.box(x,24.636,z,w,.113,d,i?0xb8b4af:0x8d8278,Skin.sheet)
    m.detail(()=>{
      const n=Math.round(w/.274)
      for(let k=0;k<n;k++){
        const u=x+w*((k+.5)/n-.5)
        m.box(u,24.744,z,.062,.045,d+.011,i?0xcccbc5:0xa49489,Skin.metal)
      }
    })
  }
  m.wall(-51.629,roof+.034,.364,1.044,2.076,0x372e2c)
  m.box(-51.629,24.251,.403,1.147,.137,.401,metal)
  m.column(-46.224,roof,-1.733,.112,6.135,white,10)
  m.column(-46.224,roof+6.132,-1.733,.126,.093,seal,9)
  m.box(-45.48,roof,-8.002,.499,5.341,.729,white,tile)
  m.box(-45.48,27.461,-8.002,.491,.03,.724,seal)
}

function endCourt(m:Model,s:number) {
  const x=48.264*s
  m.box(x,roof,-10.636,10.2,2.812,.465,white,tile)
  m.box(x,roof,9.96,10.13,2.603,.337,white,tile)
  for(const k of sides){
    m.box(x+4.796*k,roof,-.328,.464,2.614,20.738,white,tile)
    m.box(x+k*2.891,24.819,-10.639,.739,.932,.562,white,tile)
    m.box(x+4.357*k,roof+.071,-.274,.522,.482,19.996,seal,Skin.membrane)
  }
  m.box(x,24.879,-10.638,5.451,.302,.52,white,tile)
  m.box(x-4.166*s,roof,5.937,1.711,1.708,1.907,0xc7c5b0,tile)
  if(s<0)return westCourt(m)
  // The empty eastern well has a stepped inner corner and black skirting.
  m.box(x+3.907,roof,-8.192,1.467,2.821,4.611,white,tile)
  m.box(x+4.217,roof,-5.868,.932,2.628,.686,white,tile)
  for(const [u,z,w,d] of [[-1.02,-9.976,7.472,.96],[2.943,-8.073,.563,4.352],
    [3.496,-5.677,1.637,.583],[4.067,.819,.587,12.698],[.196,9.57,8.961,.628]]){
    m.box(x+u,roof+.046,z,w,.493,d,seal,Skin.membrane)
  }
}

function ducts(m:Model) {
  // The two rear shafts show dark vertical recesses in both oblique photos.
  for(const [i,[x,z,height]] of [[-38.371,-5.452,3.687],[-35.052,-7.018,3.811],
      [-37.761,7.674,3.813],[-34.05,8.73,3.826]].entries()){
    m.box(x,roof,z,.784,height,.831,white,tile)
    m.box(x,roof+height,z,.833,.092,.887,0xdedbd3)
    m.slab(x,roof+height+.098,z,.581,.598,0x505451)
    if(i<2){
      m.wall(x,roof+1.656,z+.424,.451,1.816,0x594e3e,Skin.louver)
      m.box(x,roof+1.517,z+.464,.639,.147,.276,metal)
    }
    m.box(x,roof+.04,z,1.024,.136,.897,seal)
  }
  for(const [x,z,h] of [[-37.278,-8.157,4.133],[-36.685,9.355,3.713],[-41.231,-7.839,2.667],
    [-41.134,9.377,2.796],[37.19,-8.112,3.705],[41.129,-8.382,2.844],[41.014,9.34,3.446]]){
    m.column(x,roof,z,.127,h,white,9)
    m.column(x,roof+h-.031,z,.134,.064,metal,9)
    m.column(x,roof+.035,z,.253,.164,seal,8)
  }
}

function classroomRoof(m:Model,s:number){
  const x=s*27.83
  m.slab(x,roof+.029,-.367,30.692,20.452,0xbebbb8,Skin.render)
  m.box(x,roof+.031,-9.937,30.842,.662,.452,seal,Skin.membrane)
  m.slab(x,roof+.042,-9.457,30.757,.587,seal,Skin.membrane)
  m.box(s*42.874,roof+.034,-.131,.411,.354,20.178,seal)
  m.detail(()=>{
    // Short vents stand along the panel joints in the aerial view.
    for(const z of [-7.646,-2.309,1.332,4.984]){
      m.slab(x,roof+.037,z,30.642,.031,0x78766f)
      for(let i=0;i<8;i++){
        const u=s*(14.332+3.839*i)
        if(z< -7&&i%2===0||s<0&&i===6&&z>4)continue
        m.box(u,roof+.032,z,.319,.246,.339,0x78736e,Skin.render)
        m.box(u,roof+.259,z,.321,.045,.361,0xa5a19c)
        m.slab(u,roof+.307,z,.216,.23,0x615f59)
      }
    }
    for(let i=0;i<4;i++)m.slab((14.244+i*7.661)*s,roof+.035,0,.024,19.834,0x797168)
    if(s<0){
      sealant(m,roof,[[-33.747,9.772],[-34.626,7.829],[-34.072,5.663],[-34.461,3.087],[-35.061,.653],[-35.522,-1.751]])
      sealant(m,roof,[[-27.667,9.901],[-29.173,6.957],[-28.311,5.473],[-27.216,4.991],[-27.411,2.181]])
      sealant(m,roof,[[-25.368,7.217],[-24.106,6.814],[-24.298,5.157],[-24.839,3.889],[-24.673,1.06]],.219)
      sealant(m,roof,[[-18.708,9.664],[-18.9,8.376],[-17.667,6.353],[-16.182,4.853],[-16.596,4.105]])
      sealant(m,roof,[[-16.707,.12],[-15.96,-.429],[-14.768,-.118],[-14.274,-.686]],.294)
      m.box(-20.251,roof+.054,4.367,1.179,.134,1.516,0x805046,Skin.patina)
      m.beam([-35.068,22.365,7.792],[-12.377,23.553,-4.491],.037,seal,5)
    }else{
      sealant(m,roof,[[38.433,9.656],[37.176,7.166],[37.451,5.364],[36.185,4.493]])
      sealant(m,roof,[[39.168,9.417],[39.041,6.918],[40.013,5.104],[39.558,3.749]],.381)
      sealant(m,roof,[[33.377,9.194],[33.553,7.012],[32.875,5.194],[32.497,2.823],[33.274,1.716],[32.843,-.638],[32.024,-1.905]])
      sealant(m,roof,[[38.429,-4.753],[37.485,-5.85],[38.167,-7.088],[37.814,-8.053]],.429)
      sealant(m,roof,[[25.513,4.789],[25.139,6.019],[25.837,6.5],[26.256,5.547]],.324)
      m.box(27.577,roof+.038,8.778,1.325,.439,1.159,0x918376,Skin.patina)
    }
    const sag=(i:number):V3=>[(12.417+i*2.568)*s,23.217-.451*Math.sin(i*.783),-9.771+.094*Math.cos(i*2.388)]
    for(let i=0;i<12;i++)m.beam(sag(i),sag(i+1),.038,metal,5)
  })
}

export function fifthRoof(m:Model) {
  centralRoof(m)
  ducts(m)
  for(const s of sides){
    classroomRoof(m,s)
    endCourt(m,s)
  }
}
