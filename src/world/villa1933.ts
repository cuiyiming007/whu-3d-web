import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { condensers } from './upperMasonry.ts'
import { dampBase } from './villaMasonry.ts'
import { lime, ochre, reliefPanel } from './villaJoinery.ts'
import { villaOpenings, type Light } from './villaOpenings.ts'
import { type Cross, cross, thirdPlaque } from './crossPlan.ts'
import { cornerPorch } from './crossPorch.ts'
import { crossRoof, eastEave } from './crossRoof.ts'
import { serviceWing } from './crossWing.ts'
import { crossGarden } from './crossGround.ts'
import type { Villa } from './villaPlan.ts'

const foot=0x94897b
function courses(m:Model,l:number,r:number,y:number){
  const w=r-l
  m.box((r+l)/2,-.653,.009,w,y+.653,.071,foot,Skin.ashlar)
  m.wall((r+l)/2,y-.036,.051,w,.039,0xa7a294,Skin.stone)
}
function paired(m:Model,l:number,r:number,x:number,top:number,p:Cross,brick:number){
  const {enclosed,span,low,win,high}=p
  const leaves=enclosed?2:3
  const lights:Light[]=[
    {x,y:low,w:span,h:win,leaves,transom:enclosed?0:.441,grille:enclosed,crossbars:!enclosed,surround:true},
    {x,y:p.top,w:span,h:high,leaves,transom:0,surround:true},
  ]
  villaOpenings(m,l,r,top,brick,lights,enclosed?lime:ochre)
  if(enclosed)reliefPanel(m,x,span,low+win+.062,p.top-.086)
  courses(m,l,r,p.level-.073)
  if(l<0)m.detail(()=>m.at(l+.955,0,.055,0,()=>dampBase(m,1.895,p.level-.114,Skin.ashlar,foot,enclosed)))
  m.wall(x,.248,.067,.248,.159,0x31302c,Skin.grille,5,1)
}

function marks(m:Model,p:Cross){
  if(p.enclosed){
    m.ellipsoid(.117,4.575,.039,.279,.279,.041,0x8b857e,26,6)
    m.ellipsoid(.117,4.575,.065,.264,.264,.04,0xeae8df,26,6)
    m.label(.116,4.582,.11,.356,.387,'一 区\n1 栋','#18334a','transparent')
  }else{
    const {x,y}=thirdPlaque
    m.box(x,y-.228,.038,.661,.506,.077,0x829b8c,Skin.metal)
    m.wall(x-.034,y-.223,.082,.009,.493,0xa5a498)
    m.label(x,y+.125,.087,.246,.092,'武汉大学','#192120','transparent')
    m.label(x,y+.042,.087,.574,.078,'金融发展与政策研究中心','#171b1a','transparent')
    m.label(x,y-.052,.087,.461,.061,'Center for Financial Development and\nPolicy Research, Wuhan University','#1d211e','transparent')
  }
}

function front(m:Model,p:Cross,brick:number){
  const {half:a,inner,eave,level,ridge,attic,small,enclosed}=p
  m.at(0,0,p.front,0,()=>{
    paired(m,-a,inner,-p.x,eave,p,brick)
    const window:Light={x:0,y:attic,w:enclosed?1.434:1.407,h:small,transom:0,leaves:enclosed?2:3,endsOpen:!enclosed,surround:true}
    villaOpenings(m,-a,a,ridge,brick,[window],enclosed?lime:ochre,[[-a,eave],[a,eave],[0,ridge]])
    marks(m,p)
  })
  const h=eastEave(p)
  m.at(0,0,p.wall,0,()=>paired(m,a,a+p.east,a+p.corner,h,p,brick))
  m.box((inner-a)/2,-2.68,p.front-p.depth/2,inner+a,2.551,p.depth,brick,Skin.bond)
  m.box(p.east/2,-2.572,-p.depth/2,2*a+p.east,2.45,p.front+p.wall,brick,Skin.bond)
  m.box((p.outer+inner)/2,-1.586,p.front-p.depth/2,p.outer-inner,1.394,p.depth,foot,Skin.ashlar)
  cornerPorch(m,p,brick)
  m.detail(()=>{
    // Only the masonry panels carry the outlets. Both doorways stay clear.
    for(const [x,z] of [[-p.x,p.front],[a+p.corner,p.wall]]){
      for(const u of sides)m.box(x+u*.15,.213,z+.057,.031,.216,.042,0x777265)
    }
    for(const x of [-a+.194,inner-.08])
      m.wall(x,level+.021,p.front+.012,.046,.027,0x62594c)
  })
}

function flanks(m:Model,p:Cross,brick:number){
  const {half:a,eave,front:b,enclosed,win:wing,depth,low,east}=p
  const trim=enclosed?lime:ochre,west=-a
  m.at(west,0,0,-Math.PI/2,()=>{
    const x=b-p.sideLight,w=enclosed?.461:.533
    const y=enclosed?4.544:4.615,h=enclosed?1.131:.971
    const lights:Light[]=[
      {x,y:low,w,h:wing,leaves:1,grille:enclosed,transom:enclosed?0:.431},
      {x,y,w,h,leaves:1,transom:0},
    ]
    villaOpenings(m,-b,b,eave,brick,lights,trim)
    if(enclosed){
      reliefPanel(m,x,w,low+wing+.073,y-.061)
      for(const level of [2.264,3.117])condensers(m,p.side+.621,level)
    }
    courses(m,-b,b,p.level-.066)
    m.detail(()=>{
      // The downpipes above this small shaded corner leave dark marks
      // on the side wall, and warmer stains above the plinth on No. 1.
      const z=p.side+.36,w=b-z,sill=p.level-.066
      m.at(z+w/2,0,.055,0,()=>dampBase(m,w,sill-.037,Skin.ashlar,foot))
      m.at(z+w/2,sill,.011,0,()=>dampBase(m,w,enclosed?1.54:1.103,Skin.bond,brick,enclosed))
    })
    m.wall(x,.239,.071,.223,.14,0x332c26,Skin.grille,5,1)
    m.box(p.side+.144,.352,.148,.264,eave-.37,.397,brick,Skin.bond)
  })
  const h=eastEave(p),mid=-depth/2
  const set=(x:number):Light[]=>[
    {x,y:low,w:1.094,h:1.476,transom:.422,grille:enclosed},
    {x,y:4.41,w:1.094,h:1.162,transom:0},
  ]
  m.at(a+east,0,mid,Math.PI/2,()=>{
    const d=b+mid
    villaOpenings(m,-d,d,h,brick,[-1.692,1.533].flatMap(set),trim)
    courses(m,-d,d,p.level-.054)
    if(enclosed)for(const u of [2.393,3.347])condensers(m,-2.713,u)
    m.detail(()=>line(2,3.316,u=>m.wall(u,.267,.069,.192,.116,0x483f38,Skin.grille,4,1)))
  })
  m.at(0,0,-b,Math.PI,()=>{
    const rear=[-1.679,1.433].flatMap(set)
    // The narrow light is just below the eaves, between the paired windows.
    if(!enclosed)rear.push({x:-.104,y:5.452,w:1.569,h:.538,transom:0})
    villaOpenings(m,-a,a,eave,brick,rear,trim)
    villaOpenings(m,-a-east,-a,h,brick,set(-a-p.corner),trim)
    courses(m,-a-east,a,p.level-.073)
  })
}

export function laterHouses(m:Model,h:Villa){
  const p=cross(h.no),brick=p.enclosed?0xbcb9ac:0x999587
  front(m,p,brick)
  flanks(m,p,brick)
  crossRoof(m,p,brick)
  serviceWing(m,p,brick)
  crossGarden(m,p)
}
