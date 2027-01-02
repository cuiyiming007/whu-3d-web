import { Model, Skin } from './mesh.ts'
import { shade, type V3 } from './math.ts'

export const plaster=0xe5e0d5,base=0x919495,trim=0xc7c8c5,steel=0x454e55,glass=0x495f68
const metal=0xb2bac2,flashing=0xdce1de
export const turns=[-1,1]

/** North and south metal hips with a folded drip edge. The upper
 * ridge is narrower than the bands of glazing directly underneath. */
export function foldedRoof(m:Model,x:number,z:number,y:number,w:number,d:number,h:number){
  m.at(x,y,z,w>d?0:Math.PI/2,()=>{
    const a=Math.max(w,d)/2,b=Math.min(w,d)/2,k=Math.max(.34,a-b*.956)
    m.box(0,-.473,0,2*a,.377,2*b,steel,Skin.panel)
    m.box(0,-.124,0,2*a+.089,.131,2*b+.089,flashing,Skin.metal)
    for(const s of turns){
      const p:V3=[s*k,h,0]
      const c:V3=[s*a,0,s*b],q:V3=[s*a,0,-s*b]
      m.quad([-s*a,0,s*b],c,p,[-s*k,h,0],metal,Skin.standingSeam)
      m.tri(c,q,p,shade(metal,.937),Skin.standingSeam)
      for(const v of [c,q])m.beam(v,p,.079,flashing,5)
    }
    m.beam([-k,h,0],[k,h,0],.111,flashing,5)
  })
}

export function panes(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,levels=1,sunscreen=false){
  m.wall(x,y,z,w,h,glass,Skin.curtain,n,levels)
  m.box(x,y-.104,z,w+.158,.128,.228,steel,Skin.panel)
  m.box(x,y+h-.079,z,w+.158,.114,.227,steel,Skin.panel)
  for(let i=0;i<levels-1;i++)m.box(x,y+h*(i+1)/levels-.161,z+.04,w,.371,.212,steel)
  m.detail(()=>{
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5)
      m.box(u,y,z+.06,.097,h,sunscreen?.533:.16,steel,Skin.metal)
    }
    for(let i=0;i<levels;i++){
      const a=y+h*(i+.762)/levels
      m.wall(x,a,z+.073,w,.089,steel)
    }
  })
}

export function windows(m:Model,x:number,y:number,w:number,n:number,floors:number,height:number){
  for(let j=0;j<floors;j++){
    const bottom=y+j*height+.871
    for(let i=0;i<n;i++){
      const u=x+(w/n)*(i+.5-n/2),size=w/n*.547,h=height*.558
      m.wall(u,bottom,.034,size,h,0x393e3f,Skin.glass,Math.max(1,Math.round(size/1.13)),1)
      m.detail(()=>{
        m.box(u,bottom-.126,.061,size+.277,.151,.285,trim)
        for(const s of turns)m.wall(u+s*size/2,bottom,.043,.084,h,0x989693)
        m.wall(u,bottom+h*.737,.048,size,.072,steel)
      })
    }
  }
}

export function band(m:Model,x:number,y:number,z:number,w:number,d:number,h:number,surround=true){
  m.box(x,y,z,w,h,d,steel,Skin.panel)
  for(const s of turns){
    m.at(x,y,z+s*d/2,s===1?0:Math.PI,()=>{
      panes(m,0,.11,.047,w-.357,h-.282,Math.round(w/2.493))
    })
    if(surround)m.at(x+s*w/2,y,z,s*Math.PI/2,()=>{
      panes(m,0,.11,.047,d-.388,h-.282,Math.round(d/2.493))
    })
  }
}
