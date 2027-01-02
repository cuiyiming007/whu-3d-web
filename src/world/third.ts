import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { bicycle, visitor } from './grounds.ts'
import { T3, cycleRacks, curbPosts } from './sites.ts'
import { entry, gallery, floors, front, project, highEave as height, lowEave } from './thirdPlan.ts'
import { thirdLobby, thirdSconce, stairCheek } from './thirdLobby.ts'
import { thirdPlaque } from './thirdPlaque.ts'
import { lowWing, stairTower } from './thirdWing.ts'
import { thirdShell, thirdRoof } from './thirdEaves.ts'
import { drain, sash } from './campusFittings.ts'
import { pave } from './pavement.ts'
import { thirdCedar } from './thirdCedar.ts'
import type { Relief } from './terrain.ts'

const marble=0xeee8dc, rose=0xbda18c, steel=0x606d70

function corridorRail(m:Model,w:number,plate:boolean) {
  const count=w>4?3:2,a=w/count
  m.box(0,0,0,w,.108,.219,marble)
  m.box(0,1.004,0,w,.103,.222,marble,Skin.washed)
  line(count,w-a,(x,i)=>{
    if(plate&&i===1){
      m.at(x,.555,0,0,()=>thirdPlaque(m,a-.152))
    }else{
      m.box(x,.286,0,a-.114,.486,.123,0xe4cd78)
      for(const s of sides)m.at(x,0,s*.064,s>0?0:Math.PI,()=>
        m.wall(0,.347,0,a-.277,.351,0xfffaea,Skin.render))
      // T-shaped spacers and a square loop leave openings on either
      // side of the yellow inserts, including the upper gallery.
      m.detail(()=>{
        for(const y of [.109,.775]){
          const h=y<.3?.182:.23
          for(const s of sides)m.box(x+s*.104,y,0,.043,h,.106,marble)
          m.box(x,y+(y<.3?h-.043:.02),0,.223,.051,.115,marble)
          if(y>.3)m.box(x,y+.069,0,.093,.08,.104,marble)
        }
      })
    }
    if(i<count-1){
      m.box(x+a*.5,.054,0,.157,1.103,.217,marble,Skin.washed)
      m.box(x+a*.5,1.151,0,.141,.033,.196,marble)
    }
  })
}

function galleryFront(m:Model) {
  const {x:axis}=entry,brown=0x947f6b
  for(const u of gallery){
    m.box(u,.073,front,.616,height-.077,.601,marble,Skin.washed,.862,true)
    for(const y of floors)m.box(u,y-.158,1.842,.586,.551,3.419,marble)
    m.box(u,height-.462,1.97,.587,.477,3.833,marble)
  }
  for(const [j,y] of floors.entries()){
    const projecting=j===3
    m.box(axis,y,1.816,27.18,.383,3.567,marble,Skin.render)
    m.box(axis,y+.324,3.538,27.147,.076,.209,0xc8bdaf)
    if(projecting){
      m.box(axis,y-.251,3.847,27.339,.597,1.216,marble,Skin.washed)
      m.box(axis,y+.311,3.898,27.428,.117,1.276,0xc7beaa)
    }
    for(let k=0;k+1<gallery.length;k++){
      const x=(gallery[k]+gallery[k+1])/2,w=gallery[k+1]-gallery[k],centre=k===3
      if(j!==0||Math.abs(x-axis)>6.72){
        m.at(x,y+.412,projecting?4.004:3.352,0,()=>corridorRail(m,w-.427,centre&&j===1))
      }
      m.at(x,y+.354,.528,0,()=>{
        if(!centre&&k%2===0){
          m.wall(0,.024,.026,1.594,2.719,0x375255)
          m.wall(0,.054,.043,1.459,2.109,0x246880)
          m.wall(0,2.209,.066,1.466,.477,0x273c46,Skin.glass,4,1)
          m.wall(0,.073,.081,.059,2.076,0x304f56)
          m.detail(()=>{
            line(12,1.391,t=>m.wall(t,2.197,.083,.019,.486,0x626969))
            m.wall(0,2.56,.086,1.462,.026,0x797767)
            m.wall(0,.143,.067,1.352,.059,0x1f505f)
            for(const u of sides){
              m.wall(u*.381,1.399,.085,.507,.573,0x1c4757)
              m.wall(u*.381,1.434,.089,.438,.501,0x376777,Skin.glass,1,1)
              m.box(u*.069,.963,.124,.039,.143,.123,0xb4b2a3)
            }
            const x=k>3?1.07:-1.07
            m.wall(x,2.074,.058,.313,.151,0x234458)
            m.wall(x,2.099,.061,.262,.014,0xc5c5be)
          })
        }else if(!centre)sash(m,0,1.696,1.771,.867,0x676f6e,0x53676e,'horizontal',3)
        m.detail(()=>{
          for(const s of sides){
            const u=centre?1.227:.827
            m.wall(s*(u+w/2)*.5,2.684,.013,w/2-u,.019,0x7c786f)
            m.wall(s*u,centre?2.673:.056,.014,.019,centre?.904:3.498,0x92897c)
            if(centre)m.wall(s*1.434,.137,.021,.017,3.282,0x8c847b)
          }
          m.box(0,3.288,.091,w-.022,.051,.124,0xb8b4a9)
          m.box(0,3.386,.086,w-.017,.032,.123,0x968f82)
          m.column(0,3.485,1.443,.151,.081,0xf3e7ca,9)
          m.column(0,3.544,1.443,.021,.161,0x7f7562,5)
        })
      })
    }
  }
  for(const s of sides){
    const x=axis+s*13.282, outer=axis+s*15.163
    m.box(x,.331,4.456,.568,4.521,2.771,rose,Skin.washed)
    m.box(x,4.553,project-.289,.619,12.328,.623,marble,Skin.washed)
    m.box(outer,-.268,4.606,3.81,5.021,2.922,rose,Skin.washed)
    m.box(outer,4.617,4.594,3.988,.238,3.358,0xb7ae9a)
    m.at(x+s*2.241,0,4.927,-s*Math.PI/2,()=>sash(m,0,1.373,1.643,2.398,steel,0x52636c,'horizontal',3))
    m.at(outer,0,project+.033,0,()=>sash(m,0,1.331,1.487,2.733,steel,0x4c5a5e,'horizontal',3))
    m.at(x,0,4.691,-s*Math.PI/2,()=>{
      m.wall(0,.159,.304,2.311,2.655,0x305466,Skin.glass,4,2)
      for(const t of sides)m.box(t*.534,.084,.33,1.045,2.198,.108,0x3386a0)
      m.box(0,2.834,.421,2.912,.242,.65,brown)
    })
    for(const [j,y] of floors.entries()){
      m.box(outer,y,3.43,4.518,.412,5.563,marble,Skin.render)
      if(j<3){
        m.at(outer,y+.398,project-.144,0,()=>corridorRail(m,3.38,false))
        m.at(x,y+.398,4.664,-s*Math.PI/2,()=>corridorRail(m,2.222,false))
      }else{
        m.box(outer,y+.322,project-.145,4.321,.681,.382,marble,Skin.washed)
        m.box(x,y+.322,4.943,.412,.681,1.922,marble,Skin.washed)
      }
      m.at(outer,y+.384,.526,0,()=>sash(m,0,1.441,1.282,1.348,steel,0x4c5a5e))
    }
    m.at(axis+s*9.777,0,3.546,0,()=>drain(m,0,16.272,0xeae7da))
  }
}

function lobby(m:Model) {
  const post=0xbeb3a1
  const {mid,half,base,front,top,foot,count,y}=entry
  thirdLobby(m)
  m.box(0,.041,(top-front)/2,13.786,y-.042,top-front+.016,0xa99c8c,Skin.granite)
  for(const x of [-half,-mid,mid,half]){
    m.box(x,.861,.11,.607,3.848,.524,post,Skin.washed,.905)
    m.box(x,4.384,.125,.687,.137,.597,0xaba599,Skin.washed)
    m.box(x,.972,.107,.636,.254,.583,0xd7cbb4,Skin.washed)
    if(Math.abs(x)<half)m.detail(()=>m.at(x,3.205,.382,0,()=>thirdSconce(m)))
  }
  m.box(0,4.614,-.846,15.064,.308,5.228,0xc3bbae,Skin.render)
  m.box(0,4.916,-.859,15.162,.271,5.331,0x898078,Skin.washed)
  m.box(0,5.281,1.658,14.958,.046,.078,0x9ca8ac)
  m.box(0,6.101,1.658,14.958,.038,.061,0xaab3b7)
  m.box(0,6.248,1.658,14.958,.064,.083,0xd3d5cf)
  line(11,14.881,x=>{
    m.box(x,5.173,1.66,.073,1.219,.074,0xaebabe,Skin.metal)
    m.box(x,6.326,1.66,.092,.039,.089,0xe1e2dc)
  })
  m.detail(()=>line(10,13.393,x=>line(11,1.241,u=>
    m.box(x+u,5.303,1.661,.026,.802,.029,0xc6c8c4))))
  for(const s of sides){
    m.box(s*7.446,6.232,.557,.084,.077,2.18,0xbdc2b9)
    line(12,2.211,u=>m.box(s*7.446,5.18,.558+u,.032,1.116,.031,0xb9c1c1))
  }
  const step=(foot-top)/count
  for(let i=0;i<count;i++){
    const z=foot-front-step*(i+.5),h=base+(y-base)*(i+1)/count
    m.box(0,-.1,z,13.858,h+.094,step+.009,0xa9a097,Skin.granite,.716)
    m.box(0,h-.038,z+.006,13.877,.038,step+.016,0xbeb6ac,Skin.granite)
  }
  for(const s of sides)m.at(s*(half+.307),0,0,0,()=>stairCheek(m))
}

function rear(m:Model) {
  m.box(-.36,-.896,-10.186,37.323,height+1,4.122,marble,Skin.render,.839,true)
  m.box(-.36,lowEave,-10.184,37.475,.131,4.224,marble)
  const windows=(width:number,n:number,stories=5)=>{
    for(let i=0;i<stories;i++)line(n,width-width/n,u=>{
      sash(m,u,1.471+i*3.994,width/n-.938,2.364,0x6c7574,0x5c6f74,i===0?'horizontal':undefined,3)
    })
  }
  m.at(-.36,0,-12.253,Math.PI,()=>windows(36.177,10))
  for(const s of sides) {
    m.at(s*24.616,0,-8.312,Math.PI,()=>windows(10.254,3,4))
    m.at(s*30.44,0,-1.121,s*Math.PI/2,()=>windows(13.684,4,4))
    m.at(s*18.663-.36,0,-10.263,s*Math.PI/2,()=>windows(3.425,1))
    m.at(s*12.198-.36,0,-12.295,Math.PI,()=>drain(m,0,height,steel))
  }
}

export function third(m:Model){
  thirdShell(m)
  for(const s of sides)m.at(entry.x+s*9.602,0,.521,0,()=>{
    sash(m,0,1.232,2.013,2.663,steel,0x52636c,'horizontal',4)
  })
  rear(m)
  galleryFront(m)
  stairTower(m)
  thirdRoof(m)
  m.at(entry.x,0,entry.front,0,()=>lobby(m))
  lowWing(m)
  thirdCedar(m)
  visitor(m,-3.21,.093,11.12,1.504,0x587d8c)
}

/** Lay pavers on the gentle fall to Guiyuan Road and follow that slope
 * with the feet of parked bicycles and the row of black-and-yellow posts. */
export function thirdCourt(m:Model,relief:Relief) {
  pave(m,relief,T3.region([-31.363,16.829,1.18,30.691]),.087,0xb9b3a8,Skin.paving)
  pave(m,relief,T3.region([16.821,37.14,23.805,30.691]),.087,0xb9b3a8,Skin.paving)
  for(const [x,z] of curbPosts) {
    const [u,v]=T3.world(x,z),y=relief.meshHeight(u,v)
    m.column(u,y+.086,v,.111,.676,0x474438,7)
    for(const a of [.241,.587])m.column(u,y+a,v,.116,.113,0xe3b039,7)
  }
  m.detail(()=>{
    for(const [l,r,z] of cycleRacks){
      line(7,r-l-.994,(a,k)=>{
        const [u,v]=T3.world(a+(l+r)/2,z+.187*Math.sin(k))
        m.at(u,relief.meshHeight(u,v)+.091,v,T3.yaw+.46-.074*k+(k%3===1?Math.PI:0),()=>{
          bicycle(m,[0x2488a0,0xc0b9a5,0xd9a953,0x346c91][k%4],k%3!==2)
        })
      })
    }
  })
}
