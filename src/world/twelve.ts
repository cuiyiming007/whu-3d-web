import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { facade, line, sides, stairs } from './details.ts'
import { badge, dampBase, stack, tiled, vault } from './villaMasonry.ts'
import { balusters, panelLeaf, plinth, soffit, windowBays, porchPier, type Bay } from './villaBays.ts'
import { sashHood } from './villaHoods.ts'
import { westPlate, eastPlate, doorTrim, streaks } from './twelveDetails.ts'
import { porchPots } from './villaDetails.ts'
import { half, court, front, projection, wall, span, centre, pier, outer, inner, inset,
  opening, toe, heel, sideOpening, returnPier, threshold, base, low, deck,
  belt, upper, cap, eave, sign, stair, lane, apron, step, bank } from './twelvePlan.ts'

const brick=0x9e9b97,ivory=0xe8e3d5,tile=0x874537,paint=0x642723
const doorX=4.72,leaf=1.043,doorY=2.13

// Four closely spaced cellar windows share two axes with the casements
// upstairs. Behind each porch the entrance is next to the narrow return.
function facadeBays(m:Model,w:number,k:number){
  const bays:Bay[]=[]
  function window(x:number,y:number,width=1.091,h=1.626){
    const transom=h>1.5
    bays.push({x,y,w:width,h,transom,paint,bars:h>.923?2:0,sill:y!==belt})
    if(transom)m.detail(()=>m.box(x,y+h-.435,-.166,.058,.407,.052,paint))
  }
  const doors:Bay[]=[]
  const door=(x:number,y:number,w=1.133,h=2.371)=>doors.push({x,y,w,h,lights:0})
  if(!k){
    for(const s of sides){
      const x=s*1.996
      for(const u of sides)window(x+u*1.018,1.229,.883,1.133)
      for(const y of [belt,cap])window(x,y)
      door(s*doorX,threshold,leaf,doorY)
      window(s*6.831,1.224,.709,1.125)
      for(const y of [deck,upper]){
        door(s*5.742,y)
        window(s*7.147,y+.919,.802,1.569)
      }
    }
  }else if(k===2){
    // The back of the exhibition model is indistinct. Keep one uphill
    // door per household and the same paired casements as on the south.
    for(const s of sides){
      door(s*4.44,stair.level)
      for(const y of [belt,cap])for(const x of [1.747,6.855])window(s*x,y)
      window(s*4.44,cap)
    }
  }else{
    for(const end of sides){
      const x=(k===1?end:-end)*(w/2-(end===1?2.543:1.943))
      window(x,end===1?2.047:1.229,1.126,end===1?.606:1.133)
      for(const y of [belt,cap])window(x,y,1.158)
    }
  }
  windowBays(m,-w/2,w/2,eave,brick,[...bays,...doors],k?undefined:{court,deck,upper,roof:false})
  for(const p of doors)if(p.y!==threshold)panelLeaf(m,p.x,p.y,p.w,p.h,paint,p.x<0)
  if(k)plinth(m,-w/2,w/2,base)
  else{
    plinth(m,-doorX+leaf/2,doorX-leaf/2,base)
    for(const s of sides){
      const a=doorX+leaf/2
      plinth(m,s>0?a:-half,s>0?half:-a,base)
      entrance(m,s)
    }
  }
  if(k===1)badge(m,-w/2+.324,5.625,.004,12)
  const course=(l:number,r:number)=>m.box((l+r)*.5,belt-.123,.009,r-l,.123,.159,ivory)
  if(k===1||k===3)course(-w/2-.082,w/2+.082)
  else{
    const x=k?4.44:5.742
    course(-x+.567,x-.567)
    for(const s of sides)course(s>0?x+.567:-half-.082,s>0?half+.082:-x-.567)
  }
}

function rooms(m:Model){
  const width=2*half,d=front+wall
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-3.427,0,width,3.193,d,0x958a7e,Skin.ashlar,1,true)
    facade(m,width,d,(w,k)=>facadeBays(m,w,k))
    tiled(m,width,d,eave,tile,.698,true)
    // Three stacks and two small, low-set lights per slope on the model.
    for(const x of [-7.606,7.244])stack(m,x,11.244,.015,brick)
    stack(m,.286,12.412,-1.692,brick)
    const v=d/2+.698-1.258
    for(const s of sides)for(const u of sides)
      m.at(u*1.463,eave+1.258*.495,v*s,s>0?0:Math.PI,()=>sashHood(m,1.198,.595,.495,paint))
  })
}

function entrance(m:Model,s:number){
  const red=0x7e2d27,shadow=0x4c1d1a
  m.at(s*doorX,threshold,0,0,()=>{
    m.wall(0,0,-.25,leaf,doorY,shadow)
    m.box(0,.049,-.143,leaf-.084,doorY-.101,.094,red,Skin.lacquer)
    m.box(0,.005,-.064,leaf+.012,.065,.342,0xa69d92,Skin.stone)
    for(const t of sides)m.box(t*(leaf/2-.028),.006,-.053,.066,doorY,.093,shadow)
    m.box(0,doorY-.072,-.051,leaf,.073,.096,shadow)
    m.detail(()=>doorTrim(m,s,red))
  })
}

function plates(m:Model,s:number){
  const far=s*(span/2-.447),near=-s*(span/2-.36)
  const mount=(x:number,w:number,h:number,c:number)=>{
    m.box(x,2.078-h/2,.04,w,h,.079,c,Skin.metal)
    m.detail(()=>{
      for(const u of sides)for(const t of sides){
        m.wall(x+u*(w/2-.024),2.079+t*(h/2-.028),.084,.014,.014,0x6f5c43)
      }
    })
  }
  mount(far,.749,.533,0xe5e3dd)
  mount(near,.562,.398,s<0?0xd9d6cc:0xb4afa3)
  if(s<0){
    badge(m,span/2-.468,5.627,.005,12)
    m.label(far,2.078,.088,.744,.526,'武汉大学 国家文化发展研究院','#282831','transparent',undefined,westPlate)
    m.label(near,2.114,.091,.491,.185,'文化改革发展\n研究基地','#923128','transparent')
  }else{
    // Only the blue roundel and a single short line can be distinguished.
    m.label(far,2.078,.088,.747,.529,'东廊蓝印铭牌','#385173','transparent',undefined,eastPlate)
    m.detail(()=>m.wall(near,2.034,.088,.49,.086,0xad543c,Skin.grille,6,1))
  }
}

function piers(m:Model,s:number){
  const post=(x:number,z:number,w:number,d:number)=>{
    m.box(x,-.163,z,w+.034,base+.163,d+.037,0xb1aca3,Skin.stone)
    porchPier(m,x,z,w,d,base,low,brick)
    m.detail(()=>m.at(x,0,z,0,()=>facade(m,w+.042,d+.044,length=>{
      const n=Math.max(1,Math.round(length/.842))
      for(const y of [.295,.014])line(n,length-length/n,u=>{
        m.wall(u,y+.006,0,length/n-.009,.282,y>.1?0xbfbcb3:0xbab5ac,Skin.render)
      })
    })))
  }
  for(const t of sides){
    const w=t===s?outer:inner,v=t===s?pier:returnPier
    post(t*(span-w)/2,-toe/2,w,toe)
    post(t*(span-v)/2,-projection+heel/2,v,heel)
    for(const y of [deck,upper]){
      const x=t*(span-pier)/2,h=(y===deck?upper-.203:cap-.118)-y
      porchPier(m,x,-toe/2,pier,toe,y,y+h,brick)
      porchPier(m,x,-projection+heel/2,pier,heel,y,y+h,brick)
    }
  }
}

function gallery(m:Model,s:number){
  piers(m,s)
  const mid=toe+sideOpening/2
  m.at(s*inset,0,0,0,()=>vault(m,opening,toe,brick,ivory,true,low,1.631,2.526,ivory))
  // A thinner wall inside the court leaves room for each entrance door.
  for(const t of sides)m.at(t*span/2,0,-mid,t*Math.PI/2,()=>{
    vault(m,sideOpening,t===s?pier:returnPier,brick,ivory,true,low,1.918,2.496,ivory)
  })
  m.box(0,-.039,-projection/2,span,threshold+.039,projection,0xaca399,Skin.stone)
  m.slab(0,threshold+.004,-projection/2,span-.084,projection-.093,0xcfc7b8,Skin.paving)
  m.box(inset*s,apron,.108,opening+.098,step-apron,.216,0xbdb5a8,Skin.granite)
  for(const [under,y,top] of [[low,deck,belt],[upper-.203,upper,cap]]){
    soffit(m,under,span,projection,y-under)
    balusters(m,span-2*pier,span,y,top-y,11,ivory)
    for(const t of sides)m.at(t*span/2,0,-mid,t*Math.PI/2,()=>{
      balusters(m,sideOpening,projection,y,top-y,5,ivory,t*(projection/2-mid))
    })
  }
  m.detail(()=>streaks(m,s,brick,ivory))
  plates(m,s)
  if(s<0)porchPots(m,4.061,belt,5)
  else m.detail(()=>{
    for(const t of sides){
      const x=.786*t+.217
      m.column(x,deck,-.431,.101,.22,0xa35a45,7,.147)
      m.ellipsoid(x,deck+.317,-.437,.163,.177,.149,0x658344,7,4,false,Skin.foliage)
    }
  })
  // Short lengths of conduit and a camera fixed below the outer cornice.
  m.detail(()=>m.at(s*span/2,0,-mid,s*Math.PI/2,()=>{
    const x=-s*(mid-.46)
    m.box(x,3.548,.034,.033,.483,.057,0xc7c2af)
    m.box((x+s*.813)/2,4.026,.088,Math.abs(x-s*.813),.031,.032,0xc6c1b3)
    m.box(x,3.551,.096,.109,.049,.234,0x968e83)
    m.at(x,3.567,.207,-.63*s,()=>{
      m.box(0,0,0,.143,.112,.247,0xc7c3b4)
      m.wall(0,.014,.128,.102,.084,0x312e2c)
    })
  }))
}

// The wooden strips run across the walk, separated into sections by
// narrow gravel bands. Leave the two thresholds and the interpretive sign clear.
function forecourt(m:Model){
  const gray=0xb1a490
  m.box(0,-.945,5.667,17.846,1.028,8.443,gray,Skin.paving)
  m.box(0,-1.184,8.229,19.449,1.265,3.33,0x857b67,Skin.granite)
  for(let j=-3;j<=3;j++){
    const x=j*2.756
    m.box(x,.079,8.166,2.626,.048,2.983,j%3?0x8f7359:0x836145)
    m.detail(()=>line(18,2.822,(t,i)=>{
      m.slab(x,.13,t+8.166,2.626,.156,(17*i+j)%5===0?0x987a59:0x86694c)
      m.slab(x,.132,t+8.246,2.626,.011,0x4f3b32)
    }))
  }
  m.at(sign.x,apron,sign.z,-.391,()=>{
    const red=0x834336
    const {label}=readingBoard(m,.882,.585,.911,1.211,.144,.133,red,red)
    m.box(0,.003,0,.363,.046,.292,0x644534)
    label(0,.792,.146,'郭沫若故居','#f0d9ae')
  })
}

function hillside(m:Model){
  const {left,w,steps,last,end,foot,level}=stair
  const x=half+w/2,side=half+w
  m.box(x,-.741,(front+foot)/2,w,lane+.741,front-foot,0xb0a996,Skin.paving)
  m.box(half+.179,lane,(wall+foot)/2,.113,.006,wall-foot,0x4a463a)
  stairs(m,x,lane,foot,w,level-lane,foot-end,steps,false,-.447)
  m.box(x,.203,(end-last)/2+last,w,level-.203,end-last,0x9f9783,Skin.stone)
  m.box((left+half)/2,.227,(last-front)/2,half-left,level-.227,-front-last,0xa09885,Skin.stone)
  for(const u of [half+.078,side+.071]){
    const h=level+.549
    m.quad([u,lane,foot],[u,h,end],[u,h-.26,end],[u,lane-.26,foot],0x8d816d,Skin.stone)
    m.beam([u,lane,foot],[u,h,end],.105,0xb8af9b,5)
  }
  m.box(side+.071,.043,(end+last)/2,.142,level+.566,end-last,brick,Skin.bond)
  m.box((left+side)/2,.677,last-.064,side-left+.284,level-.069,.128,brick,Skin.bond)
  m.box((left+side)/2,level+.597,last-.064,side-left+.312,.075,.187,ivory)
}

export function twelfth(m:Model){
  rooms(m)
  for(const s of sides)m.at(s*centre,0,front,0,()=>gallery(m,s))
  forecourt(m)
  hillside(m)
  eastBank(m)
}

function eastBank(m:Model){
  const {left,right,z,end,top}=bank
  const width=right-left,mid=(left+right)/2,run=z-end,side=half+stair.w
  const tone=0x8b7764
  m.box((side+right)/2,-.727,(front+z)/2,right-side,.727+lane,front-z,0xaaa595,Skin.paving)
  m.box(mid,-.861,(z+end)/2,width,top+.742,run,tone,Skin.rubble)
  m.box(mid,top-.119,(z+end)/2,width+.008,.119,run+.014,0x8b7d6b,Skin.granite)
  m.slab(mid,top+.003,(z+end)/2,width-.212,run-.21,0x897348,Skin.lawn)
  m.detail(()=>{
    m.at(mid,0,z+.011,0,()=>dampBase(m,width,.989,Skin.rubble,tone))
    m.at(right+.012,0,z-1.806,Math.PI/2,()=>dampBase(m,3.612,1.214,Skin.rubble,tone))
    line(16,width-.42,(x,i)=>{
      const u=x+mid,v=z-.253-.11*Math.sin(3.32*i)
      const h=top+.059+.057*Math.cos(i*.715)
      m.ellipsoid(u,h,v,.183,.092,.167,i%3?0x656634:0x768344,6,3,false,Skin.foliage)
    })
    for(const u of [left+.471,left+2.711]){
      for(let i=0;i<7;i++){
        const a=2.417*i,x=u+.278*Math.sin(a),w=z-.436+.293*Math.cos(a)
        const y=top+.35+.241*Math.cos(a)
        m.beam([u,top,z-.436],[x,y,w],.013,0x725638,4)
        m.ellipsoid(x,y,w,.127,.061,.122,i%2?0x688138:0x7b8b43,6,3,false,Skin.foliage)
      }
    }
  })
}
