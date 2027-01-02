import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { shade, type V3 } from './math.ts'
import { facade, line, palm, sides } from './details.ts'
import { badge, stack, vault } from './villaMasonry.ts'
import { verandaRoof } from './villaHip.ts'
import { sashHood } from './villaHoods.ts'
import { soldier } from './upperMasonry.ts'
import { porchPots } from './villaDetails.ts'
import { windowBays, panelLeaf, plinth, soffit, porchPier, type Bay } from './villaBays.ts'
import { half, front, projection, wall, span, edge, pier, lowPier, clear, inset, toe, heel, post, postCentre, postZ,
  first, under, belt, upper, second, high, level, head, fore, west, sign, approach } from './thirteenPlan.ts'

const brick=0x85878a,cream=0xe9e7dd,tile=0x8a4737,roof=9.367
const upperPier=pier+.084
const roofPitch=.512,fascia=9.493
const rear=-3.317,entry=1.076

/** The two windows at street level sit below one tall opening. The
 * side window on the top storey is offset toward the front too. */
function windows(k:number,depth:number){
  const bays:Bay[]=[]
  const paint=0xb8202a
  const pair=(x:number,y:number,w=1.239)=>bays.push({x,y,w,h:1.718,transom:true,sill:y>belt,paint})
  const low=(x:number)=>bays.push({x,y:1.211,w:.946,h:1.145,bars:2,paint})
  if(!k){
    for(const s of sides){
      const x=s*(edge+1.005)
      pair(x,belt,.936)
      pair(x,high,1.002)
    }
    low(-entry)
    bays.push({x:entry,y:level,w:1.137,h:2.292,lights:0})
    for(const y of [first,second]){
      bays.push({x:-entry,y:y+.494,w:1.151,h:1.785,bars:2})
      bays.push({x:entry,y,w:1.156,h:2.304,lights:0})
    }
  }else if(k%2){
    const a=k===3?1:-1,x=depth/2
    for(const s of sides)low(a*(x-2.322+s*.867))
    pair(a*(x-1.971),belt)
    pair(a*(x-1.971),high)
    pair(a*(2.164-x),high,1.069)
    if(k===3)bays.push({x:rear+projection*.5,y:first,w:1.104,h:2.267,lights:0})
    else pair(2.277+projection*.5,belt,1.069)
  }else for(const s of sides){
    pair(s*2.473,belt)
    pair(s*2.473,high)
  }
  return bays
}

function rooms(m:Model){
  const d=wall+front,w=2*half
  m.at(0,0,-projection/2,0,()=>{
    m.box(0,-4.211,0,w,4,d,brick,Skin.bond,1,true)
    facade(m,w,d,(width,k)=>{
      windowBays(m,-width/2,width/2,roof,brick,windows(k,d))
      if(k)plinth(m,-width/2,width/2,.678)
      else{
        plinth(m,-half,entry-.564,.678)
        plinth(m,entry+.564,half,.678)
        panelLeaf(m,entry,level,1.137,2.292)
        for(const y of [first,second])panelLeaf(m,entry,y,1.156,2.304)
      }
      if(k===3){
        panelLeaf(m,rear+projection/2,first,1.104,2.267)
        const pipe=west.corner+projection/2+.108
        m.column(pipe,.43,.12,.061,roof-.512,0xc9c8c4,8)
        m.detail(()=>{
          for(const y of [1.136,3.427,4.886,7.681])
            m.column(pipe,y,.12,.069,.047,0x80796d,8)
          // White conduit turns up beside the rear ground-floor casement.
          const x=d/2-3.189-.273
          m.beam([pipe,1.265,.127],[x,1.625,.13],.023,cream,6)
          m.beam([x,1.625,.13],[x,2.323,.116],.021,cream,6)
        })
      }
      if(k===3||k===0){
        for(const s of sides){
          const l=k===3?west.corner+projection*.5:s<0?-half:edge
          const r=k===3?d/2:s<0?-edge:half
          if(k===0||s>0)m.box((l+r)/2,belt-.137,.013,r-l+.129,.137,.174,cream)
        }
      }else m.box(0,belt-.137,.013,width+.131,.137,.174,cream)
    })
    // The long edge of the west cap runs down the page in the
    // overhead view, parallel to the end wall. The east is in foliage.
    for(const s of sides)m.at(s*4.561,0,-.374,s*Math.PI/2,()=>stack(m,0,11.526,0,brick))
  })
}
/** Raised end wall. The oblique returns and the long narrow attic
 * opening are part of the wall itself. The little tiled roof starts
 * behind it, leaving the stone coping visible from the garden. */
function parapet(m:Model){
  const width=.415,low=head+.214,hi=low+.494
  const shoulder=9.807,apex=11.068,air=.947
  const u=edge-.339,v=edge+.407
  const panel=(x0:number,y0:number,x1:number,y1:number,b:number)=>{
    const l:V3=[x0,b,0],r:V3=[x1,b,0],a:V3=[x1,y1,0],c:V3=[x0,y0,0]
    m.quad(l,r,a,c,brick,Skin.bond)
    m.quad([x1,b,-width],[x0,b,-width],[x0,y0,-width],[x1,y1,-width],brick,Skin.bond)
    m.quad(c,a,[x1,y1,-width],[x0,y0,-width],cream,Skin.stone)
    for(const z of [.025,-width])m.beam([x0,y0,z],[x1,y1,z],.063,cream,6)
  }
  m.box(0,head,-width/2,span,low-head,width,brick,Skin.bond)
  for(const s of sides){
    m.box(s*(air+edge)/2,low,-width/2,edge-air,hi-low,width,brick,Skin.bond)
    const x=edge*s,end=s*v
    const p:V3=[x,head-.126,0],q:V3=[end,hi,0]
    const P:V3=[x,head-.126,-width],Q:V3=[end,hi,-width]
    m.tri(p,q,[x,hi,0],brick,Skin.bond)
    m.tri(Q,P,[x,hi,-width],brick,Skin.bond)
    m.quad(P,Q,q,p,brick,Skin.bond)
    m.quad(q,Q,[end,shoulder,-width],[end,shoulder,0],brick,Skin.bond)
  }
  panel(-v,shoulder,-u,shoulder,hi)
  panel(-u,shoulder,0,apex,hi)
  panel(0,apex,u,shoulder,hi)
  panel(u,shoulder,v,shoulder,hi)
  m.quad([-v,hi,0],[-air,hi,0],[-air,hi,-width],[-v,hi,-width],brick,Skin.bond)
  m.quad([air,hi,0],[v,hi,0],[v,hi,-width],[air,hi,-width],brick,Skin.bond)
  m.quad([-air,hi,0],[air,hi,0],[air,hi,-.756],[-air,hi,-.756],0x302f32,Skin.bond)
  for(const s of sides){
    const x=air*s
    m.quad([x,low,0],[x,low,-.756],[x,hi,-.756],[x,hi,0],0x383336,Skin.bond)
  }
  m.wall(0,low-.011,-.754,2*air+1,hi-low+.037,0x302e2f)
  // The top light has a deep lintel and a single central brick post.
  m.box(0,high,-width/2,.374,head-high,width,brick,Skin.bond)
  // Turn back the cap on the projecting shoulders. The little roof
  // ends on the rear face of the parapet, leaving the air slot open.
  for(const s of sides)m.box(s*(u+v)/2,shoulder-.033,-width/2,v-u+.071,.064,width+.061,cream,Skin.stone)
}

function rails(m:Model,y:number,top:number,third:boolean){
  const side=projection-toe-heel,mid=toe+side/2
  const clear=span-2*pier,centre=.723
  const balustrade=(w:number,n:number)=>{
    const span=w/n
    line(n,w-span,u=>m.box(u,y+.104,-.091,span*.587,top-y-.214,.182,cream))
    m.box(0,y,-.061,w+.059,.117,.264,cream)
  }
  m.box(0,y,-.139,centre,top-y,.207,cream)
  for(const s of sides){
    m.at(s*(centre+clear)*.25,0,0,0,()=>balustrade((clear-centre)*.5,6))
    m.at(s*edge,0,-mid,s*Math.PI/2,()=>{
      balustrade(side,5)
      m.box(-s*(mid-projection*.5),top-.126,-.062,projection+.096,.126,.252,cream)
    })
  }
  m.box(0,top-.131,-.046,span+.129,.131,.226,cream)
  if(third){
    m.box(0,y,-.051,span+.129,.127,.217,cream)
    badge(m,0,top-.452,-.032,13)
  }else porchPots(m,span,belt,3)
}

function portico(m:Model){
  const side=projection-toe-heel,mid=toe+side/2
  m.at(inset,0,0,0,()=>vault(m,clear,toe,brick,cream,false,under,1.551,2.681))
  m.at(-2.074,2.322,0,0,()=>plaque(m))
  for(const s of sides){
    const x=s*(edge-pier/2),v=-projection+heel/2
    m.at(s*edge,0,-mid,s*Math.PI/2,()=>vault(m,side,pier,brick,cream,false,under,1.804,2.597))
    const w=lowPier(s),a=s*(edge-w/2)
    m.box(a,-.276,-toe/2,w+.035,.953,toe+.034,0xb3aea4,Skin.ashlar)
    porchPier(m,a,-toe/2,w,toe,.676,under,brick)
    porchPier(m,x,-toe/2,pier,toe,under+.061,second,brick)
    porchPier(m,s*(edge-upperPier*.5),-toe/2,upperPier,toe,second,head,brick)
    m.box(x,-.165,v,pier+.051,.847,heel+.053,0xb4afa8,Skin.ashlar)
    porchPier(m,x,v,pier,heel,.682,head,brick)
    m.box(x,head,-projection/2,pier,fascia-head,projection,brick,Skin.bond)
    m.at(s*edge,0,-mid,s*Math.PI/2,()=>{
      m.box(0,head,-pier/2,side,fascia-head,pier,brick,Skin.bond)
      soldier(m,0,head,side,.197,.008,0x858080)
    })
  }
  soffit(m,under,span,projection,first-under)
  soffit(m,upper,span,projection,second-upper)
  m.wall(0,upper,.011,span,second-upper,brick,Skin.bond)
  soldier(m,0,upper,span-2*pier,.236,.018,0x89817b)
  m.at(0,0,-.413,0,()=>soffit(m,head,span-2*pier,projection-.413,.145))
  rails(m,first-.035,belt,false)
  rails(m,second,high,true)
  parapet(m)
  m.box(0,.052,-projection/2,span,level-.052,projection,0xb2a99c,Skin.paving)
  m.box(inset,.08,.153,clear+.019,.124,.312,0xc1b8a9,Skin.stone)

}

function uphillDoor(m:Model){
  const {side,corner,back,end,steps,low}=west
  const w=-half-side,u=side+w/2,d=(back-end)/steps
  m.box(u,-.163,(corner+back)/2,w,first+.163,corner-back,brick,Skin.bond)
  m.box(u,first-.113,(corner+back)/2,w+.068,.113,corner-back+.084,cream)
  for(let i=0;i<steps;i++){
    const z=back-d*(i+.5),top=first-i*(first-low)/steps
    m.box(u,1.127,z,w,top-1.187,d,brick,Skin.bond)
    m.box(u,top-.074,z,w,.074,d+.016,0xb5ae9c,Skin.paving)
    m.box(side+.076,top-.288,z,.172,.841,d,brick,Skin.bond)
    m.box(side+.076,top+.553,z,.202,.077,d,cream)
  }
  const rail=(len:number)=>{
    m.box(0,first+.037,0,len,.785,.133,cream)
    m.box(0,belt-.107,0,len+.077,.132,.225,0xb9b7b2,Skin.stone)
    const n=Math.round(len/.354)
    m.detail(()=>line(n,len-.157,x=>m.box(x,first-.066,0,.102,belt-first,.247,0xcacbc6)))
  }
  m.at(u,0,corner-.084,0,()=>rail(w))
  m.at(side+.071,0,(corner+back)/2,-Math.PI/2,()=>rail(corner-back))
  m.box(u-.041,high-.146,(corner+back)/2,w+.119,.159,corner-back+.217,cream)
  for(const z of [back+.128,corner-.127])
    m.box(side+.127,belt,z,.244,high-belt-.144,.257,brick,Skin.bond)
}

function yard(m:Model){
  m.box(0,-.582,(fore.far+fore.near)/2,fore.half*2,.663,fore.far-fore.near,0xb5ab9c,Skin.paving,.72,true)
  for(const s of sides){
    const x=postCentre*s
    m.box(x,.028,postZ,post+.056,.642,post+.041,0xa5a097,Skin.ashlar)
    m.box(x,.669,postZ,post,2.142,post,brick,Skin.bond)
    m.box(x,2.761,postZ,post+.117,.115,post+.117,cream)
    m.at(x,2.874,postZ,0,()=>{
      const a=(post+.117)/2,r=.142
      for(let n=0;n<4;n++)m.at(0,0,0,n*Math.PI/2,()=>{
        m.quad([-a,0,a],[a,0,a],[r,.109,r],[-r,.109,r],0xd7d5cc,Skin.stone)
      })
      m.slab(0,.108,0,2*r,2*r,cream)
    })
  }
  m.at(sign.x,.081,sign.z,-.817,()=>{
    readingBoard(m,.688,.376,.846,1.074,.157,.144,0x6a3c2d,0x96333c)
    m.detail(()=>line(5,.255,z=>{
      const y=.971-.606*z
      m.beam([-.267,y,z],[.261,y,z],.006,0xcfa98e,4)
    }))
  })
  palm(m,approach.x,approach.z,6.961,.148)
}

export function thirteenth(m:Model){
  rooms(m)
  verandaRoof(m,{cx:0,front,wall,half,span},brick,tile,{
    base:fascia,eave:fascia,peak:10.861,edge:.72,rake:.163,overhang:-.413,pitch:roofPitch,
  })
  // A pair of small curved covers is just visible on the far pitch
  // of the scale model. The sash layout follows neighbouring No. 12.
  for(const s of sides)m.at(s*1.47,fascia+1.186*roofPitch,-front-.72+1.186,Math.PI,
    ()=>sashHood(m,1.142,.592,roofPitch,0x6a3228))
  m.at(0,0,front,0,()=>portico(m))
  uphillDoor(m)
  yard(m)
}

// In the southeast photograph the west jamb carries a weathered bronze
// plate. Two small devices are visible above the indistinct inscription.
function plaque(m:Model){
  m.box(0,-.247,.037,.841,.494,.076,0x665331,Skin.patina)
  m.detail(()=>{
    const gold=0xc3a968
    for(const s of sides){
      m.wall(0,s*.218,.081,.794,.009,gold)
      m.wall(s*.394,-.215,.081,.009,.438,gold)
      for(const t of sides)m.ellipsoid(s*.368,.196*t,.088,.014,.014,.011,0x7f6d47,5,3)
      const x=s*.124
      m.ellipsoid(x,.096,.088,.081,.072,.012,s<0?0x272749:0x426277,12,6)
      m.wall(x,.069,.103,.091,.04,0x9aabb0,Skin.grille,4,1)
    }
    line(3,.087,(y,i)=>m.wall(0,y-.094,.083,i===2?.617:.427,.017,
      shade(gold,1-.081*i),Skin.grille,i===2?13:10,1))
  })
}
