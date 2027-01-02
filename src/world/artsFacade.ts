import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { reveal, timber } from './heritage.ts'
import { artsEnds } from './artsEnds.ts'
import { artsGallery } from './artsGallery.ts'
import { outdoorUnit } from './hallFittings.ts'
import { hallDoor } from './sisterDoor.ts'

const plaster=0xedd09a,lime=0xece9df
const pane=1.036,height=1.097

// Render the wall around each opening. The glass is recessed, the guard
// stands in the reveal, and the narrow lower sill projects beyond both.
// Through the five thicker red rods on the ground floor the darker sash
// and two stiles are still visible. One floor higher, the horizontal
// cross-bar runs through a finer grille. The two raised lights over the
// door are glazed without that grille.
function square(m:Model,x:number,y:number,row:number,south:boolean) {
  const high=row===3,low=south&&row===0
  m.wall(x,y,.017,pane,height,reveal)
  m.wall(x,y+.009,.033,pane-.024,height-.023,timber)
  m.wall(x,y+.062,.055,pane-.124,height-.135,high?0x6b7477:0x666966,Skin.glass,high?3:2,1,.74)
  m.detail(()=>{
    m.box(x,y-.024,.103,pane+.037,.032,.148,0x9a866c)
    for(const t of sides){
      m.wall(x,y+height*.5+t*.341,.079,pane-.093,.023,timber)
      m.box(x+(.5*pane-.039)*t,y,.073,.043,height,.064,timber)
    }
    if(high){
      for(const t of sides)m.wall(x+t*.253,y+.041,.091,.026,height-.095,timber)
      return
    }
    m.wall(x,y+.047,.078,.038,height-.096,0x503830)
    if(low){
      line(7,.726,u=>m.wall(x+u,y+.076,.089,.014,height-.147,0x383c36))
    }
    const n=low?5:row===1&&Math.abs(x)<1?9:7
    const bar=low?.023:.018,paint=low?0x7b3c2c:0x573a30
    line(n,low?.759:.786,u=>m.box(x+u,y,.126,bar,height,bar,paint,Skin.metal))
    const rail=(at:number)=>m.box(x,y+at-bar/2,.113,pane-.065,bar,.021,paint,Skin.metal)
    if(low){
      rail(.228)
      rail(.894)
    }else if(n===9){
      rail(.353)
      rail(.727)
    }else{
      rail(.556)
      if(!south){rail(.268);rail(.838)}
    }
  })
}

function cooling(m:Model,i:number) {
  // The two units above the eastern lintel stand higher than the
  // adjacent one, on short, separate angle brackets.
  const layout=i===0?[[-6.86,8.044],[-2.424,8.044],[-5.931,1.281],[5.544,3.472],[7.131,3.46],[7.212,.849]]:
    i===1?[[-9.31,8.016],[-6.203,8.016],[-3.143,8.016],[.662,6.715],[7.43,8.016],[8.624,8.016],[10.412,8.016],
      [-10.312,3.474],[-6.244,3.489],[-2.063,3.539],[-.747,3.774],[.724,3.768],[6.21,3.452]]:
    [[-6.264,7.972],[3.688,7.944],[5.067,3.49],[-5.438,1.319]]
  m.detail(()=>{
    for(const [x,y] of layout){
      const low=y<4&&i===1,side=low&&Math.abs(x+2.063)<.01
      outdoorUnit(m,x,y,side,low?(side?.148:.326):.306)
    }
    if(i===1){
      // The rectangular bracket under the upper left light is empty.
      const x=-1.016
      for(const y of [6.021,6.689]){
        m.box(x,y,.172,.129,.108,.072,0x493d30,Skin.metal)
        m.beam([x,y+.035,.186],[x,y+.068,.705],.034,0x292721,6)
      }
      m.box(x,6.053,.69,.064,.716,.068,0x3f372d,Skin.metal)
      m.beam([1.378,7.092,.236],[1.596,8.511,.221],.037,0xcebfb4)
      m.beam([.996,6.832,.232],[1.379,7.092,.236],.036,0xcdbfb6)
      m.beam([-1.757,3.941,.264],[-1.312,3.878,.214],.013,0xf8e8cd)
      m.beam([-1.313,3.878,.214],[-1.108,3.953,.221],.013,0xf8e8cd)
      m.beam([.936,3.798,.204],[1.564,3.489,.219],.013,0xf8e8cd)
      m.beam([1.562,3.489,.219],[2.104,3.589,.142],.013,0xf8e8cd)
    }
  })
}

export function artsFacade(m:Model,span:number,i:number) {
  const long=!!(i%2),south=i===0,n=long?7:5,d=long?1.543:1.556
  const halfField=n*d,door=south||long
  const infill=(l:number,r:number,y:number,h:number,finish:number)=>{
    if(h>0&&r>l)m.box((l+r)/2,y,.068,r-l,h,.143,finish,Skin.render)
  }
  // The pale repaint on the south face ends at the second window row.
  const base=south?lime:plaster,start=door?.825:0
  for(const s of sides){
    m.box(s*(span+start)*.5,-.43,.064,span-start,.951,.193,0x837463,Skin.ashlar)
    const gap=door?1.454:0
    m.box(s*(span+gap)*.5,1.441,.11,span-gap,.323,.163,south?0xe3ddcc:0xdbc392)
  }
  line(n*2,(2*n-1)*d,(x,k)=>{
    const middle=k===n-1||k===n,open=middle&&door
    let last=open?2.695:.521
    for(const [j,y] of [2.262,4.218,middle?7.453:5.857].entries()){
      if(open&&j===0)continue
      const finish=j===0?base:plaster
      infill(x-d/2,x+d/2,last,y-last,j<=1?base:plaster)
      infill(x-d/2,x-pane/2,y,height,finish)
      infill(x+pane/2,x+d/2,y,height,finish)
      square(m,x,y,middle&&j===2?3:j,south)
      last=y+height
    }
    infill(x-d/2,x+d/2,last,8.58-last,plaster)
  })
  artsEnds(m,span,i,halfField)
  if(door)hallDoor(m,south,true)
  artsGallery(m,span,long,south,i===1)
  cooling(m,i)
}
