import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { facade, line, sides } from './details.ts'
import { type Context, floorplate, wing } from './collegeParts.ts'
import { coolingUnits, officeWindow } from './campusFittings.ts'
import { tileApron, hippedTiles } from './campusEaves.ts'
import { computingOutline, towerHalf, towerBays, sideRise, sideSteps } from './computerPlan.ts'
import { doors } from './collegeSites.ts'
import { computingEntry, lawns } from './computerEntry.ts'
import { towerName, computingSign } from './computerName.ts'

const blue=0x315b71,ivory=0xe2daca,spandrel=0xd8d1c4,brown=0xa29b90,deck=0xb3b1ab
const level=21.16,pitch=3.843

// Central bays have a middle rail on the pairs of opening lights, interleaved
// with a full-height narrow light. Give the curtains varying widths and folds.
function casement(m:Model,x:number,h:number,w:number,d:number,panes:number) {
  const open=Math.sin(6.1*x+1.4*h),cell=w/panes
  officeWindow(m,x,h,w,d,panes,open>.2?0x84969b:open<-.5?0x51636c:0x677c82,0x454449,.675)
  m.detail(()=>{
    for(let i=0;i<panes;i++){
      const u=x-w/2+cell*i
      if((i+.5)%3!==2.5)m.wall(u+cell/2,h+d*.327,.079,cell,.041,0x444744)
      if(i>0&&i<panes-1&&Math.sin(u*1.71+h)<.281)continue
      const width=cell*(.31+.241*Math.cos(u*5+h)),c=i%2?u+width/2+.032:u+cell-width/2-.032
      m.wall(c,h+.043,.056,width,d-.098,0x96a4a6,Skin.grille,3,1)
    }
  })
}


// Characteristic paired offices with a projecting pier between each pair,
// and a much thinner rib separating the two windows in the pair.
function offices(m:Model,w:number,n:number,y:number,z:number,rear=false) {
  const step=w/n
  m.at(0,0,z,0,()=>{
    m.box(0,-.23,-.166,w,5.557,.563,0x9d9b93,Skin.slip)
    m.box(0,5.23,-.167,w,y-5.23,.561,ivory,Skin.slip)
    line(n,w-step,(x,i)=>{
      m.at(x,0,.122,0,()=>{
        officeWindow(m,0,1.611,step-.906,2.137,6)
        m.box(0,1.301,.14,step-1.01,.194,.501,brown)
        for(const s of sides)for(let k=0;k<4;k++) {
          const t=s*step/4,h=6.121+k*pitch
          officeWindow(m,t,h,step*.5-.992,k===3?2.681:2.365,k===3?4:3,
            Math.cos(h+t+2*x)>.21?0x676f76:0x4f5b65,0x393939,k===3?.311:.721)
          m.detail(()=>{
            if(k===3)m.wall(t,h+.887,.109,step*.5-.873,.072,0x34373a)
            m.box(t,h-.144,.199,step*.5-.743,.113,.424,ivory)
          })
          if(rear&&k===2){
            const u=t+(i%2?-1:1)*.412
            m.detail(()=>{
              m.box(u,h+2.636,.408,1.111,.839,.613,0xc9c7ba)
              m.wall(u,h+2.744,.729,.728,.654,0x717676,Skin.grille,6,1)
            })
          }
        }
        m.wall(0,5.216,.087,1.116,11.331,0xafa9a0,Skin.slip)
        m.box(0,4.941,.183,.193,15.734,.442,spandrel)
      })
    })
    line(n+1,w,x=>{
      m.box(x,0,.224,.807,y-.21,.764,spandrel,Skin.slip,.82)
      m.box(x,.011,.255,.839,5.143,.811,brown,Skin.render)
      m.detail(()=>{
        m.box(x,.01,.266,.895,1.24,.924,0xc0baad,Skin.stone)
        m.box(x,16.114,.566,1.06,1.211,.179,ivory)
      })
    })
    m.box(0,16.342,.258,w,.638,.721,spandrel,Skin.slip)
    m.box(0,5.031,.262,w,.207,.639,ivory)
    m.box(0,y-.38,.35,w+.094,.422,1.23,ivory)
  })
}

function south(m:Model){
  const center=doors.computer.localFrame.x
  m.at(center,0,0,0,()=>{
    const ridge=34.205
    wing(m,-23.9,24.463,27.617,53.298,{floors:7,pitch:3.805,bay:3.03,plinth:.961,parapet:.892,stone:spandrel,cap:deck})
    wing(m,-14.398,14.398,27.734,53.321,{floors:8,pitch:4.042,plinth:1.063,parapet:.71,stone:ivory,cap:deck})
    m.at(0,0,53.639,0,()=>{
      m.box(0,8.986,-.169,47.72,19.675,.441,ivory,Skin.slip)
      const rows=[9.049,13.216,17.383,21.55]
      for(const s of sides) {
        const x=s*14.279
        m.box(x,8.623,.447,4.083,21.466,1.695,0xa59e98,Skin.slip)
        // The two grey piers carry short, horizontal relief bands.
        line(8,1.823,t=>m.box(x,29.834+t,.483,4.132,.219,1.754,0xaba69f))
        m.at(x,0,1.309,0,()=>{
          for(const y of rows)casement(m,0,y,1.133,2.821,1)
          for(const y of [25.661,27.711])officeWindow(m,0,y,1.171,.907,1)
        })
        m.at(s*20.51,0,.067,0,()=>{
          for(let i=0;i<5;i++){
            casement(m,s*.713,rows[i]??25.619,1.064,i===4?1.87:2.775,1)
            casement(m,-s*2.017,rows[i]??25.619,3.319,i===4?1.87:2.775,4)
          }
          m.box(1.642*s,8.297,.356,.623,19.932,.773,ivory,Skin.slip)
          m.box(2.628*s,8.211,.236,1.509,20.274,.813,ivory,Skin.slip)
        })
      }
      m.at(0,0,.153,0,()=>{
        for(const y of [...rows,29.534]){
          const h=y===29.534?2.771:2.786
          for(const s of sides) {
            casement(m,10.32*s,y,2.527,h,3)
            casement(m,6.339*s,y,3.381,h,4)
          }
          casement(m,0,y,7.329,h,9)
          m.box(0,y-.157,.216,24.332,.127,.387,0xc5beb3)
        }
        for(const s of sides)for(const x of [4.186,8.532]){
          m.box(x*s,9.141,.318,.873,15.424,.71,ivory,Skin.slip)
          m.box(x*s,29.395,.316,.821,4.233,.622,ivory,Skin.slip)
          m.box(x*s,33.462,.381,.892,.166,.794,spandrel)
        }
        m.box(0,24.597,.146,24.672,.221,.481,spandrel)
        line(10,18.636,x=>officeWindow(m,x,25.618,1.085,1.804,1,0x495863,0x393937,.484))
      })
      m.box(0,29.513,-.401,28.99,4.687,.968,ivory,Skin.slip)
      m.box(0,28.717,.814,24.761,.688,1.89,spandrel,Skin.render)
      m.box(0,33.391,.006,28.781,.185,.721,ivory)
      m.box(0,33.732,-.069,30.122,.327,1.683,spandrel)
      for(const h of [29.817,30.467])m.box(0,h,1.378,24.514,.048,.086,0x706b5d)
      line(18,24.246,x=>m.box(x,29.362,1.356,.053,1.268,.077,0x6f6b61))
      m.at(0,30.439,1.432,0,()=>computingSign(m))
    })
    m.at(0,ridge,40.613,0,()=>hippedTiles(m,30.322,28.615,6.958,blue,ivory))
    for(const s of sides) {
      const center=s*20.193
      m.at(center,28.603,54.533,0,()=>tileApron(m,9.399,2.88,1.42,blue,ivory,s<0?2.88:0,s>0?2.88:0))
      m.at(s*24.892,28.603,40.983,s*Math.PI/2,()=>tileApron(m,27.1,2.88,1.42,blue,ivory,s>0?2.88:0,s<0?2.88:0))
      m.at(s*17.544,28.613,41.48,Math.PI/2,()=>coolingUnits(m,5))
    }
  })
  computingEntry(m)
  lawns(m)
}

// On each landing a four-light transom sits over three full-width rows.
// The descending diagonal is the stair seen through the middle two panes.
function stairWindow(m:Model) {
  const steel=0x383b3c,w=2.052
  m.wall(0,.834,.049,w+.139,20.164,steel)
  for(let i=0;i<5;i++){
    const top=20.881-i*4.004,bottom=top-3.994
    m.wall(0,bottom,.063,w,3.994,i<2?0x60787f:0x525d5e)
    m.wall(0,top-.988,.068,w,.97,0x3f4e57,Skin.glass,4,1)
    m.wall(0,bottom+.038,.066,w,.952,i>2?0x6c7776:0x88999b)
    m.quad([-1.026,top-1.371,.078],[1.026,top-2.501,.078],[1.026,top-2.144,.078],
      [-1.026,top-1.013,.078],i>2?0x8a9696:0xabb6b6)
    m.detail(()=>{
      for(let k=0;k<4;k++)m.wall(0,top-.999*k,.102,w+.11,k===0?.101:.059,steel)
      for(const s of sides)m.wall(s*.504,top-.976,.103,.037,.98,steel)
      m.wall(0,top-.928,.091,w,.041,0x848786)
    })
  }
  m.wall(0,.894,.115,.062,20.022,steel)
  for(const s of sides){
    m.wall(s*1.037,.898,.118,.068,20.097,steel)
    m.box(s*1.18,.854,.068,.171,20.325,.182,ivory,Skin.slip)
  }
  m.box(0,.793,.056,2.552,.101,.218,spandrel)
}

function tower(m:Model,x:number,z:number,side=1,signed=false){
  m.at(x,0,z,0,()=>{
    const w=towerHalf*2,y=21.741
    m.box(0,-.47,0,w,y+.49,w,ivory,Skin.slip)
    m.box(0,-.523,0,w+.035,4.914,w+.035,0x969592,Skin.slip)
    m.box(0,-.21,0,w+.109,1.061,w+.109,spandrel,Skin.render)
    m.box(0,y-.451,0,w+.363,.492,w+.363,spandrel,Skin.slip)
    m.box(0,y+.003,0,w+.531,.151,w+.531,ivory)
    m.box(0,y+.115,0,w,3.678,w,ivory,Skin.slip)
    facade(m,w,w,(_,i)=>{
      if(i===0||i===(side>0?1:3))stairWindow(m)
      if(i===1&&signed)m.at(0,0,.001,0,()=>towerName(m))
      // The two outer lights run down to the belt course. The short
      // paired light between them is set high, under the tiled cornice.
      for(const s of sides){
        m.at(s*2.209,0,0,0,()=>{
          officeWindow(m,0,22.064,.906,2.432,1,0x526673,0x464643,.735)
          for(const h of [22.781,23.301])m.wall(0,h,.087,.912,.044,0x373937)
        })
        m.box(s*1.519,21.904,.021,.138,3.311,.145,spandrel,Skin.slip)
      }
      m.wall(0,23.284,.042,1.281,1.328,0x8c8c82)
      m.wall(0,23.351,.053,1.163,1.181,0x475762,Skin.glass,2,1)
      m.wall(0,23.337,.076,.063,1.207,0x3d403e)
      m.box(0,23.217,.077,1.416,.099,.234,ivory)
    })
    m.at(0,25.568,0,0,()=>hippedTiles(m,8.601,8.588,3.815,blue,spandrel))
  })
}

function galleries(m:Model) {
  for(const b of towerBays){
    const {x,z,center,width,inside,s,back,landing,toe}=b
    const balcony=z+1.536,front=balcony-back
    tower(m,x,z,s,s>0)
    m.at(center,0,back,0,()=>{
      const d=landing-back,w=width+.016
      m.box(0,-.21,d/2,w,sideRise+.21,d,0xafa79d,Skin.granite)
      const run=(toe-landing)/sideSteps
      for(let i=0;i<sideSteps;i++)
        m.box(0,-.059,d+(i+.5)*run,w,.059+sideRise*(1-i/sideSteps),run+.004,i%2?0xccc5b6:0xbbb6b0,Skin.granite)
      m.box(0,0,.181,w,level,.612,0x817d76,Skin.slip)
      for(let i=0;i<5;i++){
        const h=i===0?sideRise:4.939+3.974*(i-1)
        m.wall(0,h,.536,3.61,3.038,0x3a4546,Skin.glass,4,1,.727)
        m.wall(0,h+2.366,.583,3.692,.097,0x737377)
        if(i===0)continue
        m.box(0,h-.459,front/2,w,.459,front,spandrel,Skin.render)
        m.box(0,h+.939,front-.137,w,.061,.068,0x465352)
        m.detail(()=>{
          for(const t of [.061,.311,.576,.817])m.box(0,h+t,front-.137,w,.04,.046,0x3c4848)
          line(4,w-.112,u=>m.box(u,h,front-.137,.06,.988,.074,0x414c50))
          // The first open landing also shades the side door.
          if(i===1){
            m.box(0,h-.537,front+.994,w,.132,2.215,0x708787,Skin.skylight)
            line(5,width-.108,u=>m.box(u,h-.589,front+1.017,.062,.101,2.244,0x51595a))
          }
        })
      }
      m.box(0,level-.372,front/2+.184,w,.373,front+.372,spandrel)
      const join=width-.671
      m.at(s*.336,level,front+.954,0,()=>tileApron(m,join,3.483,1.869,blue,ivory,
        s>0?-3.483:0,s<0?-3.483:0))
      m.wall(0,sideRise+1.277,.607,3.644,.092,0x88424a)
    })
    // The side wall of each gallery is plain brick, without classroom windows.
    m.at(inside-s*(width-.271),0,back+4.711,s*Math.PI/2,()=>{
      m.box(0,.052,-.091,10.53,level-.089,.211,ivory,Skin.slip)
      m.box(0,.061,-.071,10.58,4.872,.217,brown,Skin.slip)
    })
  }
}

// In plan the east wall steps back twice before the long range of
// classrooms. The return of the south wing is blind on both sides.
function eastRange(m:Model) {
  const start=3.917,end=36.967,bend=45.002,outer=75.581,edge=67.243
  m.at(edge,0,(start+end)/2,Math.PI/2,()=>offices(m,end-start,4,level,0))
  m.at(edge,0,(end+bend)/2,Math.PI/2,()=>{
    m.box(0,-.261,-.291,bend-end,level+.26,.852,ivory,Skin.slip)
    m.box(0,-.34,-.278,bend-end,5.282,.869,brown,Skin.slip)
    m.box(2.693,0,.394,1.551,level,.627,spandrel,Skin.slip)
  })
  // Fold the tiled skirt around both right angles, stopping at the tower.
  const eave=68.493,hip=3.291,high=2.237,rear=bend-.823,north=2.826
  m.at(eave,level,(north+rear)/2,Math.PI/2,()=>tileApron(m,rear-north,hip,high,blue,ivory,-hip))
  const corner=76.879
  m.at((eave+corner)/2,level,rear,Math.PI,()=>tileApron(m,corner-eave,hip,high,blue,ivory,hip,-hip))
  m.at(corner,level,(rear+54.828)/2,Math.PI/2,()=>tileApron(m,54.828-rear,hip,high,blue,ivory,0,hip))
  for(const [x,z,w,a] of [[(outer+edge)/2,bend,outer-edge,Math.PI],[outer,(54.49+bend)/2,54.49-bend,Math.PI/2]]){
    m.at(x,0,z,a,()=>{
      m.box(0,-.221,.027,w+.692,level+.208,.717,ivory,Skin.slip)
      m.box(0,-.271,.038,w+.715,4.651,.759,0x969592,Skin.slip)
      m.box(0,-.032,.08,w+.847,.91,.939,spandrel,Skin.render)
    })
  }
}

function wings(m:Model){
  for(const {s,end,face:z,z:centre} of towerBays){
    const start=s<0?-20.046:25.762,w=Math.abs(start-end),x=(start+end)/2
    m.at(x,0,0,0,()=>offices(m,w,5,level,z))
    const cover=3.483,reach=z+1.382-(centre+2.49)
    m.at(x,level,z+1.382,0,()=>tileApron(m,w+1.342,cover,1.869,blue,ivory,s<0?cover:0,s>0?cover:0))
    m.at(end+s*.671,level,z+1.382-reach/2,s*Math.PI/2,()=>tileApron(m,reach,cover,1.869,blue,ivory,s*cover,-s*cover))
    for(const t of sides)m.at(x+t*11.671,level+.054,50.827,0,()=>coolingUnits(m,4))
    const u=s<0?-40.22:43.438,b=s<0?52.074:47.982
    m.at(u,0,0,0,()=>offices(m,b,6,level,15.638,true))
    m.at(u,level,16.897,0,()=>tileApron(m,b+.512,3.571,1.718,blue,ivory))
    m.at(u,level,1.692,0,()=>coolingUnits(m,5))
  }
  m.at(57.891,level,29.683,-Math.PI/2,()=>tileApron(m,31.433,2.587,1.434,blue,ivory))
  for(const [x,z,w] of [[-55.394,45.213,26.031],[44.537,45.104,37.672],[-23.281,-50.476,44.929]])
    m.box(x,level-.041,z,w,.58,.273,0xb3b1a7)
  eastRange(m)
  galleries(m)
  tower(m,-68.833,9.273,-1)
  tower(m,-44.83,-36.866,-1)
  tower(m,63.429,.307)
}

// The north end is circular, with a diagonal square light at its centre.
function drum(m:Model) {
  m.at(18.372,0,-50.361,0,()=>{
    const r=19.084,y=22.653
    m.column(0,-.422,0,r,y+.46,spandrel,40)
    for(let j=0;j<40;j++){
      const a=Math.PI*2*j/40
      m.at(r*.998*Math.sin(a),0,r*.998*Math.cos(a),a,()=>{
        m.wall(0,.872,.072,3.011,21.19,ivory,Skin.academic,1,5)
        m.box(-1.471,.01,.119,.264,y,.512,spandrel,Skin.slip)
        m.at(0,y,.771,0,()=>tileApron(m,3.143,2.933,1.535,blue,ivory,.231,.231))
      })
    }
    m.at(0,y+.053,0,Math.PI/4,()=>{
      m.box(0,0,0,14.328,.73,14.341,0x9a9d95)
      facade(m,14.391,14.391,()=>{
        const p=(x:number,z:number):V3=>[x,.73-3.4*z/7.196,z]
        const a=p(-7.195,0),b=p(7.195,0),c=p(0,-7.196)
        m.tri(a,b,c,0x749ba4)
        line(11,1,t=>{
          const half=7.195*(1-(t+.5))
          m.beam(p(-half,-7.196*(t+.5)),p(half,-7.196*(t+.5)),.057,0x465763,5)
        })
        line(11,14.39,x=>m.beam(p(x,0),c,.056,0x465763,5))
      })
    })
    m.at(-11.729,y+.053,-2,Math.PI/2,()=>coolingUnits(m,5))
  })
}

export function computer(ctx:Context) {
  const {m,site,data}=ctx,id=site.blocks[0]
  const outline=data.buildings.find(([k])=>k===id)![2].map(p=>site.local(...p))
  const holes=(data.courts[id]??[]).map(ring=>ring.map(p=>site.local(...p)))
  floorplate(m,computingOutline(outline),holes,{floors:5,pitch,plinth:1.185,parapet:level-1.185-pitch*5,
    bay:3.771,material:spandrel,stone:0xcac4b5,cap:deck,fins:2})
  wings(m)
  south(m)
  drum(m)
}
