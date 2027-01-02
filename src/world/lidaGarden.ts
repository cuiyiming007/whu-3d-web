import { Model, Skin } from './mesh.ts'
import { hedge, line, sides } from './details.ts'
import { shade, random, type V2 } from './math.ts'
import { spray } from './planting.ts'
import { protectionTablet } from './protectionTablet.ts'
import { bench, edge, foot, guardX, gardenBeds, gardenStairs, gardenWall, lower,
  run, steps, stairHalf, tablet, upper, yardFront, yardLeft, yardRight } from './lidaPlan.ts'
import { readingMemorial } from './lidaMemorial.ts'

const cill=0xd3c8b6,lime=0xebe5d6,stone=0xb3b0a9,granite=0xc2bbb2
export function stoneSteps(m:Model,x:number,y:number,z:number,w:number,rise:number,run:number,count:number){
  const b=run/count,h=rise/count
  for(let j=0;j<count;j++){
    const top=y+(count-j)*h,f=z+(j+1)*b
    m.platform(x,y-.094,f-b/2,w,top-y+.094,b+.002,stone,Skin.granite,granite,Skin.granite)
    m.box(x,top-.038,f-.016,w,.042,.072,0xe0dcd5,Skin.granite)
    m.detail(()=>{
      for(const s of sides){
        const u=x+s*w/6
        m.wall(u,top-h,f+.004,.013,h-.022,0x807e78)
        m.slab(u,top+.006,f-b/2,.013,b,0x807e78)
      }
    })
  }
}

function walls(m:Model){
  const h=2.317
  const wall=(l:number,r:number,y:number)=>{
    const x=(l+r)/2
    m.box(x,y-1.279,0,r-l,h+1.279,.226,cill,Skin.render,.73,true)
    m.box(x,y+h-.039,0,r-l+.079,.097,.345,lime)
    line(Math.max(1,Math.floor((r-l)/5.313)),r-l-1.945,t=>
      m.box(x+t,y-.239,0,.292,h+.221,.423,0xd7cdbd,Skin.render))
  }
  for(const x of [yardLeft+.107,yardRight-.107])m.at(x,0,0,-Math.PI/2,()=>{
    wall(-9.297,foot,upper)
    wall(foot,yardFront,lower)
  })
  m.at(0,0,-9.256,0,()=>wall(yardLeft,yardRight,upper))
  m.at(0,0,yardFront-.116,0,()=>{
    for(const [a,b] of gardenWall)wall(a,b,lower)
    for(const x of gardenStairs)for(const s of sides){
      const u=x+s*1.874
      m.box(u,lower-.09,0,.424,2.659,.493,lime,Skin.render)
      m.box(u,lower+2.506,0,.526,.141,.619,cill)
    }
    const x=gardenStairs[0]+3.36
    m.at(x,lower+1.558,.156,0,()=>{
      m.box(0,-.261,0,.749,.553,.046,0xb58946,Skin.metal)
      m.box(.862,-.261,0,.817,.553,.046,0x947557,Skin.metal)
      m.label(0,.055,.029,.588,.169,'李达故居','#4e3421','transparent')
      m.label(.862,.022,.029,.691,.276,'全国重点文物保护单位\n武汉大学早期建筑\n李　达　故　居','#2c2825','transparent')
    })
  })
}

// Eleven risers in the west stair, three slabs across each tread. The
// nested flight at the other end is an estimate under the tree canopy.
function court(m:Model){
  const w=yardRight-yardLeft,x=(yardRight+yardLeft)*.5
  m.platform(x,lower-1.021,(yardFront-9.266)/2,w,1.021,yardFront+9.266,0x9f947f,Skin.render,0x8b9a59,Skin.lawn)
  function deck(l:number,r:number,b:number,f:number){
    m.platform((l+r)/2,lower-.29,(b+f)/2,r-l,upper-lower+.29,f-b,
      0x9e978c,Skin.ashlar,0xc7c2b9,Skin.terrazzo,.86)
  }
  deck(yardLeft+.104,yardRight-.104,-9.22,edge)
  for(const [l,r] of gardenBeds){
    const w=r-l,x=(l+r)/2
    deck(l,r,edge,foot)
    m.box(x,upper-.108,foot-.117,w+.084,.144,.296,0xa7a297,Skin.granite)
    m.box(x,upper+.022,foot-.112,w+.144,.053,.371,plank,Skin.granite)
    for(const u of [l,r]){
      m.box(u,upper-.183,edge+run/2,.142,.218,run+.011,stone,Skin.granite)
      m.box(u,upper+.018,edge+run/2,.188,.048,run+.139,plank,Skin.granite)
    }
  }
  for(const x of gardenStairs){
    stoneSteps(m,x,lower,edge,2*stairHalf,upper-lower,run,steps)
    m.slab(x,lower+.028,(yardFront+foot)/2,5.259,yardFront-foot,0xc1b9ac,Skin.render)
  }
  // The low service path returns under the shrubs, then widens into a
  // round-ended pad beneath the trees.
  m.slab(3.781,lower+.043,19.116,32.897,1.112,0xbdb5a2,Skin.paving)
  m.column(4.396,lower+.014,19.116,2.452,.039,0xc0bdb4,30,2.452,Skin.terrazzo)
  for(const s of sides)m.slab(s*3.377+4.396,lower+.048,19.116,2.083,1.085,0xbdb6a5,Skin.terrazzo)
  m.box(5.15,lower-.6,foot+.639,24.303,1.174,1.312,0xa19e89,Skin.washed)
  m.slab(5.15,lower+.586,foot+.64,24.03,.986,0x78664f)
  for(const s of sides){
    m.box(5.15,lower+.569,foot+.664+s*.584,24.307,.054,.117,plank,Skin.granite)
    const z=19.116
    const at=(i:number,r:number):V2=>[4.396+r*Math.cos(i*Math.PI/24),z+s*r*Math.sin(i*Math.PI/24)]
    for(let j=2;j<=21;j++){
      const a=at(j,2.53),b=at(j+1,2.53),c=at(j+1,2.436),d=at(j,2.436)
      m.polygon([a,b,c,d],lower+.065,cill)
    }
    for(const [l,r] of [[-8.923,2.011],[6.781,18.045]])
      m.slab((l+r)/2,lower+.053,z+.597*s,r-l,.097,cill)
  }
  for(const x of [-8.934,18.071])m.box(x,lower-.037,(foot+yardFront)/2,.123,.153,yardFront-foot,plank,Skin.render)
}

const plank=0xc9c1b3
// Two strips of grass flank the steps of the former guard room. A
// rounded corner on either side leaves the end of the walk open.
function lawns(m:Model){
  const rand=random(1685)
  for(const s of sides){
    const pt=(u:number,v:number):V2=>[guardX+u*s,v]
    const outline=[pt(.782,4.69),pt(.782,7.431)]
    for(let j=1;j<=8;j++){
      const t=j*Math.PI/16
      outline.push(pt(1.568-.786*Math.cos(t),7.431+.786*Math.sin(t)))
    }
    outline.push(pt(4.257,8.217),pt(4.257,4.69))
    m.polygon(outline,upper+.056,0x82994e,Skin.lawn)
    m.detail(()=>{
      for(const [i,a] of outline.entries()){
        const b=outline[(i+1)%outline.length]
        const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.119)
        const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
        m.at(a[0],upper,a[1],yaw,()=>{
          const d=Math.hypot(b[0]-a[0],b[1]-a[1])
          m.box(d/2,0,0,d+.019,.115,.068,0xc4b5a3,Skin.washed)
          // The restored edging still turns in a quarter circle below
          // the clipped hedge. Follow the arc, keeping the path clear.
          m.box(d/2,.11,-s*.286,d+.041,.408,.419,0x466032,Skin.foliage,.69,true)
          const plants=Math.ceil(d/.264)
          for(let j=0;j<plants;j++){
            const x=(j+.5)*d/plants
            const t=.862+rand()*.213
            m.ellipsoid(x,.461,-s*.302,.301,.241*t,.309,shade(0x56753a,t),7,4,false,Skin.foliage)
          }
          for(let j=0;j<n;j++){
            const x=d*(j+.19+rand()*.52)/n
            for(let k=0;k<7;k++){
              const z=-s*(.029+rand()*.523),rise=.321*Math.sin(Math.abs(z)*5.259)
              const col=shade(k%3===0?0x799243:0x587f35,.743+.415*rand())
              spray(m,[x,.107+rand()*.27,z*.542],.082,.095,col,rand)
              spray(m,[x,.32+rand()*.152+rise*.809,z],.098,.091,col,rand)
            }
          }
        })
      }
    })
  }
}

function planting(m:Model){
  m.slab(-12.818,upper+.014,-4.928,7.682,7.184,0x94a563,Skin.lawn)
  hedge(m,-12.926,-1.575,5.212,.792,.552,upper)
  hedge(m,-9.413,-3.77,.817,3.357,.643,upper)
  hedge(m,-11.172,-5.932,4.955,.81,.596,upper)
  m.slab(-10.002,upper+.016,-1.792,.621,1.296,0xb39a75,Skin.paving)
  for(const [x,z,w,d] of [[-16.729,3.718,2.42,2.681],[-16.632,-2.927,2.52,2.08]]){
    m.box(x,upper,z,w,.105,d,cill,Skin.granite)
    m.slab(x,upper+.108,z,w-.188,d-.181,0x806346)
  }
  lawns(m)
  // Under the terrace wall, a raised trough of pointed leaves overlooks
  // the much lower line of small plants around the circular gravel pad.
  m.detail(()=>{
    const rand=random(781)
    for(let j=0;j<133;j++){
      const x=-6.669+23.745*(j+rand()*.386)/133,z=foot+.429+rand()*.427,y=lower+.581
      const h=.429+rand()*.381
      for(let k=0;k<8;k++){
        const t=rand()*6.283,c=Math.cos(t),s=Math.sin(t),d=.159+rand()*.255
        const u=x+d*c,v=z+d*s
        m.tri([x-.071*s,y,z+.071*c],[x+.071*s,y,z-.071*c],[u,y+h*(.58+.48*rand()),v],
          shade(0x34532d,.797+.58*rand()),Skin.foliage)
        spray(m,[x+.5*c*d,y+h*.46,z+.5*s*d],.127,.241,0x496931,rand)
      }
    }
    for(const s of sides)line(144,25.926,t=>{
      const x=4.396+t,d=Math.max(.697,Math.sqrt(Math.max(0,2.66**2-t*t)))
      const z=19.116+s*(d+.085*rand())
      const h=.103+rand()*.121
      for(let k=0;k<6;k++)spray(m,[x,lower+.075+rand()*h,z],.097,h*.681,0x5c7436,rand)
    })
  })
}

function table(m:Model){
  m.at(9.513,upper,8.912,0,()=>{
    m.column(0,0,0,.298,.139,stone,12,.187)
    m.column(0,.121,0,.186,.531,stone,12,.145,Skin.granite)
    m.column(0,.641,0,.633,.108,plank,20,.633,Skin.granite)
    for(const [x,z] of [[0,.951],[0,-.951],[-.924,0],[.924,0]]){
      m.column(x,0,z,.196,.347,stone,12,.169,Skin.granite)
      m.column(x,.336,z,.227,.089,cill,14,.227,Skin.granite)
    }
  })
}

export function garden(m:Model){
  court(m)
  walls(m)
  planting(m)
  table(m)
  m.at(bench[0],upper,bench[1],0,()=>readingMemorial(m))
  m.at(tablet[0],upper,tablet[1],Math.PI*.5,()=>protectionTablet(m,'lida'))
}
