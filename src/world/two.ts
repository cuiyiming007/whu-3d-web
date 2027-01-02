import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { type V3, random, shade } from './math.ts'
import { dampBase, gable } from './villaMasonry.ts'
import { bowRail, ochre } from './villaJoinery.ts'
import { villaOpenings, type Light } from './villaOpenings.ts'
import { front, half, outer, side, inset, inner, post, bay,
  first, gate, sill, small, porchWidth } from './twoPlan.ts'
import { cantedBay } from './twoBay.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'
import { grounds2 } from './twoGround.ts'

const brick=0x9e988b,tile=0xba6249,wood=0x6f3025,foot=0x9b998b
const low=1.729,high=4.637,opening=1.487
const main=6.829,ridge=10.076,eave=6.612,peak=9.147
const plate=2.313,slope=(ridge-main)/front
const win=(x:number,y:number,count=2,open=0):Light=>({
  x,y,w:count===2?.986:.509,h:opening,leaves:count,opening:open,surround:true,
})
const door=(x:number,y:number,w=1.162,h=2.213,handle=false):Light=>({x,y,w,h,leaves:0,handle})

/** Each bay has a hipped canopy on three sides. Behind it the wall
 * continues up to the window in the main slope, with a low shed hood. */
function bayAndDormer(m:Model,s:number){
  m.at(bay*s,0,front,0,()=>cantedBay(m,brick,tile,foot,{...win(0,low),crossbars:true}))
  const x=3.093*s,z=front-1.183,y=main+(front-z)*slope
  m.at(x,y,z,0,()=>{
    const w=1.49,g=.819,end=1.557
    m.box(0,-.061,-.074,w,g+.074,.174,wood)
    m.wall(0,0,.018,w-.247,g-.062,0x455467,Skin.glass,2,1)
    m.box(0,0,.039,.062,g,.046,wood)
    for(const u of sides){
      const x=u*w*.5
      m.tri([x,-.06,0],[x,g,0],[x,g+.307,-end],wood)
      m.box(x,.004,.042,.112,g,.079,wood)
      m.beam([u*.899,g,-.026],[u*.899,g+.368,-end],.077,wood,4)
    }
    const t=.305/(.175+end)
    pressedPitch(m,0,t,g+.086+.175*t,[[-.913,.175],[.913,.175],[.913,-end],[-.913,-end]],g+.086,tile,wood)
    m.at(0,g+.086,.175,0,()=>pressedEave(m,1.826,t,tile))
    m.box(0,g-.019,.178,1.856,.118,.112,wood)
    m.box(0,-.061,.021,w+.186,.07,.163,0xc2b29d)
  })
}

// North slope. The longer eastern hood reaches almost to the eaves.
// The west end is obscured by foliage below the first few courses.
function northRoof(m:Model){
  const barge=0xb59280
  for(const [x,start,end,low] of [[5.279,.833,4.131,7.636],[3.096,.413,2.973,8.568],[-3.096,.413,2.973,8.568]]){
    m.at(x,0,0,Math.PI,()=>{
      const b=end-.171,a=.849,w=.709
      const top=ridge-start*slope+.078,t=(top-low)/(end-start)
      const head=low+.171*t-.133,foot=ridge-b*slope
      const h=head-foot
      m.box(0,foot-.064,b-.061,2*w,h+.066,.138,wood)
      m.wall(0,foot+.036,b+.012,2*w-.168,h-.097,0x485461,Skin.glass,2,1)
      m.box(0,foot-.018,b+.056,2*w+.073,.071,.132,barge)
      m.box(0,foot+.019,b+.028,.058,h-.019,.047,wood)
      for(const s of sides){
        m.tri([s*w,foot-.053,b],[s*w,head,b],[s*w,top-.071,start],wood)
        m.box(s*(w-.041),foot+.029,b+.041,.091,h-.042,.071,wood)
        m.beam([s*a,low-.059,end],[s*a,top-.059,start],.128,barge,4)
        m.detail(()=>m.beam([s*(a-.031),low+.021,end],[s*(a-.031),top+.021,start],.052,0xd2b3a1,6))
      }
      pressedPitch(m,0,t,low+t*end,[[-a,end],[a,end],[a,start],[-a,start]],low,tile,wood)
      m.box(0,low-.143,end,2*a+.121,.122,.087,barge)
      m.at(0,low,end,0,()=>pressedEave(m,2*a,t,tile))
    })
  }
  // A single line of pale pots on the rear pitch of the east wing.
  const x=8.287,z=-2.746,t=(peak-eave)*2/(inner-side),y=peak+t*(z-(inner+side)/2)
  m.at(x,y,z,Math.PI,()=>{
    m.box(0,-.498,0,.953,1.261,.637,brick,Skin.bond)
    m.box(0,.724,0,1.01,.094,.683,0x817265)
    m.box(0,.817,0,1.093,.103,.749,0xb7aea0,Skin.render)
    line(3,.653,u=>{
      m.column(u,.917,0,.103,.391,0xded6c8,10,.092)
      m.column(u,1.301,0,.111,.061,0xc7beb0,10)
      m.column(u,1.36,0,.073,.009,0x3b3330,10)
    })
    const b=.466,v=.049-b*t,u=.049+b*t
    m.quad([-.596,v,b],[.596,v,b],[.596,u,-b],[-.596,u,-b],0xa09487,Skin.metal)
  })
}

function central(m:Model){
  const bays:Light[]=[]
  for(const s of sides){
    bays.push(win(s*bay,high,2,s<0?-1:0))
    for(const x of [.942,5.482]){
      bays.push(win(s*x,low,1,x<1&&s<0?-1:0),win(s*x,high,1,x<1&&s<0?1:0))
    }
  }
  m.at(0,0,front,0,()=>{
    villaOpenings(m,-half,half,main,brick,bays)
    m.box(0,-.514,0,2*half+.041,.514+sill,.113,foot,Skin.ashlar)
    m.ellipsoid(0,4.699,.049,.338,.338,.04,0x65445a,26,5)
    m.label(-.075,4.702,.099,.274,.402,'2','#fff6df','transparent')
    m.label(.162,4.645,.099,.143,.172,'栋','#fff6df','transparent')
  })
  m.at(0,0,-front,Math.PI,()=>{
    const openings:Light[]=[]
    for(const s of sides)for(const t of [1.653,4.56])for(const y of [low,high])openings.push(win(s*t,y))
    villaOpenings(m,-half,half,main,brick,openings)
  })
  for(const s of sides){
    m.at(s*half,0,0,s*Math.PI/2,()=>{
      villaOpenings(m,-front,front,main,brick,
        [door(s*(1.127-front),sill,1.209,2.291),door(s*(1.127-front),first,1.184)])
    })
    bayAndDormer(m,s)
  }
  m.box(0,-2.94,0,half*2,2.816,2*front,brick,Skin.bond)
  m.at(0,0,0,Math.PI/2,()=>gable(m,2*front,half*2,main,ridge-main,tile,0xad8664,.444,Skin.washed,true))
  northRoof(m)
  m.at(-.044,0,.084,0,()=>{
    const top=11.451
    m.box(0,9.424,0,.864,top-9.424,.642,brick,Skin.bond)
    m.box(0,top-.279,0,.963,.081,.722,0x855b43)
    m.box(0,top-.198,0,.955,.147,.736,0xa09b8b,Skin.bond)
    m.box(0,top-.051,0,1.006,.093,.785,0xb9ad99)
    for(const s of sides){
      m.box(.191*s,top+.042,0,.229,.417,.249,0xccc0ad,Skin.render)
      m.slab(.191*s,top+.461,0,.161,.172,0x3a332e)
      m.at(0,0,0,s<0?Math.PI:0,()=>{
        const y=(z:number)=>ridge+.052-(z+s*.084)*slope
        m.quad([-.602,y(.552),.552],[.602,y(.552),.552],[.602,y(.31),.31],[-.602,y(.31),.31],0xb2aca2,Skin.metal)
      })
    }
  })
}

/** The pebble-dash panels framed by vertical ochre battens are visible
 * at both ends above the tall pair of casements. */
function endGable(m:Model,w:number,s:number){
  const a=w/2,h=peak-eave
  const k=m.index()
  for(const [x,y] of [[-a,eave],[a,eave],[0,peak]])
    m.vertex([x,y,.012],[0,0,1],0x998266,Skin.pebbleDash,x,y)
  m.face(k,k+1,k+2)
  m.box(0,eave-.081,.037,w,.182,.151,ochre)
  const slope=h/a
  line(5,w*.637,u=>m.box(u,eave,.066,.179,h-slope*Math.abs(u),.086,ochre,Skin.render))
  for(const k of sides)m.beam([k*a,eave,.062],[0,peak,.062],.056,ochre,4)
  const x=s*(2.537-a)
  m.detail(()=>{
    const u=x+s*.588
    m.column(u,.178,.078,.018,4.657,0xb7b69e,5)
    for(const y of [2.031,4.829]){
      m.beam([u,y,.074],[u-s*.063,y+.057,.091],.021,0xb1a192,5)
      m.beam([u-s*.063,y+.057,.091],[u-s*.168,y,.089],.018,0xb1a192,5)
      m.beam([u-s*.168,y,.089],[u-s*.15,y-.191,.074],.018,0xb1a192,5)
    }
    m.wall(x,.262,.089,.257,.141,0x473f36,Skin.grille,6,1)
  })
  if(s<0){
    const x=a-.501
    m.box(x,plate-.297,.033,.718,.594,.066,0xaa936a,Skin.metal)
    m.label(x,plate-.024,.074,.622,.151,'国际法研究所','#201c17','transparent')
    m.label(x,plate+.163,.074,.491,.065,'武汉大学','#8b392b','transparent')
    m.wall(x,plate-.131,.073,.573,.012,0x624c3b)
  }
}

function lattice(m:Model,left:number,right:number){
  const w=right-left,height=.738,n=Math.round(w/.349),pitch=w/n
  m.at((left+right)/2,sill,front-.072,0,()=>{
    m.box(0,height,0,w,.114,.165,ochre)
    for(const a of sides)m.box(a*w/2,0,0,.133,height,.143,ochre)
    // Two rows cross at their midpoints and leave open diamonds.
    const p=(i:number,j:number):V3=>[i*pitch-w/2,j*height/2,0]
    for(let i=0;i<n;i++)for(const j of [0,1])for(const s of [0,1])
      m.beam(p(i+s,j),p(i+1-s,j+1),.061,0xe9e6da,4)
  })
}

function deck(m:Model,s:number){
  const x=s*(outer+half)/2,w=porchWidth
  m.box(x,-.811,front-inset/2,w,sill+.811,inset,foot,Skin.ashlar)
  m.box(x,first-.331,front-inset/2,w,.331,inset,ochre)
  m.box(x,first-.344,front-inset/2,w-.439,.018,inset-.288,0xebe6db,Skin.render)
  m.column(x,first-.412,front-inset/2,.195,.074,0xcec5ac)
  m.column(x,first-.426,front-inset/2,.173,.017,0xfff6e3)
  m.box(x,first-.082,front-.088,w+.128,.083,.316,0x644b40)
  const u=s*(outer-post/2)
  m.box(u,sill,front-post/2,post,first+1.177-sill,post,ochre,Skin.render)
  if(s>0){
    lattice(m,half+gate,outer-post)
    m.box(outer-.116,sill,front-inset/2,.232,.722,inset,brick,Skin.bond)
    m.box(outer-.117,sill+.711,front-inset/2,.244,.115,inset,ochre)
    m.detail(()=>{
      m.at(outer+.006,0,front-inset/2,Math.PI/2,()=>dampBase(m,inset,sill,Skin.ashlar,foot))
      m.at(outer+.007,sill,front-(inset+post)/2,Math.PI/2,()=>dampBase(m,inset-post,.688,Skin.bond,brick))
      m.at(outer-1.072,0,front+.007,0,()=>dampBase(m,2.131,sill,Skin.ashlar,foot))
    })
  }else lattice(m,-outer+post,-half+.035)
  m.at(x-s*post/2,0,front-.111,0,()=>bowRail(m,w-post,first,ochre,1.074))
  m.at(u,0,inner+(inset-post)/2,s*Math.PI/2,()=>bowRail(m,inset-post,first,ochre,1.074))
  m.detail(()=>{
    const rng=random(s>0?2589:889)
    const pot=(x:number,z:number,i:number)=>{
      const c=[0xb17558,0xebe0cb,0x567571,0xdfc59b][i%4],h=first+1.072
      const k=.093+rng()*.058,base=h+.116+rng()*.096
      m.column(x,h,z,k*.715,base-h,c,9,k)
      m.column(x,base-.033,z,k+.008,.033,c,9)
      m.slab(x,base+.003,z,k*1.17,k*1.17,0x574236)
      const spread=.416*rng()+.026
      for(let j=0;j<4;j++){
        const t=j*2.399+i,a=x+Math.cos(t)*k,b=z+Math.sin(t)*k
        const y=base+spread*(.47+rng()*.629),bloom=rng()
        m.beam([x,base,z],[a,y,b],.007,0x677344,4)
        for(const v of sides){
          const d=.13*v,u=(x+a)*.5,q=(b+z)*.5,g=(base+y)*.5
          m.quad([u,g,q],[u+.04,g+.018,q-d*.56],[u-d*.33,g+.063,q-d],
            [u-.051,g+.036,q-d*.49],shade(0x648343,.671+rng()*.615),Skin.foliage)
        }
        if(bloom>.618)m.ellipsoid(a,y,b,.061,.067,.059,bloom>.835?0xca403a:0xe27c60,5,3)
      }
    }
    line(10,w-post-.386,(j,i)=>pot(x-s*post/2+j+.082*rng()-.041,front-.126,i))
    line(5,inset-post-.351,(j,i)=>pot(u,inner+(inset-post)/2+j,i+2))
  })
}

function section(m:Model,s:number){
  const d=inner-side,x=s*(outer+half)/2,w=porchWidth
  m.at(x,0,(inner+side)/2,0,()=>{
    m.box(0,-2.919,0,w,2.871,d,brick,Skin.bond)
    m.box(0,.019,0,w+.112,sill-.017,d+.103,foot,Skin.ashlar)
    m.at(0,0,0,Math.PI/2,()=>gable(m,d,w,eave,peak-eave,tile,brick,.368,Skin.bond,true))
    m.at(0,0,d/2,0,()=>{
      villaOpenings(m,-w/2,w/2,eave,brick,[win(s*(w/2-1.943),low),door(0,first,1.183,2.158,true)])
      if(s<0)return
      m.box(.724,2.177,.029,.315,.45,.036,0x822726)
      m.wall(.724,2.201,.06,.302,.316,0xebe6dc)
      m.detail(()=>line(4,.195,u=>m.wall(.724,2.341+u,.064,.202,.013,0x605349)))
    })
    m.at(s*w/2,0,0,s*Math.PI/2,()=>{
      const u=s*(2.537-d/2)
      villaOpenings(m,-d/2,d/2,eave,brick,[win(u,low,2,s<0?-1:0),win(u,high,2,s<0?2:0)])
      endGable(m,d,s)
      m.detail(()=>m.at(s*1.831,sill,.008,0,()=>dampBase(m,1.36,.541,Skin.bond,brick)))
    })
    m.at(0,0,-d/2,Math.PI,()=>villaOpenings(m,-w/2,w/2,eave,brick,[win(.184,low),win(.184,high)]))
  })
  deck(m,s)
}

function annex(m:Model,s:number){
  const {w,d,front:z,porch}=small,x=s*(outer+w/2),h=5.466
  m.at(x,0,z-d/2,0,()=>{
    m.box(0,-.96,porch/2,w,1.547,d+porch,foot,Skin.ashlar)
    facade(m,w,d,(length,k)=>{
      const bays:Light[]=k===0?[door(0,sill,1.078,2.053,s<0),
        {x:0,y:3.976,w:.978,h:.922,bars:1,transom:0}]:[]
      if(k===(s>0?1:3))bays.push({x:.012,y:1.685,w:.765,h:1.164,bars:1})
      villaOpenings(m,-length/2,length/2,h,brick,bays)
    })
    // Short lean-to with the raised end against the house.
    m.at(0,0,0,s*Math.PI/2,()=>{
      const t=d/2+.347,v=w/2+.321
      m.box(0,h-.133,0,2*t,.127,2*v,wood)
      const slope=.307/v
      pressedPitch(m,0,slope,h+.307,[[-t,v],[t,v],[t,-v],[-t,-v]],h,tile,wood)
      m.at(0,h,v,0,()=>pressedEave(m,2*t,slope,tile))
      for(const k of sides){
        m.tri([k*t,h,v],[k*t,h,-v],[k*t,h+.614,-v],wood)
        m.beam([k*t,h,v],[k*t,h+.614,-v],.074,wood,4)
      }
      m.box(0,h-.081,-v,2*t,.684,.061,0x785541,Skin.sheet)
    })
  })
}

export function secondHouse(m:Model){
  central(m)
  for(const s of sides){
    section(m,s)
    annex(m,s)
  }
  grounds2(m)
}
