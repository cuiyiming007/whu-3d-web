import type { Block } from './contextPlan.ts'
import type { Estate } from './estatePlan.ts'
import { Model, Skin } from './mesh.ts'
import { shade, type V2 } from './math.ts'
import { stairRow } from './luonanDoor.ts'
import { luodongRoof, luodongWall } from './luodong.ts'
import { pairedHip } from './luonanPair.ts'
import { luonanDeck, stairScreens } from './luonan.ts'
import { fanDoor } from './dongzhongDoor.ts'
import { roundDetails, roundWall } from './dongzhong.ts'
import { gable } from './outbuildings.ts'
import { windowBays } from './hillsideWalls.ts'

type Edge=Block['edges'][number]
const jade=0x7b9881,lintel=0xe6e1d4,frame=0x425452

// Relative to the deck. Each raised stair head has a separate cover
// and a narrow ventilation grille on its front. Leave the stair wells
// in the open courts free, rather than filling the enclosing rectangle.
export function roofRoom(m:Model,x:number,z:number,w:number,d:number,h:number,wall:number,cap:number,turn=0){
  m.at(x,0,z,turn,()=>{
    m.platform(0,.066,0,w,h-.086,d,wall,Skin.render,cap,Skin.membrane,.847)
    m.platform(0,h-.039,0,w+.217,.126,d+.229,shade(wall,.83),Skin.plain,cap,Skin.membrane)
    if(h>1.197)m.detail(()=>m.wall(w*.141,.28,d*.5+.023,Math.min(w*.47,1.044),h-.49,0x707776,Skin.louver))
  })
}

export function estateRoof(m:Model,b:Block,s:Estate,wall:number,deck:number){
  if(s.kind==='round')return roundDetails(m,b)
  if(s.kind==='linkedHip')return pairedHip(m,b,wall)
  const {w,d,frame:f}=b
  // The envelope may point in either direction according to the winding
  // of the source contour. Keep the street face in positive local Z.
  m.at(f.x,b.h,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    const room=(x:number,z:number,width:number,depth:number,h:number,tone=deck,turn=0)=>
      roofRoom(m,x,z,width,depth,h,wall,tone,turn)
    switch(s.kind){
      case 'clayGable':
        m.at(0,.611,0,0,()=>gable(m,w+.856,d+.927,d*.201,s.deck,wall,Skin.flatTile))
        return
      case 'luodong':return luodongRoof(m,b,room,wall)
      case 'redRow':{
        // The tiled roofs stop short of the projecting balconies.
        const color=b.info.roof??0xc67550
        m.at(0,.598,-.132,0,()=>gable(m,w+.724,d+.817,d*.162,color,wall,Skin.flatTile))
        for(let i=1;i<s.units!/2;i++){
          const x=w*(2*i/s.units!-.5)
          m.box(x,.84,-d*.291,.626,1.15,.639,0xbba78d,Skin.render)
          m.box(x,1.971,-d*.291,.747,.114,.75,0x8a6959)
        }
        return
      }
      case 'parallel':
        if(b.id==='103747576'){
          // Two bands border a narrow shadowed joint. Keep the front
          // checkerboard stairwells in register with the south wall.
          m.platform(-.536,.078,-5.958,56.417,.521,10.354,wall,Skin.render,0x91897f,Skin.membrane)
          for(let j=0;j<4;j++)room(-19.826+j*15.244,2.649,3.625,4.352,1.311)
          room(8.99,-5.991,3.259,4.268,1.768)
        }else{
          for(const x of [-w*.335,-w*.081,w*.196])room(x,-d*.278,3.954,3.586,1.015)
          if(s.patch)room(w/2-6.318,-.46,11.931,d-2.364,.878,s.patch)
          else room(28.966,-3.964,4.056,4.134,1.104)
          m.platform(-w*.267,.07,.977,12.543,.292,6.527,wall,Skin.render,0xb8ad9b,Skin.membrane)
        }
        return
      case 'marketRow':
        room(-22.93,-3.654,12.847,6.967,.84,0x786e63)
        m.box(2.42,.088,-.093,53.181,.209,.173,0x746e64)
        room(9.188,-5.99,4.035,2.79,1.391)
        return
      case 'fourBays':
      case 'splitBays':
      case 'threeBays':
      case 'twoBays':{
        // Match the stair heads to the four (or fewer) lobes. On the
        // split blocks a full-height offset interrupts both long sides.
        const loc=s.kind==='fourBays'?[[-20.3,-7.25],[-6.5,-7.26],[7.51,-7.26],[20.7,-7.26]]:
          s.kind==='splitBays'?[[-20.586,-8.67],[-7.012,-8.718],[7.001,-5.77],[20.75,-5.78]]:
          s.kind==='threeBays'?[[-13.09,-7.72],[-.2,-6.25],[12.421,-5.02]]:[[-6.233,-7.428],[6.431,-7.427]]
        for(const [i,[x,z]] of loc.entries()){
          room(x,z+2.31,3.642,3.479,s.kind==='threeBays'?1.154:1.507)
          const aqua=b.id==='1480167626'&&i===3
          m.box(x-2.755,.069,z+2.191,1.094,.351,1.065,aqua?0x809cb2:0xb1a99c,Skin.panel)
        }
        if(s.kind==='twoBays')room(.204,-1.1,4.731,3.974,.953,0x7384a6)
        else if(s.kind==='threeBays')m.box(-.35,.14,1.861,3.271,.579,2.136,0xa4927e,Skin.render)
        return
      }
      case 'oldShop':
        room(-17.777,-.073,10.695,10.732,.71,0xc3bbaa)
        room(4.13,-.39,9.134,9.827,.792,0xc5bdaf)
        room(-6.612,-3.88,4.496,3.143,1.392)
        room(18.651,-3.64,3.335,3.976,1.334)
        return
      case 'slab':{
        const warm=s.patch===0xac644e
        const width=warm?13.243:6.044
        m.platform(-w*.5+width/2+.512,.074,-.011,width,.709,d-.985,wall,Skin.render,s.patch!,Skin.membrane)
        for(const x of [-6.726,6.32,19.118])room(x,-3.103,3.115,3.894,1.42)
        return
      }
      case 'courtEnd':
        room(-4.971,-2.921,3.793,3.512,1.573)
        room(4.344,-2.656,4.207,3.276,1.485)
        m.platform(-.1,.068,-2.343,3.117,.513,9.795,wall,Skin.render,0x7c786c,Skin.membrane)
        return
      case 'officeRow':
        room(-1.282,-1.343,5.711,4.191,1.592,0x959286)
        room(13.522,-3.261,3.719,3.117,1.23,0x898683)
        room(-15.654,-2.833,4.016,3.39,1.484)
        return
      case 'greyRow':
        for(const x of [-14.12,-2.82,9.574])room(x,-2.652,3.12,2.734,1.379)
        return
      case 'court':
        // The north arm is much longer than the south arm. The bend has
        // two lower blue covers and a short light well between them.
        for(const x of [-13.173,3.684,20.133,34.65])room(x,-20.739,4.271,4.803,1.798)
        for(const x of [-17.09,-1.136,11.813])room(x,13.957,4.83,3.783,1.695)
        room(-25.55,-18.767,7.784,2.606,1.172,0x889aa0)
        room(-28.843,-6.597,6.223,4.862,1.206,0x778b97,.235)
        room(-24.432,5.047,3.329,4.797,.923,0x999482,.235)
        return
      case 'stagger':{
        const k=s.mirror?-1:1
        room(1.534*k,-5.377,4.718,5.168,2.047,0xa49d8e)
        room(-3.113*k,.109,3.891,3.284,1.391)
        room(8.477*k,-2.673,4.809,3.913,.876,0x9c9684)
        return
      }
      case 'fork':
        room(.288,-2.164,4.581,4.386,1.967)
        room(-5.637,-4.252,4.336,2.081,1.016,0x969082,-.414)
        room(5.755,-4.221,3.391,2.337,1.163,0x837c6f,.55)
        room(.328,5.226,3.73,3.142,.785)
        return
      case 'saw':
        room(-17.542,-.7799,4.716,5.195,1.879,0xa19985,-.6134)
        room(-2.598,-1.3695,4.477,3.645,1.677,0x838d99,-.6454)
        room(3.1019,3.5287,6.945,6.431,.865,0xb1ab99,-.6454)
        room(18.8001,4.8551,5.557,4.66,1.936,0x938775,-.6544)
        return
      case 'notched':
        for(const x of [-21.184,-7.264,7.364,21.439])room(x,-1.647,3.775,3.397,1.764)
        if(s.units===2){
          room(-3.661,-4.412,4.319,4.047,1.299,0xbcb9ad)
          room(9.43,-3.866,5.144,3.574,.9)
        }
        return
      default:return luonanDeck(m,b,s,room,wall)
    }
  })
}

// The projecting bays by 卓尔体育馆 have small bevels on the outer
// corners. A single glass band turns both corners and meets the wall.
// Build the entire vertical stack on one plan to avoid split junctions.
function glazedBay(m:Model,b:Block,x:number,w:number,d:number,tr:boolean,paint=lintel){
  const {y,h,pitch:p,floors}=b
  const a=w/2,c=tr?.382:.157
  const shape:V2[]=[[-a,-.058],[-a,d-c],[c-a,d],[a-c,d],[a,d-c],[a,-.058]]
  m.at(x,0,0,0,()=>{
    const wall=(base:number,top:number,paint:number,glass=false)=>{
      for(let j=1;j<shape.length;j++){
        const [u,v]=shape[j-1],[r,s]=shape[j],length=Math.hypot(r-u,s-v)
        m.quad([u,base,v],[r,base,s],[r,top,s],[u,top,v],paint,glass?Skin.glass:Skin.ceramic,
          glass?Math.max(1,Math.round(length/.857)):length,glass?1:top-base,.881)
      }
    }
    const bottom=y+p-.158
    m.quad([-a,bottom,0],[a,bottom,0],[a,bottom,d-c],[-a,bottom,d-c],0x89877f)
    m.quad([-a,bottom,d-c],[a,bottom,d-c],[a-c,bottom,d],[c-a,bottom,d],0x89877f)
    for(let j=1;j<floors;j++){
      const base=y+j*p
      wall(base-.158,base+.934,j===floors-1&&paint!==lintel?0xe4d5c5:paint)
      const glass=(j+Math.round(Math.abs(x)))%3?frame:0x657476
      wall(base+.934,base+p-.158,glass,true)
      if(j<5&&(j+Math.round(x*1.141))%3===0){
        const u=(x>0?-1:1)*(a-c-.539)
        m.box(u,base+.147,d+.146,.859,.54,.372,0xb7b3a7)
        m.wall(u,base+.161,d+.34,.81,.509,0xd0cabe,Skin.compressor,1,1)
      }
    }
    wall(h-.158,h+.399,tr?jade:0xb9af9a)
    m.polygon(shape,h+.399,tr?0x8c917e:0xd4cbb6,Skin.membrane)
  })
}

function steppedWall(m:Model,b:Block,e:Edge,s:Estate,wall:number){
  const {width:w,frame:f}=e
  const u=b.frame.c<0?-1:1,axis=u*(b.frame.c*f.c+b.frame.s*f.s)
  const terrace=axis>.92
  const stepped=s.kind==='splitBays'||s.kind==='threeBays'
  const qty=terrace?s.kind==='fourBays'?4:s.kind==='threeBays'?1:2:1
  const screen=s.screen&&axis<-.96&&w>8.37
  if(w<2.584||s.screen&&Math.abs(axis)<.25)m.wall(0,b.y,0,w,b.h-b.y,wall,Skin.render)
  else windowBays(m,b,e,screen?3:terrace?qty*4:Math.max(1,Math.round(w/(axis<-.93?3.475:6.69))),Skin.facade,wall)
  m.wall(0,b.h,0,w,.51,0xb09d8a,Skin.render)
  m.box(0,b.h-.253,.179,w+.159,.191,.471,0xd9d3c8)
  if(screen)return stairScreens(m,b,e,wall)
  if(axis<-.98&&b.id==='1480167626'&&w>8)return fanDoor(m,b,e)
  m.detail(()=>{
    if(!terrace||w<10.27)return
    const bay=w/qty
    for(let i=0;i<qty;i++){
      const x=(i+.5-qty/2)*bay
      // A shallow side stack and a longer central one share the
      // staggered front. Pink parapets stop below the top floor.
      const rose=stepped?0xc7927b:0xd3b09c
      glazedBay(m,b,x-.223*bay,bay*.466,1.424,false,rose)
      glazedBay(m,b,x+.263*bay,bay*.334,.874,false,rose)
    }
  })
}

export function estateWall(m:Model,b:Block,e:Edge,s:Estate,wall:number){
  if(s.kind==='round')return roundWall(m,b,e.width)
  const w=e.width,{c,s:turn}=e.frame
  const {y,h,low}=b
  const direction=(b.frame.c<0?-1:1)*(b.frame.c*c+b.frame.s*turn)
  const forward=s.kind==='saw'?false:direction>.86
  const stagger=s.kind==='stagger'
  const row=s.kind==='greyRow'||s.kind==='redRow'
  const front=forward&&row&&w>31
  const main=forward&&w>13
  const end=row&&w<13
  const plainEnd=Math.abs(direction)<.071&&(s.kind==='patched'||s.kind==='deepWings'||row)
  const short=s.kind==='shortWing'
  const paired=(s.kind==='deepWings'||s.kind==='southCourt'||b.id==='103639635')&&forward&&w>7.54
  const north=(s.kind==='southSlab'||s.kind==='clayGable')&&direction<-.97&&w>b.w*.874
  const office=s.kind==='officeEnd'
  const n=north?5*s.units!:front?s.units!*2:Math.max(1,Math.round(w/(end?7.5:3.729)))
  m.wall(0,low-1.47,0,w,y-low+1.47,shade(wall,.746),Skin.ashlar,w,y-low+1.47,.73)
  if(s.kind==='luodong')return luodongWall(m,b,e,direction,wall)
  if(s.kind==='fourBays'||s.kind==='splitBays'||s.kind==='twoBays'||s.kind==='threeBays')return steppedWall(m,b,e,s,wall)
  if(w<2.356||plainEnd)m.wall(0,y,0,w,h-y,wall,Skin.render)
  else windowBays(m,b,e,short&&main?6:n,office&&forward?Skin.academic:main&&!paired?Skin.loggia:Skin.facade,wall)
  const trim=stagger?jade:shade(wall,.831)
  m.wall(0,h,0,w,.51,trim,Skin.render)
  if(north)return stairRow(m,b,e,s.units!,wall)
  if(stagger)m.box(0,h-.248,.074,w+.23,.679,.314,jade,Skin.panel)
  m.detail(()=>{
    if(office)return
    if(s.kind==='linkedHip'&&main){
      for(const sign of [-1,1]){
        glazedBay(m,b,sign*15.459,7.412,1.534,true,0xd8c4aa)
        glazedBay(m,b,sign*7.075,6.416,1.158,false,0xd8c4aa)
      }
      return
    }
    if(short&&main){
      for(const sign of [-1,1])glazedBay(m,b,sign*4.326,7.151,1.116,false,0xd6c9b1)
    }else if(paired){
      const n=w>17?4:w>10.4?2:1
      for(let i=0;i<n;i++)glazedBay(m,b,w*((i+.5)/n-.5),w/n*.826,1.023,true,0xd2bbaa)
    }else if(front){
      const units=s.units!,unit=w/units
      for(let i=0;i<units;i++)glazedBay(m,b,unit*(i+.5-units/2),unit*.744,1.37,false)
    }else if(stagger&&w>5.35&&(forward||Math.abs(turn)>.94)){
      const span=w>9.5?3.746:3.131
      if(w>9.5)for(const k of [-1,1])glazedBay(m,b,k*(w*.5-span/2-.126),span,1.039,true)
      else glazedBay(m,b,(w-span)*.406*Math.sign(turn||c),span,.891,true)
    }else if(s.kind==='fork'&&forward&&w>12){
      for(const k of [-1,1])glazedBay(m,b,k*4.374,4.441,1.12,false)
    }else if(s.kind==='saw'&&turn<-.642&&w>3.67&&w<6.05){
      glazedBay(m,b,0,w-.389,.859,false)
    }else if(main){
      const count=s.kind==='southSlab'||s.kind==='clayGable'?2*s.units!:
        s.kind==='joint'?8:s.kind==='longReturns'?8:s.kind==='treeRow'?6:Math.round(w/7.4)
      for(let i=0;i<count;i++){
        const x=w*((i+.5)/count-.5),size=w/count*.681
        if(b.doors.some(p=>p.wall===e&&Math.abs(x-p.center)<(size+p.width)/2+.193))continue
        glazedBay(m,b,x,size,.942,false)
      }
    }
  })
}
