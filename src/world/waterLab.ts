import { Model, Skin } from './mesh.ts'
import { waterLab } from './songyuanRows.ts'
import { panes, turns } from './songyuanParts.ts'
import { back, bridge, bridgeBack, east, edge, hall, inner, portal, spine } from './waterLabPlan.ts'
import { alabaster, aluminium, glazedFront, steel } from './waterLabFacade.ts'
import { waterLabCourt } from './waterLabCourt.ts'
import { waterLabRoof } from './waterLabRoof.ts'

function eastLink(m:Model){
  const w=-edge-inner,d=bridge-bridgeBack,x=(inner-edge)/2,z=(bridge+bridgeBack)/2,h=3.142,H=10.661
  for(const u of spine){
    m.box(u,-.126,z-.251,.842,h+.126,d-.502,alabaster,Skin.panel)
  }
  m.box(x,h,z,w,H-h,d,steel,Skin.panel)
  m.box(x,H-.071,z,w+.13,.216,d+.558,aluminium,Skin.standingSeam)
  for(const s of turns)m.at(x,h,z+s*d/2,s===1?0:Math.PI,()=>{
    panes(m,0,.288,.089,w-.071,H-h-.567,34)
    for(let i=0;i<35;i++)m.box(w*(i/34-.5),.12,.216,.061,H-h-.284,.454,0x727780,Skin.metal)
  })
}

function annex(m:Model){
  const l=east+.977,r=edge-2.264,x=(r+l)/2,w=r-l,d=hall-back,z=(hall+back)/2,top=11.865
  // Only the continuous roof, the side entrance and the southern
  // path can be read reliably for the low rear range.
  m.platform(x,-4.643,z,w,top+4.643,d,0xe2e1dc,Skin.panel,0xa19d97,Skin.membrane)
  m.box(x,top,z,w-.277,.122,d-.22,0xa8a49e,Skin.membrane)
  for(const s of turns){
    const u=x+w*s/2
    m.box(u,top-.045,z,.318,.657,d+.155,alabaster,Skin.panel)
    m.box(x,top+.137,z+s*d/2,w+.165,.481,.285,alabaster,Skin.panel)
    m.at(u,0,z,s*Math.PI/2,()=>{
      panes(m,0,6.883,.037,d-2.489,2.828,19)
      for(let i=-4;i<=4;i++)m.box(i*4.208,-3.97,.011,.47,15.91,.562,alabaster,Skin.panel)
    })
  }
  for(let i=0;i<=4;i++)m.box(x,top+.121,hall-3.036-i*8.374,w-.709,.091,.158,0xc2beb2,Skin.metal)
  m.at(x,0,back,Math.PI,()=>{
    panes(m,0,7.419,.051,w-.648,2.823,55)
    for(let i=0;i<=18;i++){
      const u=(i-9)*(w-.968)/18
      m.box(u,-4.312,.122,.771,16.473,.632,alabaster,Skin.panel)
    }
    m.at(x+25.971,-2.738,.512,0,()=>{
      panes(m,0,0,0,4.736,3.413,5)
      m.box(0,3.497,1.011,5.479,.225,2.72,aluminium,Skin.panel)
    })
  })
  m.wall(0,.159,hall+.016,portal*2,top-.17,alabaster,Skin.panel,23,16)
  for(const s of turns){
    const u=s*(portal-2.136)
    panes(m,u,.353,hall+.092,3.216,10.83,3,3)
    m.box(u-s*1.636,.206,hall+.013,.362,top-.226,.642,alabaster,Skin.panel)
    m.box(u,3.907,hall+.051,3.746,.182,2.446,0xbfc0be,Skin.metal)
  }
  m.box(0,4.191,hall+.058,portal*2,.083,.154,0xcfcac0,Skin.metal)
  m.at(east,0,-27.534,-Math.PI/2,()=>{
    panes(m,0,-.621,.121,4.461,3.264,5)
    m.box(0,2.751,.741,5.063,.128,1.904,0x979f9c,Skin.metal)
  })
}

export function waterResources(m:Model){
  m.at(waterLab.x,waterLab.level,waterLab.z,waterLab.yaw,()=>{
    glazedFront(m)
    eastLink(m)
    annex(m)
    waterLabRoof(m)
    waterLabCourt(m)
  })
}
