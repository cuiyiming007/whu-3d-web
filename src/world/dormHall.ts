import { Model, Skin } from './mesh.ts'
import { shade, type V2, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { dormFlights, DORM, RISER, TREAD, STAIR_BACK } from './terrain.ts'
import { aisle, archHalf, archBack, archFront, thickness } from './dormArch.ts'
import { entrance, jamb, top } from './dormDoor.ts'

const sash=0x622631, wood=0x652d28
const buff=0xd7cbb6, dressed=0xb6a690, reveal=0x938473, brick=0x948975
const first=27*RISER, story=DORM.storey

// Two opposed spirals share the central stroke. Both rails meet on
// mitres at the turns, so a visitor looking up can see the carved return.
export function fret(m:Model,x:number,y:number,z:number,width:number,count:number) {
  const pitch=width/count
  const spiral:V2[]=[[2,2],[2,4],[4,4],[4,0],[0,0],[0,6],[6,6]]
  const pair=[...spiral,...spiral.slice().reverse().map(([a,b]):V2=>[12-a,6-b])]
  const rise=count===1?.533:.569
  m.wall(x,y,z,width,rise,0xafa08e,Skin.granite)
  const foot=x-width/2
  for(let j=0;j<count;j+=2){
    const half=j+1===count
    const points=half?spiral:pair
    const scale=(half?pitch:pitch*2)/(half?7.12:13.12)
    const span=rise/7.06
    // Offset a turn by the normals of the entering and departing runs.
    const edges=points.map(([a,b],i)=>{
      let dx=0,dy=0
      for(const k of [i-1,i]){
        if(k<0||k+1===points.length)continue
        dx+=Math.sign(points[k+1][1]-points[k][1])
        dy+=Math.sign(points[k+1][0]-points[k][0])
      }
      return (s:number,d:number):V3=>[
        foot+j*pitch+scale*(a+.56+dx*s*.477),
        y+rise-span*(b+.53-dy*s*.477),z+d]
    })
    const lip=.052
    for(let i=1;i<edges.length;i++){
      const a=edges[i-1],b=edges[i]
      m.quad(a(-1,lip),b(-1,lip),b(1,lip),a(1,lip),0xdacbb6,Skin.granite)
      m.quad(a(-1,0),b(-1,0),b(-1,lip),a(-1,lip),0x897560,Skin.granite)
      m.quad(a(1,lip),b(1,lip),b(1,0),a(1,0),0x9c8972,Skin.granite)
    }
    const a=edges[0],b=edges[edges.length-1]
    m.quad(a(1,0),a(-1,0),a(-1,lip),a(1,lip),0xb9a88f)
    m.quad(b(-1,0),b(1,0),b(1,lip),b(-1,lip),0xa99a87)
  }
}

// A partially drawn curtain behind some of the opened windows.
// Pleats have a shallow zigzag section, visible at oblique angles.
export function curtain(m:Model,x:number,y:number,z:number,w:number,h:number,drawn:boolean,seed=Math.abs(Math.round(x*11+y*23))) {
  if(drawn){
    // The short end of the fabric falls towards the middle of the opening.
    // It is more tightly gathered at the top than above the sill.
    const edge=x+w/2-.043,pleats=24
    const point=(i:number,t:number):[number,number,number]=>{
      const k=i/pleats,fold=Math.sin((i+.7)*1.42)
      return [edge-(1-k)*w*(.48-.084*t),y+t*h+.009*fold*(1-t),z+.008*fold]
    }
    for(let j=0;j<2;j++)for(let i=0;i<pleats;i++){
      const t=j*.783,u=j?1:.783
      const light=.911+.21*Math.cos(i*1.42+.34)+.062*Math.sin(i*.58)
      m.quad(point(i,t),point(i+1,t),point(i+1,u),point(i,u),
        shade(0x586074,light*(j?.57:1)),Skin.plain,1,1,j?1.74:.887)
    }
    return
  }
  if(seed%4===1||w<.74)return
  const tone=[0x827264,0x887874,0x656063,0x756257,0x5f666c][seed%5]
  const width=w*(seed%3===0?.38:.91),n=Math.floor(width/.043)
  const left=x-w/2+.046,dx=width/n
  for(let i=0;i<n;i++){
    const a=left+dx*i,b=a+dx
    const u=z+.006*(i%2),v=z+.006*((i+1)%2)
    m.quad([a,y,u],[b,y,v],[b,y+h,v],[a,y+h,u],shade(tone,.716+.16*Math.sin(1.51*i)),0,1,1,.636)
  }
}

// One moving leaf in the narrow piercings flanking the roundel, two
// elsewhere. Each side of a projecting steel frame has its own glazing.
export function dormWindow(m:Model,x:number,y:number,z:number,w:number,h:number,open:boolean|'right'|'drape'=false,brickwork=true) {
  const single=w<.77, count=single?1:2, pane=(w-.025)/count
  m.wall(x,y-.026,z,w+.08,h+.063,0x564137)
  m.wall(x,y,z+.014,w,h,sash)
  if(open)m.wall(x,y+.042,z+.026,w-.073,h-.083,0x252228)
  else m.wall(x,y+.01,z+.028,w-.02,h-.02,0x465866,Skin.casement,count,1,.713)
  m.detail(()=>{
    // Soldier course over the brick openings only. The sill is visible
    // on the entrance block too. Its thin end joints are perpendicular.
    const width=w+.173
    m.box(x,y-.121,z+.061,width,.111,.233,0xae9c84,Skin.granite)
    m.wall(x,y-.12,z+.183,width,.11,0xbca992,Skin.panel,Math.round(width/.071),1)
    if(brickwork){
      // One narrow stone over each opening, set slightly below the
      // standing row of pale bricks and the dark head of the frame.
      m.wall(x,y+h+.041,z+.006,w+.117,.194,0xc2b39f,Skin.panel,Math.round(w/.071),1)
      m.box(x,y+h+.015,z+.017,w+.08,.048,.065,0x5c5045,Skin.granite)
      m.wall(x,y+h-.068,z+.036,w+.019,.088,0x4a3031)
    }
    for(const u of sides){
      m.box(x+u*(w/2+.011),y-.048,z-.016,.042,h+.098,.136,0x655446,Skin.ashlar)
      m.wall(x+u*(w/2-.024),y,z+.059,.062,h+.029,0x55262b)
    }
    m.wall(x,y-.039,z+.059,w+.015,.067,0x4f2a2d)
    if(!open)return
    curtain(m,x,y+.05,z+.037,w,h-.094,open==='drape')
    if(open==='right')m.wall(x-pane*.5,y+.01,z+.048,pane,h-.02,0x465866,Skin.casement,1,1,.78)
    for(const s of single?[-1]:open==='right'?[1]:sides)m.at(x+s*(w/2-.022),y+.021,z+.052,s*(1.427+.098*s),()=>{
      const a=-s*pane/2
      m.box(a,0,0,pane-.016,h-.043,.049,sash)
      for(const side of sides)m.wall(a,.005,.028*side,pane-.024,h-.056,0x4f636e,Skin.casement,1,1)
      for(const v of [.203,h-.291])m.box(0,v,0,.034,.091,.055,0xb18b67)
    })
  })
}

// The four landings line up with the four cut-corner doorways on each
// side of the flight, followed by progressively shorter brick walls.
export const dormDoors=dormFlights.slice(2).map(({z,first},j)=>{
  const below=dormFlights[1+j]
  return {z:(z+below.z-below.steps*TREAD)/2,y:first*RISER}
})

export function gallery(m:Model,side:number,bay:number) {
  const name=['辰宿列張','日月盈昃','宇宙洪荒','天地玄黃'][bay]
  const wall=(lo:number,hi:number,y:number,height:number,color:number,skin:number,z=0,ao=1)=>
    m.wall(side*(lo+hi)/2,y,z,hi-lo,height,color,skin,hi-lo,height,ao)
  m.at(side*aisle,0,0,-side*Math.PI/2,()=>{
    // Lowest, covered bay between the two arches.
    const depth=aisle-archHalf
    m.box(side*(archFront+archBack)/2,1.824,depth/2,archFront-archBack-thickness*2+.008,first-1.824,depth,0x958979,Skin.render,.737)
    m.box(side*(archBack+archFront)/2,first-.086,depth/2,archFront-archBack-thickness*2+.011,.096,depth+.012,dressed,Skin.granite)
    wall(archBack,archFront,first,13.034-first,0x807668,Skin.limeBrick,.012,.68)
    for(let j=0;j<3;j++)for(let i=0;i<3;i++) {
      const y=first+.682+story*i
      dormWindow(m,side*(60.211+2.384*j),y,.041,1.07,1.616,(i+j===3&&side>0)||(i===2&&j===2))
    }
    if(side<0){
      m.wall(side*63.332,2.514,depth+.016,1.271,1.963,0x453431)
      m.wall(side*63.332,2.566,depth+.029,1.114,1.819,wood)
      m.box(side*62.894,3.324,depth+.063,.112,.041,.073,0xb79764)
      m.box(side*64.845,3.277,depth+.041,.719,.902,.061,0xe2d7bc)
    }
  })
  m.at(side*DORM.stairHalf,0,0,-side*Math.PI/2,()=>{
    for(const [i,{z,y}] of dormDoors.entries()){
      const hi=i?z+1.273:archBack,lo=z-1.273
      wall(lo,hi,1.68,y-1.68,buff,Skin.render)
      m.at(side*z,y,.006,0,()=>entrance(m,name[i]))
      for(const s of sides){
        const x=s>0?(z+hi+jamb)/2:(z+lo-jamb)/2
        m.wall(side*x,y,.001,(s>0?hi-z:z-lo)-jamb, top+.008,buff,Skin.render)
      }
      wall(lo,hi,y+top,16-y-top,buff,Skin.ashlar)
      for(let l=i+1;l<4;l++)dormWindow(m,side*z,first+l*story+.682,.038,1.062,1.654,(i+2*l+bay+(side>0?2:0))%5===0,false)
      const next=(dormDoors[i+1]?.z??(STAIR_BACK-1.273))+1.273
      wall(next,lo,1.63,y+story-1.63,0xc8bba4,Skin.render,0,.672)
      if(i===3)continue
      const length=lo-next
      wall(next,lo,y+story,16-y-story,brick,Skin.limeBrick,0,.721)
      for(let j=i+1;j<4;j++){
        const h=first+j*story
        // Leave the casements beside the next landing closed. An open
        // leaf here would project at head height over the last treads.
        line(2,length*.49,(x,k)=>dormWindow(m,side*((lo+next)/2+x),h+.659,.029,
          1.096,1.682,j>i+1&&(i*3+j+side+2*k+bay)%4===0))
      }
      m.detail(()=>{
        m.box(side*(lo-.08),y+story,.081,.094,16-y-story,.162,reveal)
        m.box(side*(lo-.08),15.81,.116,.238,.173,.201,0xa79273)
      })
    }
    m.box(side*32.735,15.084,.045,3.66,.196,.087,0xc2b29e)
  })
}
