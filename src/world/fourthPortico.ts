import { type Model, Skin } from './mesh.ts'
import { lerp, type V3 } from './math.ts'
import { line, sides } from './details.ts'
import { fourthLevel, innerRail, octagonBay } from './fourthPlan.ts'
import { fourthTablet } from './fourthTablet.ts'
import { tiledRim } from './tiledRim.ts'
import { type Slope } from './heritageRoof.ts'
import { fourthTiles } from './fourthTiles.ts'

const limestone=0xd0c9b8,granite=0xbab1a3,steel=0x39403d,green=0x388070
const {pier,platform}=fourthLevel
const h=6.275,top=7.187,front=7.013,half=4.347,depth=1.241
const crown=front-depth,rise=top-h,width=half-depth

// The corners are flatter through the middle than a circular fillet.
// Both side runs use the same hip curve as the front.
const section=(t:number,u:number)=>rise*(.678*t+.322*t*t)+
  (.094*Math.abs(u)**3.3+.286*Math.abs(u)**9.11)*(1-t)**2.691

function tip(m:Model,s:number){
  // Broad, pale cast arris, cut off on the diagonal above the drip caps.
  const path=[[.714,.029],[.437,.042],[.201,.088],[.07,.18],
    [-.039,.339],[-.128,.523],[-.18,.598]]
  const point=(r:number,v:number,u:number):V3=>
    [s*(half-r+u),h+section(Math.max(r,0)/depth,1)+v,front-r-u]
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,y]=path[i]
    for(const t of sides)m.quad(point(a,b,.063*t),point(x,y,.063*t),
      point(x,y-.133,.063*t),point(a,b-.133,.063*t),granite,Skin.washed)
    m.quad(point(a,b,-.063),point(a,b,.063),point(x,y,.063),point(x,y,-.063),limestone)
    m.quad(point(a,b-.133,-.063),point(x,y-.133,-.063),point(x,y-.133,.063),point(a,b-.133,.063),0x938a79)
  }
  const [x,y]=path[path.length-1]
  m.quad(point(x,y,.063),point(x,y,-.063),point(x,y-.133,-.063),point(x,y-.133,.063),limestone)
}

function mainEave(m:Model){
  const fascia:Slope=(t,u)=>[u*(half-depth*t),section(t,u),front-depth*t]
  m.at(0,h,0,0,()=>fourthTiles(m,fascia,42,32))
  for(const s of sides){
    m.at(0,h,0,s*Math.PI/2,()=>{
      const side:Slope=(t,u)=>{
        const a=(1-s*u)/2,z=a*(front-depth*t)
        return [-s*z,section(t,a),half-depth*t]
      }
      fourthTiles(m,side,27,26)
    })
    for(let i=0;i<12;i++){
      const end=(j:number):V3=>{
        const [x,v,z]=fascia(j/12,s)
        return [x,h+v+.029,z]
      }
      m.beam(end(i),end(i+1),.097,0x777d6a,8)
    }
    tip(m,s)
    m.box(s*(width-.079),h-.399,crown/2,.188,rise+.467,crown+.031,limestone,Skin.washed)
    m.box(s*(width-.079),top-.032,crown/2,.244,.149,crown+.071,granite,Skin.granite)
    for(const y of [top+.261,top+.479])m.box(s*(width-.217),y,crown/2,.041,.033,crown-.439,steel)
    line(5,crown-.441,u=>m.box(s*(width-.217),top+.037,crown/2+u,.044,.476,.043,steel))
  }
  m.box(0,h-.419,crown-.07,width*2+.044,rise+.462,.198,limestone,Skin.washed)
  m.box(0,top-.033,crown-.059,width*2+.125,.143,.257,granite,Skin.granite)
  m.detail(()=>{
    line(18,width*2-.296,x=>{
      m.beam([x-.178,top+.017,crown+.046],[x+.178,top+.017,crown+.046],.075,0x4d9486,10,.081)
    })
    for(const s of sides){
      for(let i=0;i<6;i++){
        const crest=(j:number):V3=>{
          const r=.147+j*(depth-.147)/6
          return [s*(half-r),h+section(r/depth,1)+.071,front-r]
        }
        m.beam(crest(i),crest(i+1),.082,0x4d9285,10,.079)
      }
    }
  })
  m.box(0,h-.403,crown/2,width*2-.259,.296,crown-.112,0x92897e,Skin.boardForm)
  m.slab(0,top+.046,crown/2,width*2-.297,crown-.201,0xa6a098,Skin.paving)
  for(const y of [top+.261,top+.479])m.box(0,y,crown-.216,2*width-.438,.036,.036,steel)
  line(6,2*width-.441,x=>m.box(x,top+.058,crown-.216,.039,.432,.046,steel))
}

function higherReturn(m:Model){
  // Small array of slit vents below a second tiled skirt. This one
  // continues around the oblique bay with the two octagonal openings.
  const {frame:f,half:a}=octagonBay
  const [x,z]=f.world(-a,0),[b,d]=f.world(a,0)
  const right=b-.116,reach=z-.077
  const eave=7.632
  tiledRim(m,[[2.283,reach],[x-.092,reach],[right,d],[right,-1.349]],eave,1.177,.658,.371,
    green,granite,0x988e81,false,{cast:'board',open:true,drips:true})
  m.polygon([[2.283,reach],[x,reach],[right,.037],[right,-.101],[2.283,-.101]],
    eave+.611,0xa7a090,Skin.membrane)
  for(const y of [8.476,8.682]){
    m.box((x+2.435)*.5,y,reach-.21,x-2.435,.042,.038,steel)
    m.at(f.x,0,f.z,f.yaw,()=>m.box(0,y,-.339,2*a,.038,.039,steel))
  }
  m.at(f.x,0,f.z,f.yaw,()=>line(4,2*a,u=>m.box(u,eave+.633,-.339,.038,.468,.036,steel)))
}

function domes(m:Model){
  // Both housings are hung below the beam. One has a white body,
  // the smaller pendant on the left has a dark glass hemisphere.
  for(const [x,k] of [[0,1],[-.815,.766]]){
    const a=5.165-.33*k,z=pier+.163
    m.column(x,5.091,z,.081*k,.088,0xe2dacb,10)
    m.column(x,a,z,.033*k,5.121-a,0xe7e2d7,9)
    m.column(x,a-.148*k,z,.122*k,.172*k,0xe0ddd1,15,.056*k)
    m.column(x,a-.189*k,z,.129*k,.043*k,0xb5b3a7,15)
    m.ellipsoid(x,a-.184*k,z,.115*k,.127*k,.115*k,x?0x262e35:0xe5e1d9,13,6)
    m.beam([x,a-.241*k,z+.058*k],[x,a-.287*k,z+.096*k],.058*k,0x232829,11)
  }
}

export function fourthPortico(m:Model){
  const face=pier+.282
  for(const s of sides){
    const x=innerRail*s
    m.box(x,platform,pier,.553,5.947-platform,.558,limestone,Skin.render,.781)
    m.box(x,platform,pier,.592,.143,.596,granite,Skin.granite)
    m.box(x,5.496,pier,.604,.417,.627,granite)
    m.box(x,5.19,pier/2,.549,.706,pier+.177,limestone,Skin.render)
    for(const [z,w,y,b,col] of [[.061,.352,5.123,.442,0xb0a692],[.112,.309,5.196,.288,0xc9bda8],
      [.025,.387,5.545,.393,0xaea18b],[-.063,.538,5.761,.188,0xc6bcab]]){
      m.box(x,y,face+z,w,b,.218,col,Skin.washed)
    }
    m.box(x+s*.297,5.187,pier,.28,.468,.331,granite,Skin.washed)
    m.box(x+s*.363,5.246,pier,.232,.376,.257,limestone,Skin.washed)
    m.box(x+s*.207,5.812,pier+.482,.036,.251,.051,steel)
  }
  m.box(0,5.127,pier,5.919,.747,.514,0xa99d89,Skin.render,.894)
  m.box(0,5.154,face-.037,4.879,.437,.082,0x978c79,Skin.granite)
  m.box(0,5.57,face+.025,4.823,.113,.177,0xd1cab9,Skin.washed)
  m.beam([-2.424,5.68,face+.09],[2.424,5.68,face+.09],.074,0xc1b7a6,10)
  fourthTablet(m,0,5.361,face+.007)
  m.detail(()=>{
    domes(m)
    line(4,4.66,x=>m.box(x,5.52,face+.099,.021,.055,.025,0x928973))
    for(const s of sides){
      for(const y of [2.191,3.601,4.989])m.wall(s*innerRail,y,face+.002,.554,.011,0xb1a590)
      const a=(i:number):V3=>[innerRail*s,5.893+.031*Math.cos(i),lerp(.328,face,i/9)]
      for(let i=0;i<9;i++)m.beam(a(i),a(i+1),.012,steel,4)
    }
  })
  mainEave(m)
  higherReturn(m)
}
