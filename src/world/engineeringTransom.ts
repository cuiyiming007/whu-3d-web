import { Model, Skin } from './mesh.ts'
import { type V3 } from './math.ts'
import { sides } from './details.ts'

const iron=0x475159,edge=0x657078
const glass=0x92a9b6

/** The iron window over the front door. The thin oblongs that turn
 * the corners are a separate border, outside the 5 by 6 square grid. */
export function transom(m:Model,width:number,height:number){
  const nx=5,ny=6
  const w=width*.877,h=height*.898,dx=w/nx,dy=h/ny
  const v=(x:number,y:number,l:number,r=.019,d=.047,c=iron)=>m.box(x,y,d,r,l,.028,c)
  const u=(x:number,y:number,l:number,r=.019,d=.047,c=iron)=>m.box(x,y-r*.5,d,l,r,.028,c)
  m.wall(0,0,0,width,height,glass,Skin.glass,1,1,.853)
  m.at(0,(height-h)/2,0,0,()=>{
    for(let i=0;i<=nx;i++)v((i-nx*.5)*dx,0,h,.037)
    for(let j=0;j<=ny;j++)u(0,j*dy,w,.034)
    m.detail(()=>{
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const x=(i-2)*dx,y=(j+.5)*dy
        // Two parallel rods run in each direction. Both ends land on
        // a horizontal or vertical bar. Four small diamonds meet there.
        const p=(a:number,b:number,k:number):V3=>[x+a*dx,y+b*dy,k]
        for(const s of sides)for(const t of sides){
          const d=.033+s*.008
          m.beam(p(-.5+.093+t*.093,s*(-.5+.093-t*.093),d),
            p(.5-.093+t*.093,s*(.5-.093-t*.093),d),.013,iron,4)
        }
      }
      // The two middle sashes have heavier outer frames.
      for(const [j,len] of [[1,1],[3,2]]){
        for(const s of sides){
          v(s*dx*1.5,j*dy,len*dy,.049,.079)
          u(0,(j+(s+1)*len*.5)*dy,dx*3,.056,.076)
        }
      }
      for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
        const x=(i-nx/2)*dx,y=j*dy,r=.06
        m.box(x,y-r*.5,.067,r,r,.036,edge)
        m.quad([x,y-.036,.091],[x+.036,y,.091],[x,y+.036,.091],[x-.036,y,.091],iron)
      }
      for(const s of sides){
        const a=(width-w)/4,b=(height-h)/4
        const xs=s*(width/2-a),ys=h/2+s*(h/2+b)
        for(let i=0;i<nx;i++){
          const x=(i-2)*dx
          for(const t of sides){
            u(x,ys+t*(b-.033),dx-.065)
            v(x+t*(dx*.5-.032),ys-b+.032,2*b-.064)
          }
        }
        for(let j=0;j<ny;j++){
          const y=(j+.5)*dy
          for(const t of sides){
            v(xs+t*(a-.036),y-dy/2+.031,dy-.062)
            u(xs,y+t*(dy*.5-.031),2*a-.072)
          }
        }
        for(let i=0;i<=nx;i++)v((i-nx*.5)*dx,ys-b,b*2,.033)
        for(let j=0;j<=ny;j++)u(xs,j*dy,2*a,.033)
        v(s*width/2,-2*b,height,.054)
        u(0,ys+s*b,width,.051)
      }
    })
  })
}
