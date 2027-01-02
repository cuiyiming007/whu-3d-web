import { exhibit, visitorDesk } from './lidaGallery.ts'
import { doorPlate } from './lidaPlate.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { panelDoor } from './villaMasonry.ts'
import { houseRoof, air, sash, windows, lime, plinth, red, oxblood, glass, shade } from './lidaDetails.ts'
import { lida, left, right, recess, east, bay, half, westJamb, eastJamb, front,
  porch, porchTop, porchRise, porchRun, post, upper, guardX, gateX } from './lidaPlan.ts'
import { garden, stoneSteps } from './lidaGarden.ts'
import type { V3 } from './math.ts'

const floor=upper+porchRise

// The gable projects in front of both the lower east eave and the
// open porch. There are no windows in the west end wall.
function walls(m:Model){
  const wall=(l:number,r:number,b:number,f:number,h:number,light?:[number,number,number,number])=>{
    const x=(l+r)*.5,z=(b+f)*.5
    if(light)windows(m,l,r,b,f,-.28,h,[light])
    else m.box(x,-.28,z,r-l,h+.28,f-b,lime,Skin.render,.84,true)
    m.box(x,-.348,z,r-l+.032,1.044,f-b+.032,plinth,Skin.render,.82,true)
    m.box(x,.677,z,r-l+.051,.021,f-b+.051,0xc8b9ac)
  }
  const z=(porchTop-.12)*.5
  const entry=porch-.066
  wall(left,entry-.572,-.12,recess,4.369,[-6.07,2.203,1.521,2.068])
  wall(entry+.572,right-.354,-.12,recess,4.369)
  m.box(entry,-.337,.369,1.147,4.706,1.163,lime,Skin.render)
  m.box(entry,3.551,3.031,1.148,.819,4.313,lime,Skin.render)
  wall(left,left+.489,recess-.026,porchTop,4.426)
  wall(eastJamb,right-.354,recess-.072,east,4.369,[5.607,2.288,1.534,2.062])
  wall(westJamb,eastJamb,3.203,front,4.434,[bay,2.039,1.534,2.062])
  m.at((left+right)*.5,0,z,0,()=>houseRoof(m,right-left,porchTop+.12,4.639,2.014,.613,0,0,false,'west'))
  m.at(bay,0,(front+4.143)*.5,-Math.PI/2,()=>houseRoof(m,front-4.143,half*2,4.513,2.037,.612,0,0,true,'front'))
  air(m,bay,front)
  air(m,5.607,east)
  // The east end is visible behind the open porch of the guardhouse.
  // The two narrow lights belong to the gable. The solid shutters are
  // on the return of the projecting front room, one bay farther south.
  m.at(right,0,0,Math.PI/2,()=>{
    windows(m,-east,.12,-.357,0,-.28,4.369,[[-5.084,1.078,1.438,2.082,2],[-1.694,.887,1.476,2.053,2]])
    m.box((.12-east)/2,-.348,-.177,east+.153,1.044,.386,plinth,Skin.render,.82,true)
    m.box((.12-east)/2,.677,-.177,east+.171,.021,.405,0xc8b9ac)
    for(const u of [-5.084,-1.694])air(m,u,0)
  })
  m.at(eastJamb,0,7.573,Math.PI/2,()=>{
    m.wall(0,1.468,.032,.931,2.032,shade)
    for(const y of [1.493,2.982])m.wall(0,y,.059,.886,y>2?.478:1.469,oxblood,Skin.louver)
    m.box(0,1.366,.075,1.168,.106,.273,plinth)
    air(m,0,0)
  })
  m.detail(()=>{
    // A small dome camera under the white soffit of the front room.
    m.box(westJamb+.158,3.928,front+.035,.121,.221,.105,plinth)
    m.column(westJamb+.158,3.971,front+.158,.118,.105,0xe4d9cc,10)
    m.ellipsoid(westJamb+.158,3.96,front+.158,.102,.084,.102,0x383634,10,5)
    m.column(right+.052,.148,4.253,.041,4.218,0x6b6060,9)
    for(const y of [.28,1.738,3.643])m.column(right+.052,y,4.253,.05,.04,shade,9)
    m.column(3.087,.196,6.731,.041,4.227,oxblood,6)
    // White ceiling continues from the porch to the corner below the verge.
    m.box(-5.142,4.297,6.278,6.327,.107,2.441,0xe5dccf)
    m.column(-4.53,4.269,6.242,.166,.049,0xd6c7b3,18)
  })
}

function gallery(m:Model){
  const w=westJamb-left,d=porchTop-recess
  m.box(left+w/2,-.174,recess+d/2,w,floor+.174,d,plinth,Skin.render)
  m.box(left+w/2,floor-.024,recess+d/2,w,.03,d,0xc4b6a6,Skin.terrazzo)
  m.box(left+w/2,4.006,porchTop-.195,w,.376,.399,0xdfd4c4,Skin.render)
  m.box(post-.249,floor,porchTop-.19,.498,3.757,.386,lime,Skin.render)
  const low=post-left-.418
  m.box(post-low/2,.529,porchTop-.191,low,1.006,.373,lime,Skin.render)
  m.box(post-low/2,1.531,porchTop-.178,low+.037,.082,.464,plinth,Skin.granite)
  m.box((left+post)*.5,.671,porchTop-.174,post-left,.038,.413,0xcbbdac)
  air(m,-5.951,porchTop)
  stoneSteps(m,porch,upper,porchTop,1.714,porchRise*.75,porchRun,3)
  m.box(porch,floor-porchRise*.25,porchTop-.018,1.726,porchRise*.25,.044,0xbaafa2,Skin.granite)
  m.box(post-.103,upper,porchTop+.468,.213,porchRise,.943,plinth,Skin.render)
  m.box(post-.107,floor-.049,porchTop+.471,.258,.061,.969,0xbbb1a4,Skin.granite)
  const x=porch-.066
  // The entrance looks through a smaller arch to the first exhibit.
  m.box(x,floor-.051,3.058,1.148,.049,4.351,0xa48465,Skin.decking)
  m.box(x,floor-.052,recess-.021,1.196,.088,.159,oxblood)
  const reveal=4.264
  m.at(x,0,reveal,0,()=>arch(m,.529,2.036,3.585,-.161))
  exhibit(m,x,floor,2.878,true)
  m.box(x,2.707,reveal+.004,.302,.154,.051,0x9c5f3e)
  m.label(x,2.786,reveal+.043,.183,.086,'序 厅','#38241e','transparent')
  // Two lights above the doorway. The narrow outer panes sit behind
  // the jambs and the centre stiles are wider than the glazing bars.
  const head=floor+2.208
  m.box(x,head,recess-.012,1.176,.739,.114,0x4d2820)
  for(const h of [head,head+.653]){
    m.box(x,h,recess+.061,1.194,.097,.138,oxblood)
    m.box(x,h+.067,recess+.134,1.197,.027,.022,0x61231d)
  }
  m.box(x,head+.075,recess+.079,.064,.609,.053,oxblood)
  for(const s of sides){
    const u=x+s*.259,a=head+.113
    m.wall(u,a,recess+.067,.436,.522,0x645e56,Skin.glass,1,1,.788)
    m.detail(()=>{
      for(const i of [-1,1])m.box(u,a+.255+i*.091,recess+.082,.44,.025,.026,0x602b22)
      for(const dx of [-.065,.043,.151])m.box(u+s*dx,a,recess+.079,.014,.523,.024,0x54312b)
      m.box(x+s*.51,head+.072,recess+.089,.072,.598,.056,oxblood)
      m.box(x+s*.598,floor,recess+.049,.022,2.944,.062,0x61211b)
    })
    m.box(x+s*.559,floor,recess+.072,.078,2.936,.085,oxblood)
    m.box(x+s*.551,floor,reveal-.073,.07,2.96,.171,0xe7dacf,Skin.render)
    m.box(x+s*.551,floor+.02,3.051,.056,.118,4.248,oxblood)
  }
  m.detail(()=>visitorDesk(m,-4.249,floor,recess))
  doorPlate(m,-4.249,2.212,recess)
}

function rear(m:Model){
  // The paired service yards have different widths. Glazed closures and
  // the connecting passage are based on the pre-conservation photographs.
  m.box(1.382,-.382,-2.316,3.992,4.409,4.639,lime,Skin.render,.81,true)
  m.box(1.296,-.404,-6.215,19.356,4.386,4.73,lime,Skin.render,.81,true)
  m.box(9.545,-.357,-2.183,2.86,4.328,4.342,lime,Skin.render,.81,true)
  panelDoor(m,9.583,upper+.146,-.006,.996)
  m.box(9.583,upper,.212,1.139,.145,.446,plinth,Skin.granite)
  m.at(1.382,0,-2.316,Math.PI/2,()=>houseRoof(m,5.953,4.101,4.196,1.081,.326,0,0,true))
  m.at(1.296,0,-6.215,0,()=>houseRoof(m,19.36,4.73,4.19,1.105,.38,2.298,2.298))
  m.at(9.545,0,-2.183,Math.PI/2,()=>houseRoof(m,4.342,2.86,4.197,1.147,.364,1.432,1.432))
  for(const s of sides){
    m.at(s<0?-8.384:10.977,0,-6.215,s*Math.PI/2,()=>{
      sash(m,0,0,1.426,1.318,1.811,3)
      if(s>0)sash(m,-4.334,0,1.391,1.31,1.911,3)
      air(m,0,0)
    })
    m.at(1.382+s*1.997,0,-1.979,s*Math.PI/2,()=>sash(m,0,0,2.749,1.25,1.941,5))
    m.at(s<0?-3.655:5.632,0,-.123,Math.PI,()=>sash(m,0,0,2.019,1.451,1.934,3))
  }
  m.at(1.297,0,-8.583,Math.PI,()=>line(6,16.359,x=>sash(m,x,0,1.554,1.386,1.944,3)))
  for(const x of [-6.937,-3.625,4.69])sash(m,x,-3.849,1.411,1.29,1.988,3)
  panelDoor(m,-2.025,upper,-3.847,1.027)
  panelDoor(m,6.784,upper,-3.847,1.042)
}

// A semicircular opening through the full thickness of each side wall.
function arch(m:Model,r:number,spring:number,ceiling:number,back:number){
  const pt=(i:number,z:number):V3=>[r*Math.cos(Math.PI*i/18),spring+r*Math.sin(Math.PI*i/18),z]
  for(let i=0;i<18;i++){
    const a=pt(i,0),b=pt(i+1,0),c=pt(i+1,back),d=pt(i,back)
    m.quad(b,a,[a[0],ceiling,0],[b[0],ceiling,0],lime,Skin.render)
    m.quad(d,c,[c[0],ceiling,back],[d[0],ceiling,back],lime,Skin.render)
    m.quad(a,b,c,d,plinth,Skin.render)
  }
}

function guard(m:Model){
  const x=guardX
  m.box(x,-.264,-2.801,6.532,3.991,5.958,lime,Skin.render,.82)
  for(const s of sides)windows(m,x+s*1.926-1.34,x+s*1.926+1.34,.096,1.94,-.264,3.727,
    [[x+s*2.111,1.458,1.173,1.537]],true)
  m.box(x,2.654,1.041,1.18,1.054,1.774,lime,Skin.render)
  m.box(x,.069,1.07,1.197,.317,1.812,0x987454,Skin.decking)
  m.at(x,0,-.86,Math.PI/2,()=>houseRoof(m,9.894,6.53,3.759,1.894,.395,3.132,3.132))
  m.box(x,-.081,2.995,6.532,.464,2.136,plinth,Skin.terrazzo)
  m.wall(x,2.241,1.958,1.216,.496,oxblood)
  for(const s of sides)m.box(x+s*.554,.38,1.958,.079,2.364,.125,oxblood)
  m.wall(x,2.284,1.992,1.042,.399,glass,Skin.glass,1,1)
  m.detail(()=>{
    line(3,.518,u=>m.box(x+u,2.286,2.004,.013,.397,.013,oxblood))
    for(const y of [2.408,2.543])m.box(x,y,2.005,1.04,.015,.018,oxblood)
    m.box(x,2.239,2.008,1.132,.044,.029,red)
    m.column(x,3.415,2.89,.149,.043,0xded9ce,18)
    m.column(x,3.407,2.89,.121,.014,0xfffcee,18)
  })
  exhibit(m,x,.391,.211)
  m.wall(x+.282,.416,1.981,.594,1.849,oxblood)
  m.wall(x+.291,.478,1.995,.462,1.713,glass,Skin.glass,1,2)
  m.at(x-.544,.383,2.031,-1.891,()=>{
    m.box(.259,0,0,.52,1.884,.064,red)
    m.box(.264,.227,0,.4,1.603,.085,0x9da5a2,Skin.glass)
    for(const y of [.359,1.516])m.box(.272,y,0,.42,.03,.095,red)
  })
  stoneSteps(m,x,upper,4.064,1.879,.292,.555,2)
  m.box(x,3.357,3.903,6.486,.239,.357,0xe7dccd,Skin.render)
  for(const s of sides){
    const u=x+s*2.11
    const rail=(width:number)=>{
      m.box(0,1.096,0,width,.112,.282,plinth,Skin.render)
      line(11,width-.196,j=>m.box(j,.383,0,.081,.719,.124,plinth,Skin.render))
    }
    m.at(u,0,3.92,0,()=>rail(1.788))
    m.at(x+s*3.085,0,2.849,s*Math.PI/2,()=>rail(1.821))
    for(const a of [1.053,3.075])m.box(x+s*a,.373,3.893,.385,3.3,.368,lime,Skin.render,.846)
    m.at(x+s*3.267,0,2.851,s*Math.PI/2,()=>arch(m,.914,2.085,3.655,-.364))
    m.at(x+s*3.268,0,-1.917,s*Math.PI/2,()=>line(2,3.717,k=>sash(m,k,0,1.522,1.122,1.61,3)))
  }
}

function gatehouse(m:Model){
  m.at(gateX,0,-2.495,0,()=>{
    // Arched entrance to the right of the two south windows.
    m.box(.222,-.4,-.663,4.776,4.396,7.164,lime,Skin.render,.88)
    m.at(-2.61,0,0,-Math.PI/2,()=>{
      windows(m,-4.245,2.856,-.443,0,-.4,3.996,
        [[-2.792,1.164,1.284,1.884,3],[1.848,1.394,1.254,1.884,3]])
      m.slab(0,upper+.011,.446,8.821,.912,0xc7b9a2,Skin.terrazzo)
      m.box(0,.126,.031,8.503,.517,.068,plinth,Skin.washed)
      m.box(0,.112,.067,8.493,.068,.074,0x595049)
    })
    windows(m,-2.61,1.048,2.846,4.245,-.4,3.996,[[-1.718,1.376,1.248,1.882,3],[.094,1.12,1.248,1.882,2]])
    m.box(2.439,-.4,3.545,.342,4.396,1.401,lime,Skin.render)
    m.at(1.657,0,4.245,0,()=>arch(m,.609,2.115,3.994,-1.344))
    m.at(0,0,0,-Math.PI/2,()=>houseRoof(m,8.49,5.22,4.18,1.376,.423,0,0,false,'round'))
    panelDoor(m,1.654,.393,2.921,1.09)
    m.box(1.657,.055,3.573,1.252,.338,1.359,plinth,Skin.terrazzo)
    stoneSteps(m,1.657,upper,4.245,1.269,.302,.642,2)
    m.at(2.61,0,0,Math.PI/2,()=>line(2,4.164,x=>sash(m,x,0,2,1.21,1.914,4)))
    for(const [l,r] of [[-2.61,1.043],[2.259,2.61]]){
      m.box((l+r)/2,.086,4.255,r-l,.56,.044,plinth,Skin.washed)
      m.box((l+r)/2,.091,4.278,r-l,.067,.082,0x625545)
    }
    m.detail(()=>{
      m.slab(1.446,.105,5.937,.658,.419,0x685e54,Skin.grille)
      m.beam([.812,3.264,4.252],[3.449,3.193,5.516],.058,0xccc7b6,8)
    })
    m.column(-2.679,.142,.076,.057,3.868,shade,7)
  })
}

export function lidaHouse(m:Model){
  m.at(lida.x,lida.base,lida.z,lida.yaw,()=>{
    garden(m)
    walls(m)
    gallery(m)
    rear(m)
    guard(m)
    gatehouse(m)
  })
}
