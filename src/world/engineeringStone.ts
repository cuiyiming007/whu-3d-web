import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

export const pale=0xe8dece,wall=0xd8cbb9,plinth=0xb5a594,ledge=0xbdae99
const zinc=0x716d68,lip=0xa49986,iron=0x3a4146,glass=0x42525d

/** Weathered stone facing, a two-stage overhanging cornice and an
 * inset flat roof. The lower band marks the last full storey. */
export function stoneRange(m:Model,l:number,r:number,n:number,s:number,high:number,band=high-3.948){
  const w=r-l,d=s-n
  m.at((l+r)/2,0,(n+s)/2,0,()=>{
    m.box(0,-3.326,0,w,4.28,d,plinth,Skin.ashlar,.783)
    m.box(0,.951,0,w,high-.951,d,wall,Skin.ashlar,.921)
    m.box(0,.892,0,w+.166,.123,d+.166,ledge,Skin.washed)
    if(band>0){
      m.box(0,band-.203,0,w+.238,.183,d+.238,lip,Skin.washed)
      m.box(0,band-.117,0,w+.431,.133,d+.431,pale)
      m.box(0,band+.017,0,w+.077,.096,d+.077,ledge)
    }
    m.box(0,high-.579,0,w+.392,.162,d+.392,ledge,Skin.washed)
    m.box(0,high-.437,0,w+.692,.243,d+.692,pale,Skin.ashlar)
    m.box(0,high-.212,0,w+1.409,.186,d+1.409,ledge,Skin.washed)
    m.box(0,high-.027,0,w+1.511,.085,d+1.511,zinc)
    m.slab(0,high+.067,0,w+.436,d+.436,0x726f69,Skin.membrane)
    m.detail(()=>{
      for(const sign of sides){
        m.box(0,high+.055,sign*(d/2+.129),w+.436,.249,.147,lip,Skin.washed)
        m.box(sign*(w/2+.129),high+.055,0,.147,.249,d+.436,lip,Skin.washed)
      }
    })
  })
}

/** Deep jambs, a pair of lights and a second narrow pane over the
 * transom. On the north tower the piers are only one stone wide. */
export function stoneWindows(m:Model,x:number,y:number,count:number,pitch:number,w=1.312,h=2.395,grille=false){
  for(let i=0;i<count;i++){
    const b=y+i*pitch,t=b+h
    m.wall(x,b,.015,w,h,iron)
    m.wall(x,b+.084,.026,w-.116,h-.144,i%3===2?0x435361:glass,Skin.glass,1,1,.943)
    m.box(x,b-.114,.102,w+.082,.118,.231,ledge,Skin.washed)
    m.wall(x,t-.691,.044,w,.081,iron)
    m.detail(()=>{
      m.wall(x,t-.396,.042,w-.052,.049,iron)
      m.wall(x,b+.013,.045,.047,h-.657,iron)
      for(const s of sides)m.box(x+s*(w+.059)/2,b-.042,.092,.087,h+.079,.203,wall,Skin.ashlar)
      m.box(x,t-.017,.09,w+.138,.074,.192,plinth)
      if(!i&&grille){
        line(9,w-.082,t=>m.wall(x+t,b,.228,.022,h,iron))
        line(11,h-.092,u=>m.wall(x,b+h/2+u,.229,w,.03,iron))
      }
    })
  }
}

/** Shallow stepped relief on the spandrels. The middle opening rises
 * to a short cross bar and the two outer returns turn downwards. */
export function fretPanel(m:Model,x:number,y:number){
  m.wall(x,y,.021,1.335,1.289,0xc5b49f,Skin.washed)
  m.detail(()=>{
    const light=0xdeceba,shadow=0xaf9e89
    const rule=(a:number,b:number,w:number,h:number)=>{
      m.wall(x+a,y+b-.034,.032,w+.039,h+.061,shadow)
      m.box(x+a,y+b,.061,w,h,.057,light)
    }
    rule(0,.483,.316,.084)
    rule(0,.986,.788,.082)
    for(const s of sides){
      rule(s*.42,.251,.083,.814)
      rule(s*.274,.237,.321,.078)
      rule(s*.136,.279,.083,.494)
      rule(s*.208,.743,.171,.076)
      rule(s*.216,.913,.053,.157)
    }
  })
}

export function condenser(m:Model,x:number,y:number,pair=true){
  m.detail(()=>{
    const w=.828,h=pair?1.143:.631
    m.box(x,y,.352,w,h,.418,0xd0cbc1,Skin.metal)
    for(let i=0;i<(pair?2:1);i++){
      m.wall(x,y+.03+i*.563,.569,w-.035,h/(pair?2:1)-.05,0xe1ded5,Skin.compressor,1,1)
    }
    for(const s of sides)m.box(x+s*.301,y-.073,.322,.052,.093,.687,zinc)
    m.beam([x+.314,y+.243,.302],[x+.991,y+.168,.065],.031,lip,5)
  })
}

export function drain(m:Model,x:number,h:number){
  m.detail(()=>{
    m.column(x,-.218,.165,.073,h+.024,0xc8bfb1,6)
    for(let i=1;i<h;i+=3.232)m.column(x,i,.165,.097,.073,zinc,6)
  })
}
