import { Model, Skin } from './mesh.ts'
import type { Context } from './collegeParts.ts'
import { line } from './details.ts'
import { officeWindow, coolingUnits } from './campusFittings.ts'
import { hippedTiles } from './campusEaves.ts'
import { tiledRim } from './tiledRim.ts'
import { aiping } from './aiping.ts'
import { portal, glass, shade, steel, tile, ivory } from './hubinPortal.ts'
import { studyDoor, studyTop, mainN, mainS, podium, step, classrooms, annex, wingCols, rearExit } from './hubinPlan.ts'
import type { V2 } from './math.ts'

const frame=0x303a3e,stone=0xcac5b9
function band(m:Model,w:number,h:number){
  const n=Math.round(w/1.609)
  m.wall(0,h-3.102,.026,w,2.745,glass,Skin.glass,n,1)
  m.box(0,h-3.346,.138,w+.28,.299,.348,steel)
  m.detail(()=>{
    line(n+1,w,x=>m.box(x,h-3.131,.093,.076,2.827,.177,frame))
    m.box(0,h-1.174,.089,w,.09,.132,frame)
  })
}

function upper(m:Model,w:number,h:number,floors:number,n:number,court=false){
  const pitch=(h-3.597)/floors
  band(m,w,h)
  const span=(w-.357)/n
  line(n,span*(n-1),(x,i)=>{
    for(let j=0;j<floors;j++){
      const y=pitch*j+1.023
      if(court) {
        m.wall(x,y,.029,span*.828,pitch*.539,glass,Skin.glass,2,1)
        continue
      }
      if(j===0&&i===Math.floor(n/2))m.wall(x,.103,.031,span*.68,pitch*.743,shade,Skin.glass,2,1)
      else officeWindow(m,x,y,span*.594,pitch*.428,2,glass,frame)
    }
    if(i%3===2&&!court)m.box(x+span/2,.094,.043,.141,h-3.583,.112,stone)
  })
}

/** The lake wing closes the light well one level below the U-shaped
 * research block. Keep all four return walls inside the court. */
function research(m:Model){
  const l=-67.432,L=-51.753,R=-28.254,r=studyDoor.x
  const b=-29.779,B=-10.484,F=9.872,f=17.386,h=studyTop
  const block=(l:number,r:number,b:number,f:number,y=h)=>{
    m.box((l+r)/2,-.852,(b+f)/2,r-l,y+.816,f-b,ivory,Skin.panel,.82)
  }
  block(l,r,b,B)
  block(R,r,B,mainS)
  block(l,L,B,f)
  block(-71.059,l,-22.36,9.83)
  const plan:V2[]=[[l,f],[L,f],[L,B],[R,B],[R,mainS],[r,mainS],[r,mainN],[r,b],
    [l,b],[l,-22.36],[-71.059,-22.36],[-71.059,9.83],[l,9.83]]
  tiledRim(m,plan,h,2.174,.944,0,tile,steel,0xb5b4a9,true)
  m.at(-59.244,h+.051,1.155,-Math.PI/2,()=>coolingUnits(m,7))
  m.at(-16.509,h+.052,-17.387,Math.PI,()=>coolingUnits(m,5))
  for(const [x,z] of [[-22.412,9.23],[-64.627,-18.947]]){
    m.box(x,h+.036,z,5.269,1.456,4.336,stone,Skin.ashlar)
    m.box(x,h+1.476,z,5.423,.171,4.493,steel)
  }
  m.at((l+r)/2,0,b,Math.PI,()=>upper(m,r-l,h,4,16))
  m.at(-71.059,0,(-22.36+9.83)*.5,-Math.PI/2,()=>upper(m,32.19,h,4,9))
  m.at((l+L)*.5,0,f,0,()=>upper(m,L-l,h,4,4))
  m.at((r+R)*.5,0,mainS,0,()=>upper(m,r-R,h,4,4))
  m.at(L,0,(B+F)*.5,Math.PI/2,()=>upper(m,F-B,h,4,6,true))
  m.at(R,0,(B+F)*.5,-Math.PI/2,()=>upper(m,F-B,h,4,6,true))
  m.at((L+R)*.5,0,B,0,()=>upper(m,R-L,h,4,8,true))
  m.slab((L+R)*.5,podium,(B+F)/2,R-L,F-B,0x999782,Skin.paving)

  const low=14.914,west=-51.81,east=-17.544,south=21.734
  block(west,east,F,south,low)
  m.at((west+east)/2,0,south,0,()=>upper(m,east-west,low,3,9))
  m.at((L+R)*.5,0,F,Math.PI,()=>upper(m,R-L,low,3,8,true))
  m.at(east,0,(mainS+south)/2,Math.PI/2,()=>upper(m,south-mainS,low,3,2))
  tiledRim(m,[[west,south],[east,south],[east,F],[west,F]],low,1.597,.784,0,tile,steel,0xb7b5aa,true)
  portal(m)
}

// The staff entrance at the east end has a deep three-bay colonnade.
// One long hip, one short hip and a recessed glazed connector behind it.
function northEnd(m:Model,w:number,h:number){
  band(m,w,h)
  line(4,w-3.419,(u,i)=>{
    if(i<3){
      m.wall(u,3.074,.027,1.854,1.894,0x33474f,Skin.glass,2,1)
      m.wall(u,6.839,.032,1.843,1.754,0xc1bdb5,Skin.panel,2,1)
    }else{
      m.wall(u,3.084,.031,.711,1.89,glass,Skin.glass)
      m.wall(u,6.823,.031,.671,1.928,glass,Skin.glass)
    }
  })
  m.box(.078,2.472,.067,w,.148,.179,steel)
  m.wall(-w/2+.893,6.466,.078,1.384,2.527,shade,Skin.louver)
}

/** The square stair head rises above the long pitched roof. Leave a
 * daylight opening through the top of its east face, visible beyond the
 * concert hall's inscription and from the campus road to the north. */
function wingTower(m:Model){
  m.at(55.793,0,-15.671,Math.PI/2,()=>{
    const w=7.769,depth=4.707,h=20.593,base=18.921
    m.box(0,2.631,-depth/2,w,base-2.631,depth,0xe9e6de,Skin.panel)
    m.box(0,base,-depth/2,w,.132,depth,0xa5a39b)
    m.box(0,h-.612,-depth/2,w,.612,depth,0xe9e6de,Skin.panel)
    for(const s of [-1,1])
      m.box(s*(w/2-.283),base,-depth/2,.566,h-base,depth,0xe9e6de,Skin.panel)
    m.box(1.826,base,-depth/2,3.589,h-base,depth,0xe9e6de,Skin.panel)
    m.box(0,h,-depth/2,w+.104,.118,depth+.106,steel)
    for(const y of [3.993,7.238,10.483,13.728]){
      m.wall(-2.995,y,.019,.531,2.829,0x3b5059,Skin.glass,1,2)
      m.wall(-2.995,y+1.446,.046,.536,.078,frame)
    }
    // A short glass return at the corner of the two wings.
    m.box(.169,12.164,.063,5.738,1.342,.231,shade,Skin.panel)
    m.box(.169,13.548,.413,5.782,.126,1.114,frame)
  })
}

function northernWing(m:Model){
  const a=classrooms,b=annex
  for(const block of [a,b]){
    const {l,r,b:n,f,roof:h}=block
    const x=(l+r)*.5,z=(n+f)*.5,w=r-l,d=f-n,short=block===b
    m.box(x,-.74,z,w,h+.649,d,0xeee9db,Skin.panel,.896)
    m.at(x,0,n,Math.PI,()=>{
      if(short)northEnd(m,w,h)
      else {
        band(m,w,h)
        line(10,w-5.034,(u,i)=>{
          for(let j=0;j<3;j++){
            const k=j===2&&i>2&&i<7
            if(k)m.wall(u,j*3.461+4.409,.014,2.31,1.842,0xc1bdb5,Skin.panel)
            else officeWindow(m,u,j*3.461+4.409,j===0?3.61:2.112,1.842,2,glass,frame)
          }
          m.wall(u,1.097,.023,2.146,1.096,0x414c4f,Skin.louver)
        })
        m.box(0,2.87,.071,w,.132,.184,stone)
        m.box(0,.427,.021,w,.526,.034,stone,Skin.panel)
      }
    })
    m.at(x,podium,f,0,()=>{
      if(short)upper(m,w,h-podium,2,4)
      else{
        // The gallery at the top faces the trees. From the high court on
        // the south only a low parapet and three lines of windows show.
        line(13,w-3.175,u=>{
          for(let i=0;i<3;i++)
            m.wall(u,3.362+3.419*i,.026,1.868,i===0?2.336:1.793,glass,Skin.glass,2,1)
        })
        m.box(0,10.843,-.075,w,.357,.379,0xede7dc,Skin.panel)
        m.box(0,11.19,-.051,w,.098,.443,steel)
      }
    })
    m.at(x+(short?.57:0),h,z,0,()=>hippedTiles(m,w+(short?3.462:2.462),d+2.74,short?2.178:2.523,tile,steel))
  }
  m.at(a.l,0,(a.b+a.f)/2,-Math.PI/2,()=>upper(m,a.f-a.b,a.roof,3,4))
  m.at(a.r,0,(a.f+a.b)/2,Math.PI/2,()=>{
    m.wall(0,b.roof,.05,13.995,a.roof-b.roof,glass,Skin.glass,9,1)
    m.box(0,0,-.487,17.513,15.745,.995,stone,Skin.panel)
    m.box(0,15.713,-.487,17.804,.264,1.147,steel)
  })
  m.at(b.r,0,(b.b+b.f)*.5,Math.PI/2,()=>{
    const h=podium-2*step,z=(b.f+b.b)/2
    m.wall(0,h,.035,13.813,3.49,glass,Skin.glass,11,1)
    for(const v of wingCols){
      m.box(z-v,h,1.04,.649,10.137-h,1.79,ivory,Skin.panel)
    }
    for(let i=1;i<wingCols.length;i++){
      const w=wingCols[i]-wingCols[i-1],x=z-(wingCols[i-1]+wingCols[i])*.5
      m.box(x,h+2.785,1.182,w,3.873,.233,shade)
      line(Math.round(w/.322),w-.143,u=>m.box(x+u,h+2.774,1.596,.134,3.951,.525,0xa18d74))
      m.box(x,h+4.911,1.643,w,.252,.544,stone)
    }
    m.box(0,9.013,1.038,15.713,1.095,1.847,ivory,Skin.panel)
    m.at(0,0,1.843,0,()=>band(m,14.135,b.roof))
  })
  m.at(rearExit.x,podium,rearExit.z,Math.PI,()=>{
    m.box(0,-.086,.104,2.38,2.837,.268,stone,Skin.panel)
    m.wall(0,0,.253,2.041,2.531,0x344950,Skin.glass,2,1)
    m.box(0,2.687,.433,2.562,.164,1.136,steel)
    m.detail(()=>{
      for(const s of [-1,1])m.box(s*.094,.823,.286,.038,.767,.064,stone)
    })
  })
  wingTower(m)
  m.box(a.l+.834,1.032,a.b+.467,5.223,a.roof+.422,4.53,ivory,Skin.panel)
  m.box(a.l+.834,a.roof+1.422,a.b+.467,5.379,.121,4.64,steel)
}

export function socialresearch({m}:Context) {
  research(m)
  northernWing(m)
  aiping(m)
}
