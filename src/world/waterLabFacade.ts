import { Model, Skin } from './mesh.ts'
import { turns } from './songyuanParts.ts'
import { east, edge, hall, inner, parapet, pier, pillar, portal, rows, soffit, stage } from './waterLabPlan.ts'
import { eave } from './waterLabRoof.ts'

export const alabaster=0xeeeae2,steel=0x383e43,blue=0x495f62,aluminium=0xb9bcbb
const border=5.018,brow=24.916

function head(m:Model,l:number,r:number,n:number,y=parapet,top=eave){
  const x=(l+r)/2,w=r-l
  m.wall(x,y,-.374,w,top-y+.012,0x373e41,Skin.glass,2*n,1)
  m.wall(x,top-.548,-.339,w,.554,0x979998,Skin.louver)
  for(let i=0;i<=n;i++){
    const u=l+i*w/n
    m.box(u,y,-.271,.631,top-y+.02,.451,0x757978)
    for(const s of turns)m.box(u+s*.202,y,-.056,.268,top-y+.016,.284,alabaster,Skin.panel)
    if(i<n)m.detail(()=>m.box(u+w/(2*n),y,-.297,.072,top-y-.569,.143,steel))
  }
}

function narrow(m:Model,x:number,bottom:number,w:number,h:number,count=1){
  m.wall(x,bottom,-.332,w,h,0x36454b,Skin.glass,1,count)
  m.box(x,bottom-.067,-.125,w+.148,.102,.362,aluminium,Skin.metal)
  m.detail(()=>{
    for(let i=0;i<count;i++)
      m.wall(x,bottom+(.781+i)*h/count,-.296,w,.082,steel)
  })
}

// Keep the recesses deep enough to read at an oblique street angle.
function facing(m:Model,l:number,r:number,y:number,h:number,xs:number[],w:number,height:number,sill:number,rows=1){
  const x=(l+r)/2
  m.box(x,y+sill+height,-.188,r-l,h-sill-height,.376,alabaster,Skin.panel)
  m.box(x,y,-.188,r-l,sill,.376,alabaster,Skin.panel)
  let a=l
  for(const u of xs){
    m.box((a+u-w/2)/2,y+sill,-.188,u-w/2-a,height,.376,alabaster,Skin.panel)
    narrow(m,u,y+sill,w,height,rows)
    a=u+w/2
  }
  m.box((a+r)/2,y+sill,-.188,r-a,height,.376,alabaster,Skin.panel)
}

function lightWing(m:Model,l:number,r:number,f:number,top:number){
  const w=r-l,d=f-hall,high=top-(eave-parapet),low=border+f*.19,x=(l+r)/2
  m.box(x,-2.386,(f+hall-.389)/2,w-.814,high+2.386,d-.389,alabaster,Skin.panel)
  m.box(x,high-.106,(f+hall)/2-.37,w-.86,top-high+.12,d-.173,alabaster)
  if(l===east){
    m.at(x,0,f,0,()=>{
      // Smaller east end on Guizi Road.
      const xs=[-7.852,-4.916,-1.978,1.978,4.916,7.852]
      facing(m,-w/2,w/2,-1.522,low+1.522,xs,1.319,2.953,2.051)
      facing(m,-w/2,w/2,low,high-low,xs,1.432,6.647,.962,3)
      m.box(0,low-.051,.049,w+.174,.147,.179,alabaster)
      head(m,-w/2+.784,w/2-.784,8,high,top)
    })
  }
  for(const s of turns){
    const xo=s>0?r:l
    m.at(xo,0,(f+hall)/2,s*Math.PI/2,()=>{
      const slots=[-15.085,-11.813,-9.674,-7.539,-2.867,.144,3.375,7.826,9.984,12.146,15.192]
      const xs=s===1?slots:slots.map(a=>-a).reverse()
      facing(m,-d/2,d/2,-1.486,low+1.486,xs,1.086,2.781,2.076)
      facing(m,-d/2,d/2,low,high-low,xs,1.071,high-low-1.64,.818,3)
      m.box(0,low-.076,.025,d,.143,.137,alabaster)
      head(m,-d/2+.43,d/2-.41,12,high,top)
    })
  }
}

function surround(m:Model,s:number){
  const a=s<0?-edge:portal,b=s<0?-portal:edge
  const c=(brow+portal)/2*s,w=brow-portal
  const slots=[14.844,17.998,21.16,24.327,31.119].map(v=>s*v).sort((a,b)=>a-b)
  facing(m,a,b,-1.125,border+1.125,slots,1.413,3.064,1.676)
  facing(m,s<0?-edge:brow,s<0?-brow:edge,border,parapet-border,[31.119*s],1.326,7.083,.821,3)
  m.box((a+b)/2,border-.061,.047,b-a+.17,.148,.145,alabaster)
  m.box((a+b)/2,parapet-.048,.008,b-a+.24,.146,.328,alabaster)
  m.box((portal+.249)*s,border,-.138,.498,parapet-border,.447,alabaster,Skin.panel)
  m.wall(c,border+.043,-.286,w-.124,parapet-border-.097,blue,Skin.curtain,8,2)
  for(let i=1;i<8;i++)m.box(c+w*(i/8-.5),border+.046,-.188,.073,parapet-border-.11,.253,steel)
  // Twelve separate sun blades. The projecting stone sill is lower.
  for(let i=0;i<12;i++){
    const y=border+.774+i*.773
    m.box(c,y,.116,w+.056,.169,.815,0xc0c0b9,Skin.metal)
    m.detail(()=>m.box(c,y-.067,.074,w-.024,.063,.742,0x62676a))
  }
}

export function glazedFront(m:Model){
  lightWing(m,east,inner,-.639,eave-.743)
  for(const s of turns){
    lightWing(m,s<0?-edge:portal,s<0?-portal:edge,0,eave)
    surround(m,s)
    for(const z of rows){
      const x=pillar*s,h=soffit-stage
      m.box(x,stage,z,pier-.134,h,1.232,0xb2afa6,Skin.panel)
      for(const t of turns)m.box(x+.392*t,stage,z,.442,h+.087,1.482,alabaster,Skin.panel)
    }
  }
  head(m,-edge+1.073,edge-1.073,18)
  const depth=13.087,z=-.497-depth/2
  m.box(0,soffit,z,2*portal,parapet-soffit,depth,steel,Skin.metal)
  m.box(0,soffit-.041,z,2*portal-.038,.124,depth-.447,0x9f9e96,Skin.panel)
  m.box(0,parapet,z-.074,portal*2,eave-parapet,depth+.127,0xb1b1a7,Skin.panel)
  for(const s of turns)m.at(0,0,z+s*depth/2,s===1?0:Math.PI,()=>{
    const y=soffit+.517,h=parapet-.528-y,w=portal*2-.116
    m.wall(0,y,.063,w,h,0x435d63,Skin.curtain,20,2)
    for(const t of [0,.113,.293,.714,1])m.box(0,y+h*t-.031,.108,w,.073,.119,steel)
    for(let i=0;i<=20;i++){
      const x=w*(i/20-.5)
      m.box(x,y,.105,.068,h,.134,steel,Skin.metal)
      if(i%4===1)m.detail(()=>{
        m.box(x+w/40,y+h*.281,.136,w/20-.123,h*.242,.074,0x728181,Skin.glass)
        m.box(x+w/40,y+h*.273,.243,w/20-.075,.111,.298,steel)
      })
    }
    m.box(0,soffit+.016,.046,w,.438,.197,steel,Skin.panel)
    m.box(0,parapet-.472,.054,w,.462,.221,steel,Skin.panel)
  })
  m.detail(()=>{
    for(const x of [-8.598,0,8.598])for(let i=0;i<5;i++){
      const v=-2.326-i*2.353
      m.column(x,soffit-.167,v,.127,.128,0x3e4243,8)
      m.ellipsoid(x,soffit-.151,v,.089,.049,.089,0xffedbf,8,3)
    }
    for(let i=0;i<35;i++)m.box(0,soffit-.066,-1.177-i*.347,2*portal,.047,.087,0x77776d)
  })
}
