import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { song10 } from './songyuanRows.ts'
import { pane,body,cream,steel,stone,rim } from './songyuanCladding.ts'
import { structureEntry } from './songyuanTenEntry.ts'
import { structureGround } from './songyuanTenGround.ts'
import { east,south,north,centre,side,span,innerX,innerZ,top10 as floor,
  front,west,inset,rear,garden,stem,neck,court,head,lab,lake,corner,far,end,low,outer } from './songyuanTenPlan.ts'

const pitch=3.918,high=floor+pitch*5+.038,screen=0x696c72,trim=0xc7bfb2
const short=18.424,lowLab=13.478,endLab=10.927
const windowSill=floor+.784

// Thin slats sit in front of the compressors on all five levels.
// Leave a break in the two low bands at the entrance.
function grille(m:Model,l:number,r:number,y:number,h=1.338){
  const x=(l+r)/2,w=r-l
  m.box(x,y,.503,w,h,1.009,0x484a49,Skin.louver)
  m.wall(x,y+.056,1.033,w,h-.103,screen,Skin.louver,w,1.123)
  m.detail(()=>{
    const n=Math.ceil(w/2.421)
    line(n+1,w-.061,u=>m.box(x+u,y,1.037,.073,h,.103,0x5d5e5d))
    for(const s of [0,h-.053])m.box(x,y+s,1.027,w,.065,.113,0x898987)
    for(let i=0;i<n;i+=3){
      const a=x+w*((i+.5)/n-.5)
      m.wall(a,y+.113,1.057,.793,h-.251,0x52545a,Skin.louver,.65,1.096)
    }
  })
}

function lawnFacade(m:Model){
  const step=span/19
  m.at(east,0,centre,Math.PI/2,()=>{
    for(let i=-9;i<=9;i++){
      const x=step*i
      for(let j=0;j<5;j++){
        if(Math.abs(i)<2&&!j)continue
        const y=windowSill+j*pitch
        pane(m,x,y,2.319,2.312,j<2,3)
        m.detail(()=>{
          for(const s of sides)m.box(x+s*1.191,y-.029,.051,.067,2.347,.106,0x8c8c80)
          if((i+2*j)%5===2)m.wall(x+.371,y+.059,.062,.634,1.548,0x2e3d43)
        })
      }
    }
    for(let i=0;i<=19;i++){
      const x=step*(i-9.5),base=Math.abs(x)<6.637?floor+4.074:floor-.277
      const h=high-base
      m.box(x,base,.347,.542,h,.711,cream,Skin.panel)
      m.detail(()=>{
        for(const s of sides)m.box(x+s*.354,base,.149,.187,h,.301,trim,Skin.ashlar)
        if(i===6||i===13)m.box(x,high-.811,.45,.37,1.668,1.181,stone)
      })
    }
    m.box(0,high-.178,.393,span+.136,.267,.81,trim)
    for(let i=0;i<5;i++){
      const y=floor+(i?i*pitch-.644:-.153)
      if(i>1)grille(m,-span/2,span/2,y)
      else for(const s of sides){
        const l=6.657+(i===0?.389:0)
        grille(m,s>0?l:-span/2,s>0?span/2:-l,y,i?1.338:1.004)
      }
    }
  })
}

function southFacade(m:Model){
  m.at(side,0,south,0,()=>{
    const left=inset-side,right=east-side
    for(let j=0;j<5;j++){
      const y=windowSill+j*pitch
      if(j>0)pane(m,0,y,4.154,2.551,j===1,6)
      for(const u of [-8.392,-5.748,-3.831,3.83,6.592])pane(m,u,y,1.463,2.513,j<2)
      const a=floor+(j?j*pitch-.688:-.63)
      if(j<2){
        grille(m,left,-3.563,a,1.118)
        grille(m,3.546,right,a,1.118)
      }else grille(m,left,right,a,1.162)
    }
    m.detail(()=>{
      for(const x of [-6.943,-2.613,2.687,5.193,7.734])m.box(x,floor-.043,.157,.279,high-floor,.321,cream,Skin.panel)
    })
  })
}

function studios(m:Model,n:number,w:number,levels=4,b=3.724,p=3.736){
  line(n,w-w/n,x=>{
    for(let i=0;i<levels;i++)pane(m,x,b+p*i,w/n*.617,2.165,false,3)
  })
  for(let i=0;i<levels-1;i++)grille(m,-w/2,w/2,b+2.27+p*i,.953)
}

function courtWing(m:Model){
  const mid=(west+inset)/2,z=(rear+innerZ)/2
  body(m,west,inset,innerZ,front,high+.028)
  body(m,inset,innerX,innerZ,south,high)
  body(m,west,garden,rear,innerZ,high-.094)
  body(m,garden,neck,rear,court,short)
  body(m,neck,stem,rear,head,short+.047)
  rim(m,mid,(innerZ+front)/2,high+.019,inset-west,front-innerZ)
  rim(m,(inset+innerX)/2,(innerZ+south)/2,high-.027,innerX-inset,south-innerZ)
  rim(m,(west+garden)/2,z,high-.087,garden-west,innerZ-rear)
  rim(m,(neck+stem)/2,(rear+head)/2,short+.039,stem-neck,head-rear)
  rim(m,(neck+garden)/2,(rear+court)/2,short,neck-garden,court-rear)
  m.at(mid,0,front,0,()=>studios(m,11,40.135,5,4.411,3.684))
  m.at(west,0,(front+rear)/2,-Math.PI/2,()=>studios(m,14,51.969,4,7.012,3.946))
  m.at((garden+west)/2,0,rear,Math.PI,()=>studios(m,4,13.664,5,3.65,3.833))
  m.at((garden+stem)/2,0,rear,Math.PI,()=>studios(m,5,18.941,4,3.414))
  m.at(stem,0,(rear+head)/2,Math.PI/2,()=>studios(m,7,24.682))
  m.at((stem+neck)/2,0,head,0,()=>studios(m,4,16.316))
  m.at(garden,0,(court+innerZ)/2,Math.PI/2,()=>studios(m,4,13.587,5,3.911))
  m.at((garden+innerX)/2,0,innerZ,Math.PI,()=>studios(m,8,28.36,5,3.939))
  m.at(innerX,0,(lab+innerZ)/2,-Math.PI/2,()=>studios(m,11,41.42,5,3.539))
}

// Lower, glazed laboratory ranges toward East Lake. The small hall
// returns along the north end of the lawn facade.
function laboratories(m:Model){
  const mid=(corner+far)/2,z=(lake+lab)/2
  body(m,corner,far,lake,lab,lowLab)
  body(m,low,end,outer,north,endLab)
  rim(m,mid,z,lowLab,far-corner,lab-lake)
  rim(m,(low+end)/2,(north+outer)/2,endLab,end-low,north-outer)
  m.at(mid,0,lake,Math.PI,()=>studios(m,13,52.455,3,1.816,3.946))
  m.at(corner,0,z,-Math.PI/2,()=>studios(m,8,32.123,3,1.872,3.912))
  m.at((corner+innerX)/2,0,lab,0,()=>studios(m,12,45.449,3,2.03,3.904))
  m.at(far,0,(lake+north)/2,Math.PI/2,()=>studios(m,3,north-lake-1.673,3,1.884,3.9))
  m.at((end+low)/2,0,outer,Math.PI,()=>{
    line(5,16.336,x=>pane(m,x,1.93,3.656,7.24,false,4))
  })
  m.at((end+east)/2,0,north,0,()=>{
    line(4,12.544,x=>pane(m,x,2.131,3.195,6.994,true,3))
  })
  m.at(end,0,(north+outer)/2,Math.PI/2,()=>{
    line(3,6.315,x=>pane(m,x-2.864,5.781,1.944,2.744))
    m.box(0,.209,.063,north-outer,.658,.139,steel)
  })
  m.at(low,0,(north+outer)/2,-Math.PI/2,()=>studios(m,4,14.998,2,2.247,4.461))
  m.at((far+east)/2,0,north,Math.PI,()=>line(2,3.97,x=>{
    for(let i=2;i<5;i++)pane(m,x,windowSill+i*pitch,2.202,2.376)
  }))
}

export function songTen(m:Model){
  m.at(song10.x,song10.level,song10.z,song10.yaw,()=>{
    body(m,innerX,east,north,south,high)
    rim(m,(innerX+east)/2,centre,high,east-innerX,span)
    lawnFacade(m)
    southFacade(m)
    courtWing(m)
    laboratories(m)
    structureGround(m)
    structureEntry(m)
  })
}
