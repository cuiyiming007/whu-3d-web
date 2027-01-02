import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'
import { badge, piercedFace } from './villaMasonry.ts'
import { panelLeaf, plinth, porchBays } from './villaBays.ts'
import { rearDoor, crown } from './pairedDoors.ts'
import { reveal, soldier } from './upperMasonry.ts'
import { half, court, depth, base, threshold, door, deck, belt, upper, cap, eave, entry, leaf, ring, sill, lane } from './pairedPlan.ts'

export interface Pair {
  no:number,brick:number,trim:number,tile:number,paint:number
}

function sash(m:Model,p:Pair,w:number,h:number,open=false,uphill=false){
  const {no,paint}=p,high=h>1.4
  const pane=high?0x405053:0x384246
  const u=w-.121,b=h-(high?.452:.058)
  m.wall(0,0,-.254,w,h,shade(paint,.562))
  m.wall(0,.019,-.19,w-.039,h-.041,paint)
  m.wall(0,.059,-.172,u,b-.059,open?0x272722:pane,open?Skin.plain:Skin.glass,open?1:2,1,.803)
  const divided=no===6||no===4
  if(high){
    m.wall(0,b+.076,-.172,u,h-b-.141,pane,Skin.glass,divided?2:1,1)
    m.box(0,b,-.156,w-.063,.074,.06,paint)
  }
  if(!open)m.box(0,.047,-.16,.063,divided?h-.092:b-.034,.059,paint)
  else if(high)m.box(0,b+.069,-.16,.063,h-b-.118,.061,paint)
  m.detail(()=>{
    // Fine guards stay put when the painted casement swings out.
    if(uphill&&(no===6||no===7)&&h>.77){
      const col=no===7?0x928d83:0x897f73
      for(const s of sides){
        m.box(s*u*.25,.063,-.114,.015,h-.121,.016,col)
        for(let j=1;j<6;j++)m.box(s*u*.25,.061+(b-.063)*j/6,-.115,u/2,.013,.013,col)
      }
      if(high)m.box(0,(h+b)*.5,-.115,u,.014,.012,col)
    }else if(no===6&&h>.77){
      const col=high?0xb6ada4:0x897c72
      const count=high?4:3
      line(count,u*(count-1)/(count+1),x=>m.box(x,.069,-.104,.014,b-.067,.019,col))
      for(let j=1;j<(high?6:4);j++){
        const y=.068+(b-.068)*j/(high?6:4)
        m.box(0,y,-.099,u,.016,.016,col)
      }
    }
    if(open){
      for(const s of sides)m.at(s*u/2,0,-.068,s*(s>0?1.321:1.687),()=>{
        const x=-s*u/4
        for(const t of [0,1])m.box(x,.064+t*(b-.109),0,u/2,.042,.06,paint)
        for(const t of [0,1])m.box(-s*(.026+t*(u/2-.052)),.065,0,.049,b-.064,.061,paint)
        const sections=no===4?3:4
        for(let j=1;j<sections;j++)m.box(x,.066+(b-.068)*j/sections,0,u/2,.028,.033,paint)
      })
    }else if(no===4&&h>.76){
      // On the end wall the painted crosspieces follow the hinged
      // leaves. The fanlight above them is also split down the middle.
      for(let j=1;j<=2;j++)m.box(0,.063+(b-.063)*j/3,-.137,u,.039,.037,paint)
    }else if((no===6||no===7&&uphill)&&h>.76){
      const panes=uphill?3:high?4:3
      for(let j=1;j<panes;j++)m.box(0,.066+(b-.069)*j/panes,-.135,u,.029,.03,paint)
    }
  })
}

function uphillBase(m:Model,w:number,k:number){
  const a=w/2,b=2.878
  if(k===2)plinth(m,-a,a,b,.618)
  else{
    // The dressed stone changes direction below the little ventilator.
    // A horizontal belt at first-floor level continues round the corner.
    const p=(t:number,y:number):V3=>[k===1?t-a:a-t,y,.049]
    const f=(t:number)=>t<5.147?base:base+(b-base)*(t-5.147)/(w-5.147)
    for(const [from,to] of [[0,5.147],[5.147,w]]){
      m.quad(p(from,-.23),p(to,-.23),p(to,f(to)),p(from,f(from)),0xb2ada4,Skin.stone)
      m.detail(()=>{
        m.beam(p(from,f(from)-.324),p(to,f(to)-.324),.008,0x6d6861,4)
        for(let i=1;i<5;i++){
          const j=from+(to-from)*i/5
          m.beam(p(j,f(j)-.327),p(j,f(j)),.007,0x6d6861,4)
        }
      })
    }
  }
}

export function pairedWall(m:Model,p:Pair,w:number,k:number){
  const {no,brick,trim}=p
  const holes:[number,number,number,number][]=[]
  const win=(x:number,y:number,a:number,h:number,open=false)=>{
    holes.push([x,y,a,h])
    m.at(x,y,0,0,()=>{
      reveal(m,a,h,.269,brick)
      sash(m,p,a,h,open,k===2)
      if(y!==belt)m.box(0,-.152,.005,a+.193,.152,.194,trim)
    })
    soldier(m,x,y+h,a,.219,.009,shade(brick,1.057))
  }
  const bar=(l:number,r:number)=>m.box((l+r)*.5,belt-.135,.006,r-l,.135,.152,trim)
  if(!k){
    const dx=1.962,L=1.109
    for(const s of sides){
      for(const t of sides)win(s*dx+t*.962,1.215,.921,1.102)
      win(s*dx,belt,1.138,1.676,no===6&&s<0||(no===4||no===7)&&s>0)
      win(s*dx,cap,1.138,1.676,no===6&&s>0)
      win(s*4.719,1.215,.941,1.102)
      for(const y of [threshold,deck,upper]){
        const h=y===threshold?2.188:2.394
        const x=s*door
        holes.push([x,y,L,h])
        m.at(x,y,0,0,()=>reveal(m,L,h,.26,brick))
        panelLeaf(m,x,y,L,h,no===6?0x682d23:0x78362a,s>0)
        if(y!==threshold)win(s*4.72,y+.849,.955,1.605)
      }
      const edge=door+L/2
      plinth(m,s>0?edge:-half,s>0?half:-edge,base)
      bar(s>0?edge:-half-.079,s>0?half+.079:-edge)
    }
    plinth(m,-door+L/2,door-L/2,base)
    bar(-door+L/2,door-L/2)
  }else if(k===2){
    for(const s of sides){
      const mid=s*3.861,far=s*6.994,w=1.168
      win(far,belt,w,1.583)
      win(far,6.9,w,1.583)
      win(mid,3.154,w,.41)
      win(mid,5.179,w,1.221,no===6)
      win(mid,8.009,w,.469)
      win(s*entry,7.132,w,1.381,no===6&&s<0)
      holes.push([s*entry,sill,leaf,crown-sill+.01])
      m.at(s*entry,0,0,0,()=>rearDoor(m,p))
      const x=entry+leaf/2+ring
      bar(s>0?x:-half-.074,s>0?half+.074:-x)
    }
    bar(-entry+leaf/2+ring,entry-leaf/2-ring)
    uphillBase(m,w,k)
    badge(m,0,6.399,.009,no)
    if(no===6)m.detail(()=>{
      m.column(2.272,lane,.118,.068,3.006,0xc0b9a7,8)
      m.beam([2.272,5.319,.118],[2.144,5.57,.085],.069,0xc0b9a7,8)
    })
  }else{
    for(const t of sides){
      const x=(k===1?t:-t)*(depth/2-(t===1?2.098:2.391))
      win(x,belt,1.169,1.647,no===4&&k===1&&t>0)
      win(x,cap,1.169,1.661)
      if(t<0)win(x,1.215,.956,1.102)
      else win(x+(k===1?-1.147:1.147),1.922,1.165,.487)
    }
    uphillBase(m,w,k)
    bar(-w/2-.076,w/2+.076)
    m.detail(()=>m.column(k===1?-.338:.338,.538,.096,.037,7.39,0x4e463d,6))
  }
  if(k)piercedFace(m,-w/2,w/2,eave,brick,holes)
  else porchBays(m,half,eave,brick,holes,{court,deck,upper,roof:true})
}
