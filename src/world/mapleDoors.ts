import { type Model, Skin } from './mesh.ts'
import { sides, line } from './details.ts'
import { plinth, study, mainCooler, boards } from './mapleDiningPlan.ts'
import { mapleLetters } from './mapleRelief.ts'
import { readingName } from './mapleName.ts'

const wall=0xd0cdc2,white=0xe3e0d6,gray=0xa9aaa3,grille=0xa2a095,glass=0x425555
const red=0xc82328,blue=0x395369,steel=0x374342,navy=0x2b404e

function redSign(m:Model,student:boolean,y:number,z:number){
  const w=student?2.409:2.633
  m.box(0,y,z,w,1.037,.093,red,Skin.lacquer)
  mapleLetters(m,student,y+.542,z+.048)
}

function compressor(m:Model,x:number,z:number){
  m.box(x,plinth,z,.832,1.381,.418,wall,Skin.panel)
  for(const h of [.067,.728])m.wall(x,plinth+h,z+.215,.77,.643,white,Skin.compressor,1,1)
  m.box(x,plinth,z,.842,.071,.482,gray)
}

function pier(m:Model,x:number){
  m.box(x,plinth,.19,.496,3.461,.6,wall,Skin.panel)
  for(const h of [1.004,2.021,3.04])m.box(x,plinth+h,.192,.504,.016,.602,0x727772)
  m.box(x,plinth+1.594,.501,.334,.394,.022,0x1f5846)
}

function glassDoors(m:Model,h:number,curtain:boolean){
  m.wall(0,plinth,.048,5.62,h,glass,Skin.glass,5,1)
  m.wall(0,plinth+2.142,.064,5.582,h-2.147,glass,Skin.glass,curtain?3:5,1)
  m.box(0,plinth+2.116,.067,5.671,.065,.11,steel)
  for(const s of sides){
    const x=s*.931
    m.wall(x,plinth,.104,1.829,2.114,0x596059,Skin.glass,2,1)
    if(curtain){
      m.box(x,plinth+2.09,.147,1.883,.086,.265,gray,Skin.metal)
      for(let j=-3;j<=3;j++){
        const u=x+j*.246
        m.wall(u,plinth+.022,.199,.253,2.072,j%2?0x596264:0x555955,Skin.channelGlass)
        m.box(u-.118,plinth+.037,.204,.014,2.041,.015,0x969080)
      }
      m.slab(x,plinth+.01,.653,1.698,.842,red,Skin.render)
      // Faint reflections and horizontal tapes on the clear PVC strips.
      m.detail(()=>{
        m.wall(x,plinth+1.971,.213,1.774,.026,0xa09f91)
        m.wall(x-.412,plinth+.884,.218,.214,.306,0x7e927d)
        m.wall(x+.368,plinth+1.39,.218,.29,.106,0x817356)
        m.wall(x,plinth+.022,.221,1.72,.034,0x4f5147)
      })
      m.label(x,plinth+2.576,.127,1.407,.539,'入口','#ec5042','transparent',undefined,c=>{
        c.scale(c.canvas.width/256,c.canvas.height/98)
        c.font='bold 73px "Noto Sans CJK SC",sans-serif'
        c.fillStyle='#e15339'
        c.strokeStyle='#dad5b5'
        c.lineWidth=3
        for(const [i,ch] of ['入','口'].entries()){
          c.strokeText(ch,38+104*i,75)
          c.fillText(ch,38+104*i,75)
        }
      })
    }else{
      m.box(x,plinth+.965,.114,.017,.497,.088,white)
      m.box(s*1.854,plinth+1.321,.114,1.906,.047,.113,0x50836c)
    }
  }
}

// Four risers across the entire entrance bay. A shallow band of pale
// panels projects over the dark glazing and carries the red name board.
export function studentEntry(m:Model){
  m.box(0,4.03,.947,32.341,1.247,2.041,white,Skin.render)
  m.box(0,5.241,.982,32.397,.092,2.074,gray,Skin.sheet)
  m.wall(0,3.611,.024,30.68,.44,0xbdb8ad,Skin.panel)
  m.detail(()=>line(26,31.31,x=>{
    m.wall(x,4.03,1.972,.014,1.244,0x827d78)
    m.box(x,4.012,.995,.014,.018,1.966,gray)
  }))
  for(const s of sides){
    const x=s*9.097
    m.wall(x,plinth+.143,.059,11.929,2.899,glass,Skin.glass,10,1)
    m.wall(x,plinth+2.139,.077,11.929,.899,glass,Skin.glass,10,1)
    m.box(x,plinth+2.115,.07,11.929,.062,.1,steel)
    for(const u of [3.066,9.221,15.346])pier(m,s*u)
    compressor(m,s*mainCooler,.489)
    m.box(s*2.32,5.003,.855,.947,.56,.464,gray,Skin.metal)
    m.wall(s*2.32,5.051,1.101,.911,.532,white,Skin.compressor,1,1)
  }
  line(15,29.594,x=>{
    m.wall(x,5.384,.017,1.383,2.158,0x536775,Skin.glass,2,1)
    m.box(x,5.302,.048,1.453,.088,.225,white)
    m.box(x,6.981,.064,1.395,.048,.097,wall)
  })
  for(const x of boards){
    m.box(x,plinth,1.013,.093,1.053,.091,0x465558)
    m.box(x,plinth,.998,.799,.081,.379,steel)
    m.box(x,plinth+.937,1.013,.866,.478,.114,steel)
    m.wall(x,plinth+.989,1.079,.772,.334,x<0?0xaa2424:0x277252)
    m.detail(()=>{
      for(const w of [.58,.435,.642])m.wall(x,plinth+.818+w*.64,1.086,w,.025,white)
    })
  }
  glassDoors(m,3.047,true)
  m.box(0,3.92,1.391,.542,.113,.356,white)
  redSign(m,true,4.092,2.014)
}

// On the adjoining wing the glazing continues above the entrance
// lintel and turns the corner beside the pedestrian terrace.
export function flavourEntry(m:Model){
  m.wall(-.593,plinth+.216,.019,25.186,4.678,0x3f5250,Skin.glass,23,2)
  for(const [a,b] of [[-13.285,-3.106],[3.106,12.021]]){
    const w=b-a,x=(a+b)/2
    m.wall(x,plinth+.263,.045,w,2.838,glass,Skin.glass,Math.round(w/1.118),2)
    line(9,w-.181,u=>m.box(x+u,plinth+.197,.085,.047,4.786,.095,steel))
    for(const y of [1.514,2.147,3.276,3.511,4.051])
      m.box(x,plinth+y,.074,w,.052,.086,steel)
    m.box(x,plinth+.194,.062,w,.086,.172,gray)
  }
  for(const s of sides)pier(m,s*3.103)
  m.box(2.215,3.763,.566,10.953,1.232,1.321,white,Skin.panel)
  m.box(2.215,3.702,.598,10.979,.064,1.261,gray)
  glassDoors(m,3.148,false)
  compressor(m,5.441,.472)
  compressor(m,6.314,.472)
  redSign(m,false,3.854,1.274)
  m.box(-.336,5.25,.507,27.291,1.169,1.486,white,Skin.panel)
  m.box(-.336,5.192,.517,27.328,.073,1.512,gray)
}

// The little paired arcs repeat in horizontal courses. At the sides
// the same links fold inwards as the grille contracts.
function foldingGate(m:Model,x:number,y:number,w:number,h:number,n:number,k:number){
  const dx=w/n,dy=h/k
  m.box(x,y,.146,w,.063,.082,grille)
  line(n+1,w,u=>m.box(x+u,y,.169,.024,h,.038,grille))
  m.detail(()=>{
    for(let j=0;j<k;j++){
      const a=y+dy*(j+.5)
      for(let i=0;i<n;i++){
        const mid=x+w/2-(i+.5)*dx
        // Facing arcs meet at the stile and intersect twice per bay.
        // Use thin bands so the gaps stay open even in a close view.
        for(const s of sides){
          const point=(t:number,e:number):[number,number,number]=>[
            mid+s*dx*(.489-.978*t*t),a+t*.135+e*.007,.198+s*.006]
          for(let q=0;q<8;q++){
            const l=q*.25-1,r=l+.25
            m.quad(point(l,-1),point(r,-1),point(r,1),point(l,1),0xdbd6ca)
          }
        }
      }
    }
  })
}

export function readingEntry(m:Model){
  m.at(0,study,0,0,()=>{
    for(const s of sides){
      m.box(s*2.654,0,.048,.384,3.146,.233,wall,Skin.panel)
      m.box(s*2.422,0,.108,.083,2.189,.086,grille)
      for(const x of [4.027,7.258,10.489,13.72]){
        m.wall(s*x,.763,.021,1.954,2.137,blue,Skin.glass,2,1)
        m.wall(s*x,2.159,.043,1.936,.706,blue,Skin.glass,2,1)
        m.box(s*x,2.119,.069,1.962,.082,.119,navy)
        m.box(s*x,.691,.099,2.139,.077,.269,white)
      }
    }
    m.wall(0,0,.044,4.918,2.897,0x37383a,Skin.glass,6,1)
    m.wall(0,2.175,.069,4.873,.757,navy,Skin.glass,4,1)
    for(const u of [-1.499,0,1.499])m.box(u,2.165,.104,.061,.742,.071,navy)
    m.box(0,2.14,.124,4.924,.082,.139,grille)
    foldingGate(m,0,2.214,4.892,.704,34,1)
    foldingGate(m,-1.989,0,.898,2.15,16,4)
    foldingGate(m,1.219,0,2.427,2.15,17,4)
    // The folded left grille stops just short of the door. One glazed
    // leaf opens out onto the bridge, the other stays in its blue frame.
    m.wall(1.22,.065,.061,2.341,2.061,0x968465,Skin.channelGlass)
    m.wall(.892,.157,.073,.667,1.793,0xb3a784,Skin.render)
    m.wall(-.478,.301,.067,.596,1.19,0xaba18c,Skin.render)
    for(const u of [-1.517,-.75,-.008])m.box(u,.034,.095,.057,2.111,.087,navy)
    const leaf=(u:number)=>{
      m.wall(u,.084,.016,.702,2.013,0x4a5561,Skin.glass,1,1)
      for(const y of [.056,2.031])m.box(u,y,0,.751,.065,.07,blue)
      for(const s of sides)m.box(u+s*.366,.039,0,.036,2.054,.076,blue)
    }
    m.at(-1.12,0,.136,0,()=>leaf(0))
    m.at(-.033,0,.135,1.222,()=>{
      leaf(-.361)
      m.box(-.654,.803,.059,.026,.566,.051,steel)
    })
    m.wall(-1.037,1.18,.163,.24,.168,0xebe8dd,Skin.render)
    m.wall(-1.037,1.276,.172,.211,.019,0x866365)
    m.box(-.912,.817,.191,.029,.483,.045,grille)
    m.box(0,2.889,.558,5.362,.492,1.291,0xf3ecdf,Skin.slip)
    readingName(m)
    for(const x of [-1.471,0,1.471]){
      m.column(x,2.829,.781,.15,.063,0x908978,12)
      m.column(x,2.826,.781,.128,.015,0xf8e9c0,12)
    }
    m.box(2.636,1.724,.179,.308,.181,.048,blue)
    m.column(-2.654,0,.242,.049,2.927,white,7)
    for(const s of sides)for(const h of [.916,1.641,2.18])
      m.wall(s*2.654,h,.167,.384,.016,0x80807a)
    m.box(0,4.128,.813,34.167,1.211,1.912,wall,Skin.render)
    m.box(0,5.299,.815,34.211,.088,1.943,gray)
    m.detail(()=>line(35,34.129,x=>m.wall(x,4.128,1.774,.019,1.168,0x887e77)))
    line(122,33.91,x=>m.box(x,4.036,.779,.078,.127,1.931,0x535d64))
  })
}
