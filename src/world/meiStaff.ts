import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { tileApron } from './campusEaves.ts'
import { type V3 } from './math.ts'
import { staff, shades, shadeDepth, staffPosts } from './meiDiningPlan.ts'

const bone=0xd8d5ca,iron=0x373e43,stone=0xada79d,brass=0xd4a230

// The plum blossom occurs twice, once in gold beside the name, once
// recessed into the brick pier to the left of the entrance.
function plum(m:Model,x:number,y:number,z:number,r:number,col:number){
  const p=(a:number):V3=>{
    const t=r*(.922+.078*Math.cos(5*a))
    return [x+t*Math.sin(a),y+t*Math.cos(a),z]
  }
  for(let i=0;i<30;i++)m.beam(p(i*Math.PI/15),p((i+1)*Math.PI/15),.032,col,4)
  m.box(x,y-.043,z,.084,.084,.061,col)
}

function screen(m:Model){
  for(let i=0;i<12;i++)m.box(0,4.148+i*.119,.292,14.827,.048,.079,0x525a60,Skin.metal)
  line(8,13.784,x=>m.box(x,3.999,.211,.071,1.513,.092,iron))
  m.label(.012,4.838,.485,5.479,.962,'梅园教工食堂','#fff9eb','transparent')
  // The frame stands in front of the flat roof. The dark bars between
  // letters remain visible all the way down to the upper row of tiles.
  m.detail(()=>{
    plum(m,-3.211,4.847,.427,.452,brass)
    plum(m,-7.986,3.629,2.637,.398,iron)
    for(const s of sides){
      const branch:V3[]=[[3.074*s,4.46,.363],[4.705*s,4.905,.369],[5.636*s,4.944,.369],[7.246*s,4.607,.373]]
      for(let i=1;i<branch.length;i++)m.beam(branch[i-1],branch[i],.044,iron,5,.022)
      for(const [u,h,r] of [[4.387,5.087,.081],[4.725,4.918,.139],[5.638,4.919,.128],
        [5.951,5.279,.081],[6.532,4.769,.182],[6.932,4.864,.092]]){
        m.beam([u*s,4.827,.373],[u*s,h,.424],.023,iron,4)
        for(let j=0;j<5;j++){
          const a=j*2*Math.PI/5,x=(u+r*.582*Math.cos(a))*s,y=h+r*.582*Math.sin(a)
          m.beam([x,y,.398],[x,y,.451],r*.461,0xecaaba,6)
          m.box(x,y-r*.332,.452,r*.58,r*.668,.01,0xf0bbcb)
        }
        m.box(s*u,h-.028,.455,.043,.056,.015,0xf5d3a6)
      }
    }
    m.box(2.841,4.846,.419,.128,.177,.054,0xa93234)
  })
}

function umbrella(m:Model,x:number){
  m.at(x,0,shadeDepth,0,()=>{
    m.column(0,.008,0,.232,.108,0x615855,8)
    m.column(0,.103,0,.033,2.323,iron,6)
    // A gap separates the two peaks of each fabric parasol.
    m.column(0,2.036,0,1.068,.233,0xe7cfc2,8,.338)
    m.column(0,2.313,0,.332,.116,0xe1c7bb,8,.014)
    m.detail(()=>{
      m.column(0,2.008,0,1.068,.028,0xa67463,8)
      for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/4
        m.beam([0,2.179,0],[1.059*Math.sin(a),2.013,1.059*Math.cos(a)],.014,0x7d544b,4)
      }
      m.column(0,.704,0,.422,.051,0x895b48,10)
      for(const s of sides){
        m.column(0,.073,s*.616,.061,.378,iron,5)
        m.column(0,.421,s*.616,.185,.053,0xa1785a,7)
      }
    })
  })
}

export function staffEntrance(m:Model){
  m.at(staff.x,0,staff.z,staff.yaw,()=>{
    m.slab(0,.006,4.869,15.472,9.711,0xb99482,Skin.brick)
    line(5,13.811,x=>m.slab(x,.009,4.869,.085,9.709,stone))
    for(const x of [-6.313,2.493])m.slab(x,.01,4.869,.074,9.705,stone)
    m.box(0,2.713,1.016,15.451,.174,2.078,bone,Skin.render)
    m.at(0,3.083,1.969,0,()=>tileApron(m,15.064,1.78,1.013,0x6e7778,stone,.31,.111))
    m.box(-7.996,-1,1.177,1.094,5.872,2.852,0x958f86,Skin.repointed)
    m.box(-7.996,4.814,1.177,1.173,.159,2.967,stone,Skin.granite)
    m.box(7.708,-1,1.121,.764,6.182,2.842,bone,Skin.render)
    m.box(7.611,5.143,1.251,1.401,.152,3.161,stone,Skin.granite)
    for(const [j,x] of staffPosts.entries()){
      m.box(x,0,.756,.242,2.718,.377,bone,Skin.render)
      if(j===0)continue
      const l=staffPosts[j-1],w=x-l-.228
      m.wall((l+x)/2,.043,.021,w,2.394,0x4c5856,Skin.glass,2,1,.694)
      m.box((l+x)/2,2.383,.064,w,.338,.147,0xb8b6ae,Skin.render)
    }
    m.box(-5.668,.048,.096,1.933,2.361,.137,iron,Skin.metal)
    for(const s of sides){
      m.wall(-5.668+s*.461,.098,.171,.864,1.932,0x3e4948,Skin.glass,1,1)
      m.wall(-5.668+s*.461,2.093,.17,.864,.271,0x414e51,Skin.glass)
      m.box(-5.668+s*.109,.968,.195,.028,.483,.064,stone,Skin.metal)
    }
    screen(m)
    for(const x of shades)umbrella(m,x)
  })
}
