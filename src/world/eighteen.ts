import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { attic18, pitch, southDoor, westSashes } from './eighteenDetails.ts'
import { soldier } from './upperMasonry.ts'
import { badge, piercedFace, tiled, vault, white } from './villaMasonry.ts'
import { hillsideFlight } from './eighteenStair.ts'
import { leaf } from './villaJoinery.ts'
import { width, depth, half, front, wall, sill, second, third, soffit, eaves, doorX,
  landingZ, lantern, ground, upper, pierDepth, rearDepth } from './eighteenPlan.ts'

const grey=0x81837e,base=0xaba999,trim=0xf1ecd9,red=0x81332c,shade=0x432e26
const spring=1.337,crown=2.411
const bond=Skin.bond

// The ground floor is lower than the two galleries. The arch runs
// behind the projecting white trim to the back of the brickwork.
function pier(m:Model,l:number,r:number,z:number,d:number){
  const x=(l+r)/2
  m.box(x,-.048,z,r-l,.879,d,base,Skin.render)
  m.box(x,.829,z,r-l,second-.829,d,grey,bond)
  // The stone at the base of each pier has three courses. At the
  // wide pier on the right the middle bed has two short end stones.
  m.detail(()=>{
    const joint=0x706c61
    for(const y of [.189,.509])m.box(x,y,z,r-l+.006,.011,d+.007,joint)
    for(const [i,y] of [.001,.2,.52].entries()){
      const w=r-l,h=i?.309:.188
      const cuts=w>1.5?(i===1?[.26,.665]:[.367,.724]):[i===1?.211:.767]
      for(const u of cuts)m.box(l+u*w,y,z,.012,h,d+.008,joint)
    }
  })
}

function rail(m:Model,l:number,r:number,y:number,count:number,cap:boolean){
  const x=(l+r)/2,w=r-l
  m.box(x,y,-.025,w+.147,.157,.275,white)
  const step=w/count
  line(count,w-step,j=>{
    m.box(x+j,y+.148,-.097,.129,.82,.218,0xb8afa1)
    m.wall(x+j,y+.148,.014,.129,.82,trim,Skin.render)
  })
  if(cap)m.box(x,y+.957,-.048,w+.078,.114,.214,trim)
}

function light(m:Model,x:number,y:number,z:number){
  m.detail(()=>{
    m.column(x,y-.034,z,.153,.036,0x6c6256,15)
    m.column(x,y-.047,z,.139,.021,0xeeeadd,15)
  })
}

function south(m:Model){
  m.box(0,-.198,(wall+front)/2,width,sill+.198,front-wall,0xbab4a6,Skin.terrazzo)
  const a=front-pierDepth,b=wall+rearDepth
  for(const [l,r] of ground)pier(m,l,r,(a+front)/2,pierDepth)
  for(const [l,r] of upper)m.box((l+r)/2,second,front-pierDepth/2,r-l,soffit-second,pierDepth,grey,bond)
  m.box(0,soffit,front-pierDepth/2,width,eaves-soffit,pierDepth,grey,bond)
  for(const [i,y] of [second,third,soffit+.026].entries()){
    const z=i===1?front-.021:a
    m.box(0,y-.259,(wall+z)/2,width,i===2?.516:.259,z-wall,white)
    for(const x of [-3.461,0,3.087])light(m,x,y-.259,(a+b)/2)
  }
  for(let j=0;j<3;j++){
    const l=ground[j][1],r=ground[j+1][0]
    m.at((l+r)/2,0,front,0,()=>vault(m,r-l,pierDepth,grey,trim,false,crown+.241,spring))
    m.box((l+r)*.5,crown+.238,front-pierDepth/2,r-l,second-crown-.238,pierDepth,grey,bond)
    const u=upper[j][1],v=upper[j+1][0]
    m.at(0,0,front,0,()=>{
      rail(m,u,v,second,[10,9,14][j],false)
      rail(m,u,v,third,[9,9,14][j],true)
    })
  }
  m.box(0,second+.923,front+.048,width+.198,.151,.22,trim)
  badge(m,1.094,5.372,front,18,.421)
  for(const s of sides){
    const [l,r]=ground[s<0?0:3],x=(l+r)/2
    pier(m,l,r,wall+rearDepth/2,rearDepth)
    m.box(x,second,wall+rearDepth/2,r-l,soffit-second,rearDepth,grey,bond)
    m.at(s*half,0,(a+b)/2,s*Math.PI*.5,()=>{
      vault(m,a-b,r-l,grey,trim,false,second-.164,1.436)
      m.box(0,second-.165,-(r-l)*.5,a-b,.166,r-l,grey,bond)
      rail(m,(b-a)/2,(a-b)/2,second,6,false)
      rail(m,(b-a)/2,(a-b)/2,third,6,true)
      m.box(0,soffit,-.086,a-b,eaves-soffit,.175,grey,bond)
      m.box(0,second+.923,.047,front-wall+.402,.151,.22,trim)
    })
  }
}

type Opening=[x:number,y:number,width:number,height:number,kind?:'arch'|'door'|'balcony'|'open']
function glazing(m:Model,w:number,h:number,open:boolean){
  const border=.057,bar=h>1.4&&!open?.431:0
  m.box(0,-.113,-.013,w+.261,.115,.381,trim)
  m.wall(0,0,-.212,w,h,shade)
  m.wall(0,.011,-.187,w-.022,h-.022,red)
  m.wall(0,.075,-.162,w-.117,h-.147-bar,0x524d49,Skin.glass,2,1)
  if(bar)m.wall(0,h-bar,-.162,w-.131,bar-.067,0x5a5b57,Skin.glass,1,1)
  m.detail(()=>{
    for(const x of [-1,0,1])m.box(x*(w/2-.036),0,-.152,border,h-(x?0:bar),.066,red)
    if(bar)m.box(0,h-bar-.046,-.14,w,.071,.086,red)
  })
}

function sideDoor(m:Model){
  const p=(i:number,r:number,z:number):V3=>[Math.cos(i*Math.PI/24)*r,2.12+Math.sin(i*Math.PI/24)*r,z]
  for(let j=0;j<24;j++){
    const a=p(j,.917,0),b=p(j+1,.917,0)
    m.quad(b,a,[a[0],3.207,0],[b[0],3.207,0],grey,bond)
    m.quad(a,b,p(j+1,.917,-.488),p(j,.917,-.488),white)
    m.quad(p(j+1,.791,.023),p(j,.791,.023),p(j,.974,.023),p(j+1,.974,.023),trim)
    m.quad(p(j,.791,.023),p(j+1,.791,.023),p(j+1,.791,-.473),p(j,.791,-.473),white)
  }
  m.wall(0,0,-.51,1.834,3.207,white)
  for(const s of sides)m.box(s*.85,0,-.22,.177,2.135,.492,trim)
  m.box(0,-.177,-.258,1.846,.178,.537,0xc8bdab,Skin.stone)
  m.at(.094,0,-.483,0,()=>leaf(m,0,0,1.013,0x492b22,true))
  light(m,0,2.916,-.242)
}

// Cut the windows out of the elevation so that the reveals have depth
// even when the visitor looks along the brickwork at a grazing angle.
function elevation(m:Model,l:number,r:number,openings:Opening[],balcony=false){
  piercedFace(m,l,r,eaves,grey,openings)
  const baseStrip=(a:number,b:number)=>{
    if(b>a)m.box((a+b)/2,-.391,.008,b-a,1.219,.038,base,Skin.ashlar)
  }
  if(balcony){
    baseStrip(l,doorX-.676)
    baseStrip(doorX+.676,r)
  }else baseStrip(l,r)
  for(const [x,y,w,h,kind] of openings)m.at(x,y,0,0,()=>{
    if(kind==='arch')return sideDoor(m)
    for(const t of sides){
      const u=t*w/2
      m.quad([u,0,0],[u,h,0],[u,h,-.246],[u,0,-.246],grey,bond)
    }
    m.quad([-w/2,h,0],[w/2,h,0],[w/2,h,-.257],[-w/2,h,-.257],0x64584b)
    soldier(m,0,h,w,.216,.002,0x787671)
    if(kind==='door'){
      southDoor(m,w,h)
    }else if(kind==='balcony'){
      m.wall(0,0,-.219,w,h,trim)
      m.wall(0,0,-.181,w-.106,h-.091,red)
      m.box(0,0,-.088,w,.021,.241,0x715649)
      for(const s of sides)m.wall(.232*w*s,.33,-.162,w*.367,h-.518,0x564f4e,Skin.glass,1,2)
    }else glazing(m,w,h,kind==='open')
  })
}

function stairLamp(m:Model){
  const {x,z}=lantern,iron=0x383635,t=4.831
  m.column(x,.026,z,.137,.414,iron,8,.095)
  m.column(x,.431,z,.069,t-.431,iron,8,.043)
  m.detail(()=>{
    m.column(x,t-.24,z,.082,.256,iron,8,.06)
    m.ellipsoid(x,t+.038,z,.072,.084,.072,iron,8,4)
    const v=z-.289
    m.beam([x,t-.084,z],[x,t-.084,v],.023,iron)
    m.beam([x,t-.261,z],[x,t-.084,v+.109],.017,iron)
    m.column(x,t-.203,v,.197,.076,iron,6,.143)
    m.column(x,t-.129,v,.138,.083,iron,6,.035)
    m.column(x,t-.549,v,.116,.354,0xd1c598,6,.18)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
      m.beam([x+.119*c,t-.549,v+.119*s],[x+.18*c,t-.203,v+.18*s],.014,iron,4)
    }
    m.column(x,t-.657,v,.036,.121,iron,6,.144)
    m.ellipsoid(x,t-.687,v,.046,.079,.046,iron,7,4)
  })
}

export function eighteenth(m:Model,tile:number){
  // Solid core set back from all four faces. The western doorway sits
  // in a deep white arch behind the landing of the external stair.
  m.box(0,-4.283,(wall-front)/2,width-1.197,eaves+4.166,front+wall-1.184,0x494640,bond)
  m.box(0,-4.377,(wall-front)/2,width,4.104,front+wall,base,Skin.ashlar)
  m.at(0,0,wall,0,()=>{
    const face:Opening[]=[[doorX,sill,1.24,2.215,'door']]
    for(const x of [-4.14,-1.152,2.841])face.push([x,1.193,.977,1.078])
    for(const y of [second,third]){
      for(const x of [-.518,3.281])face.push([x,y,1.354,2.529,'balcony'])
      face.push([-4.037,y+1.133,1.104,1.714])
    }
    elevation(m,-half,half,face,true)
  })
  for(const s of sides)m.at(s*half,0,0,s*Math.PI/2,()=>{
    const face:Opening[]=[]
    for(const z of [2.691,-3.813]){
      face.push([-s*z,1.17,1.047,1.043])
      for(const y of [second,third])face.push([-s*z,y+1.143,1.172,1.718])
    }
    if(s<0){
      face.push([landingZ,second,1.834,3.207,'arch'],[landingZ-.398,third+1.341,.884,1.294,'open'])
      badge(m,.552,7.21,.014,18,.428)
      westSashes(m,red)
      const edge=landingZ+.783
      m.box((wall+edge)/2,second+.925,.119,wall-edge,.149,.217,trim)
    }else face.push([1.287,second+1.149,1.027,1.688],[1.287,third+1.153,1.027,1.688])
    elevation(m,s<0?-front:-wall,s<0?wall:front,face)
  })
  m.at(0,0,-front,Math.PI,()=>{
    const face:Opening[]=[]
    for(const x of [-3.893,-1.355,1.479,4.027]){
      face.push([x,1.194,.914,1.048])
      for(const y of [second,third])face.push([x,y+1.146,1.142,1.719])
    }
    elevation(m,-half,half,face)
  })
  south(m)
  tiled(m,width,depth,eaves,tile,.702,true,pitch,1)
  attic18(m,grey)
  stairLamp(m)
  hillsideFlight(m)
}
