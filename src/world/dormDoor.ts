import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { moulding } from './stoneRelief.ts'
import type { V2, V3 } from './math.ts'

// Inset metal gates, measured against the stone frame of 宙字齋.
// The recess must be left clear by the wing and the landing wall too.
export const jamb=.877,doorDepth=1.119,threshold=.164,top=2.721
const back=-doorDepth,wood=0x5d322e,edge=0x79453d,iron=0x2a2420
const buff=0xd9cbb3,stone=0xc3b19a,dark=0x745f4d

function leaf(m:Model,x:number) {
  m.wall(x,.169,back+.015,.824,1.882,wood)
  m.wall(x,.756,back+.034,.664,1.207,0x241e1f,Skin.grille,5,1)
  m.detail(()=>{
    // Five long slots between two bands of open ironwork. The middle
    // opening repeats the horizontal crossbar, the others turn inwards.
    for(const y of [.756,1.963,.986,1.728])m.box(x,y-.018,back+.044,.742,.038,.044,edge)
    line(6,.671,t=>m.box(x+t,.747,back+.058,.032,1.218,.035,edge))
    for(const y of [.86,1.84]){
      line(5,.54,(u,i)=>{
        const s=i%2?1:-1
        for(const j of sides){
          const v=y+.062*j
          if(i===2)m.wall(x+u,v-.013,back+.076,.117,.026,edge)
          else m.wall(x+u+s*.031,v-.013,back+.076,.069,.026,edge)
        }
        if(i!==2)m.wall(x+u+s*.046,y-.06,back+.076,.025,.128,edge)
      })
    }
    m.wall(x,.236,back+.029,.697,.459,0x4e2d29)
    m.wall(x,.259,back+.038,.652,.413,wood)
    for(const s of sides){
      const p:V2[]=[[0,.352],[.218,.352],[.218,.577],[.063,.577],[.063,.465],[.142,.465]]
      moulding(m,p.map(([u,v])=>[x+s*u,v]),back+.041,.021,.016,0x351f1d,edge)
    }
  })
}

export function entrance(m:Model,character:string) {
  m.box(0,0,back/2+.059,2.106,threshold,doorDepth+.162,0xbab19d,Skin.granite)
  m.wall(0,threshold,back,1.835,2.317,iron)
  for(const s of sides) {
    m.at(s*jamb,0,0,-s*Math.PI/2,()=>{
      m.wall(-s*doorDepth/2,threshold,.001,doorDepth,2.278,0xa66a50,Skin.brick,doorDepth,2.278,.68)
    })
    leaf(m,s*.419)
    m.box(s*1.041,0,.014,.299,.389,.253,stone,Skin.granite)
  }
  m.wall(0,2.061,back+.037,1.668,.357,0x3c302b,Skin.grille,11,1)
  const contour=(d:number,z:number):V3[]=>[[-jamb-d,0,z],[-jamb-d,2.123+.391*d,z],[-.567-d*.417,2.431+d,z],
    [.567+d*.417,2.431+d,z],[jamb+d,2.123+.391*d,z],[jamb+d,0,z]]
  const strip=(a:V3[],b:V3[],color:number)=>{
    for(let i=1;i<a.length;i++)m.quad(a[i],a[i-1],b[i-1],b[i],color,Skin.granite)
  }
  const opening=contour(0,-.018),inner=contour(0,back)
  for(let i=1;i<=3;i++)m.quad(opening[i],opening[i+1],inner[i+1],inner[i],stone,Skin.render)
  strip(opening,contour(.033,.007),dark)
  strip(contour(.033,.007),contour(.044,.033),stone)
  strip(contour(.044,.033),contour(.185,.061),0xb49d82)
  strip(contour(.185,.061),contour(.205,.123),dark)
  strip(contour(.205,.123),contour(.279,.113),stone)
  const outer=contour(.28,.004)
  strip(contour(.279,.113),outer,stone)
  for(const s of sides) {
    m.quad([s*(jamb+.28),2.226,.002],[s*.684,2.709,.002],[s*.684,top,.002],
      [s*(jamb+.28),top,.002],buff,Skin.render)
  }
  m.box(0,2.708,-.012,2.31,.026,.043,buff,Skin.render)
  m.box(0,2.516,.084,.436,.131,.071,0xe2d4b9,Skin.granite)
  m.label(0,2.582,.124,.397,.109,character+' 字 齋','#312c27','transparent')
  m.detail(()=>{
    for(const s of sides)m.box(s*.83,2.041,back+.052,.036,.37,.069,edge)
    m.box(0,2.054,back+.047,1.698,.048,.084,edge)
    m.box(0,2.118,back+.052,.446,.284,.052,0x795744)
    m.ellipsoid(-.637,2.081,-.578,.128,.191,.128,0xa03229,10,7)
    m.column(-.637,2.222,-.578,.082,.18,0x6b4735,7)
    m.column(-.637,1.865,-.578,.059,.058,0x9c5d3e,8)
  })
}
