import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { cement, limestone, reveal, weathered } from './heritage.ts'
import { type V3 } from './math.ts'

const steel=0x303339,glass=0x465567,wall=0xc9c0b3,stone=0xbbae9f
export const labSill=4.145, labLintel=5.782, labBelt=2.846
export const labWindow={pitch:.279,width:.227,margin:.406}

// The core stops behind the sash. Cut each reveal all the way back to
// the frame, including the return that shows when a light is open.
function recess(m:Model,x:number,y:number,w:number,h:number,z:number){
  const l=x-w/2,r=x+w/2,t=y+h
  m.wall(x,y,z-.085,w+.033,h+.033,reveal)
  for(const s of sides){
    const u=s>0?r:l,d=s>0?z-.063:0,f=s>0?0:z-.063
    m.quad([u,y,d],[u,y,f],[u,t,f],[u,t,d],s>0?0x877964:weathered,Skin.render,-z,h,.79)
  }
  m.quad([l,y,0],[r,y,0],[r,y,z-.063],[l,y,z-.063],stone,Skin.granite,w,-z)
  m.quad([l,t,z-.063],[r,t,z-.063],[r,t,0],[l,t,0],0x756550,Skin.render,w,-z)
}

function swing(m:Model,x:number,y:number,w:number,h:number,angle:number){
  m.at(x,y,-.106,angle,()=>{
    const u=angle>0?-w/2:w/2
    // A pair of panes in one moving frame. Leave the opening behind it
    // dark so the original reflection isn't still visible on the wall.
    for(const s of sides){
      m.box(u+s*(w-.038)/2,0,0,.038,h,.043,steel)
      m.box(u,(h-.039)*(.5+.5*s),0,w,.039,.046,steel)
      m.wall(u,.036,.01*s,w-.067,h-.071,0x7891a1,Skin.glass,1,2)
    }
    m.box(u,h*.5-.013,0,w,.027,.041,steel)
  })
}

function upperSash(m:Model,x:number,w:number,open:number){
  const h=labLintel-labSill,y=labSill,z=-.151
  recess(m,x,y,w,h,z)
  m.wall(x,y,z,w,h,steel)
  if(!open)m.wall(x,y+.043,z+.012,w-.085,h-.086,glass,Skin.glass,2,4,.706)
  else {
    const pane=(w-.126)*.5,light=h*.5-.065
    for(const s of sides)for(const t of sides){
      const v=y+.044+(t+1)*h*.25
      if(Math.sign(open)===t && (Math.abs(open)>1||s===1)){
        m.wall(x+s*(pane+.045)/2,v,z+.014,pane,light,0x26282a)
        swing(m,x+s*(w*.5-.041),v,pane,light,s*(t>0?.894:.681))
      }else m.wall(x+s*(pane+.045)/2,v,z+.012,pane,light,glass,Skin.glass,1,2)
    }
  }
  m.detail(()=>{
    m.box(x,y+.021,z+.032,.052,h-.042,.046,steel)
    m.box(x,y+h*.5-.025,z+.035,w,.05,.054,steel)
    for(const s of sides)if(!open||s!==Math.sign(open))m.wall(x,y+h*(.5+.25*s)-.013,z+.031,w,.026,steel)
    m.box(x,y-.041,-.037,w+.052,.041,.236,stone,Skin.granite)
  })
}

export function upperLabWall(m:Model,w:number,n:number,front:boolean){
  const {width,margin,pitch}=labWindow
  const bay=(w-2*margin)/n,b=bay*width,d=bay*pitch
  const sill=labSill,h=labLintel-sill
  m.wall(0,labBelt+.418,0,w,sill-labBelt-.418,wall,Skin.washed,w,1)
  m.wall(0,labLintel,0,w,6.136-labLintel,wall,Skin.washed,w,1)
  m.box(0,3.933,-.034,w+.17,.074,.273,cement)
  let left=-w*.5
  line(n,bay*(n-1),(x,k)=>{
    for(const j of [-1,0,1]){
      const u=x+j*d,l=u-b/2
      m.wall((left+l)/2,sill,0,l-left,h,wall,Skin.washed,l-left,1,.867)
      const index=k*3+j+1
      const open=front?(index===0||index===1?1:index===10?2:index===16||index===18||index===20||index===22?-2:0)
        :index===4?-1:0
      upperSash(m,u,b,open)
      left=u+b/2
    }
  })
  m.wall((left+w/2)/2,sill,0,w/2-left,h,wall,Skin.washed,w/2-left,1,.867)
  line(n+1,bay*n,x=>{
    m.box(x,3.995,.043,.491,1.938,.127,0xbdb3a5,Skin.washed,.904)
    m.box(x,5.892,.061,.673,.177,.212,limestone,Skin.granite,.812)
    m.box(x,6.046,.071,.692,.041,.221,weathered)
  })
}

// Light enters the lower rooms through a wide centre pane flanked by
// much slimmer lights. Their horizontal rails don't run across the centre.
function squareSash(m:Model,x:number,y:number,w:number,h:number){
  const z=-.121
  recess(m,x,y,w,h,z)
  m.wall(x,y,z,w,h,steel)
  const side=w*.197,centre=w-2*side-.184
  for(const s of sides){
    m.wall(x+s*(centre*.5+.05+side*.5),y+.055,z+.013,side,h-.11,glass,Skin.glass,1,4,.656)
  }
  m.wall(x,y+.053,z+.013,centre,h-.106,0x3d494d,Skin.glass,1,3,.728)
  m.detail(()=>{
    for(const s of sides){
      m.box(x+s*(centre*.5+.024),y,z+.036,.048,h,.062,steel)
      m.box(x,y+h*(.5+s*.345)-.023,z+.031,w,.046,.044,steel)
    }
    m.wall(x,y+h*.368,z+.044,centre,.039,steel)
    m.box(x,y-.069,-.067,w+.114,.068,.219,stone,Skin.granite)
  })
}

function cornerBands(m:Model,w:number,span:number){
  for(const s of sides){
    const x=s*(w*.5-span*.5)
    for(let i=0;i<6;i++){
      const y=.537-i*.357
      m.box(x,y-.082,.029,span+.094,.089,.142,stone,Skin.render,.785)
      m.wall(x,y-.121,.009,span,.059,0x918476)
    }
  }
}

function downpipe(m:Model,x:number,level:number){
  const iron=0x4e5155
  m.column(x,level,.144,.074,labBelt-level+.067,iron,8)
  m.detail(()=>{
    for(let y=labBelt-.166;y>level+.136;y-=1.453){
      m.column(x,y,.144,.089,.118,0x3e4348,9)
      m.box(x,y+.019,.064,.129,.063,.179,steel)
      m.column(x,y+.075,.144,.096,.029,0x777573,9)
    }
    const spout:V3=[x,level-.056,.351]
    m.beam([x,level+.089,.144],spout,.077,iron,8)
  })
}

export function lowerLabWall(m:Model,w:number,face:number,door?:number){
  const front=face===0,side=face%2===1
  const coords:number[]=[]
  // The first and last lights sit out on the rusticated corners.
  coords.push(-w*.421)
  if(side)coords.push(-w*.29,w*.29)
  else line(12,w*.67,x=>coords.push(x))
  coords.push(w*.421)
  const strip=(y:number,h:number)=>{
    let l=-w/2
    for(const x of coords){
      if(door!==undefined&&Math.abs(x-door)<2.665)continue
      const b=side?1.092:1.36
      const r=x-b/2
      m.wall((l+r)/2,y,0,r-l,h,wall,Skin.washed,r-l,1,.913)
      squareSash(m,x,y,b,h)
      l=x+b/2
    }
    m.wall((l+w/2)/2,y,0,w/2-l,h,wall,Skin.washed,w/2-l,1,.913)
  }
  strip(.936,1.362)
  m.wall(0,2.298,0,w,labBelt+.418-2.298,wall,Skin.washed,w,1,.819)
  if(front){
    strip(-2.748,1.238)
    m.wall(0,-4.757,0,w,2.009,weathered,Skin.render)
    m.wall(0,-1.51,0,w,2.446,0xb6a998,Skin.washed,w,1,1.116)
  }else m.wall(0,-4.757,0,w,5.693,wall,Skin.washed,w,1,.806)
  cornerBands(m,w,side?w*.124:4.91)
  if(side){
    // The side projection has three almost full-height lights, its own
    // shallow tiled skirt, and a rain stack just beyond the outer pier.
    const b=w*.396
    m.box(0,-.721,.063,b,4.067,.207,wall,Skin.washed,.797)
    const opening=b*.141
    m.at(0,0,.362,0,()=>{
      const bay=b*.237,y=.233,h=2.287
      m.box(0,-1.002,-.131,b,1.235,.264,stone,Skin.granite)
      m.box(0,y+h,-.142,b,1.366,.285,wall,Skin.washed)
      line(3,bay*2,x=>{
        recess(m,x,y,opening,h,-.119)
        m.wall(x,y,-.115,opening,h,steel)
        m.wall(x,y+.055,-.092,opening-.117,h-.11,glass,Skin.glass,2,5,.772)
      })
      for(const t of sides){
        const a=bay+.5*opening
        m.box(t*bay*.5,y,-.136,bay-opening,h,.272,wall,Skin.washed)
        m.box(t*(a+b*.5)*.5,y,-.136,b*.5-a,h,.272,wall,Skin.washed)
        m.box(t*(b*.5-.286),.074,.036,.427,2.507,.169,stone,Skin.washed)
      }
    })
  }
  for(const x of side?[-.237,.237]:[-.244,.244]){
    if(door===undefined||Math.abs(w*x-door)>2.41)downpipe(m,w*x,front?-3.217:.198)
  }
}
