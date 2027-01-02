import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

export const blueBand=0x41688d,paint=0xe1dacc,greyRoof=0x556772,sand=0xc6bdab,brown=0x937568
export const clear=0x5c7078,light=0xede5d3,sash=0x6c746f,white=0xe4dfd7,deep=0x3c484c
export const dormPitch=3.124

export function room(m:Model,x:number,y:number,w:number,h:number,n:number,wall=clear,bars=false){
  m.wall(x,y,.017,w,h,deep)
  m.wall(x,y+.071,.032,w-.116,h-.114,wall,Skin.glass,n,1,.837)
  m.detail(()=>{
    for(let i=1;i<n;i++)m.wall(x+w*(i/n-.5),y,.051,.044,h,sash)
    m.wall(x,y+h*.784,.06,w,.044,sash)
    m.box(x,y-.065,.049,w+.118,.081,.184,light)
    if(bars){
      line(Math.max(n*4,3),w-.137,u=>m.wall(x+u,y,.113,.021,h,0x555e5d))
      for(const i of [1,2,3])m.wall(x,y+h*i/4,.119,w,.028,sash)
    }
  })
}

export function acUnit(m:Model,x:number,y:number){
  m.detail(()=>{
    m.box(x,y,.267,.816,.572,.421,0xb7b9ad,Skin.metal)
    m.wall(x,y+.015,.491,.783,.541,0xe1e0d8,Skin.compressor,1,1)
    for(const s of sides)m.box(x+s*.301,y-.062,.262,.041,.061,.554,sash)
  })
}

// Two large casements between narrow bathroom lights. The side lights
// are paired on either side of the party wall in the older photographs.
export function doubleRooms(m:Model,width:number,n:number,rows:number,y0=0,bare=false){
  const d=width/n
  line(n,width-d,x=>{
    for(let j=0;j<rows;j++){
      const y=y0+j*dormPitch
      for(const s of sides){
        const u=x+s*d*.218
        room(m,u,y+.895,d*.297,1.744,3,bare?0x56616b:clear,bare&&j<2)
        room(m,x+s*d*.428,y+.962,d*.071,1.621,1)
        if(bare||j%3===1)acUnit(m,x+s*d*.098,y+.195)
      }
    }
  })
}

export function rainPipe(m:Model,x:number,y:number,h:number){
  m.detail(()=>{
    m.column(x,y,.123,.068,h,0xb8b8ad,6)
    for(let v=y+.765;v<y+h;v+=dormPitch)m.column(x,v,.123,.083,.071,0xe6dcc6,6)
  })
}

export function dormBlock(m:Model,x:number,z:number,w:number,d:number,h:number,base=1.05,color=paint){
  m.box(x,-3.241,z,w,3.241+base,d,brown,Skin.washed)
  m.box(x,base-.003,z,w,h-base+.003,d,color,Skin.render,.847)
  m.box(x,base-.069,z,w+.133,.094,d+.116,sand)
  m.box(x,h-.188,z,w+.311,.243,d+.328,sand,Skin.washed)
  m.slab(x,h+.071,z,w-.481,d-.475,0x807f76,Skin.membrane)
}
