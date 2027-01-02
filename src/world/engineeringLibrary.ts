import { Model, Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { engineeringLibrary } from './songyuanRows.ts'
import { galleryLanding,westGallery } from './songyuanGalleries.ts'
import { stoneRange,stoneWindows,fretPanel,condenser,drain,pale,wall,ledge } from './engineeringStone.ts'
import { engineeringEntry } from './engineeringLibraryEntry.ts'
import { east,returnWall,neck,end,back,tower,northFace,mainWall,inner,stacks,outer,
  stackEnd,wing,corner,link,linkDeck,linkEnd,liftX,liftW,liftDepth } from './engineeringLibraryPlan.ts'

const peak=24.058,height=20.667,top=16.985
const pitch=3.811,low=5.362

/** The narrow tower is one storey above the reading room. A triple
 * window with a stone fret between floors marks its north elevation. */
function frontTower(m:Model){
  stoneRange(m,-tower,tower,inner,0,peak,19.954)
  line(3,4.613,(x,i)=>{
    stoneWindows(m,x,low,5,pitch,1.284,2.319)
    for(let j=0;j<3;j++)fretPanel(m,x,low+2.401+j*pitch)
    if(i===0)condenser(m,x,low+pitch-1.032)
    if(i===2)for(const j of [1,2])condenser(m,x+.114,low+2.662+j*pitch)
  })
  m.at(-tower,0,neck/2,-Math.PI/2,()=>{
    for(const s of sides){
      stoneWindows(m,s*1.227,low,5,pitch,1.201,2.303)
      for(let j=0;j<3;j++)fretPanel(m,s*1.227,low+2.413+j*pitch)
    }
    m.wall(-4.482,low+4*pitch,.013,1.212,2.244,0x414d53,Skin.glass,1,1)
    for(const j of [0,2])condenser(m,.988,low+.056+j*pitch,false)
  })
  m.at(tower,0,0,Math.PI/2,()=>{
    line(4,7.513,x=>m.wall(x+6.768,20.603,.021,1.163,2.136,0x44525c,Skin.glass,1,1))
  })
  // Five tall exhaust stacks rise above the tower.
  for(const [x,z] of [[-3.81,-3.219],[-2.183,-9.386],[2.282,-8.771],[2.127,-3.778],[.12,-5.053]]){
    m.box(x,peak+.07,z,1.27,.394,1.381,0x978e83,Skin.washed)
    m.box(x,peak+.463,z,1.174,3.826,.981,0xe4ddd2,Skin.render)
    m.box(x,peak+4.231,z,1.229,.156,1.041,ledge)
    m.slab(x,peak+4.397,z,.933,.721,0x736b61)
  }
  engineeringEntry(m)
}

function mainRange(m:Model){
  stoneRange(m,tower,mainWall,inner,northFace,height,16.632)
  m.at(0,0,northFace,0,()=>{
    const start=9.783,gap=2.949
    for(let j=0;j<11;j++){
      const x=start+gap*j
      stoneWindows(m,x,1.552,5,3.984,1.342,2.412,true)
      if(j<10){
        m.box(x+gap/2,1.016,.123,1.164,15.549,.254,wall,Skin.ashlar)
        m.box(x+gap/2,16.527,.087,1.341,.242,.308,pale,Skin.washed)
      }
      if(j===1||j===5||j===9)for(let i=0;i<5;i++)condenser(m,x,1.213+3.984*i,i<3)
    }
    for(const x of [8.647,20.136,31.939,40.577])drain(m,x,height-.584)
    for(const x of [tower+1.372,mainWall-1.428]){
      m.box(x,.956,.106,2.443,15.417,.236,wall,Skin.ashlar)
      m.box(x,4.313,.176,2.453,.142,.293,ledge,Skin.washed)
      m.detail(()=>{
        for(const s of sides){
          m.beam([x+s*.788,18.584,.073],[x,19.502,.073],.031,pale,5)
          m.beam([x,17.589,.073],[x+s*.788,18.584,.073],.031,pale,5)
          m.wall(x+s*.912,17.443,.037,.052,2.172,ledge)
          m.wall(x,18.532+s*1.081,.041,1.892,.048,ledge)
        }
      })
    }
  })
  m.at(mainWall,0,.162,Math.PI/2,()=>{
    line(2,3.014,x=>stoneWindows(m,x,1.594,5,3.96,1.326,2.395,true))
  })
  // The elevator projects into the garden at the east end.
  m.box(liftX,0,inner-liftDepth/2,liftW,height-.236,liftDepth,wall,Skin.ashlar)
  m.box(liftX,height-.273,inner-liftDepth/2,liftW+.387,.327,liftDepth+.347,ledge,Skin.membrane)
  m.at(23.068,0,inner,Math.PI,()=>{
    line(10,26.669,(x,i)=>{
      if(i===9)return
      stoneWindows(m,x,1.557,5,3.958,1.409,2.478,true)
      if(i===1||i===5)drain(m,x+1.011,height)
      if(i===0||i===7)condenser(m,x,17.424,false)
    })
  })
}

function eastWing(m:Model){
  const x=returnWall,d=height-.288
  stoneRange(m,x,tower,end,neck,d,16.281)
  stoneRange(m,east,tower,back,end,d+.079,16.281)
  m.at(x,0,(end+neck)/2,-Math.PI/2,()=>{
    line(5,12.072,u=>stoneWindows(m,u,1.428,5,3.893,1.301,2.382))
    for(const u of [-7.114,6.939])drain(m,u,d)
  })
  m.at((east+x)/2,0,end,0,()=>{
    line(3,6.024,u=>stoneWindows(m,u,1.428,5,3.893))
    condenser(m,3.127,16.98,false)
  })
  for(const s of sides){
    const r=s>0?tower:east
    m.at(r,0,(back+end)/2,s*Math.PI/2,()=>{
      line(5,11.994,u=>stoneWindows(m,u,1.431,5,3.891))
      for(const u of [-4.531,4.532])drain(m,u,d)
    })
  }
  m.at((east+tower)/2,0,back,Math.PI,()=>{
    line(9,24.031,(u,i)=>{
      stoneWindows(m,u,i===0?5.327:1.414,i===0?4:5,3.913,1.267,2.283,i>1)
      if(i%3===1)condenser(m,u,13.118,false)
    })
  })
  m.at(tower,0,(inner+end)/2,Math.PI/2,()=>line(3,6.128,u=>stoneWindows(m,u,3.043,4,4.281)))
}

function westWing(m:Model){
  // Only four storeys above the stacks. The fifth-floor plan shows
  // two adjoining terraces here, on different axes.
  stoneRange(m,mainWall,outer,inner,corner,top,12.732)
  stoneRange(m,stacks,wing,stackEnd,inner,top+.029,12.732)
  m.at((mainWall+outer)/2,0,corner,0,()=>{
    line(5,11.983,x=>stoneWindows(m,x,1.715,4,3.906,1.345,2.407,true))
    for(const i of [1,2,3])condenser(m,3.013,1.257+i*3.906)
  })
  m.at(outer,0,(inner+corner)/2,Math.PI/2,()=>line(3,6.018,x=>stoneWindows(m,x,1.715,4,3.906)))
  m.at((wing+outer)/2,0,inner,Math.PI,()=>stoneWindows(m,0,1.716,4,3.906))
  for(const s of sides){
    m.at(s>0?wing:stacks,0,(inner+stackEnd)/2,s*Math.PI/2,()=>{
      line(7,17.618,(x,i)=>{
        const b=s*x< -5
        stoneWindows(m,x,b?1.759:5.665,b?4:3,3.906)
        if(i%4===1)for(const y of [6.041,13.835])condenser(m,x,y,false)
      })
      for(const x of [-7.32,7.32])drain(m,x,top-.517)
    })
  }
  m.at(link,0,stackEnd,Math.PI,()=>{
    galleryLanding(m,linkDeck,3.762)
    for(let i=1;i<=4;i++)stoneWindows(m,-3.013*i,5.666,3,3.906,1.212,2.411)
    westGallery(m,stackEnd-linkEnd,linkDeck,3.762,1.564)
  })
}

export function engineeringBranch(m:Model){
  const f=engineeringLibrary
  m.at(f.x,f.level,f.z,f.yaw,()=>{
    frontTower(m)
    mainRange(m)
    eastWing(m)
    westWing(m)
  })
}
