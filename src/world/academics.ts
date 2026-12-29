import { Model, Skin } from './mesh.ts'
import { shade, type V2 } from './math.ts'
import { facade, line, sides, stairs } from './details.ts'
import { bench, visitor } from './grounds.ts'
import { BIO, CENTRAL, bioLab, bioWings, colonnades, labDrum, libraryWings } from './sites.ts'

export const limestone=0xede4cf, porcelain=0xf5f1e4, grey=0xb9b4a6
export const frame=0x495e60, blue=0x4b7984, bronze=0xa77a43

/** A shallow tiled parapet enclosing a flat service roof. */
export function cornice(m:Model,w:number,d:number,y:number,rise=1.52,tiles=0x277673) {
  const cut=Math.min(2.34,Math.min(w,d)*.23)
  m.box(0,y-.37,0,w+1.46,.38,d+1.46,porcelain)
  m.box(0,y-.57,0,w+.6,.21,d+.6,0x998a74)
  facade(m,w+1.85,d+1.85,width=>{
    const r=width/2,t=r-cut
    m.quad([-r,y,0],[r,y,0],[t,y+rise,-cut],[-t,y+rise,-cut],tiles,Skin.roof,width,cut)
    m.quad([-t,y+rise,-cut],[t,y+rise,-cut],[t,y,-cut],[-t,y,-cut],grey)
    m.beam([-t,y+rise,-cut],[t,y+rise,-cut],.115,limestone,5)
    m.beam([-r,y,0],[-t,y+rise,-cut],.09,0xd6b27d,5)
    m.wall(0,y-.22,0,width,.22,frame)
    m.detail(()=>m.box(0,y-.36,.02,width,.083,.14,bronze))
  })
  m.slab(0,y+.018,0,w+1.85-cut*2,d+1.85-cut*2,0x989e9d,Skin.paving)
}

export function glassRow(m:Model,x:number,y:number,z:number,w:number,h:number,n:number,
  border=limestone,panel=blue,gap=.64) {
  const bay=w/n
  line(n,w-bay,(u,i)=>{
    const a=x+u,f=bay-gap
    m.wall(a,y-.095,z+.021,f+.16,h+.19,frame)
    m.wall(a,y,z+.044,f,h,i%3===2?shade(panel,.91):panel,Skin.glass,Math.max(2,Math.round(f/.92)),2,.82)
    m.detail(()=>{
      m.box(a,y-.13,z+.103,f+.26,.13,.24,border)
      m.wall(a,y+h*.72,z+.055,f,.073,border)
    })
  })
}

/** Extrusion for wings with angled walls. Local outward frame per facade. */
export function angularWing(m:Model,outline:V2[],height:number,levels:number,wall:number,cap:number) {
  const area=outline.reduce((n,[x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    return n+x*v-u*z
  },0)
  const poly=area<0?outline:[...outline].reverse()
  for(let i=0;i<poly.length;i++) {
    const [x,z]=poly[i],[a,b]=poly[(i+1)%poly.length],w=Math.hypot(a-x,b-z)
    m.at((x+a)*.5,0,(z+b)*.5,Math.atan2(z-b,a-x),()=>{
      m.wall(0,-3,0,w,height+3,wall,Skin.stone,w,height,.75)
      m.wall(0,.04,.031,w,.69,grey)
      if(w>3.8) for(let j=0;j<levels;j++) {
        glassRow(m,0,j*height/levels+1.17,.012,w-1,2.1,Math.max(1,Math.floor(w/3.24)))
      }
      m.box(0,height-.46,0,w+.21,.4,.48,porcelain)
      m.wall(0,height-.11,0,w,.84,shade(cap,.85))
    })
  }
  m.polygon(poly,height+.73,cap,Skin.paving)
}

/** 1985 stacks and the later reading rooms, with two courts behind the colonnade. */
export function centralLibrary(m:Model) {
  m.at(CENTRAL.x,CENTRAL.base,CENTRAL.z,CENTRAL.yaw,()=>{
    for(const [i,[l,r,n,s,count]] of libraryWings.entries()) {
      const w=r-l,d=s-n,tower=i===0,high=count>=5,h=count*4.18+.83
      m.at((l+r)/2,0,(n+s)/2,0,()=>{
        m.box(0,-4,0,w,h+4,d,limestone,Skin.stone,.71,true)
        m.box(0,.03,0,w+.23,.91,d+.23,grey,Skin.stone)
        facade(m,w,d,(width,side)=>{
          if(side===0&&(i===1||i===2)) {
            if(i===1)for(const [x,w] of [[-69.1,26.9],[-14.8,20.6]]) {
              for(let j=0;j<3;j++)glassRow(m,x-(l+r)/2,j*4.18+1.36,0,w-1.82,2.54,Math.round(w/4.2))
            }
            return
          }
          const bays=Math.max(2,Math.floor((width-2)/(tower?4.9:4.25)))
          if(tower&&!(side%2)) {
            line(6,width-7,(x,j)=>{
              m.wall(x,2.1,.023,5,h-3.1,0xbeb7a6)
              m.wall(x,2.19,.041,4.45,h-3.48,frame)
              for(let k=0;k<count;k++)
                m.wall(x,1.62+k*4.18,.076,4.18,3.02,j%2?blue:0x46656e,Skin.glass,4,3)
              m.box(x,1.4,.21,.25,h-2.19,.52,porcelain)
            })
            line(7,width-.14,x=>m.box(x,.42,.22,.66,h-.6,.76,limestone))
          }else{
            for(let j=0;j<count;j++)glassRow(m,0,j*4.18+1.36,0,width-2.7,2.54,bays,limestone,0x455c66,high?1.03:1.44)
            if(high&&!tower)line(bays+1,width-2.7,x=>{
              m.box(x,.45,.27,.59,h-1.09,.75,porcelain)
              m.detail(()=>m.box(x,.52,.67,.21,h-1.3,.06,limestone))
            })
          }
          m.box(0,h-.91,.16,width+.45,.23,.44,grey)
        })
        if([1,2,4,6,9,11,12].includes(i)) {
          m.box(0,h-.5,0,w+.64,.52,d+.64,porcelain)
          m.slab(0,h+.03,0,w-.18,d-.18,0x909698,Skin.paving)
          if(i===4||i===9)line(5,Math.min(w*.56,24),x=>m.box(x,h+.06,-.2,3.05,.6,2.11,0x90b7bc,Skin.glass))
        }else cornice(m,w,d,h)
        if(high||i===10) {
          const a=w-(tower?9:5),b=d-(tower?9:5)
          m.box(0,h+.04,0,a,4.87,b,porcelain,Skin.stone)
          m.at(0,h+.04,0,0,()=>{
            facade(m,a,b,len=>glassRow(m,0,1.25,0,len-1.3,2.39,Math.floor(len/3),limestone,0x466675,.65))
            cornice(m,a,b,4.87,tower?2.14:1.56)
            if(tower) {
              m.box(0,4.88,0,a-10,4.04,b-10,limestone)
              facade(m,a-10,b-10,len=>m.wall(0,6,.02,len-2,1.44,frame,Skin.glass,Math.floor(len*.74),1))
              cornice(m,a-10,b-10,8.92,2.42)
            }
          })
        }
      })
    }
    // Tall sunken entrance bays, projecting square piers and paired rooflines.
    for(const {x,w,cols} of colonnades) m.at(x,0,58.6,0,()=>{
      m.box(0,-.15,3.35,w,1.775,6.7,grey,Skin.stone)
      stairs(m,0,.085,10.8,w,1.54,4.1,10,false,-.08)
      m.wall(0,1.6,.064,w-.51,10.62,0x364951)
      const pitch=(w-2)/(cols-1)
      line(cols-1,w-2-pitch,(x,i)=>{
        m.wall(x,1.7,.09,pitch-.58,9.95,blue,Skin.glass,4,7)
        m.box(x,8.88,.18,pitch,1.14,.34,limestone,Skin.stone)
        if(i===Math.floor((cols-1)/2)) {
          m.box(x,1.61,.23,4.29,4.05,.46,bronze)
          m.wall(x,1.68,.48,3.92,3.72,0x436673,Skin.glass,4,2)
        }
      })
      line(cols,w-2,x=>{
        m.box(x,1.61,5.65,1.52,.94,1.58,grey,Skin.stone)
        m.box(x,2.46,5.65,1.15,9.49,1.22,porcelain,Skin.stone,.85)
        m.box(x,11.65,5.65,1.55,.53,1.6,limestone)
        m.box(x,2.47,5.65,1.44,.22,1.48,limestone)
        m.detail(()=>{
          for(const u of [-.31,0,.31])m.wall(x+u,2.88,6.27,.087,8.66,0xcfc6b5)
          m.box(x,11.48,5.65,1.39,.16,1.4,grey)
        })
      })
      m.box(0,8.85,5.55,w-.5,1.15,.57,limestone,Skin.stone)
      m.box(0,11.96,3.27,w+.48,1.36,6.92,porcelain,Skin.stone)
      m.at(0,0,3.28,0,()=>cornice(m,w,6.73,13.47,1.57))
      if(x>0)m.label(0,12.22,6.86,12.3,1.67,'武汉大学图书馆','#805629','#e9dec3')
      else m.label(0,12.22,6.86,10.3,1.48,'武 汉 大 学','#765131','#e9dec3')
    })
    m.box(-28,12.9,51.6,51,4.12,12.7,limestone)
    glassRow(m,-28,13.83,57.96,48,2.2,15)
    m.at(-28,0,51.6,0,()=>cornice(m,51,12.7,17,1.45))
    // Mosaic floor in front of the door, sunken pool and reading garden.
    m.slab(-5,.075,69.69,150,22.22,0xd8cdb7,Skin.paving)
    for(const x of [-62,-58,-22,-18,-8,35,42,60])m.slab(x,.081,70,.37,21,0x978d7a)
    m.slab(-18.9,.08,22,29,48,0x92ac66,Skin.foliage)
    m.slab(-18.9,.094,22,3,48,limestone,Skin.paving)
    m.slab(-11,.08,-20,42,18,limestone,Skin.paving)
    m.slab(-11,.14,-20,33,12,0x557e7c,Skin.water)
    for(const s of sides){
      for(const x of [13.7+22*s,-40.6+18.4*s]){
        m.box(x,.08,72,4,.47,5.5,grey,Skin.stone)
        m.box(x,.55,72,3.78,.65,5.22,0x688744,Skin.foliage)
      }
      bench(m,-13+s*4,.08,63)
      visitor(m,13.7+s*1.89,.08,73.4+s*1.8,s*1.95,s>0?0xc7784f:0x658ca4)
    }
  })
}

/** Shaw Building. The round lecture hall has a flared, ribbed metal canopy. */
export function biology(m:Model) {
  m.at(BIO.x,BIO.base,BIO.z,BIO.yaw,()=>{
    const metal=0xc3c7bf,wall=0xcfc6b8
    angularWing(m,bioLab,21.8,5,wall,metal)
    for(const [l,r,n,s,count] of bioWings) {
      const height=count*3.77+.92,w=r-l,d=s-n
      m.at((r+l)/2,0,(s+n)/2,0,()=>{
        m.box(0,-3,0,w,height+3,d,wall,Skin.stone,.77,true)
        facade(m,w,d,(length,side)=>{
          const bays=Math.max(2,Math.round((length-2)/3.8))
          for(let k=0;k<count;k++){
            const y=k*3.77
            m.wall(0,y+.11,.024,length,.66,0xafaa9f)
            glassRow(m,0,y+1.27,.036,length-1.75,1.82,bays,porcelain,0x62838c,1.38)
            m.detail(()=>{
              if(length<18)return
              line(bays,length-1.75-(length-1.75)/bays,(x,i)=>{
                if(i%3===1||side===2)return
                m.box(x+.45,y+.56,.36,1.05,.58,.55,0xe2e0d0)
                m.wall(x+.45,y+.61,.65,.86,.43,0x918e80,Skin.grille,14,1)
              })
            })
          }
          m.box(0,height-.54,0,length+.42,.54,.57,metal)
          m.box(0,height-.6,0,length+.27,.074,.48,frame)
        })
        m.box(0,height,0,w+.54,.18,d+.54,porcelain)
        m.slab(0,height+.19,0,w-.84,d-.84,0x9caca8,Skin.paving)
        if(d>40) {
          m.box(0,height,-15,11,3.3,15,metal)
          line(7,21,x=>m.box(1.2,height+.22,10+x,3.4,.91,1.4,porcelain))
        }
      })
    }
    m.at(labDrum.u,0,labDrum.v,0,()=>{
      const r=labDrum.r
      m.column(0,-.24,0,r,12.09,metal,48,r,Skin.stone)
      m.column(0,.14,0,r+.13,.74,grey,48)
      for(const y of [4.18,5.6,9.9,11.6])m.column(0,y,0,r+.18,.24,porcelain,48)
      m.column(0,4.41,0,r+.08,1.19,0xe4e1d1,48)
      m.column(0,11.82,0,r,2.89,0xaab7b6,48,r+2.96)
      m.column(0,14.61,0,r+3.26,.82,0xb1c3c4,48,r+3.26)
      m.column(0,15.42,0,r+3.01,.17,0xeff4e6,48)
      m.column(0,15.55,0,r-2.91,3.26,blue,48,r-2.91,Skin.glass)
      m.column(0,18.75,0,r-2.45,.63,metal,48)
      for(let i=-11;i<=11;i++)m.at(0,0,0,i*Math.PI/24,()=>{
        m.wall(0,1.21,r+.032,1.61,2.58,porcelain)
        m.wall(0,1.34,r+.05,1.37,2.34,blue,Skin.glass,2,3)
        m.wall(0,5.84,r+.028,.051,5.7,0x959d98)
        m.wall(0,10.53,r+.048,.16,.94,frame)
        m.beam([0,11.41,r],[0,14.77,r+3.22],.115,frame,5)
        m.box(0,14.62,r+3.32,.074,.9,.084,grey)
      })
      // Gold characters wrap around the drum instead of floating on a flat board.
      Array.from('生命科学学院').forEach((c,i)=>m.at(0,0,0,(i-2.5)*.157,()=>{
        m.label(0,7.84,r+.089,2.41,2.48,c,'#935811','transparent')
      }))
    })
    m.box(0,.001,24,83,.055,80,0xd2c8ad,Skin.paving)
    m.slab(-8,.071,11.7,26,26,0x8ba259,Skin.foliage)
    for(const s of sides) {
      m.box(labDrum.u+s*7.4,.06,59.5,12,.35,2.48,limestone,Skin.stone)
      m.box(labDrum.u+s*7.4,.4,59.5,11.7,.73,2.29,0x76983f,Skin.foliage)
      m.detail(()=>line(11,10.8,x=>m.ellipsoid(x+labDrum.u+s*7.4,1.09,59.5,.81,.39,1.16,0x975347,6,3,true,Skin.foliage)))
    }
    m.at(17.7,0,43.6,0,()=>{
      m.box(0,4.68,1.97,11.3,.4,4,metal)
      m.box(0,5,2,11.6,.24,4.28,0x64817e)
      m.wall(0,.08,.04,10.88,4.6,0x396469,Skin.glass,8,3)
      for(const s of sides)m.column(s*4.8,.04,3.29,.21,4.68,porcelain)
      m.label(0,6.1,.27,6.8,1.48,'逸 夫 楼','#855735','#d7cebd')
      visitor(m,2.14,.07,8,-.38,0x425d65)
    })
  })
}
