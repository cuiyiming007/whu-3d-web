import { Model, Skin } from './mesh.ts'
import { bench, visitor } from './grounds.ts'
import { line, sides } from './details.ts'
import { TAU, type V2, type V3 } from './math.ts'

const paper=0xe6dfd4,kerb=0xb6b4ab,stone=0xc5bfae,iron=0x393731
const seats:V2[]=[[-20.43,-16.91],[-11.78,-16.05],[-18.94,-22.99],[-10.87,-23.4],[-7.06,-16.79],[1.11,-20.32]]

function terraceSet(m:Model,x:number,y:number,z:number,i:number,tone=0x276053) {
  m.at(x,y,z,i*1.443,()=>{
    m.column(0,.044,0,.044,2.636,iron,6)
    m.column(0,.737,0,.486,.063,0x786452,10)
    m.column(0,2.199,0,1.622,.462,tone,8,.177)
    m.column(0,2.136,0,1.631,.065,tone,8)
    m.column(0,2.655,0,.225,.064,iron,8,.104)
    m.detail(()=>{
      for(let j=0;j<8;j++)m.at(0,0,0,(j+.5)*TAU/8,()=>{
        m.beam([0,2.305,0],[0,2.153,1.63],.017,iron,4)
        m.beam([0,2.657,.18],[0,2.202,1.623],.013,iron,4)
      })
      for(let j=0;j<5;j++)m.at(0,0,0,j*TAU/5,()=>{
        if(i%5===j)return
        m.box(0,.428,.813,.391,.069,.417,0x845f46)
        for(const s of sides) {
          m.box(.174*s,0,.997,.026,.872,.026,iron)
          m.box(.174*s,0,.616,.026,.433,.026,iron)
        }
        m.wall(0,.626,.999,.359,.245,iron,Skin.grille,7)
        for(const s of sides)m.beam([s*.177,.441,.606],[s*.177,.723,.983],.021,iron,4)
      })
    })
  })
}

// The cafe faces a white moon panel and two smaller, fan-shaped openings.
// The glass awning and posts continue across the shopfront to the left.
function arcade(m:Model){
  m.at(-13.424,0,-28.724,0,()=>{
    const red=0x794334
    m.box(0,.061,0,17.981,3.404,.366,0xf1eddf,Skin.render)
    m.box(0,3.333,0,18.184,.162,.964,0x285a46,Skin.roof)
    m.beam([0,1.487,.176],[0,1.487,.263],1.078,red,24)
    for(let j=0;j<24;j++){
      const p=(k:number):V3=>[.98*Math.cos(k*TAU/24),1.487+.98*Math.sin(k*TAU/24),.266]
      m.tri([0,1.487,.266],p(j),p(j+1),0xfffbed)
      m.beam(p(j),p(j+1),.068,red,4)
    }
    m.box(0,2.791,.286,1.187,.457,.113,0x94462d)
    for(const s of sides){
      const p=(j:number,r:number):V3=>{
        const a=(.139+.722*j/12)*Math.PI
        return [s*3.896+r*Math.cos(a),1.11+r*Math.sin(a),.223]
      }
      for(let j=0;j<12;j++){
        m.quad(p(j,.471),p(j+1,.471),p(j+1,.849),p(j,.849),red)
        m.beam(p(j,.466),p(j,.86),.025,0x482f21,4)
        m.beam(p(j,.463),p(j+1,.463),.024,0x40291d,4)
        m.beam(p(j,.865),p(j+1,.865),.021,0x40291d,4)
      }
    }
    for(const end of [-1,1])m.at(end<0?-14.481:14.148,0,-.684,0,()=>{
      const w=end<0?10.755:10.414
      m.wall(0,.178,.232,w,3.568,0x485756,Skin.curtain,11,3)
      line(3,w*.685,x=>{
        m.box(x,2.684,.695,w*.312,.341,.928,0xbc8852)
        m.box(x,2.597,1.134,w*.312,.116,.12,0x573e28)
        m.box(x,.776,.812,w*.312,.203,.761,iron)
        for(const s of sides)m.column(x+s,.093,1.097,.037,.694,iron,6)
      })
    })
    line(15,38.725,x=>{
      m.box(x,0,2.175,.067,3.927,.067,iron)
      m.box(x,3.803,.984,.068,.125,2.995,iron)
    })
    m.box(0,3.837,2.128,39.084,.102,.106,iron)
    m.slab(0,3.932,.935,39.097,3.09,0x98a6a5,Skin.curtain)
    // The stair lights above the cafe are taller than a reading-room bay.
    m.wall(-11.243,4.016,-.579,17.402,13.811,0xe4e0d6,Skin.slip)
    line(3,9.076,x=>{
      m.wall(x-11.22,5.28,-.547,2.245,10.983,0x3a504f,Skin.curtain,3,6)
      m.box(x-10.004,4.068,-.516,.174,13.352,.184,paper)
      m.detail(()=>line(5,7.554,y=>m.wall(x-11.22,y+10.722,-.493,2.26,.104,iron)))
    })
  })
}

// One meandering line of rectangular slabs. Five round steps branch to
// the nearest seats. The last umbrella stands on a larger, offset island.
const bend:V2[]=[[-26.684,-19.827],[-23.632,-19.714],[-18.312,-20.286],[-15.522,-19.666],
  [-9.888,-20.048],[-6.528,-21.536],[-4.241,-22.623],[-2.85,-23.563],[3.618,-25.491]]
function crossing(m:Model) {
  const path:V2[]=[]
  for(let i=1;i<bend.length;i++){
    const [x,z]=bend[i-1],[u,v]=bend[i]
    const n=Math.round((u-x)/.713)
    for(let j=0;j<n;j++)path.push([x+(u-x)*(j+.5)/n,z+(v-z)*(j+.5)/n])
  }
  for(const [i,[x,z]] of path.entries())
    m.box(x,.143,z+.113*Math.sin(i*1.745),.526,.212,1.748+.134*Math.sin(i*2),i%3===1?0xa6a5a1:0x939497,Skin.granite)
  m.box(-26.223,.131,-19.836,2.072,.225,3.246,kerb,Skin.granite)
  for(const [x,z] of [[-17.692,-18.421],[-16.778,-21.918],[-13.951,-17.833],[-8.695,-22.795],[-7.234,-19.502],[-.757,-22.638]])
    m.column(x,.123,z,.823,.232,0x91918e,16)
}

function island(m:Model,x:number,z:number) {
  m.column(x,.062,z,1.92,.256,0x909092,24)
  const p=(j:number,r:number,h:number):V3=>[x+r*Math.cos(j*TAU/24),h,z+r*Math.sin(j*TAU/24)]
  for(let j=0;j<24;j++){
    const ring=(r:number,h:number,a:number,b:number,col:number)=>
      m.quad(p(j,r,h),p(j+1,r,h),p(j+1,a,b),p(j,a,b),col,Skin.granite)
    ring(1.919,.29,1.919,.481,0x909092)
    ring(1.919,.481,1.801,.481,kerb)
    ring(1.801,.481,1.801,.303,0x696861)
    m.tri(p(j,1.803,.322),p(j+1,1.803,.322),[x,.322,z],0x79695b)
  }
  m.detail(()=>{
    for(let i=-8;i<=8;i++){
      const d=i*.2,b=Math.sqrt(1.799**2-d*d)
      m.slab(x,.328,z+d,2*b,.014,0x4b443e)
    }
  })
}

function pond(m:Model) {
  const x=-11.671,z=-19.589,w=30.133,d=15.447
  m.slab(-10.63,.105,-19.548,45.821,19.737,stone,Skin.paving)
  m.slab(x,.151,z,w,d,0x748565,Skin.water)
  for(const s of sides){
    m.box(x,.103,z+(d/2+.029)*s,w+.17,.147,.184,kerb)
    m.box(x+(w/2+.073)*s,.103,z,.184,.147,d+.139,kerb)
  }
  crossing(m)
  for(const [i,[u,v]] of seats.entries()){
    island(m,i===5?-.026:u,i===5?-20.408:v)
    terraceSet(m,i===5?.253:u,.33,v,i)
  }
  arcade(m)
  m.at(-33.49,0,-18.55,Math.PI/2,()=>{
    m.box(0,0,-.177,17.433,3.635,.711,kerb)
    m.wall(0,.096,.206,17.324,3.434,0x3b5753,Skin.glass,14,2)
    m.box(0,3.552,.815,17.561,.389,2.027,0x536764)
    line(8,17.216,x=>m.box(x,.107,.266,.092,3.407,.112,0xcbd4cc))
  })
  visitor(m,-24.228,.354,-19.672,1.41,0x7f3e2a)
  visitor(m,-23.104,.354,-19.771,-.913,0x44666d)
  m.detail(()=>{
    // Low bubbler heads break the surface between the paving and the plants.
    for(const [x,z] of [[-23.461,-23.255],[-15.874,-15.095],[-5.462,-24.712]]){
      for(let k=0;k<11;k++){
        const a=k*TAU/11
        const p=(t:number):V3=>[x+.439*t*Math.cos(a),.144+1.184*t*(1-t),z+.439*t*Math.sin(a)]
        for(let i=0;i<4;i++)m.beam(p(i/4),p((i+1)/4),.017,k%2?0xdde5d4:0x9ebfb5,3,.012,Skin.jet)
      }
    }
    // Water plants in the gaps between the platforms.
    for(const [x,z] of [[-22.006,-20.94],[-14.889,-15.121],[-5.93,-22.86],[-4.996,-18.891],[-23.47,-17.613]]){
      for(let i=0;i<8;i++){
        const angle=i*2.396,r=.122+i*.038,y=.356+.238*Math.sin(i*4.838)
        const a=x+Math.cos(angle)*r,b=z+Math.sin(angle)*r
        m.beam([x,.139,z],[a,y,b],.012,0x455834,3)
        m.ellipsoid(a,y,b,.146,.056,.124,i%2?0x63863a:0x829f51,6,3)
      }
    }
  })
}

export function courts(m:Model) {
  pond(m)
  // On the E side trees shade the southern part of the garden. The
  // drawing of the old garden path still runs to both doors on the west.
  m.slab(-18.145,.093,21.802,30.959,48.368,0x98a764,Skin.foliage)
  m.slab(-18.17,.106,9.355,31.224,23.588,stone,Skin.paving)
  for(const x of [-21.87,-4.61])m.slab(x,.122,26.17,2.192,40.307,0xb7b3a2,Skin.paving)
  m.slab(-18.292,.117,44.762,30.491,2.813,stone,Skin.paving)
  for(let i=0;i<18;i++){
    const p=(j:number,r:number):V3=>[-15.044+r*Math.sin(j*TAU/18),.132,32.91+r*Math.cos(j*TAU/18)]
    m.quad(p(i,6.464),p(i+1,6.464),p(i+1,4.965),p(i,4.965),stone,Skin.paving)
  }
  for(let k=0;k<5;k++){
    const z=2.307+k*4.475
    m.slab(-14.987,.119,z-1.77,24.633,.461,0xb1aca4,Skin.granite)
    line(3,9.73,(x,i)=>{if(k||i)terraceSet(m,x-14.327,.124,z,i,0x537678)})
  }
  for(const s of sides)bench(m,-14.889+s*4.818,.109,43.84)
}

/** The B court is on the upper level of a connecting volume. */
export function upperCourt(m:Model,h:number) {
  m.slab(29.945,h,-12.361,25.634,26.039,0xc5c2b8,Skin.paving)
  line(4,17.646,(z,i)=>line(3,11.937,(x,j)=>terraceSet(m,x+30.626,h,z-11.053,i+j,0x56747b)))
}
