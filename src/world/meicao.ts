import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V2 } from './math.ts'
import { MEI, meiBase, paving, mainBank, eastBank, westEdge, eastEdge, pole } from './meicaoPlan.ts'
import { meiSeats } from './meicaoSeats.ts'
import { stage } from './meicaoStage.ts'
import { projectionRoom } from './projectionRoom.ts'

function square(m:Model){
  // The angled corner follows the seating. Continue the same small square
  // pavers through the side passages, without a seam at the stage steps.
  const plan:V2[]=[[-38.254,-7.1],[-19.577,-7.07],[-19.577,-10.785],[37.316,-10.76],
    [37.373,-3],[45.327,-3],[45.86,40.702],eastBank.world(eastEdge,0),
    mainBank.world(0,0),mainBank.world(westEdge,0)]
  m.polygon(plan,paving,0xe1d5bf,Skin.plaza)
  const ochre=0xd29943
  for(let i=-6;i<=6;i++)m.slab(i*4.505,paving+.009,27.022,.125,27.026,ochre)
  for(const z of [13.516,27.022,40.534])m.slab(0,paving+.012,z,54.145,.125,ochre)
  m.column(pole[0],paving,pole[1],.093,13.563,0xa9acaa,8,.052)
  m.column(pole[0],paving,pole[1],.191,.194,0x91908e,8)
  m.ellipsoid(pole[0],13.723,pole[1],.107,.121,.107,0xd2d2c6,8,5)
}

function facilities(m:Model){
  // Two low service wings along the east boundary. The side passage is
  // open all the way from the northern gate to the first seating row.
  const wall=0xe2d5b5,trim=0x6c6660
  m.box(46.341,-.55,-6.893,18.022,4.337,7.776,wall,Skin.render,.78,true)
  m.box(46.342,3.747,-6.893,18.598,.273,8.276,0x766f66,Skin.membrane)
  m.wall(41.595,.106,-2.932,2.679,2.687,0x4b5154,Skin.glass,2,2)
  m.wall(49.349,1.021,-2.941,8.626,1.827,0x465457,Skin.glass,6,2)
  m.box(42.447,2.812,-2.623,8.721,.192,1.262,trim)
  m.at(45.557,0,18.854,-Math.PI/2-.012,()=>{
    m.box(0,-1.15,-5.031,43.67,5.188,10.047,0xd7d1bc,Skin.render,.87)
    m.box(0,4.038,-5.031,44.14,.261,10.876,0x858677,Skin.membrane)
    for(const u of [-6.304,7.266]){
      m.wall(u,paving,.06,2.183,2.664,0x494e52,Skin.panel)
      m.box(u,2.796,.668,3.9,.181,1.441,trim)
      for(const sign of sides)m.box(u+sign*1.114,.056,.031,.139,2.753,.212,wall)
    }
    line(15,39.204,u=>{
      if(Math.min(Math.abs(u+6.304),Math.abs(u-7.266))<1.94)return
      m.wall(u,2.176,.062,1.77,.801,0x758788,Skin.glass,2,1)
    })
  })
  // Small hut visible beside the west gate in the long views of the stands.
  m.at(-36.245,0,34.239,Math.PI/2,()=>{
    m.box(0,0,0,5.872,3.146,3.716,0xe6c687,Skin.render)
    m.box(0,3.139,0,6.522,.216,4.371,0x72685e)
    m.wall(1.51,.118,1.912,1.176,2.318,0x544437)
    m.wall(-.852,.913,1.929,2.531,1.342,0x4b4d4d,Skin.glass,5,2)
    m.at(0,0,2.091,Math.PI,()=>m.wall(0,.81,4.011,3.142,1.56,0x635449,Skin.glass,4,3))
  })
}

export function meicao(m:Model) {
  m.at(MEI.x,meiBase,MEI.z,MEI.yaw,()=>{
    square(m)
    stage(m)
    meiSeats(m)
    projectionRoom(m)
    facilities(m)
  })
}
