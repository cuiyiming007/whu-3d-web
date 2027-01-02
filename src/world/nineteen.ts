import { Model, Skin } from './mesh.ts'
import { shade } from './math.ts'
import { line, sides } from './details.ts'
import { porchPier } from './villaBays.ts'
import { piercedFace, vault } from './villaMasonry.ts'
import { zhouName } from './nineteenPlaque.ts'
import { weathering } from './villaWeather.ts'
import { porchDoor } from './nineteenEntrance.ts'
import { leaf } from './villaJoinery.ts'
import { oldResidenceRoof } from './villaRoofs.ts'
import { arcade, arch, block, centre, rear, court, crown, eave, first, front, half, inner, outer, paving,
  door as doorAxis, doorWidth, threshold, pierDepth, platform, plinth, rail, rearPier, returnDepth, second, side, sideArch, sill, span, spring, wall, westStand, eastStand } from './nineteenPlan.ts'

const grey=0x828387,stone=0xa79c89,base=0x857d70,red=0x82332d
const lintel=0x767372,reveal=0x716764,shadeGlass=0x50504c
const firstWindow=1.242+paving
type Opening=[number,number,number,number,('inner'|'door'|'pair')?]

/** Two small lights in the transom and three horizontal panes in each
 * casement. Each pair of windows on the lower floor shares one stone sill. */
function woodwork(m:Model,w:number,h:number,red:number,shadeGlass:number){
  const high=h>1.38,top=high?h-.493:h-.081
  m.wall(0,0,-.234,w,h,0x40322e)
  m.wall(0,.044,-.193,w-.063,h-.083,red)
  if(high)m.wall(0,h-.397,-.167,w-.193,.291,shadeGlass,Skin.glass,2,1)
  m.wall(0,.109,-.165,w-.184,top-.116,shadeGlass,Skin.glass,2,3)
  m.detail(()=>{
    m.box(0,.046,-.137,.063,h-.084,.067,red)
    if(high)m.box(0,top,-.15,w-.076,.082,.057,red)
    for(const s of sides){
      for(const k of [1,2])m.box(s*w*.218,.113+(top-.113)*k/3,-.147,w*.402,.023,.03,red)
      m.box(s*(w/2-.058),0,-.143,.065,h-.011,.065,red)
      m.box(0,s>0?h-.043:.026,-.141,w-.053,.047,.064,red)
      m.box(.041*s,top*.53,-.098,.021,.149,.043,0x442b24)
    }
  })
}

function wallFace(m:Model,l:number,r:number,holes:Opening[],band:boolean,bronze=false){
  if(band)piercedFace(m,l,r,eave,grey,holes)
  else{
    // The brickwork in the two deep returns receives far less skylight.
    // Keep the same bond phase across the sunlit edge at each pier.
    piercedFace(m,-court,court,eave,grey,holes.filter(p=>Math.abs(p[0])<court))
    for(const s of sides){
      const l=s<0?-half:court,r=s<0?-court:half,y=second-.183
      const part=holes.filter(p=>s*p[0]>court)
      piercedFace(m,l,r,y,0x545457,part.filter(p=>p[1]<y))
      piercedFace(m,l,r,eave,grey,part.filter(p=>p[1]>y),[[l,y],[r,y],[r,eave],[l,eave]])
    }
  }
  if(band)m.box((l+r)/2,first+rail-.158,.061,r-l,.158,.176,stone,Skin.stone)
  for(const [x,y,w,h,kind] of holes)m.at(x,y,0,0,()=>{
    const door=kind==='door',dim=!band&&Math.abs(x)>court&&y<second?.676:1
    const bw=door?.407:.266
    for(const s of sides){
      const u=w/2*s
      m.quad([u,0,0],[u,0,-bw],[u,h,-bw],[u,h,0],shade(grey,dim*.93),Skin.bond)
    }
    m.quad([-w/2,h,0],[w/2,h,0],[w/2,h,-bw],[-w/2,h,-bw],reveal)
    m.detail(()=>{
      const n=Math.round(w/.074)
      line(n,w-w/n,a=>m.wall(a,h,.008,w/n-.008,.206,shade(lintel,dim)))
    })
    if(door&&y===threshold){
      porchDoor(m,w,h,x>0)
    }else if(door){
      if(y<first)m.at(0,0,-.302,0,()=>leaf(m,0,0,w-.152,bronze?0x594235:0x6f302a,x>0))
      else{
        m.wall(0,0,-.277,w,h,0x553632)
        m.wall(0,0,-.224,w-.096,h-.089,red)
        m.wall(0,.941,-.193,w-.234,1.14,shadeGlass,Skin.glass,2,3)
        m.box(0,.06,-.182,.061,2.064,.063,red)
        for(const s of sides){
          m.wall(w*.214*s,.194,-.156,w*.279,.664,0x6c251e)
          m.box(s*.082,.898,-.125,.026,.196,.051,0xc7a66b)
        }
      }
      m.box(0,-.006,-.132,w,.061,.337,reveal)
      if(y<1.093)m.box(-Math.sign(x)*(w/2+.122),1.137,.029,.087,.11,.06,0xc4beb0)
    }else{
      if(kind!=='pair')m.box(0,-.133,-.057,w+.228,.142,.514,kind==='inner'?0x5d5345:stone,Skin.render)
      woodwork(m,w,h,shade(red,dim),shade(shadeGlass,dim))
    }
  })
}

function facades(m:Model){
  // Solid inset behind the door leaves. Both lower entrances are just
  // inside the piers towards the court. The outer halves have a window.
  m.box(0,-4.77,centre-.586,half*2-.867,eave+4.521,block-2.038,0x494542)
  m.box(0,-4.88,centre,2*half,4.715,block,base,Skin.ashlar)
  m.at(0,0,wall,0,()=>{
    const holes:Opening[]=[]
    const end=doorAxis+doorWidth/2,start=doorAxis-doorWidth/2
    m.box(0,-.292,.012,start*2,plinth+.292,.049,base,Skin.render)
    for(const s of sides)m.box(s*(half+end)/2,-.292,.012,half-end,plinth+.292,.049,shade(base,.686),Skin.render)
    m.box(0,first+rail-.152,.058,court*2,.152,.148,stone,Skin.stone)
    for(const s of sides){
      for(const t of sides)holes.push([s*2.005+t*.683,firstWindow,.882,1.107,'pair'])
      m.box(s*2.005,firstWindow-.166,-.042,2.612,.177,.472,stone,Skin.stone)
      holes.push([s*2.005,first+rail,1.151,1.664],[s*2.005,second+1.028,1.151,1.664])
      holes.push([s*doorAxis,threshold,doorWidth,2.166,'door'],[s*6.296,paving+1.447,.922,1.067,'inner'])
      for(const y of [first,second]){
        holes.push([s*5.353,y,1.139,2.283,'door'])
        holes.push([s*6.722,y+1.034,.931,1.67])
      }
    }
    wallFace(m,-half,half,holes,false)
  })
  for(const s of sides)m.at(s*half,0,0,s*Math.PI/2,()=>{
    const holes:Opening[]=[]
    for(const y of [first,second])holes.push([-s*.986,y+rail,1.164,1.654])
    holes.push([-s*.986,paving+(s>0?1.118:.951),.949,s>0?1.101:1.185])
    if(s<0)holes.push([-2.234,paving+.947,.657,1.185])
    const a=s<0?rear:-wall,b=s<0?wall:-rear
    wallFace(m,a,b,holes,true)
    m.box((a+b)/2,-.287,.009,b-a,plinth+.287,.034,base,Skin.render)
  })
  m.at(0,0,rear,Math.PI,()=>{
    const holes:Opening[]=[]
    for(const s of sides){
      for(const x of [1.927,4.035,6.856]){
        for(const y of [first,second])holes.push([s*x,y+rail,x===4.035?.91:1.149,1.648])
        if(x!==4.035)holes.push([s*x,platform+.604,.944,1.153])
      }
      holes.push([s*4.035,platform,1.237,2.234,'door'])
    }
    wallFace(m,-half,half,holes,true,true)
  })
}

function slab(m:Model,x:number,y:number){
  const z=(wall+front)*.5
  m.box(x,y-.208,z,span-.025,.208,arcade-.031,0xe1dccc)
  m.box(x,y-.261,front-.163,span,.261,.315,0x877b6e,Skin.render)
  for(const s of sides)m.box(x+s*(span/2-.139),y-.268,z,.276,.268,arcade-.022,0x83776d,Skin.render)
  const u=x-Math.sign(x)*.038
  m.detail(()=>{
    m.column(u,y-.266,z,.206,.059,0x584e45,16,.229)
    m.ellipsoid(u,y-.267,z,.185,.081,.185,0xeae2d2,14,5)
    m.beam([u,y-.359,z],[u,y-.337,z],.025,0x534639,10,.025,Skin.patina)
  })
}

function balcony(m:Model,w:number,y:number,n:number,top:boolean){
  m.box(0,y,-.067,w+(top?.095:.409),.158,.281,stone,Skin.stone)
  const length=w-w/n
  line(n,length,dx=>{
    m.box(dx,y+.146,-.099,.139,rail-.285,.209,0x766c5f,Skin.render)
    m.wall(dx,y+.146,.008,.139,rail-.285,0xbfb19a,Skin.render)
  })
  m.box(0,y+rail-.154,-.02,w+2*inner+.143,.154,.287,stone,Skin.render)
  m.detail(()=>{
    const drip=weathering(m,top?1911:1909)
    drip(0,y+rail,.126,w+2*inner+.11,.147,stone,0x665d4d,Skin.render)
    drip(0,y+.154,.078,w+.06,.159,stone,0x5b5447,Skin.render)
  })
}

function portico(m:Model,s:number){
  const x=s*(half+court)/2,z=(wall+front)/2
  const greyStone=0xaa9e8e
  m.box(x,-.293,z,span,sill+.293,arcade,greyStone,Skin.terrazzo)
  const shaft=(u:number,v:number,w:number,d:number)=>{
    m.box(s*u,-.214,v,w,plinth+.214,d,base,Skin.render)
    m.at(x,0,front,0,()=>porchPier(m,s*u-x,v-front,w,d,plinth,first,grey))
  }
  const a=wall+returnDepth,b=front-pierDepth
  shaft(court+inner/2,front-pierDepth/2,inner,pierDepth)
  shaft(half-outer/2,front-pierDepth/2,outer,pierDepth)
  shaft(court+rearPier/2,wall+returnDepth/2,rearPier,returnDepth)
  // There is no arch to the outside path on this storey.
  shaft(half-side/2,(wall+b)/2,side,b-wall)
  const archway=(width:number,d:number)=>{
    vault(m,width,d,grey,stone,true,crown+.241,spring)
    m.box(0,crown+.238,-d/2,width,first-crown-.238,d,grey,Skin.bond)
  }
  m.at(s*arch,0,front,0,()=>archway(span-inner-outer,pierDepth))
  m.at(s*court,0,sideArch,-s*Math.PI/2,()=>archway(b-a,rearPier))
  for(const u of [half-inner/2,court+inner/2]){
    m.at(x,0,front,0,()=>{
      porchPier(m,s*u-x,-pierDepth/2,inner,pierDepth,first,second,grey)
      porchPier(m,s*u-x,-arcade+returnDepth/2,inner,returnDepth,first,second,grey)
    })
  }
  for(const y of [first,second]){
    const high=y===second
    slab(m,x,y)
    if(high){
      // The top gallery has a low parapet. It has no eaves over its front.
      for(const t of sides){
        m.box(x+t*(span-inner)/2,y,front-pierDepth/2,inner,rail-.126,pierDepth,grey,Skin.bond)
        m.box(x+t*(span-inner)/2,y,wall+returnDepth/2,inner,rail-.126,returnDepth,grey,Skin.bond)
      }
      m.box(x,y,front-.052,span+.152,.164,.228,stone,Skin.stone)
    }
    m.at(x,0,front,0,()=>balcony(m,span-inner*2,y,12,high))
    for(const t of sides)m.at(x+t*span/2,0,sideArch,t*Math.PI/2,()=>{
      const w=b-a
      m.box(0,y,-.057,w+.25,.158,.268,stone,Skin.stone)
      line(6,w-w/6,j=>{
        m.box(j,y+.149,-.107,.148,rail-.291,.222,0x776f62,Skin.render)
        m.wall(j,y+.149,.006,.148,rail-.291,0xb8aa93,Skin.render)
      })
      m.box(t*(returnDepth-pierDepth)/2,y+rail-.154,-.036,arcade+.104,.154,.252,stone,Skin.stone)
    })
  }
}

function plates(m:Model){
  const plaque=(x:number,y:number,w:number,h:number,col:number)=>{
    m.box(x,y-h/2,front+.014,w,h,.023,0x5e5336)
    m.box(x,y-h/2,front+.031,w-.007,h-.008,.017,col,Skin.metal)
  }
  const x=court+inner*.5,y=paving+2.336,z=front+.044
  plaque(-x,y,.723,.478,0xd2b570)
  m.label(-x,y+.043,z,.667,.287,'全国重点文物保护单位\n武汉大学早期建筑\n周恩来故居','#4c3825','transparent')
  m.label(-x,y-.136,z,.423,.113,'中华人民共和国国务院\n二〇〇一年六月二十五日公布\n湖北省人民政府立','#553a29','transparent')
  plaque(x,y,.711,.512,0x968041)
  m.label(x,y+.073,z,.487,.096,'周恩来旧居','#d74332','transparent',undefined,zhouName)
  m.detail(()=>{
    m.wall(x-.271,y+.145,z,.044,.042,0x546b74)
    m.wall(x-.268,y+.152,z+.002,.036,.013,0xdad09e)
    m.wall(x-.197,y+.153,z,.076,.017,0x899469)
  })
  for(const s of sides){
    const a=-half+outer*.546+s*.346
    plaque(a,y,.677,.439,0x9e823b)
    m.label(a,y+.011,z,.599,.087,s<0?'爱国主义教育基地':'湖北省爱国主义教育基地','#a72c10','transparent')
    m.label(a+.161,y-.127,z,.231,.093,s<0?'中共武汉市委\n武汉市人民政府\n2016 年 2 月':'湖北省人民政府\n二〇一八年二月','#44382b','transparent')
    if(s>0)m.label(a,y+.142,z,.581,.057,'培育爱国之情　激发报国之志','#423124','transparent')
  }
  // The notice is a different shape on the eastern post.
  m.box(half-.439,y-.241,front+.017,.331,.496,.038,0xeee6db)
  for(const dy of [-.238,.18])m.box(half-.439,y+dy,front+.045,.334,dy>0?.091:.045,.021,0xa02e27)
  m.detail(()=>{
    line(6,.241,j=>m.wall(half-.44,y+j-.017,z,.249,.011,0x938578))
    for(const [i,w] of [.141,.122,.248,.319,.18,.243].entries()){
      const count=Math.round(w/.019)
      line(count,w-.012,(u,j)=>m.wall(x+u,y-.047-i*.026,z,.014,.009+(j%3)*.002,0x5b4a2a))
    }
  })
}

/** Freestanding visitor signs inside the doorways in the 2024 views.
 * The pair on the west wall was moved later in the same year. */
function visits(m:Model){
  const metal=0xbab9b8,oxide=0x932822
  m.at(westStand.x,sill,westStand.z,Math.PI/2,()=>{
    for(const s of sides){
      const x=s*.499
      m.box(x,.005,.027,.968,.021,.233,metal)
      m.box(x,.017,0,.923,1.924,.031,oxide)
      for(const t of sides)m.box(x+.471*t,.026,0,.019,1.899,.036,metal)
      m.box(x,1.925,.009,.936,.022,.031,metal)
      if(s>0){
        m.label(x,1.44,.028,.834,.362,'周恩来\n珞珈山旧居','#edc783','transparent')
        m.wall(x,.154,.023,.727,1.025,0xe6c6bc)
        m.detail(()=>line(21,.874,y=>m.wall(x,.663+y,.027,.637,.012,0x86483a)))
      }else{
        m.label(x,1.007,.029,.331,.999,'打\n卡\n点','#fae5bb','transparent')
        m.detail(()=>{for(const y of [.166,.255])
          m.beam([x-.46,y,.023],[x+.466,y+.122,.023],.023,0xdaa568,4)})
      }
    }
  })
  m.at(eastStand.x,sill,eastStand.z,-.13,()=>{
    m.column(0,0,0,.169,.022,0x383738)
    m.column(0,.017,0,.019,.674,metal,7)
    m.box(0,.598,0,.382,.271,.036,metal)
    m.wall(0,.616,.021,.349,.232,oxide)
    m.label(0,.733,.029,.291,.086,'参观入口','#fff2de','transparent')
  })
}

function plants(m:Model){
  // Two red pots by the east doorway, tucked against the inside reveals.
  for(const s of sides)m.at(arch+s*.836,sill,front-.367,0,()=>{
    m.column(0,0,0,.089,.242,0x9d4031,9,.139)
    m.column(0,.236,0,.151,.034,0xb64b3d,9)
    m.column(0,.268,0,.13,.005,0x57412d,10)
    m.detail(()=>{
      for(let k=0;k<9;k++){
        const c=Math.cos(k*2.41),d=Math.sin(k*2.41),n=.144+k*.009,h=.387+.089*Math.cos(k*3.78)
        const tint=k%2===1?0x568531:0x79973b
        m.beam([0,.271,0],[n*c,h,n*d],.008,0x60843e,4)
        m.quad([n*c,h,n*d],[n*c-.078*d,h+.075,n*d+.078*c],[(n+.123)*c,h+.198,(n+.123)*d],
          [n*c+.078*d,h+.095,n*d-.078*c],tint)
      }
    })
  })
}

export function nineteenth(m:Model){
  facades(m)
  for(const s of sides)portico(m,s)
  plates(m)
  plants(m)
  visits(m)
  oldResidenceRoof(m,grey)
}
