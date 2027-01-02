import { type Model, Skin } from './mesh.ts'
import type { V2, V3 } from './math.ts'
import { line, sides } from './details.ts'

export const blue=0x2b5869
const shadow=0x152d3d,edge=0x3e6271
const frame=0xd3d0c5,steel=0x46483f

// The light above each pair of short panels is round-headed. The large
// surround is flatter, with a short horizontal shoulder below the arch.
function panel(m:Model,x:number,base:number,w:number,h:number,z:number,
  shape:'surround'|'arch'|'square',finish:number) {
  const half=w/2,arc=shape==='surround'?.079:shape==='arch'?half:0
  const outline:V2[]=[[-half,0],[half,0]]
  if(!arc)outline.push([half,h],[-half,h])
  else {
    const shoulder=shape==='surround',a=shoulder?.149:half
    if(shoulder)outline.push([half,h-arc-.044],[half-.022,h-arc-.044],[half-.055,h-arc])
    for(let i=0;i<=14;i++){
      const t=i*Math.PI/14
      outline.push([a*Math.cos(t),h-arc+arc*Math.sin(t)])
    }
    if(shoulder)outline.push([.055-half,h-arc],[.022-half,h-arc-.044],[-half,h-arc-.044])
  }
  // Three folded edges catch the light on different sides. Gradually
  // inset the whole arch instead of drawing a line over a square.
  const at=([u,v]:V2,d:number,t:number):V3=>
    [x+u*(1-d/half),base+v+(v===0?d:-d),z+t]
  const point:V3=[x,base+h*.5,z+.011]
  const a=shape==='surround'?.024:.017
  for(let i=0;i<outline.length;i++){
    const p=outline[i],q=outline[(i+1)%outline.length]
    const bevel=(u:number,v:number,s:number,t:number,col:number)=>
      m.quad(at(p,u,v),at(q,u,v),at(q,s,t),at(p,s,t),col,Skin.lacquer)
    bevel(0,0,a*.42,.022,edge)
    bevel(a*.42,.022,a*.67,.022,blue)
    bevel(a*.67,.022,a,.011,shadow)
    m.tri(at(p,a,.011),at(q,a,.011),point,finish,Skin.lacquer)
  }
}

export function firstLeaf(m:Model) {
  m.box(0,.049,.067,.849,2.088,.067,blue,Skin.lacquer,.85)
  m.detail(()=>{
    panel(m,0,.259,.506,1.502,.099,'surround',0x214254)
    panel(m,0,1.151,.305,.468,.109,'arch',blue)
    for(const s of sides){
      panel(m,s*.091,.35,.126,.411,.109,'square',blue)
      panel(m,s*.091,.815,.126,.312,.109,'square',blue)
    }
    m.beam([0,1.416,.12],[0,1.416,.156],.027,0xa69272,12,.019)
    m.beam([0,1.416,.154],[0,1.416,.16],.012,shadow,10)
  })
}

export function firstHandle(m:Model,s:number){
  const u=s*.067,bronze=0x977741
  m.box(u,.829,.128,.061,.289,.042,bronze,Skin.patina)
  m.beam([u,1.007,.149],[u,1.007,.194],.021,bronze,8,.012)
  m.beam([u,1.007,.194],[s*.162,1.001,.201],.012,0xd5c597,8,.008,Skin.patina)
  m.detail(()=>{
    m.beam([u,.927,.15],[u,.927,.163],.013,0xc2b38d,8)
    m.wall(u,.916,.164,.005,.016,0x473932)
  })
}

export function firstWindow(m:Model,x:number,y:number,tint:number) {
  // Fourteen clear spaces. The rail at mid-height is continuous. On
  // each side of it, the short rails repeat in alternating spaces.
  const w=1.665,h=1.947
  m.wall(x,y-.032,.018,w+.08,h+.091,0x625f58)
  m.wall(x,y,.031,w,h,tint,Skin.glass,2,1,.86)
  m.detail(()=>{
    m.box(x,y-.117,.053,w+.169,.091,.18,0xb9b5a8)
    m.box(x,y+1.171,.057,w,.077,.045,frame)
    m.box(x,y,.061,.067,h,.048,frame)
    m.box(x,y+.024,.106,w,.029,.035,steel)
    m.box(x,y+h-.035,.106,w,.035,.035,steel)
    line(15,w,(u,i)=>{
      m.box(x+u,y,.101,i===0||i===14?.024:.012,h,.02,steel)
      if(i===14)return
      for(const d of i%2?[.277,1.256]:[.604,1.59]){
        m.wall(x+u+w/28,y+d,.114,w/14,.014,steel)
      }
    })
    m.box(x,y+.932,.11,w,.019,.025,steel)
  })
}

export function pairedUnits(m:Model){
  const iron=0x4a483e,ivory=0xe0ded3
  m.detail(()=>m.at(1.811,1.465,0,0,()=>{
    for(const a of [.143,1.103]){
      m.box(-.057,a,.28,.977,.736,.449,ivory,Skin.render,.785)
      m.wall(-.057,a,.51,.971,.735,0xe2e0da,Skin.compressor,1,1,.835)
      m.wall(.22,a,.518,.019,.728,0x858377)
      m.wall(.331,a+.117,.519,.146,.077,0x5d649e)
      m.beam([.277,a+.117,.523],[.394,a+.208,.523],.012,0x983b44,4)
      for(const s of sides){
        m.box(-.047+s*.297,a-.043,.294,.046,.054,.568,iron)
        m.box(-.047+s*.297,a-.103,.121,.044,.122,.109,iron)
      }
      line(23,.589,u=>m.wall(u-.176,a+.046,.524,.008,.649,0xb2b1a4))
      for(let j=0;j<11;j++)m.wall(-.174,a+.062+j*.059,.526,.601,.009,0xc6c3b4)
    }
    for(const s of sides){
      for(const t of [.047,.619])m.box(s*.578,0,t,.03,1.94,.03,iron)
      for(const b of [.014,1.904])m.box(s*.58,b,.329,.026,.026,.598,iron)
    }
    line(9,.941,x=>{
      m.box(x,.019,.619,.009,1.897,.014,iron)
      m.box(x,1.911,.328,.011,.011,.574,iron)
    })
    for(const b of [.003,.477,1.419,1.902]){
      m.box(0,b,.619,1.176,b>.1&&b<1.8?.013:.026,.022,iron)
    }
  }))
}
