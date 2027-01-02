import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { facade, line, sides } from './details.ts'
import { badge, vault } from './villaMasonry.ts'
import { roundLight } from './villaHoods.ts'
import { verandaRoof } from './villaHip.ts'
import * as plan from './elevenPlan.ts'
import { condensers, soldier } from './upperMasonry.ts'
import { balusters, panelLeaf, plinth, soffit, windowBays, porchPier, type Bay } from './villaBays.ts'
import { guide, inscription } from './elevenSign.ts'
import { arch, base, belt, board, ceiling, cx, front, half, high, inset, left, projection, returnDepth,
  right, sideOpening, sideSpring, span, spring, step, toe, wall, width } from './elevenPlan.ts'

const brick=0x88888a,red=0x792127,tile=0x985948,eave=9.412
const entrance=cx+1.493,door=1.173,limestone=0xe5e1d8

function windows(k:number,w:number){
  const rows:Bay[]=[]
  const low=(x:number)=>rows.push({x,y:1.328,w:1.012,h:1.222})
  const pair=(x:number)=>{
    for(const y of [belt,high])rows.push({x,y,w:1.236,h:1.641,transom:true,sill:y>belt})
  }
  if(!k){
    rows.push({x:cx-.071,y:1.328,w:1.012,h:1.222,sill:false})
    rows.push({x:entrance,y:step,w:door,h:2.349,lights:0})
    const bay=cx+span/2+1.831
    low(bay)
    pair(bay)
    for(const y of [3.116,6.316])
      rows.push({x:cx-.076,y,w:1.093,h:2.256,transom:true,bars:4,paint:0xb9ab92})
  }else if(k%2){
    for(const x of [w/2-2.576,-w/2+1.623]){
      const u=k===1?-x:x
      low(u)
      pair(u)
    }
  }else{
    // The north openings are approximated. The two side bays are
    // visible on the model in the exhibition.
    pair(-2.691)
    pair(2.176)
    rows.push({x:-.401,y:3.104,w:1.139,h:2.294,lights:0})
  }
  return rows
}

function plates(m:Model){
  const sign=cx+span/2
  line(4,2.181,(x,i)=>{
    const u=sign+1.881+x
    m.box(u,3.289,.036,.609,.423,.072,0xbfb6a5,Skin.metal)
    m.label(u,3.597,.083,.276,.081,'武汉大学','#3f444d','transparent')
    if(!i)m.label(u,3.441,.085,.434,.119,'國 學 院','#23232c','transparent')
    else if(i===2)m.label(u,3.443,.084,.493,.085,'阳明学研究中心','#272325','transparent')
    else if(i===3)m.label(u,3.443,.084,.548,.082,'《阳明学研究》编辑部','#272325','transparent')
    else m.detail(()=>line(7,.416,q=>m.wall(u+q,3.411,.077,.053,.061,0x64594f,Skin.grille,1,1)))
  })
  // A smaller notice beside the handle under the arch.
  m.box(cx+.635,1.815,.046,.321,.472,.086,red)
  m.wall(cx+.635,1.858,.097,.282,.331,0xe4deca)
  m.detail(()=>line(4,.204,y=>{
    m.wall(cx+.531,2.027+y,.099,.019,.022,0x973434)
    m.wall(cx+.658,2.024+y,.099,.178,.009,0x8a7463)
  }))
  m.box(cx+.635,1.616,.026,.184,.064,.058,0xd8be8e,Skin.metal)
}

function rooms(m:Model){
  const depth=front+wall
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-4.77,0,2*half,4.546,depth,0x8d8985,Skin.ashlar,1,true)
    facade(m,2*half,depth,(w,k)=>{
      windowBays(m,-w/2,w/2,eave,brick,windows(k,w))
      if(k)plinth(m,-w/2,w/2,base)
      else{
        plinth(m,-w/2,entrance-door/2,base)
        plinth(m,entrance+door/2,w/2,base)
      }
      if(!k){
        panelLeaf(m,entrance,step,door,2.349,red)
        plates(m)
        for(const y of [belt+.226,high+.214])condensers(m,cx+span/2+.468,y)
      }
      if(k===2)panelLeaf(m,-.401,3.104,1.139,2.294,red)
      if(k===3){
        const x=w/2-.421
        for(const y of [.652,belt+.218,high+.211]){
          condensers(m,x,y)
          m.detail(()=>{
            for(const s of sides)m.beam([x+.29*s,y-.061,.42],[x+.29*s,y-.281,.008],.018,0x685044)
            m.beam([x+.39,y+.122,.227],[x+.508,y+.132,.188],.036,0x92897c)
            m.beam([x+.508,y+.132,.188],[x+.574,y+.269,.02],.031,0x92897c)
          })
        }
        badge(m,w/2-.527,5.488,.017,11)
      }
    })
    // The white sill runs through the reveals, stopping at the arcade.
    m.box(0,belt-.129,0,2*half+.132,.129,depth+.156,limestone)
  })
}

function posts(m:Model){
  for(const s of sides){
    const x=s*(span-right)/2,t=s<0?left:right
    const post=(u:number,z:number,w:number,d:number,h:number)=>{
      m.box(u,-.189,z,w+.057,base+.189,d+.054,0xa09b93,Skin.stone)
      porchPier(m,u,z,w,d,base,h,brick)
      m.detail(()=>facadeAt(u,z,w,d))
    }
    const facadeAt=(u:number,z:number,w:number,d:number)=>m.at(u,0,z,0,()=>{
      facade(m,w+.062,d+.062,width=>{
        const n=Math.max(1,Math.round(width/.852))
        for(let j=0;j<2;j++)line(n,width-width/n,v=>{
          m.wall(v,base-.363*(j+1),0,width/n-.009,.355,j?0xb6b3ae:0xbcbab7,Skin.render)
        })
      })
    })
    post(s*(span-t)/2,-toe/2,t,toe,ceiling)
    porchPier(m,x,-toe/2,right,toe,ceiling+.072,eave,brick)
    post(x,-projection+returnDepth/2,right,returnDepth,eave)
  }
}

function arcade(m:Model){
  const mid=toe+sideOpening*.5
  posts(m)
  m.at(inset,0,0,0,()=>vault(m,width,toe,brick,limestone,false,ceiling,spring,arch))
  for(const s of sides)m.at(s*span/2,0,-mid,s*Math.PI/2,()=>{
    vault(m,sideOpening,right,brick,limestone,false,ceiling,sideSpring,arch)
  })
  m.box(0,.037,-projection/2,span,step-.091,projection,0xb8b4af,Skin.stone)
  m.box(0,step-.058,-projection/2,span,.058,projection,0x4a4643)
  m.slab(0,step+.004,-projection/2,span-.14,projection-.128,0xd8d1c3,Skin.render)
  for(const [under,y,top] of [[ceiling,2.977,belt],[5.976,6.174,high]]){
    soffit(m,under,span,projection,y-under)
    balusters(m,span-2*right,span,y,top-y,14)
    for(const s of sides)m.at(s*span/2,0,-mid,s*Math.PI/2,()=>{
      balusters(m,sideOpening,projection,y,top-y,6,limestone,s*(projection/2-mid))
    })
  }
  const under=9.031
  m.at(0,0,-.012,0,()=>soffit(m,under,span-.013,projection-.016,.141))
  m.box(0,under+.012,-toe/2,span,eave-under-.012,toe,brick,Skin.bond)
  soldier(m,0,under,span-2*right,.231,.011,0x958e87)
  for(const s of sides)m.at(s*span/2,0,-mid,s*Math.PI/2,()=>{
    m.box(0,under+.012,-right/2,sideOpening,eave-under-.012,right,brick,Skin.bond)
    soldier(m,0,under,sideOpening,.231,.012,0x948b83)
  })
  badge(m,span/2-right/2,5.471,.009,11)
  m.box(-1.828,2.386,.064,.882,.268,.129,0x1d1a1e)
  m.label(-1.828,2.519,.137,.881,.266,'湖北國學館','#e6ba6b','transparent',undefined,inscription)
  m.box(2.122,2.181,.048,.623,.421,.103,0xab3929)
  m.detail(()=>{
    for(const [n,y] of [[7,2.411],[3,2.275]])
      line(n,(n-1)*.073,x=>m.wall(2.122+x,y,.103,.056,.058,0x662f27,Skin.grille,1,1))
  })
}

export function eleventh(m:Model){
  rooms(m)
  const roof={base:eave,eave:9.466,peak:11.038,edge:.703,rake:.344,overhang:.296,pitch:.529}
  verandaRoof(m,plan,brick,tile,roof)
  // The paired curved lights sit a little east of the ridge. The
  // front sill just clears the valley at the projecting gable.
  for(const s of sides){
    const run=s>0?1.446:1.525
    const z=s>0?wall+roof.edge-run:-front-roof.edge+run
    m.at(s>0?.536:.629,roof.eave+run*roof.pitch+.039,z,s>0?0:Math.PI,()=>roundLight(m,0x8a4740,roof.pitch,.779))
  }
  // Only the western stack has an unobstructed view of the three
  // clay pots. The eastern cap is slightly closer to the road.
  for(const [x,z] of [[-4.261,-1.779],[4.111,-1.508]])m.at(x,0,z,0,()=>{
    m.box(0,9.39,0,.468,2.762,1.242,brick,Skin.bond)
    m.box(0,12.066,0,.523,.091,1.307,0x8f8a7d,Skin.stone)
    m.box(0,12.154,0,.561,.065,1.371,0x77716c,Skin.stone)
    line(3,.773,z=>{
      m.column(0,12.217,z,.108,.586,0xa49c8e,9,.103,Skin.render)
      m.column(0,12.794,z,.122,.061,0x8a7b71,9)
      m.column(0,12.854,z,.085,.004,0x483e36,9)
    })
  })
  m.at(cx,0,front,0,()=>arcade(m))
  approach(m)
  m.box(-9.277,-.74,2.144,5.266,1.439,.414,0x8e846c,Skin.rubble,.64)
  m.box(-9.277,.667,2.144,5.294,.067,.452,0x76705e,Skin.stone)
  const {x,z,width:w,depth:d}=board
  m.at(x,plan.court.base,z,-.042,()=>{
    const board=readingBoard(m,w,d,.933,1.266,.293,.166,0x442c24,0xb94e4d)
    board.label(0,w,board.len,'第 11 栋','#fff6db',0,guide)
  })
}

function approach(m:Model){
  const {west,east,near,base}=plan.court
  const stone=0xb4aea4
  m.box((east+west)/2,-.72,(wall+near)/2,east-west,base+.72,near-wall,stone,Skin.paving,.72,true)
  m.box((west-half)/2,-.72,(wall+2.337)/2,-west-half,base+.72,wall-2.337,stone,Skin.paving,.72,true)
  // A narrow channel runs across each of the three open thresholds.
  const drain=(w:number)=>{
    m.slab(0,.004,0,w,.156,0x413832)
    m.detail(()=>{
      line(4,.131,z=>m.box(0,.006,z,w,.006,.019,0x908579,Skin.metal))
      line(Math.ceil(w/.46),w-.018,x=>m.box(x,.005,0,.019,.009,.159,0x817773))
    })
  }
  m.at(cx+inset,base,front+.113,0,()=>drain(width-.023))
  for(const s of sides)m.at(cx+s*(span/2+.113),base,front-toe-sideOpening/2,s*Math.PI/2,
    ()=>drain(sideOpening-.027))

  // Red top rail above dark uprights on the downhill side of the lane.
  const {x,z,w}=plan.guard
  m.at(x,.046,z,0,()=>{
    const iron=0x302c2d
    m.box(0,-.69,-.234,w,.69,.616,0x968e82,Skin.stone)
    line(7,w-.056,u=>m.box(u,0,0,.058,1.061,.062,iron))
    for(const y of [.074,.915])m.box(0,y,0,w,.039,.044,iron)
    m.box(0,1.054,0,w+.032,.053,.066,0x973328,Skin.lacquer)
    m.detail(()=>line(6,(w-.056)*5/6,u=>{
      line(13,(w-.056)/7,(v,i)=>{
        if(i===6)m.box(u,0,0,.032,1.06,.038,iron)
        else m.box(u+v,.109,0,.023,.807,.025,iron)
      })
    }))
  })
}
