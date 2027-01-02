import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { clock } from './humanitiesClock.ts'
import { condenser, officeWindow } from './campusFittings.ts'
import { tileApron } from './campusEaves.ts'
import { clockRoof } from './humanitiesDeck.ts'
import { dial, parapet, portico, recess, towerSide } from './humanitiesPlan.ts'

export const porcelain=0xf0eee5,recessed=0xc5c2b9,join=0x7c7b75
export const slate=0x24423e,pane=0x34343b,bronze=0x3e3935

// Green tiles continue vertically below the sloping part of each cap.
export function tiledBand(m:Model,w:number,h:number){
  m.quad([-w/2,0,0],[w/2,0,0],[w/2,h,-.196],[-w/2,h,-.196],slate,Skin.roof,w*1.91,h*1.62,.831)
  m.box(0,-.078,-.126,w,.093,.291,0x1b322f)
  m.detail(()=>{
    const n=Math.floor(w/.194)
    line(n,w-.171,x=>{
      m.beam([x,.022,.015],[x,h+.021,-.183],.047,0x315254,5)
    })
  })
}

export function bonnet(m:Model,width:number,depth:number,top:number,run:number,rise:number,h:number){
  const w=width-.39,d=depth-.39
  m.at(0,top-rise-h,0,0,()=>{
    m.box(0,-.139,0,w,h+.141,d,slate,Skin.roof)
    facade(m,width,depth,span=>tiledBand(m,span,h))
    m.at(0,h,0,0,()=>facade(m,w,d,span=>tileApron(m,span,run,rise,slate,slate,run,run)))
    m.slab(0,rise+h-.005,0,w-1.97*run,d-1.97*run,0x444942,Skin.paving)
    m.at(0,rise+h,0,0,()=>facade(m,w-2*run,d-2*run,span=>{
      m.box(0,-.04,0,span+.135,.483,.176,0x263a35)
      m.box(0,.406,0,span+.249,.091,.26,slate,Skin.roof)
    }))
  })
}
export function waist(m:Model,w:number,y:number){
  for(let j=0;j<3;j++)m.box(0,y+j*.211,.045-.046*j,w,.163,.252,porcelain,Skin.ceramic,.889)
}

// Two rows of fixed lights. Transoms sit near the bottom of the lower
// row, where pale curtains hang behind the bronze mullions.
function ribbonWindow(m:Model,y:number,h:number,upper:boolean){
  const w=10.286,n=12
  line(n,w*(n-1)/n,(x,i)=>{
    const light=upper?i%3===2:![0,4,7,11].includes(i)
    m.wall(x,y,.056,w/n,h,light?(upper?0x566a74:0x405e73):pane,Skin.glass,1,1,.883)
    if(light&&!upper)m.detail(()=>m.wall(x+.121,y+.037,.065,.534,h-.067,0x456074,Skin.grille,6,1))
  })
  line(n+1,w,x=>m.box(x,y-.05,.089,.055,h+.086,.116,bronze))
  for(const v of [y-.06,y+h-.041])m.box(0,v,.116,w,.082,.137,bronze)
  if(!upper)m.box(0,y+.569,.128,w,.06,.079,bronze)
}

function clockFace(m:Model,west:boolean) {
  for(const s of sides){
    m.box(5.817*s,parapet-.389,.018,1.242,32.846-parapet+.389,.861,porcelain,Skin.ceramic,.937)
    for(let j=0;j<5;j++)m.wall(5.817*s,15.006+j*3.545,.457,1.237,.031,0xb8b8ae)
    condenser(m,s*5.829,12.303)
  }
  m.wall(0,12.254,.022,10.275,2.021,pane,Skin.glass,8,1)
  m.box(0,12.099,.124,1.912,2.236,.379,0x733e34,Skin.render)
  m.detail(()=>m.box(0,12.121,.317,.072,2.134,.041,bronze))
  ribbonWindow(m,15.488,2.335,false)
  waist(m,10.288,25.316)
  m.at(0,26.243,.213,0,()=>tiledBand(m,10.348,1.291))
  ribbonWindow(m,27.849,1.503,true)
  waist(m,10.259,29.489)
  m.at(0,30.579,.213,0,()=>tiledBand(m,10.348,1.447))
  if(west)m.at(0,dial.y,.051,0,()=>clock(m))
  else officeWindow(m,0,21.109,10.196,1.97,10,pane,bronze)
}

function cornerRoof(m:Model){
  // The stepped shoulders each cover a narrow shaft with a single roof plane.
  m.box(.032,12.068,0,5.378,15.972,3.169,porcelain,Skin.ceramic,.928)
  m.quad([-2.73,27.97,1.75],[2.741,27.97,1.75],[2.741,28.886,-1.786],[-2.73,28.886,-1.786],
    slate,Skin.roof,9.38,4.281)
  for(const s of sides){
    const x=s*2.706
    m.tri([x,27.979,-1.746],[x,27.979,1.72],[x,28.921,-1.746],porcelain,Skin.ceramic)
    m.beam([x,28.023,1.689],[x,28.911,-1.775],.159,porcelain,4)
    m.at(x,0,0,s*Math.PI/2,()=>{
      for(let j=0;j<4;j++)m.wall(0,15.026+j*3.534,.092,3.143,.039,join)
    })
  }
  for(let i=0;i<4;i++){
    const y=15.062+i*3.528
    m.at(.037,0,1.585,0,()=>officeWindow(m,0,y,.983,1.361,1,pane,bronze))
  }
}

export function clockTower(m:Model){
  const w=towerSide*2,d=portico-recess,v=(portico+recess)*.5
  m.box(0,5.639,v,w-.104,25.423,d-.043,porcelain,Skin.ceramic,.878)
  m.box(0,5.586,v,w-.103,.064,d-.048,bronze,Skin.grille,.577)
  for(const s of sides){
    m.at(0,0,s>0?portico:recess,s<0?Math.PI:0,()=>clockFace(m,s>0))
    m.at(towerSide*s,0,v,s*Math.PI/2,()=>{
      m.at(0,0,1.408,0,()=>cornerRoof(m))
      for(let i=0;i<5;i++){
        const y=15.103+i*3.541
        for(const j of sides){
          m.wall(j*5.103,y,.009,4.772,.03,join)
          if(i===1||j===s&&i===3)officeWindow(m,j*4.631,y+.52,1.017,1.433,1,pane,bronze)
        }
      }
      officeWindow(m,0,29.185,13.742,1.102,12,pane,bronze)
      m.at(0,30.602,.087,0,()=>tiledBand(m,14.882,1.426))
    })
  }
  m.at(0,0,v,0,()=>clockRoof(m))
}
