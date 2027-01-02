import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { shade, type V3 } from './math.ts'

const metal=0x84433d, wire=0xbcb7ad
const cloth=[0xfffdf0,0xa1b7d0,0x282637,0x303958,0xecebf5,0x748aa5,0x333238,0xab9e98,0xe7dfbd,0x7a91a6,0x23232b,0xeee9de,0x4f6497]

// The shoulder wires (including the empty hangers) show against the
// darker gallery. Most of the clothes hang crosswise, in close bunches.
function garment(m:Model,x:number,y:number,z:number,seed:number,bare=false) {
  const color=cloth[seed%cloth.length]
  const dx=.188+.013*(seed%4),h=.596+.095*(seed%5)
  const p=(a:number,b:number):V3=>[x+dx*a+.021*b,y-h*b,z+.033*b+.024*Math.abs(a)]
  const frame=seed%7?0xd4d0c9:0x754d37
  m.quad(p(-.031,.112),p(.031,.112),p(.024,-.022),p(-.024,-.022),frame)
  for(const s of sides)
    m.quad(p(0,.112),p(s,.218),p(s,.201),p(0,.094),frame)
  if(bare){
    m.quad(p(-1,.218),p(1,.218),p(1,.202),p(-1,.202),frame)
    return
  }
  if(seed%4===0) {
    for(const s of sides)m.quad(p(s*.14,1.07),p(s*.93,1.07),p(s,.203),p(0,.203),color,0,1,1,.842)
    return
  }
  for(const s of sides){
    const tone=shade(color,s<0?.841:.981)
    m.quad(p(0,1),p(s*.947,.971),p(s,.206),p(0,.189),tone,0,1,1,.836)
    m.tri(p(0,.189),p(s,.206),p(s*.387,.151),tone)
    const arm=seed%3?.46:.814
    m.quad(p(s*.932,arm),p(s*1.21,arm+.041),p(s*1.284,.312),p(s,.206),shade(color,.789))
  }
}

export function laundry(m:Model,x:number,y:number,z:number,seed:number,pitch:number) {
  // A short metal stub at either end holds the line clear of the column.
  m.box(x,y,z,pitch,.016,.018,wire)
  for(const s of sides)m.box(x+s*(pitch/2-.129),y-.018,z-.067,.034,.036,.161,0x807d73)
  for(const s of sides){
    const key=seed*2+(s===1?1:0)
    const count=key%9===2?1:4+key%4
    const centre=x+s*(.547+.041*(key%4))
    line(count,(count-1)*.141,(dx,i)=>{
      const k=key*7+5*i
      m.at(centre+dx,y,z,1.396+.082*(k%5),()=>garment(m,0,0,0,k,k%13===2))
    })
  }
}

// A sheet is folded over the line. Both edges follow the wire at the
// top but separate at the hem, with a few of the folds picked up in shade.
function sheet(m:Model,x:number,y:number,z:number,span:number,index:number,count:number,k:number){
  const t=(index+.5)/count,wide=(.31+.027*(k%5))/count,h=.971+.123*(k%4)
  const c=[0xe1d6c8,0x93b3c9,0x726c89,0xdab6ad,0xb4ced0,0xf0e1ca,0x747d8d][k%7]
  const point=(i:number,r:number,s:number):V3=>{
    const u=i/4-1,p=t+u*wide
    const wave=Math.sin(k+i*1.883)
    return [x+span*p+.029*r*wave,y+1.833-.349*p*(1-p)-r*(h+s*.074+.049*wave),
      z+s*(.012+r*.031)+r*(.065*wave+.047*u)]
  }
  for(let i=0;i<8;i++){
    const tone=shade(c,.951+.07*Math.sin(i*1.421+k))
    m.quad(point(i,0,1),point(i+1,0,1),point(i+1,0,-1),point(i,0,-1),c)
    for(const s of sides){
      const p=(j:number,t:number)=>point(j,t,s)
      const band=(a:number,b:number,color:number)=>m.quad(p(i,b),p(i+1,b),p(i+1,a),p(i,a),color,0,1,1,.921)
      band(0,.899,tone)
      band(.899,.95,k%3?shade(tone,1.08):shade(tone,.764))
      band(.95,1,tone)
    }
  }
}

// T-shaped drying poles have tapered concrete feet. The sheets on the
// exposed terrace hang from the outer wires and leave a route between.
export function dryingLine(m:Model,width:number,y:number,z:number,count:number,seed:number,open=false) {
  const d=width/(count-1),reach=open?.694:.501
  line(count,width,(x,i)=>{
    m.column(x,y,z,.397,.419,open?0xb1a18d:0x463931,4,.261,Skin.weathered)
    m.box(x,y+.414,z,.384,.038,.384,open?0xcdbda7:0x615753,Skin.granite)
    m.box(x,y+.449,z,.127,.041,.127,0x563d34)
    m.column(x,y+.464,z,.031,1.35,metal,6)
    m.box(x,y+1.797,z,.047,.051,reach*2,metal)
    if(i===count-1)return
    for(const side of sides) {
      const v=z+side*(reach-.044)
      if(!open){
        m.box(x+d/2,y+1.805,v,d,.012,.012,wire)
        if(count>4&&(i+seed+side)%3===0)line(3,1.21,(u,j)=>
          m.at(x+d/2+u,y+1.807,v,(j-1)*.639+.3,()=>garment(m,0,0,0,3*i+seed+j)))
        continue
      }
      const sag=(t:number):V3=>[x+d*t,y+1.824-.349*t*(1-t),v]
      for(let j=0;j<6;j++)m.beam(sag(j/6),sag((j+1)/6),.007,wire,4)
      const n=4+(seed+i)%2
      for(let j=0;j<n;j++){
        const k=5*(i+1)+seed+side*3+2*j
        if(k%5!==0)sheet(m,x,y,v,d,j,n,k)
      }
    }
  })
}
