import { hippedTiles } from './campusEaves.ts'
import type { Block } from './contextPlan.ts'
import { line } from './details.ts'
import { highestGround } from './hillsideWalls.ts'
import { type Model, Skin } from './mesh.ts'
import { gable } from './outbuildings.ts'

// Service wings at different levels on the same hill. Keep vents and
// sills above the terrain at both ends of the opening.
type Edge=Block['edges'][number]
export function serviceWall(m:Model,b:Block,e:Edge,col:number){
  const {h,y,low,id,info}=b,w=e.width
  const vent=info.use==='toilets'
  const court=id==='1484792064'||id==='153743128'
  const masonry=id==='1382740429'
  if(!vent&&!court&&!masonry&&id!=='1493545720'&&id!=='1480167623')return false
  m.wall(0,low-1.461,0,w,y-low+1.461,0x918472,Skin.ashlar)
  m.wall(0,y,0,w,h-y+.51,col,masonry?Skin.bond:vent?Skin.ceramic:Skin.render)
  m.box(0,h+.122,.042,w,.163,.133,0x9d9281,Skin.washed)
  if(w<3.16)return true
  const n=Math.max(1,Math.round(w/(court?3.242:4.484))),d=w/n
  const span=Math.min(d*.773,vent?2.433:2.171)
  line(n,w-d,x=>{
    const terrain=highestGround(b,e,x,span/2+.132)
    for(let j=0;j<b.floors;j++){
      const level=y+j*b.pitch,cap=level+b.pitch-.475
      const sill=Math.max(level+(vent?2.367:court?1.479:.917),terrain+.534)
      const h=cap-sill
      if(h<.439)continue
      m.wall(x,sill-.079,.029,span+.172,h+.152,0xe1d9c5)
      m.wall(x,sill,.045,span,h,vent?0x7e8a84:0x526267,vent?Skin.louver:Skin.glass,3,h>1.63?2:1)
      m.detail(()=>{
        m.box(x,sill-.113,.089,span+.228,.085,.235,0xa79d8a)
        for(const k of [-1,1])m.box(x+k*span/6,sill,.068,.068,h,.058,0xadafa1)
      })
    }
  })
  return true
}

// All coordinates below are measured in the oriented envelope, with
// the x axis pointing towards increasing campus x. Each pitch ends at
// the return in the wall, keeping open corners clear.
export function yardRoof(m:Model,b:Block){
  const {w,d,frame:f,id,h}=b
  const {wall,cap}=b.style.outbuilding!
  m.at(f.x,h+.51,f.z,f.yaw+(f.c<0?Math.PI:0),()=>{
    const span=(x:number,z:number,l:number,t:number,rise:number,c:number,dir=0,skin:number=Skin.sheet)=>{
      m.at(x,.017,z,dir,()=>gable(m,l,t,rise,c,wall,skin))
    }
    const tile=(x:number,z:number,l:number,t:number,rise:number,c:number,dy=0)=>
      m.at(x,dy,z,0,()=>hippedTiles(m,l,t,rise,c,0xb9aa90))
    const deck=(x:number,z:number,l:number,t:number,c:number,top=.064,skin:number=Skin.membrane)=>
      m.box(x,-.409,z,l,top+.409,t,c,skin)
    switch(id){
      case '153743128': // north of the second primary school
        deck(-8.903,.042,5.935,16.848,0x887262)
        deck(2.985,-1.117,16.972,14.759,0x7d855c,-.156,Skin.lawn)
        for(const x of [-5.688,11.412])m.box(x,-.349,-1.121,.178,.383,15.363,0xe1d9bd)
        break
      case '103947055':
        span(1.944,0,d+.347,11.511,1.355,cap,Math.PI/2,Skin.flatTile)
        deck(-5.786,.004,3.303,d-.165,0x786e62)
        break
      case '1477870027':
        tile(.002,1.723,w+.866,8.695,1.451,cap)
        tile(-7.704,-1.632,9.766,8.881,1.411,0x705e56,.146)
        break
      case '103948540':
        deck(-12.952,2.998,10.579,7.462,0x847363)
        span(-1.61,.024,13.873,11.46,.894,0x6884a6,Math.PI/2)
        deck(11.833,.14,12.607,12.919,0xbbb5a2)
        for(const x of [5.722,17.874])m.box(x,.067,.121,.179,.241,12.809,0xdfd9c6)
        break
      case '1280494563':
        span(0,.003,w+.322,d+.48,.768,cap)
        for(const x of [-6.22,6.22])m.box(x,.414,.117,2.306,.676,1.327,0xadab99,Skin.louver)
        break
      case '1493545720':
        deck(-5.139,.971,14.661,8.551,0xb5aa96,.071,Skin.paving)
        deck(7.382,-.164,9.671,16.011,0x7b7161,-.072)
        span(7.823,.886,9.493,7.632,.486,0x976d5a)
        break
      case '1392319214':
        deck(-3.936,2.735,11.746,5.802,cap)
        m.box(-3.898,.033,2.714,11.04,.194,5.168,0x685554,Skin.membrane)
        deck(6.346,-2.338,6.849,6.691,0xa09b82)
        break
      case '1443265138':
        // The long, dark raised rectangle stops before the strip along
        // the lane. A light parapet returns at both ends.
        deck(.438,2.169,17.647,6.76,0x6c6057,.649)
        m.box(.431,.635,2.191,16.848,.167,5.933,0x5d5556,Skin.membrane)
        for(const x of [-8.476,9.352])m.box(x,-.409,2.132,.223,1.383,6.99,0xbfb5a0)
        deck(-2.143,-4.483,16.247,2.85,0x888575,-.137)
        break
      case '1484792064': // low strip in the court of 博观楼
        deck(-7.824,-1.182,10.673,9.816,0x958d7f,-.117)
        deck(5.58,-.353,15.284,11.636,0x7d8064,-.136)
        for(const x of [-10.43,-5.712])
          m.box(x,-.115,.347,3.591,.198,7.047,0x777e74,Skin.sheet)
        break
      case '1382747107':
        span(-.021,1.849,25.611,7.964,1.161,cap)
        span(8.726,-3.841,8.294,4.354,.625,0x8093ab)
        break
      case '1481028905':
        deck(-1.067,-.156,17.632,8.135,0x78776a,-.114)
        deck(8.546,1.211,3.038,6.651,0xa19b8c)
        break
      case '1480167623':
        deck(.015,.197,8.351,7.392,cap)
        m.box(0,.034,.128,8.177,.134,7.152,0xa49b87,Skin.sheet)
        break
      case '103639628':
        span(2.321,-.062,15.414,11.728,.87,cap,Math.PI/2)
        span(-5.849,.023,15.425,4.895,.492,0x728995,Math.PI/2)
        break
      case '1382740429':
        // Weathered flat cover. Carry each seam to the missing corner,
        // never across it. Two light bands are visible from above.
        deck(.173,-3.611,25.697,13.197,cap,-.116)
        deck(2.941,6.672,20.346,7.312,0x907969,-.113)
        line(5,20.451,x=>{
          const full=x> -7.786
          m.box(x,-.179,full?0:-3.593,.183,.189,full?20.675:13.489,0x71695d)
        })
        for(const z of [-5.861,-1.103,3.005,7.697]){
          const right=z>3.1
          m.box(right?2.853:0,-.071,z,right?20.512:26.196,.112,.155,z<0?0xc6b59e:0x76695c)
        }
        break
      case '103746727':
        deck(.26,-.027,19.162,9.172,0x736f60,-.192)
        m.box(-8.637,-.211,-1.519,2.214,.437,5.487,0x909386,Skin.panel)
        break
      case '103938957':
        span(-.061,-4.321,30.032,8.244,1.157,cap,0,Skin.flatTile)
        tile(7.773,3.729,14.867,9.658,1.62,0x775b4b)
        break
      case '1382747102':
        for(let i=-3;i<=3;i++)m.box(i*2.36,-.295,0,.287,.486,8.512,cap)
        for(let i=-2;i<=2;i++)m.box(0,.081,i*1.86,15.735,.206,.229,0x685848)
        break
      case '103938947':
        span(-4.901,.154,23.242,15.474,1.767,cap,Math.PI/2,Skin.flatTile)
        deck(7.403,0,8.715,21.918,0x8d8674)
        break
    }
  })
}
