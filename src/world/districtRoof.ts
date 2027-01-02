import { scienceLane } from './scienceLanePlan.ts'
import { laneRoof } from './scienceLane.ts'
import { parkTowers } from './starPlan.ts'
import { starRoof } from './starTowers.ts'
import type { Block } from './contextPlan.ts'
import type { District } from './districtPlan.ts'
import { Model, Skin } from './mesh.ts'
import { smallRoof } from './swanRow.ts'
import { junctionRoof } from './junction.ts'
import { junction } from './junctionPlan.ts'
import { roofRoom } from './estate.ts'
import { gable } from './outbuildings.ts'

const nickel=0xa4a49e,clay=0x925f47
function guest(m:Model,b:Block,s:District){
  const {wall,deck}=s
  // Additions in the 2025 tender. Keep the link above grade, with a
  // passage at the foot. Its exact position in the notch is inferred.
  const base=-3*b.pitch,width=3.263
  m.box(9.094,base,-1.011,width,-base-.176,5.291,wall,Skin.panel)
  for(const t of [-1,1]){
    m.at(9.094,base,-1.023,t*Math.PI/2,()=>{
      m.wall(0,.393,width*.5+.018,5.106,-base-1.187,0x799594,Skin.curtain,4,3)
      for(const j of [1,2])m.box(0,b.pitch*j-.17,width*.5+.102,5.117,.453,.254,nickel,Skin.panel)
    })
  }
  m.box(9.094,-.239,-1.011,width+.411,.414,5.459,nickel,Skin.metal)
  roofRoom(m,5.583,-1.476,2.815,4.429,2.845,wall,0x9c9c96)
  roofRoom(m,-19.366,-6.784,5.335,3.581,1.838,wall,deck)
  roofRoom(m,24.993,6.007,3.145,6.839,1.217,wall,deck)
  roofRoom(m,16.573,-7.714,18.273,2.513,.78,wall,0xaba9a3)
  m.detail(()=>{
    for(const x of [-19.446,-15.366,.764,16.548,21.216]){
      m.column(x,.065,6.96,.361,1.22,0x9b9c97,7)
      m.column(x,1.28,6.96,.532,.181,0xced0c7,7)
    }
  })
}

export function districtRoof(m:Model,b:Block,s:District){
  const {frame:f}=b,{wall,deck}=s
  m.at(f.x,b.h,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    if(scienceLane[b.id])return laneRoof(m,s)
    if(parkTowers[b.id])return starRoof(m,s)
    if(s.kind==='roadside'||s.kind==='kiosk')return smallRoof(m,s)
    if(junction[b.id])return junctionRoof(m,s)
    const room=(x:number,z:number,w:number,d:number,h:number,cap=deck,a=0)=>roofRoom(m,x,z,w,d,h,wall,cap,a)
    switch(s.kind){
      case 'youth':
        room(-19.011,9.126,7.452,6.119,2.135,0x817c74)
        room(15.076,8.799,5.113,6.551,2.198,0x817c74)
        room(21.117,8.798,4.878,6.514,2.166,0x918780)
        room(17.752,-10.411,14.726,3.244,.467,0xb7ad9a)
        room(-1.241,4.296,29.584,1.048,.578,0xc5c3bb)
        return
      case 'guest':return guest(m,b,s)
      case 'exam':
        room(11.212,-2.937,4.39,7.221,1.224)
        room(-7.014,-1.609,4.263,2.121,1.574,0xa69c8c,-.414)
        return
      case 'alliance':
        room(-16.887,-1.913,5.161,12.183,1.118)
        room(16.284,-10.266,6.249,4.442,2.266)
        room(1.826,16.531,12.259,4.816,1.486)
        return
      case 'e4':
        room(-9.248,3.477,4.253,3.103,1.983)
        room(9.927,3.367,4.952,3.203,2.008)
        room(.226,-4.337,23.115,1.227,.546,0xa7a197)
        return
      case 'youngDorm':
        room(-14.883,-2.187,25.314,7.438,.322,0x899089)
        for(const x of [-22.977,-15.491,-5.927])room(x,-3.052,4.902,3.837,1.866,0x97978f)
        room(-21.832,4.197,12.697,2.479,2.285)
        room(-7.532,4.198,9.714,2.48,2.192)
        room(26.282,-19.509,5.713,6.44,2.163)
        room(22.178,20.567,9.146,4.097,1.918,0x839da4)
        room(6.427,10.296,8.516,5.343,1.043)
        return
      case 'five':
        for(const x of [-10,0,10]){
          room(x,-4.927,5.96,5.125,.527,0x767169)
          room(x-1.431,2.139,2.676,6.37,2.156)
          room(x+1.326,3.561,2.398,3.954,.917,0x9a9387)
        }
        return
      case 'sanhuan':
        // The seam on the diagonal western wing is well outside the
        // return of the court. The red tile roof across the gap belongs
        // to F栋, outside the edge of the campus model.
        room(-51.329,-5.407,47.106,15.538,.422,0x7c807a,.559)
        room(-15.33,-17.86,9.674,6.214,2.124)
        room(14.259,-22.129,16.493,9.021,.846,0xcac3b9)
        room(46.43,1.843,14.242,15.509,.669)
        room(44.691,19.188,8.331,13.614,2.496)
        room(57.736,20.83,10.915,12.642,1.286,0xbdb8ac)
        room(78.35,-19.376,3.675,13.639,1.719)
        return
      case 'neighbourhood':
        m.at(-7.016,.558,0,0,()=>gable(m,32.405,9.453,1.154,0xc5c6c2,wall,Skin.sheet))
        m.at(15.981,.562,0,0,()=>gable(m,13.547,9.417,1.122,clay,wall,Skin.sheet))
        return
      case 'police':
        m.at(-8.278,.558,0,0,()=>gable(m,6.034,9.437,1.079,clay,wall,Skin.sheet))
        room(-3.333,1.69,3.104,4.515,1.224)
        return
      case 'lecture':
        room(-6.735,.156,9.067,13.838,.716,0xbdbcaf)
        room(6.189,0,13.648,14.622,.581,0x818d91)
        return
      case 'research':
        room(-30.791,-3.763,24.012,11.617,.589,0x69645b)
        room(-33.619,-4.92,5.964,4.446,2.626,0x87837c)
        room(14.726,6.583,6.912,4.08,2.123)
        room(34.126,6.22,10.694,4.724,1.953)
        room(-7.418,-1.853,9.421,6.324,1.569)
        return
      case 'annex':
        room(-34.514,-.427,13.251,28.771,.66,0x888479)
        room(-19.771,6.812,9.626,14.396,.479,0xcac7bc)
        room(40.371,7.471,8.124,16.157,.62,0xd7d4c5)
        m.at(9.895,.596,7.662,0,()=>gable(m,48.764,17.436,.938,deck,wall,Skin.standingSeam))
        room(-40.119,11.017,5.921,4.67,1.658)
        return
    }
  })
}
