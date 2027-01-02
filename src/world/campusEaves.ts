import { Model, Skin } from './mesh.ts'
import { facade } from './details.ts'
import { shade, type V3 } from './math.ts'

// Straight pitches on the new buildings are different from the swept eaves
// at Lion Hill. Keep the tile coordinate in metres all the way to the hips.
function pitch(m:Model,l:number,r:number,a:number,b:number,run:number,h:number,paint:number,skin:number=Skin.roof) {
  const length=Math.hypot(run,h)
  const n:V3=[0,run/length,h/length],k=m.index()
  m.vertex([l,0,0],n,paint,skin,l,0)
  m.vertex([r,0,0],n,paint,skin,r,0)
  m.vertex([b,h,-run],n,shade(paint,.935),skin,b,length)
  m.face(k,k+1,k+2)
  if(b>a){
    m.vertex([a,h,-run],n,shade(paint,.935),skin,a,length)
    m.face(k,k+2,k+3)
  }
}

/** A ring of four pitches around a well or an upper roof. A negative
 * rise drains towards the centre. Setting one top dimension to zero
 * brings the tiles together at a ridge. */
export function tileBand(m:Model,w:number,d:number,topW:number,topD:number,
    rise:number,paint:number,skin:number=Skin.flatTile){
  facade(m,w,d,(width,i)=>{
    const a=(i%2?topD:topW)/2,run=(i%2?w-topW:d-topD)/2
    pitch(m,-width/2,width/2,-a,a,run,rise,paint,skin)
  })
}

/** Hip or pyramid, including a shallow fascia and a four-sided soffit.
 * The input rectangle is the actual edge of the tiled roof. */
export function hippedTiles(m:Model,w:number,d:number,rise:number,paint:number,edge:number) {
  const run=Math.min(w,d)*.5
  m.box(0,-.469,0,w,.412,d,edge,Skin.render,.86)
  m.box(0,-.109,0,w+.072,.134,d+.072,shade(paint,.657))
  facade(m,w,d,(width,i)=>{
    const x=width/2,k=Math.max(0,x-run)
    pitch(m,-x,x,-k,k,run,rise,paint)
    m.beam([-x,.018,0],[-k,rise+.027,-run],.11,shade(paint,1.147),6)
    if(k>0&&i<2)m.beam([-k,rise,-run],[k,rise,-run],.133,shade(paint,1.181),6)
  })
}

/** A tiled skirt on just one edge of an accessible flat roof. At corners,
 * miter ends meet the adjacent run along a single diagonal. */
export function tileApron(m:Model,w:number,d:number,rise:number,paint:number,edge:number,l=0,r=0) {
  const x=w/2
  pitch(m,-x,x,-x+l,x-r,d,rise,paint)
  m.box(0,-.284,-.55,w,.287,1.14,edge,Skin.render)
  m.box(0,-.133,.008,w+.057,.149,.103,shade(paint,.75))
  m.box((l-r)/2,-.062,-d,(w-l-r)+.034,rise+.088,.188,edge,Skin.render)
  m.beam([-x+l,rise,-d],[x-r,rise,-d],.1,shade(paint,1.08),5)
  for(const [u,v] of [[-x,l],[x,-r]]){
    if(v===0)m.tri([u,0,0],[u,0,-d],[u,rise,-d],edge)
    else m.beam([u,0,0],[u+v,rise,-d],.105,shade(paint,.789),5)
  }
}
