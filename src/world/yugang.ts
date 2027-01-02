import { Model, Skin } from './mesh.ts'
import type { Context } from './collegeParts.ts'
import { type V2 } from './math.ts'
import { line, sides } from './details.ts'
import { officeWindow, coolingUnits } from './campusFittings.ts'
import { hippedTiles } from './campusEaves.ts'
import { tiledRim } from './tiledRim.ts'
import { eastDoor, front, rear, returnWall, solids, tunnelCeiling, summit, posts, stations } from './yugangPlan.ts'
import { lobby } from './yugangEntry.ts'

const chalk=0xfaf8f1,cap=0xe6e1da,stone=0xd4d3ce,blue=0x153a42,tile=0x319b9d
const shoulder=29.734,top=36.963,pitch=4.021

// Skin of the glazed upper two levels. Keep the turquoise rail visible
// in front of, and independently from, the full-height black glazing.
function screen(m:Model,w:number) {
  const y=shoulder+.286,h=top-y,n=Math.round(w/1.365)
  m.box(0,y-.546,-.061,w+.121,.619,.437,chalk,Skin.panel)
  m.wall(0,y,.019,w,h,blue,Skin.curtain,n,4)
  m.wall(0,y+2.467,.038,w,.846,0x183e45,Skin.curtain,n,1)
  for(const a of [1.819,2.624])m.box(0,y+a,.253,w+.182,.217,.376,0x6bbbc3)
  m.box(0,top-.421,.446,w+.151,.302,.961,0x396c73,Skin.render)
  line(n,w-w/n,(x,i)=>{
    if(i%3===1||w<6.12)return
    m.wall(x,y+(i%2?.19:3.904),.055,w/n-.142,2.346,i%4?0x29494a:0x31524c,Skin.curtain,1,2,.86)
    if(i%8===5)m.wall(x,y+.186,.064,w/n-.16,1.532,0x61878b,Skin.curtain,1,1)
    if(i%9===8)m.wall(x,y+4.296,.064,w/n-.22,1.561,0x62858a,Skin.curtain,1,1)
  })
  m.detail(()=>{
    line(n+1,w,x=>m.box(x,y,.081,.072,h,.147,0x38575d))
    line(n+1,w,x=>m.box(x,y,.236,.057,2.821,.311,0x4b868e))
    m.box(0,y+1.285,.221,w,.067,.184,0x4d7379)
    m.box(0,y+3.374,.157,w,.113,.184,0x3a697a)
  })
}

function crown(m:Model){
  // Inset the top outline at right angles so that the finished eaves
  // overhang the window line in both directions, including the two courts.
  const edges=summit.map(([x,z],i)=>{
    const [u,v]=summit[(i+1)%summit.length]
    const w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    m.at((x+u)/2,0,(z+v)/2,a,()=>screen(m,w))
    return [Math.sin(a),Math.cos(a)]
  })
  const rim=summit.map(([x,z],i):V2=>{
    const [u,v]=edges[(i+edges.length-1)%edges.length],[r,s]=edges[i]
    return [x-1.512*(u+r),z-1.512*(v+s)]
  })
  // Stop the tile skirt at the tower walls. Its inner white curb must
  // not cut diagonally through either of the two little pavilion roofs.
  m.polygon(summit,top+.046,0xdedbcf,Skin.paving)
  rim[0][0]=rim[rim.length-1][0]=-47.317
  const trim=(poly:V2[])=>tiledRim(m,poly,top,2.864,1.359,0,tile,chalk,0xdedbcf,true,{open:true})
  trim(rim)
  trim([[-52.748,-25.019],[-52.748,29.998]])
  for(const [l,r,b,f] of [[-52.6,-30.32,-30.81,35.31],[-30.32,6.63,-30.81,-15.57],
    [returnWall+1.482,6.63,-15.57,13.017],[6.63,34.16,-1.42,13.017],[34.16,52.82,-30.86,9.04]]) {
    line(Math.round((r-l)/4.1)+1,r-l,x=>m.slab((l+r)/2+x,top+.094,(b+f)/2,.241,f-b,0xa0a3a2))
    line(Math.round((f-b)/4.1)+1,f-b,z=>m.slab((l+r)/2,top+.097,(b+f)/2+z,r-l,.226,0xa0a3a2))
  }
  // Two banks of dark roof panels are set inside the eastern eaves.
  for(const [x,z,w,d,cols,rows] of [[45.64,-8.977,14.079,27.382,8,18],[22.506,10.642,16.215,4.09,9,3],[47.399,-24.956,10.561,4.527,6,3]]){
    m.box(x,top+.087,z,w,.211,d,0x48565b)
    m.detail(()=>{
      line(cols+1,w,u=>m.slab(x+u,top+.307,z,.052,d,0x868d85))
      line(rows+1,d,v=>m.slab(x,top+.308,z+v,w,.044,0x818279))
    })
  }
  m.at(-40.111,top+.095,15.485,Math.PI*.5,()=>coolingUnits(m,4))
  m.detail(()=>{
    for(const [x,z] of [[-36.25,30.69],[-48.79,15.823],[-36.243,-18.221],[-19.014,-25.432]]){
      m.box(x,top+.091,z,2.91,.204,2.981,stone,Skin.panel)
      m.slab(x,top+.309,z,2.583,2.562,0x757874,Skin.grille)
    }
    m.box(-35.17,top+.093,14.803,1.088,.842,1.054,0x9a4b43)
    for(const s of sides)m.column(-35.121,top+.924,14.805+s*.339,.096,1.134,0x95524a,6)
  })
  // Low roof in each recess, in opposite directions on the two sides.
  for(const [l,r,b,f] of [[-28.55,returnWall,-13.97,front],[8.33,32.43,rear,-3.12]]) {
    m.box((l+r)/2,shoulder,(b+f)/2,r-l,.225,f-b,0xcac5b7,Skin.paving)
    const zedge=f===front?f-.187:b+.187
    m.box((l+r)/2,shoulder+.201,zedge,r-l,.605,.377,cap)
    m.box((l+r)/2,shoulder+.78,zedge,r-l+.136,.105,.481,chalk)
    const mid=(b+f)/2
    for(const k of sides){
      const z=mid+k*(f-b)*.222
      m.box((l+r)/2,shoulder+.219,z,r-l-4.651,.386,10.847,0xb6b7af)
      m.slab((l+r)/2,shoulder+.639,z,r-l-5,10.467,0x9ba5ab,Skin.panel)
      m.box((l+r)/2,shoulder+.248,z,.578,.53,10.671,0xd4d3c8)
      m.box((l+r)/2,shoulder+.641,z,r-l-4.973,.088,.483,0xd9d6cb)
      m.detail(()=>line(5,r-l-5.69,t=>m.box((l+r)/2+t,shoulder+.645,z,.071,.06,10.354,0xcbc9be)))
    }
  }
}

function opening(m:Model,x:number,y:number,w:number,h:number,n=2,slats=true){
  officeWindow(m,x,y,w,h,n,0x354a56,0x3e4346,h>3?.598:.797)
  if(slats)m.detail(()=>{
    const l=w+.053
    for(let i=0;i<3;i++)m.box(x,y+h-.159*i,.146,l,.05,.201,0x55878f)
    for(const s of sides)m.wall(x+s*(w*.43),y+h-.463,.209,.041,.519,0x326575)
  })
  if(h>3)m.detail(()=>m.wall(x,y+h*.284,.091,w,.071,frameColor))
}

const frameColor=0x3e4b53
const center=(returnWall+38.66)/2
// Rhythms of single, double and triple openings in each photographed face.
// The last pair is set farther from the corners. The bays to either side
// of the double-height window line up with the windows two storeys above.
const leftEnd=[.097,.266,.439,.568,.738,.865]
const rightEnd=[.069,.203,.396,.629,.772,.931]
const recessed=[.062,.135,.237,.31,.416,.488,.59,.661,.804,.876,.945]
const main=[.054,.117,.163,.219,.262,.32,.361,.421,.463,.521,.564,.62,.663,.722,.764,.824,.869,.938]

function upper(m:Model,w:number,n:number,layout?:number[]){
  const step=w/n
  m.wall(0,tunnelCeiling,.014,w,shoulder-tunnelCeiling,chalk,Skin.panel,n*2,15)
  m.box(0,shoulder-.297,-.08,w,.254,.484,cap)
  m.box(0,tunnelCeiling-.161,-.117,w,.178,.681,cap)
  for(let j=0;j<5;j++){
    const y=10.157+j*pitch-.091*Math.min(2,j)
    line(n,w-step,(x,i)=>{
      if(layout===main&&j<2&&i>=3&&i<15)return
      const end=i===0||i===n-1
      const u=layout?w*(layout[i]-.5):x+(end?(i===0?.231:-.231):i%2?.173:-.173)
      const size=layout?(layout===leftEnd?1.627:layout===rightEnd?1.776:layout===main?1.438:1.48):step-.658
      opening(m,u,y,size,2.108,end?1:2)
    })
  }
  if(layout===main){
    const x=eastDoor.x-center,w=23.78,v=10.158,h=6.071,gap=w/20
    m.wall(x,v,.051,w,h,0x375b82,Skin.curtain,20,1)
    line(21,w,u=>m.box(x+u,v,.154,.116,h,.296,0xece8df))
    for(const s of sides)m.box(x,v+h*(s+1)/2,.123,w+.2,.107,.342,cap)
    m.detail(()=>{
      for(const y of [11.302,12.076,12.971,13.811,15.078])m.wall(x,y,.089,w,.066,frameColor)
      line(20,w-gap,(u,i)=>{
        const a=x+u
        if(i===15){
          for(const y of [11.324,15.096])m.wall(a,y,.118,gap-.118,y>12?1.05:.723,0x253442,Skin.grille,1,8)
        }
        if(i<4||i>9)return
        // Six adjacent top-hung sashes are open in the east elevation.
        const l=a-gap/2+.078,r=a+gap/2-.078
        m.wall(a,13.854,.094,r-l,1.188,0x172d37)
        m.quad([l,13.957,.438],[r,13.957,.438],[r,15.042,.121],[l,15.042,.121],
          i%3?0x48678d:0x345d86,Skin.curtain)
        m.box(a,13.909,.433,r-l+.046,.083,.097,0x223040)
        for(const b of [l,r])m.beam([b,13.943,.434],[b,15.061,.12],.039,0x344250,5)
      })
      line(135,w,u=>m.wall(x+u,12.986,.079,.024,.675,0x8da0ad))
    })
  }
}

function stairTower(m:Model,z:number){
  m.at(-50.94,0,z,0,()=>{
    m.box(0,-.462,0,7.412,38.121,7.668,0xdeddd5,Skin.panel)
    for(const s of sides)m.at(0,0,3.834*s,s>0?0:Math.PI,()=>{
      m.box(0,0,.099,7.425,37.684,.21,chalk,Skin.panel)
      m.at(0,0,.241,0,()=>{
        for(let j=0;j<9;j++){
          const y=j<2?.616+4.651*j:9.724+(j-2)*pitch
          opening(m,0,y,2.411,j===0?3.066:2.903,2,false)
        }
        for(const t of sides)m.box(t*2.571,.112,.092,2.161,37.463,.347,chalk,Skin.panel)
        for(const h of [8.808,25.151,29.431])m.box(0,h,.236,7.55,.316,.499,cap)
      })
    })
    m.at(0,37.99,0,0,()=>hippedTiles(m,9.466,9.217,1.439,tile,chalk))
  })
}

function outside(m:Model){
  // The front left-hand wing stands a whole building depth closer.
  const east=(l:number,r:number,z:number,layout:number[])=>{
    m.at((l+r)/2,0,z,0,()=>upper(m,r-l,layout.length,layout))
  }
  east(-47.191,-28.55,37.04,leftEnd)
  east(-28.55,returnWall,front,recessed)
  east(returnWall,38.66,front,main)
  east(38.66,54.52,10.69,rightEnd)
  for(const [x,z,a,w,n] of [
    [-28.55,25.86,Math.PI/2,22.36,9],[54.52,-10.93,Math.PI/2,43.24,17],
    [-54.26,2.245,-Math.PI/2,54.333,22],[-.713,rear,Math.PI,94.518,39],
    [49.342,rear,Math.PI,10.356,4],
  ])m.at(x,0,z,a,()=>upper(m,w,n))
  m.at(38.66,0,12.685,Math.PI/2,()=>m.wall(0,9.017,.025,3.99,20.284,chalk,Skin.panel,4,15))
  stairTower(m,33.661)
  stairTower(m,-28.69)
}

function groundFloor(m:Model) {
  for(const [l,r,b,f] of solids) {
    const w=r-l,d=f-b
    m.box((l+r)/2,-.697,(b+f)/2,w,tunnelCeiling+.725,d,stone,Skin.panel,.783)
    m.box((l+r)/2,-.721,(b+f)/2,w+.073,1.06,d+.075,0x89877f,Skin.granite)
    for(const s of sides){
      const outer=s>0?r:l
      m.at(outer,0,(b+f)/2,s*Math.PI/2,()=>{
        const n=Math.round(d/4.41)
        line(n,d-d/n,(x,i)=>{
          if(outer===54.52&&i>=4&&i<6)return
          for(const y of [.93,5.734])opening(m,x,y,d/n-.865,y>5?2.226:3.317,3,false)
        })
        if(outer===54.52){
          m.wall(0,.169,.109,7.464,5.39,blue,Skin.curtain,8,4)
          m.box(0,5.819,.647,8.876,.411,2.813,cap,Skin.panel)
          for(const s of sides)m.box(s*4.073,.123,.879,.621,5.815,1.457,cap)
          m.box(0,.013,.917,9.06,.203,2.317,0xc5c0b7,Skin.granite)
        }
      })
      m.at((l+r)/2,0,s>0?f:b,s>0?0:Math.PI,()=>{
        const n=Math.round(w/3.969)
        if(s>0&&l< -50){
          // The short end of the first wing has two projecting hoods and
          // a narrow strip of planting, rather than another curtain wall.
          for(const x of [-3.17,-.116,3.415,7.314,10.61]){
            opening(m,x,5.84,x<1?1.81:3.018,2.166,2,false)
            if(x<1||x>6)continue
            opening(m,x,1.311,3.07,2.091,3,false)
          }
          opening(m,-3.341,1.361,1.576,2.172,2,false)
          opening(m,7.128,1.369,2.422,2.182,2,false)
          for(const x of [.914,10.284]){
            m.box(x,3.253,.813,3.961,.259,2.127,0x8baba6,Skin.skylight)
            m.box(x,3.221,1.841,4.012,.134,.063,0xd7dbcc)
            m.wall(x,.211,.108,2.213,3.06,x>5?0xd8d4c9:0x344747,x>5?Skin.panel:Skin.curtain,2,2)
            m.wall(x,.231,.121,.062,2.969,0xb8bcb7)
          }
          return
        }
        if(s>0&&f===front){
          // Windows flanking the two inset piers, down to the sill course.
          for(const [u,span,lights] of [[-18.404,1.526,2],[-14.539,3.068,3],
            [-10.719,3.468,4],[10.672,3.617,4],[13.724,1.797,2]]){
            const x=u+eastDoor.x-(l+r)/2
            opening(m,x,.908,span,3.31,lights,false)
            opening(m,x,5.723,span,2.295,lights,false)
          }
          return
        }
        line(n,w-w/n,x=>{
          opening(m,x,.967,w/n-.854,3.182,w/n>3.75?4:3,false)
          opening(m,x,5.984,w/n-.854,1.866,3,false)
        })
      })
    }
  }
  m.at(-6.571,0,front,0,()=>{
    m.wall(0,.417,.145,4.062,7.976,0x324852,Skin.curtain,3,3)
    for(const s of sides)m.box(2.203*s,.038,.044,.301,8.728,.346,0xb2afa4,Skin.panel)
  })
  for(const x of posts)for(const z of stations){
    m.box(x,.021,z,.981,tunnelCeiling,1.077,stone,Skin.panel,.687)
    m.box(x,.061,z,.999,.488,1.104,0x88827c)
  }
  for(const [x,w] of [[-19.088,19.04],[35.54,7.07]]){
    for(const z of stations){
      m.box(x,tunnelCeiling-.44,z,w,.485,.971,0xc6c2ba)
      for(const s of sides)m.box(x+s*2.307,tunnelCeiling-.501,z,.871,.08,.274,0xe7deba)
    }
    for(const s of sides)m.box(x+s*w*.452,tunnelCeiling-.327,-8.94,.269,.377,46.745,0xb4ac9c)
  }
}

export function yugang({m}:Context){
  groundFloor(m)
  // A single upper volume above the driveways, then a stepped glass cap.
  for(const [l,r,f] of [[-54.26,-28.55,37.04],[-28.55,38.66,front],[38.66,54.52,10.69]])
    m.box((l+r)/2,tunnelCeiling,(rear+f)/2,r-l,shoulder-tunnelCeiling,f-rear,chalk,Skin.panel,.91)
  outside(m)
  crown(m)
  lobby(m)
}
