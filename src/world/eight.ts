import { Model, Skin } from './mesh.ts'
import { universityPrint } from './campusLettering.ts'
import { doorPanels } from './pairedDoors.ts'
import { universitySeal } from './universitySeal.ts'
import { facade, line, sides, stairs } from './details.ts'
import { type V3 } from './math.ts'
import { badge, stack, tiled, vault } from './villaMasonry.ts'
import { archedPane, sashHood } from './villaHoods.ts'
import { condensers } from './upperMasonry.ts'
import { panelLeaf, plinth, soffit, windowBays, porchPier, type Bay } from './villaBays.ts'
import { half, front, projection, wall, span, cx, left, right, pier, toe, heel, opening, inset,
  sill, under, first, belt, upper, top, high, doorZ, side, yard } from './eightPlan.ts'

const brick=0x7a7d82,trim=0xeae7df,tile=0x8a4637,eave=9.523
const depth=front+wall,westDoor=doorZ+projection/2,oak=0x6b352b
const entrance=cx+1.019,door=1.138,base=.661,gate=1.462,head=1.976

function windows(k:number){
  const rows:Bay[]=[]
  const main=(x:number)=>{
    rows.push({x,y:1.093,w:1.183,h:1.239})
    for(const y of [belt,high])rows.push({x,y,w:1.273,h:1.591,transom:true,sill:y>belt})
  }
  const narrow=(x:number,y:number)=>{
    rows.push({x,y,w:.756,h:1.583,lights:1,bars:2,screen:true,paint:oak,sill:y>belt})
  }
  if(k===0){
    rows.push({x:entrance,y:sill,w:door,h:2.316,lights:0})
    rows.push({x:cx-.798,y:1.052,w:1.048,h:1.26})
    for(const y of [first+.087,top+.084]){
      rows.push({x:cx-.871,y,w:1.129,h:2.281,transom:true,paint:0xbcad9b,bars:3})
      rows.push({x:entrance,y,w:door,h:2.281,transom:true,paint:0xc3b9ac,bars:3})
    }
  }else if(k===1){
    main(2.499-depth/2)
    for(const y of [belt,high])narrow(depth/2-1.891,y)
  }else if(k===2){
    for(const s of sides)for(const y of [belt,high])narrow(s*3.046,y)
    rows.push({x:0,y:belt+1.132,w:1.246,h:1.436,bars:2,screen:true,paint:oak})
    rows.push({x:0,y:8.01,w:1.217,h:.623,bars:1,paint:oak})
  }else{
    main(depth/2-1.93)
    narrow(westDoor,high)
    rows.push({x:westDoor,y:first,w:gate,h:head+gate/2+.196,lights:0})
  }
  return rows
}

/** The fanlight is on the west wall. On the north elevation the enamel
 * number sits between two windows staggered over the stair. */
function archDoor(m:Model){
  m.at(westDoor,first,0,0,()=>{
    const r=gate/2
    m.wall(0,0,-.239,gate,head,0x3d221e)
    for(const s of sides)m.at(s*r/2,0,0,0,()=>doorPanels(m,r,head,oak,s,'pair'))
    vault(m,gate,.26,brick,trim,false,head+r+.196,head,head+r)
    const p=(j:number,d:number):V3=>[Math.cos(j*Math.PI/16)*d,head+Math.sin(j*Math.PI/16)*d,-.149]
    archedPane(m,head,-.193,r,r,16,0x332d29)
    for(let i=0;i<16;i++){
      m.beam(p(i,r-.013),p(i+1,r-.013),.037,oak,5)
      m.beam(p(i,.211),p(i+1,.211),.023,0x9e7560,4)
    }
    for(let j=1;j<6;j++)m.beam(p(j*16/6,.211),p(j*16/6,r-.032),.023,0x906049,4)
    m.box(0,head-.044,-.121,gate,.097,.207,0x68413a)
    for(const s of sides)m.box(s*(r+.081),head-.061,.013,.217,.121,.128,trim)
  })
}

const centreName='中国企业家研究中心'

function plaque(c:CanvasRenderingContext2D){
  const {width:w,height:h}=c.canvas
  c.fillStyle='#252226'
  c.textAlign='center'
  c.textBaseline='middle'
  c.translate(w/2,0)
  universityPrint(c,h*.303,true)
  const step=h*.666/centreName.length
  c.font='bold '+(.924*step)+'px serif'
  for(const [i,a] of [...centreName].entries())c.fillText(a,0,h*.334+step*(i+.5),w*.825)
}

function signs(m:Model){
  const x=.987-half
  m.box(x,.929,.05,.495,2.376,.093,trim,Skin.metal)
  m.label(x,1.974,.103,.328,1.974,[...('武汉大学'+centreName)].join('\n'),'#232631','transparent',undefined,plaque)
  m.label(x,3.121,.104,.276,.276,'武汉大学校徽','#303336','transparent',undefined,c=>universitySeal(c,'#303336','#303336'))
  // A rolled canvas shade over the door to the open roof terrace.
  m.at(cx,8.868,.082,0,()=>{
    m.quad([-2.81,.259,0],[2.81,.259,0],[2.81,.014,.421],[-2.81,.014,.421],0x236557)
    m.box(0,-.096,.411,5.63,.123,.056,0x305e52)
    m.detail(()=>line(28,5.416,x=>m.beam([x-.097,-.094,.434],[x+.097,-.094,.434],.021,trim,4)))
  })
}

function rooms(m:Model){
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-3.05,0,2*half,2.818,depth,0x908e83,Skin.ashlar,1,true)
    facade(m,2*half,depth,(w,k)=>{
      windowBays(m,-w/2,w/2,eave,brick,windows(k))
      if(!k){
        panelLeaf(m,entrance,sill,door,2.316,oak)
        plinth(m,-half,entrance-door/2,base)
        plinth(m,entrance+door/2,half,base)
        signs(m)
      }else plinth(m,-w/2,w/2,base)
      if(k===2){
        badge(m,0,7.226,.012,8)
        condensers(m,-2.844,3.101)
        m.detail(()=>{
          // Bare brackets still visible over the unit on the uphill wall.
          for(const x of [-2.961,-2.334]){
            m.box(x,5.543,.037,.046,.423,.066,0x403b32)
            m.box(x,5.553,.241,.051,.042,.496,0x4d453c)
            m.beam([x,5.564,.418],[x,5.712,.046],.016,0x4b423b,4)
          }
        })
      }
      if(k===3){
        archDoor(m)
        for(const y of [1.334,4.03])condensers(m,depth/2-.684,y)
      }
      const limit=k? w/2:cx-span/2
      // Leave the doorway on the uphill side free of the belt course.
      if(k===3){
        for(const s of sides){
          const a=s*w/2,b=westDoor+s*gate/2
          m.box((a+b)/2,belt-.14,.012,Math.abs(a-b),.14,.131,trim)
        }
      }else m.box((limit-w/2)/2,belt-.14,.012,limit+w/2+.112,.14,.131,trim)
    })
    tiled(m,2*half,depth,eave,tile,.633,true)
    stack(m,-2.026,eave+2.287,-.563,brick,2)
    for(const s of sides){
      const slope=.495/.85
      m.at(0,eave+1.331*slope,s*(depth/2-.698),s>0?0:Math.PI,()=>sashHood(m,1.635,.762,slope,oak))
    }
    for(const x of [cx-span/2-.426,half-.051]){
      const z=depth/2+.104
      m.column(x,.014,z,.079,8.815,0x454349)
      m.beam([x,8.818,z],[x,9.275,z+.519],.082,0x454349)
      m.detail(()=>line(5,7.483,t=>m.column(x,t+4.57,z,.096,.06,0x302f32)))
    }
  })
}

function arcade(m:Model){
  // Shallow concrete spindles with recessed returns stay legible
  // when the terrace is seen almost edge-on from the lower street.
  function grille(x:number,y:number,h:number,w:number,n:number){
    const gap=w/n
    line(n,w-gap,u=>{
      m.box(x+u,y+.093,-.047,gap*.515,h-y-.19,.112,0xabaaa8)
      m.wall(x+u,y+.099,.011,gap*.517,h-y-.196,trim)
    })
  }
  const sideGap=projection-toe-heel,mid=toe+sideGap/2
  m.box(0,-.162,-projection/2,span,.162+sill,projection,0xa7a29d,Skin.paving)
  for(const s of sides){
    const t=s<0?left:right
    const column=(w:number,d:number,z:number,h:number)=>{
      const x=s*(span-w)/2
      m.box(x,0,z,w+.043,base,d+.061,0xbbb7b1,Skin.ashlar)
      porchPier(m,x,z,w,d,base,h,brick)
    }
    column(t,toe,-toe/2,under)
    column(pier,heel,-projection+heel/2,upper)
    const u=s*(span-pier)/2
    porchPier(m,u,-toe/2,pier,toe,first,upper,brick)
    m.box(u,top,-toe/2,pier,high-top-.106,toe,brick,Skin.bond)
    m.box(u,top,heel/2-projection,pier,high-top-.106,heel,brick,Skin.bond)
    m.at(s*span/2,0,-mid,s*Math.PI/2,()=>vault(m,sideGap,right,brick,trim,false,under,1.741,2.436))
  }
  m.at(inset,0,0,0,()=>vault(m,opening,toe,brick,trim,false,under,1.367,2.436))
  for(const [bottom,y,h] of [[under,first,belt],[upper,top,high]]){
    soffit(m,bottom,span,projection,y-bottom,trim)
    // Each level has two groups of six square balusters around a wider mullion.
    const length=span/2-pier-.24
    for(const s of sides){
      grille(s*(length/2+.24),y,h,length,6)
      m.at(s*span/2,0,-mid,s*Math.PI/2,()=>{
        grille(0,y,h,sideGap,5)
        m.box(0,y,-.05,sideGap+.357,.115,.216,trim)
        m.box(s*(projection/2-mid),h-.114,-.072,projection+.103,.114,.241,trim)
      })
    }
    m.box(0,y,-.052,.482,h-y-.05,.226,trim)
    m.box(0,h-.116,-.084,span+.113,.116,.373,trim)
    m.box(0,y,-.05,span-2*pier+.511,.13,.334,trim)
  }
  badge(m,(span-pier)/2,4.892,.012,8)
  m.box(.739-span/2,2.107,.052,.783,.485,.104,0xcda66f,Skin.metal)
  m.detail(()=>line(8,.568,x=>m.wall(.739-span/2+x,2.202,.108,.058,.066,0x6e4829,Skin.grille,1,1)))
}

/** The thin rail continues round the upper landing into the stair. */
function bridge(m:Model){
  const {west,x,turn,edge,steps,back,foot,low}=side,east=2*x-west
  const w=east-west
  m.box((west-half)/2,first-.242,doorZ,-half-west,.242,edge-turn,0xafaaa2,Skin.stone)
  m.box(x,.856,(back+turn)/2,w,first-.856,turn-back,0x9d9892,Skin.ashlar)
  m.at(x,0,back,Math.PI,()=>stairs(m,0,low,back-foot,w,first-low,back-foot,steps,false,1.497))
  const rail=(a:number,b:number,u:number,v:number,h=first,k=first)=>{
    const count=Math.ceil(Math.hypot(a-u,b-v)/1.17)
    for(let i=0;i<=count;i++){
      const t=i/count,y=h+(k-h)*t
      m.column(a+(u-a)*t,y-.082,b+(v-b)*t,.031,1.077,0x43433e,6)
    }
    for(const dy of [.199,.397,.599,.795,.986]){
      m.beam([a,h+dy,b],[u,k+dy,v],dy>.9?.034:.013,0x494842,5)
    }
  }
  rail(west+.029,edge-.032,-half,edge-.032)
  rail(east-.029,turn+.032,-half,turn+.032)
  for(const s of sides){
    const u=x+s*(w/2-.029)
    rail(u,s<0?edge-.032:turn+.032,u,back)
    rail(u,back,u,foot,first,low)
  }
}

function approach(m:Model){
  const {half:a,top,start,end,low,x,w,steps,foot}=yard
  m.box(0,-2.566,(end+start)/2,2*a,2.499,end-start,0x94816a,Skin.rubble,.68)
  m.box(0,-.067,(end+start)/2,2*a,.067+top,end-start,0xaca393,Skin.paving,.67)
  const run=(foot-end)/steps,rise=(top-low)/steps
  for(let j=0;j<steps;j++){
    const z=foot-(j+.5)*run,y=low+(j+1)*rise
    m.box(x,-2.237,z,w,y+2.184,run+.004,0x8d7965,Skin.stone,.77)
    m.box(x,y-.054,z,w+.012,.054,run+.024,0xa18f74,Skin.weathered,.81)
  }
  for(const s of sides){
    const outer=s*a,inner=x+s*w/2,width=Math.abs(outer-inner),u=(outer+inner)/2
    m.box(u,-.394,end-.12,width,.749,.329,0x8d725c,Skin.bond)
    m.box(u,.347,end-.119,width,.111,.368,0x72664a,Skin.weathered)
    m.box(s*(a-.102),top,(end+start)/2,.204,.223,end-start,0x92806e,Skin.bond)
    m.box(s*(a-.101),.281,(end+start)/2,.231,.076,end-start,0x806e58,Skin.weathered)
    m.detail(()=>line(Math.ceil(width/.277),width-.244,(du,i)=>{
      m.ellipsoid(u+du,.449,end-.113,.161,.041+.014*(i%4),.137,0x676638,6,4)
    }))
  }
  m.box(4.377,top,front+.362,.652,1.449,.612,brick,Skin.bond)
  m.box(4.377,top+1.439,front+.362,.722,.107,.701,trim)
  m.box(4.377,top+1.542,front+.362,.552,.089,.549,trim)
  m.detail(()=>{
    const u=cx-span/2+.522,z=front+.302
    m.box(u,top,z,1.117,.277,.408,0x367752)
    line(9,1.08,x=>m.box(u+x,top,z+.215,.058,.42,.058,trim))
    m.box(u,top+.284,z+.256,1.17,.068,.036,trim)
  })
}

export function eighth(m:Model){
  rooms(m)
  m.at(cx,0,front,0,()=>arcade(m))
  bridge(m)
  approach(m)
}
