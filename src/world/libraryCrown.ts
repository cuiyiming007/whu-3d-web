import { Model, Skin, unit } from './mesh.ts'
import { TAU, type V3 } from './math.ts'
import { sides } from './details.ts'

// Sections of the Old Library finial in the vertical plane of the ridge.
// The radius is measured at the outside of the bead. Its underside
// returns to the neck so that a ground view sees the recess, too.
type Section=[y:number,r:number,colour?:number]
const sand=0xc6aa86,light=0xdec9a9,shadow=0x80664d,lip=0xb29676
const brass=0x74674c,band=0x49463c,rim=0x998966,wire=0x67615b

function turned(m:Model,path:Section[],skin:number,steps=32) {
  for(let i=1;i<path.length;i++){
    const [y,r]=path[i-1],[h,t,col]=path[i]
    const start=m.index()
    for(let j=0;j<steps;j++){
      const a=j*TAU/steps,x=Math.sin(a),z=Math.cos(a)
      const n=unit((h-y)*x,r-t,(h-y)*z)
      m.vertex([r*x,y,r*z],n,col??sand,skin)
      m.vertex([t*x,h,t*z],n,col??sand,skin)
      const p=start+j*2,q=start+(j+1)%steps*2
      m.face(p,q,p+1)
      m.face(p+1,q,q+1)
    }
  }
}

function rings(m:Model) {
  turned(m,[[.816,.24],[.893,.197],[.941,.227],[.979,.305,lip]],Skin.granite)
  // The lowest bead is the smallest. The belly peaks at bead four.
  const radii=[.427,.503,.559,.583,.579,.562,.537]
  for(const [i,r] of radii.entries()) {
    const y=1.069+i*.2765,neck=r-.128
    turned(m,[[y-.094,neck],[y-.089,r-.072,shadow],[y-.065,r-.028,lip],
      [y-.036,r,lip],[y+.001,r,light],[y+.059,r-.033,sand],[y+.081,r-.07,light],
      [y+.085,neck,lip]],Skin.granite)
    const next=i<6?radii[i+1]-.128:.486
    turned(m,[[y+.083,neck],[y+.184,next,0x634d39]],Skin.granite,24)
    m.detail(()=>{
      for(let j=0;j<8;j++)m.at(0,0,0,j*Math.PI/4,()=>{
        m.box(0,y+.064,(neck+next)*.5-.028,.124,.142,.114,lip,Skin.granite)
      })
    })
  }
}

function cap(m:Model) {
  // Dark flared foot, eight open slots, a rounded shallow metal cover.
  turned(m,[[2.89,.407],[2.892,.567,band],[2.924,.608,band],[3.008,.608,brass],
    [3.033,.59,rim],[3.041,.561,band],[3.13,.537,brass],[3.158,.513,rim],
    [3.215,.459,brass],[3.215,.349,band]],Skin.patina)
  m.column(0,3.208,0,.373,.203,0x42392f,24)
  for(let i=0;i<8;i++)m.at(0,0,0,i*Math.PI/4,()=>{
    m.box(0,3.171,.44,.117,.263,.099,rim,Skin.patina)
    m.detail(()=>{
      m.box(0,3.074,.51,.133,.129,.073,brass,Skin.patina)
      m.box(0,3.231,.485,.025,.137,.028,brass,Skin.patina)
      m.beam([0,3.118,.536],[0,3.118,.568],.024,rim,8)
    })
  })
  turned(m,[[3.35,.416],[3.35,.478,band],[3.383,.485,rim],[3.417,.485,band],
    [3.425,.531,brass],[3.466,.542,brass],[3.515,.534,rim],[3.567,.473,brass],
    [3.596,.234,brass],[3.612,.038,rim]],Skin.patina)
  m.column(0,3.596,0,.05,.016,brass,16)
}

function conductor(m:Model){
  const base:V3=[.66,.648,.124],top:V3=[.875,4.118,.121]
  m.beam(base,top,.012,wire,6,.006)
  m.beam([.545,1.911,.12],[.739,1.96,.12],.013,wire)
  m.column(.665,.669,.121,.04,.164,wire)
  for(const s of sides){
    m.beam([s*.022,3.602,0],[s*.138,3.798,.042],.012,wire,6,.005)
    m.beam([s*.472,3.047,.025],[s*.484,3.817,.022],.008,wire,5,.004)
  }
}

export function libraryCrown(m:Model) {
  m.column(0,.702,0,.42,.083,sand,12,.365,Skin.granite)
  m.column(0,.777,0,.344,.058,lip,16,.303,Skin.granite)
  rings(m)
  cap(m)
  m.detail(()=>conductor(m))
}
