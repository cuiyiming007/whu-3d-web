import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { badge, vault } from './villaMasonry.ts'
import { balusters, porchPier } from './villaBays.ts'
import { pairedWall, type Pair } from './pairedJoinery.ts'
import { academyScrolls, academySign } from './sixSign.ts'
import { pairedGardens } from './pairedGardens.ts'
import { pairedRoof } from './pairedRoof.ts'
import { half, width, front, projection, wall, depth, span, centre, pier, outer, inner, inset,
  opening, toe, heel, sideOpening, threshold, base, deck, belt, upper, cap, eave,
  apron, lane, step, lip, garden, turn, east, eastLevel, eastTop, narrowStep } from './pairedPlan.ts'

const white=0xe9e5db,low=2.889,high=upper-.19,lintel=eave-.576

function gallery(m:Model,p:Pair,s:number){
  const {brick,trim,no}=p
  const mid=toe+sideOpening/2
  m.box(0,-.19,-projection/2,span,threshold+.19,projection,0xa39a8d,Skin.stone)
  m.quad([span/2-.044,threshold+.006,-projection+.028],[-span/2+.044,threshold+.006,-projection+.028],
    [-span/2+.044,threshold+.006,-.028],[span/2-.044,threshold+.006,-.028],0xc3bdb3,Skin.paving,span,projection,.664)
  if(no===4){
    const t=narrowStep
    m.box(s*(t.x-centre),apron,t.lip/2,t.width,step-apron,t.lip,0xbbb4a9,Skin.granite)
    m.box(s*(span+east.lip)/2,apron,-mid,east.lip,step-apron,sideOpening,0xc6c0b3,Skin.granite)
  }else m.box(s*inset,apron,lip/2,opening,step-apron,lip,0xbcb4a8,Skin.granite)
  function post(x:number,z:number,w:number,d:number,top:number){
    m.box(x,-.244,z,w+.026,base+.244,d+.026,0xaba69e,Skin.stone)
    porchPier(m,x,z,w,d,base,top,brick)
    m.detail(()=>m.at(x,0,z,0,()=>facade(m,w+.032,d+.032,l=>{
      const n=Math.max(1,Math.round(l/.832))
      line(n,l-l/n,u=>{
        for(let j=0;j<2;j++)m.wall(u,.093+j*.368,.001,l/n-.009,.362,j?0xc5bfb4:0xb9b2a9,Skin.render)
      })
    })))
  }
  for(const t of sides){
    const w=t===s?outer:inner,v=t===s?pier:.224
    post(t*(span-w)/2,-toe/2,w,toe,deck)
    post(t*(span-v)/2,-projection+heel/2,v,heel,deck)
    for(const [y,h] of [[deck,high],[upper,lintel]]){
      porchPier(m,t*(span-pier)/2,-toe/2,pier,toe,y,h,brick)
      porchPier(m,t*(span-v)/2,-projection+heel/2,v,heel,y,h,brick)
    }
    m.at(t*span/2,0,-mid,t*Math.PI/2,()=>{
      vault(m,sideOpening,v,brick,trim,false,deck,1.842,2.445,no===4?trim:white,.16)
    })
  }
  m.at(s*inset,0,0,0,()=>vault(m,opening,toe,brick,trim,false,deck,1.499,2.439,no===4?trim:white,.16))
  m.box(0,low,-projection/2,span-.038,deck-low,projection-.064,white)
  m.box(0,high,-projection/2,span+.127,upper-high,projection+.13,trim)
  m.box(0,high-.006,-projection/2,span-.118,.012,projection-.113,white)
  m.box(0,lintel,-projection/2,span,eave-lintel,projection,brick,Skin.bond)
  m.slab(0,lintel-.009,-projection/2,span,projection,white)
  if(no===4){
    for(const y of [high,lintel])m.box(0,y-.026,-toe/2,span-2*pier,.027,toe,0xb29878,Skin.render)
  }
  // The upper balcony has one more upright. Both short returns have six.
  for(const [y,top,n] of [[deck,belt,12],[upper,cap,13]]){
    balusters(m,span-2*pier,span,y,top-y,n,trim)
    for(const t of sides)m.at(t*span/2,0,-mid,t*Math.PI/2,()=>{
      balusters(m,sideOpening,projection,y,top-y,6,trim,t*(projection/2-mid))
    })
  }
  m.detail(()=>{
    for(const y of [low,high,lintel]){
      if(no===4||no===6){
        // Both the trim and the diffuser are visible from below the gallery.
        for(const [drop,r,h,top,color] of [[.031,.138,.032,.138,0x898071],[.054,.107,.026,.121,0xe8e3d6]]){
          m.column(0,y-drop,-1.352,r,h,color,16,top)
          m.cap(Array.from({length:16},(_,i)=>{
            const a=(.5-i)*Math.PI/8
            return [r*Math.sin(a),y-drop,-1.352+r*Math.cos(a)]
          }),color)
        }
      }else{
        m.box(0,y-.034,-1.13,.354,.035,.203,0x917f69)
        m.box(0,y-.046,-1.13,.317,.012,.162,0xe4dbc6)
      }
    }
  })
  if(no===6)academyScrolls(m,s)
  if(no===4&&s<0){
    m.box(span/2-.451,1.876,.049,.516,.61,.089,0x827e43,Skin.metal)
    m.detail(()=>m.wall(span/2-.451,1.977,.096,.34,.384,0x706c38,Skin.grille,5,7))
  }
}

function eastStair(m:Model){
  const u=(half+east.side)/2,w=east.side-half
  // The court paving ends at x = half + .432. Leave its top intact.
  m.box(u+.216,-.731,(wall+front)/2,w-.432,apron+.731,front-wall,0xaaa390,Skin.paving)
  m.box(u,-.731,(wall+east.foot)/2,w,apron+.731,wall-east.foot,0xaaa390,Skin.paving)
  for(let j=1;j<=east.count;j++){
    const y=eastLevel(j),z=east.foot-(j-.5)*east.tread
    m.box(u,-.421,z,w,y+.421,east.tread,0xafa99f,Skin.granite)
    m.detail(()=>m.box(u,y-.028,z+east.tread/2+.003,w,.025,.011,0xbdb7ac))
  }
  m.box(u,.807,(eastTop-front)/2,w,lane-.807,front+eastTop,0xb5ac99,Skin.paving)
}

function yard(m:Model,no:number){
  if(no===4)eastStair(m)
  const edge=garden(no),d=edge-wall
  if(no!==9)m.box(0,-.883,wall+d/2,width+.864,apron+.883,d,0xaaa390,Skin.paving,.776,true)
  else for(let j=1;j<turn.length;j++){
    const l=turn[j-1],r=turn[j],a=garden(no,l),b=garden(no,r)
    const start=m.index()
    for(const [x,z] of [[l,a],[r,b],[r,wall],[l,wall]])
      m.vertex([x,apron,z],[0,1,0],0xaaa390,Skin.paving,x,z)
    m.face(start,start+1,start+2)
    m.face(start,start+2,start+3)
    m.quad([l,-.906,a],[r,-.906,b],[r,apron,b],[l,apron,a],0x988f7c,Skin.stone)
    if(j===1||j===turn.length-1){
      const x=j===1?l:r,z=j===1?a:b
      m.quad([x,-.936,z],[x,-.936,wall],[x,apron,wall],[x,apron,z],0x978c79,Skin.stone)
    }
  }
  m.box(0,.933,-front-1.1825,2*(half+1.531),lane-.933,2.365,0xb5ac99,Skin.paving)
  m.detail(()=>{
    // Thin dark drain at the toe of the wall and beneath the arcade.
    for(const s of sides)m.box(s*(half+2.349)/2,lane,-front-.157,half-2.349,.007,.123,0x6d6755,Skin.grille)
  })
}

export function pairedHouse(m:Model,no:number){
  const p:Pair={
    no, brick:no===6?0x878788:no===4?0xa5a49d:no===5?0x92908b:no===7?0x888989:0x908e85,
    trim:no===6?0xe4e2d8:no===7?0xc7a478:0xceb28c,
    tile:no===6?0x814638:no===9?0x914a32:0x944f39,
    paint:no===6?0x63302a:no===4?0x763129:0x88382a,
  }
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-3.434,0,width,3.171,depth,0x928c81,Skin.stone)
    facade(m,width,depth,(w,k)=>pairedWall(m,p,w,k))
  })
  pairedRoof(m,p)
  m.at(0,0,wall,0,()=>{
    if(no===6)academySign(m)
    else badge(m,0,5.231,.011,no)
  })
  for(const s of sides)m.at(s*centre,0,front,0,()=>gallery(m,p,s))
  yard(m,no)
  pairedGardens(m,no)
}
