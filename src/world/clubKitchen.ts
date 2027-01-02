import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { casements, cement, highlight, limestone, weathered } from './heritage.ts'
import { crest, glaze, tiledSlope } from './heritageRoof.ts'
import { panel, moulding } from './stoneRelief.ts'
import { clubBody, courtLevel, landing, westBridge } from './clubPlan.ts'
import { brick, squarePanes } from './clubWindows.ts'
import { clubPier, clubRail } from './clubBridge.ts'

const {upper,wing:east,inset:project,gate,exit}=westBridge
const plaster=0xe5dccc,red=0x89342a,iron=0x413c39
const west=east-8.22,parapet=west-8.01,back=-82.36,side=11.208
const mid=(west+east)/2,depth=(east-west)/2
const steps=[0,.11,.26,.46,.72,1]

// Above the red boards the double door has two short glazed lights.
// The adjoining single windows have three horizontal bars close
// together, between the two narrower panels at the head and sill.
function serviceOpening(m:Model,w:number,h:number,door:boolean){
  const rim=0x582624,light=0x672e2b
  m.wall(0,0,.012,w,h,rim)
  const n=door?2:1,pitch=(w-.079)/n
  line(n,pitch*(n-1),x=>{
    const a=door?1.779:.067,b=h-.099,g=pitch-.126
    m.box(x,.033,.041,pitch-.014,h-.064,.051,red,Skin.lacquer)
    m.wall(x,a,.079,g,b-a,0x414344,Skin.glass,1,1,.873)
    m.detail(()=>{
      for(const s of sides){
        m.box(x+s*(g+.052)*.5,a-.041,.095,.051,b-a+.087,.039,light)
        m.box(x+s*(g*.397),a,.105,.023,b-a,.038,rim)
      }
      const bars=door?[.199,.752]:[.059,.143,.431,.532,.633,.927]
      for(const t of bars)m.box(x,a+(b-a)*t-.017,.106,g+.042,.031,.037,light)
      if(door){
        m.box(x,.161,.077,g,1.506,.032,rim,Skin.lacquer)
        line(8,(g-.026)*7/8,u=>m.box(x+u,.193,.095,(g-.026)/8-.008,1.449,.045,red,Skin.lacquer))
        for(const t of [.086,1.653])m.box(x,t,.081,pitch-.034,.103,.067,light)
      }
    })
  })
}

// Behind the projecting floor the lower brickwork returns into each
// opening. A plain glass rectangle is especially visible from the gate.
function serviceWall(m:Model){
  const d=depth-project,h=upper-.318
  const wall=(l:number,r:number,y:number,top:number)=>
    m.box((l+r)*.5,y,d-.122,r-l,top-y,.244,brick,Skin.limeBrick)
  let end=-side
  // The downstairs door is about three quarters of a metre south
  // of the bridge. Only three windows fit before the south passage.
  for(const u of [-7.427,-5.389,-3.351,0,3.351,5.389,7.427,9.465]){
    const x=u-.766
    const door=u===0,w=door?1.988:1.024,sill=door?.016:.921,height=door?2.745:1.711
    const left=x-w*.5,right=x+w*.5
    wall(end,left,-.312,h)
    wall(left,right,-.312,sill)
    wall(left,right,sill+height,h)
    m.at(x,sill,d-.275,0,()=>serviceOpening(m,w,height,door))
    if(!door){
      m.box(x,sill-.048,d-.047,w+.129,.061,.223,cement,Skin.granite)
      m.box(x,.009,d+.011,w+.288,.249,.038,cement,Skin.ashlar)
    }
    m.box(x,sill+height,d+.016,w+.387,.251,.093,0xa19077,Skin.render)
    m.detail(()=>m.box(x,sill+height-.017,d+.025,w+.416,.036,.112,0xab9a81))
    end=right
  }
  wall(end,side,-.312,h)
  for(const t of sides){
    m.box(t*6.19,upper-.493,d+project*.5,.211,.254,project,limestone)
    m.box(t*6.124,0,d+.016,10.14,.269,.138,cement,Skin.ashlar)
  }
  m.box(0,upper-.411,d+project*.5,22.434,.13,project,highlight,Skin.render)
  m.detail(()=>{
    for(const x of [-9.07,-6.145,-3.34,3.326,6.161,9.22])
      m.box(x,upper-.546,d+project*.5,.138,.141,project,plaster,Skin.render)
  })
  m.detail(()=>line(7,18.4,x=>m.box(x,upper-.481,d+project*.63,.363,.073,.354,0xfff6d9)))
}

// A transverse brick wing has an open upper lobby on axis. The wall
// underneath is recessed behind the landing, widening the service court.
function crossWing(m:Model){
  const h=7.146
  m.box(mid-(project+.238)*.5,-.312,0,2*depth-project-.238,upper+.274,side*2,brick,Skin.limeBrick)
  m.box(mid,upper-.292,0,2*depth,.292,side*2,limestone,Skin.render)
  m.box(mid,upper,0,3.832,3.734,side*2-.109,brick,Skin.limeBrick)
  for(const s of sides) {
    m.box(mid,upper,6.321*s,depth*2,h-upper,9.775,brick,Skin.limeBrick)
    m.at(mid,0,side*s,s>0?0:Math.PI,()=>gable(m,h))
    m.at(mid,0,0,s*Math.PI/2,()=>{
      m.at(0,h,0,0,()=>{
        tiledSlope(m,(t,u)=>[u*(side-.209),1.632*t*(.873+.127*t),lerp(depth+.584,0,t)],
          steps,glaze,21,highlight,false,'carved')
      })
      m.box(0,upper,depth-1.18,2.877,.021,2.619,limestone,Skin.paving)
      m.box(0,h-.31,depth-.093,2.911,.281,.191,limestone,Skin.render)
      m.at(0,upper+.013,1.92,0,()=>squarePanes(m,1.967,2.554,2,5,true))
      for(const t of sides){
        const x=t*1.416
        m.box(x,upper,depth-.236,.247,h-upper-.218,.464,limestone)
        const cut:V2[]=[[0,0],[0,.48],[.697,.48],[.697,.292],[.31,.292]]
        panel(m,cut.map(([u,v])=>[x-(.518-u)*t,h-.788+v]),depth-.461,depth+.006,cement,limestone)
        for(const u of [3.516,6.235,8.954]){
          m.at(t*u,upper+.766,depth+.006,0,()=>squarePanes(m,1.123,1.483,2,4))
          m.box(t*u,upper+2.242,depth+.031,1.584,.218,.114,limestone)
          m.box(t*u,upper+.687,depth+.055,1.328,.086,.153,cement)
        }
      }
      if(s>0)serviceWall(m)
    })
  }
  m.box(mid,h+1.548,0,.228,.289,side*2,crest)
}

// Curved end screen and the short transverse cap above the centre window.
function gable(m:Model,h:number) {
  const pts:V2[]=[[-depth,h-.162],[depth,h-.162],[depth,h+.148],[3.26,h+.332],
    [2.917,h+.592],[2.367,h+1.485],[1.763,h+1.833],[1.227,h+1.939],
    [-1.227,h+1.939],[-1.763,h+1.833],[-2.367,h+1.485],[-2.917,h+.592],
    [-3.26,h+.332],[-depth,h+.148]]
  panel(m,pts,-.307,.019,weathered,cement)
  moulding(m,pts.slice(2),.03,.093,.141,highlight,cement)
  m.box(0,upper,0,depth*2-.21,h-upper,.211,brick,Skin.limeBrick)
  m.at(0,upper+.876,.118,0,()=>squarePanes(m,1.432,1.645,2,4))
  m.box(0,upper+2.508,.121,1.884,.221,.143,limestone)
  m.box(0,h+1.488,0,2.148,.534,.41,brick,Skin.limeBrick)
  m.at(0,h+1.962,0,0,()=>{
    tiledSlope(m,(t,u)=>[u*1.476,.217*t+.111*u**8,lerp(.509,0,t)],steps,glaze,9)
  })
  for(const s of sides){
    m.box(s*(depth-.17),-.11,0,.38,h+.428,.391,brick,Skin.limeBrick)
    m.detail(()=>{
      const x=depth*s
      for(let j=0;j<3;j++){
        m.box(x,h-.517-j*.365,.084,.226,.288,.357,cement)
        m.box(x,h-.272-j*.365,.114,.334,.094,.432,limestone)
      }
    })
  }
}

// The two pedestrian levels are independent. From below, the underside
// of the sloping iron-railed bridge and its drain are fully visible.
function court(m:Model) {
  const a=east,b=clubBody.offset-clubBody.door,high=landing-courtLevel
  const {foot:l,head:r,risers,rail}=westBridge,half=rail+.087
  const p=(x:number,y:number,z:number):V3=>[x,y,z]
  const span=(x:number,y:number,u:number,h:number)=>{
    m.quad(p(x,y,-half),p(u,h,-half),p(u,h,half),p(x,y,half),limestone,Skin.paving,u-x,half*2)
    m.quad(p(x,y-.338,-half),p(x,y-.338,half),p(u,h-.338,half),p(u,h-.338,-half),plaster,Skin.render)
    for(const s of sides){
      const z=s*half
      m.quad(p(x,y-.338,z),p(u,h-.338,z),p(u,h+.069,z),p(x,y+.069,z),cement,Skin.render)
      m.beam(p(x,y+.057,z),p(u,h+.057,z),.083,limestone,4)
      m.detail(()=>m.beam(p(x,y-.371,.997*s),p(u,h-.371,.997*s),.049,iron))
    }
  }
  span(a,upper,l,upper)
  span(l,upper,r,high)
  span(r,high,b,high)
  const d=(r-l)/(risers-1),rise=(high-upper)/risers
  for(let i=0;i<risers-1;i++){
    const x=l+d*(i+.5),y=upper+(i+1)*rise
    m.box(x,y-rise-.089,0,d+.012,rise+.089,rail*2-.164,0xa18f78,Skin.stainedStep)
    m.detail(()=>m.box(x-d*.5,y-.044,0,.048,.045,rail*2-.163,0xc1b59d,Skin.stainedStep))
  }
  // The pipes follow the soffit and turn under the projecting slab.
  for(const s of sides) {
    const z=s*rail
    clubRail(m,a,l,upper+.044,upper+.044,z,1)
    clubRail(m,l,r,upper+.043,high-.114,z,3)
    clubRail(m,r,b-.092,high+.111,high+.111,z,3)
    clubPier(m,l,upper,z,1.34)
    clubPier(m,r,high,z,1.699)
    m.detail(()=>{
      for(let j=0;j<4;j++){
        const x=l+(r-l)*(j+.21)/4,y=upper+(high-upper)*(x-l)/(r-l)
        m.column(x,y-.438,.997*s,.021,.144,iron,5)
      }
      m.beam([a,upper-.377,.997*s],[a-.615,upper-.377,.997*s],.053,iron,7)
    })
  }
  // Single-storey passages at both ends. Leave the centre pair of red
  // leaves folded against the jambs so the OSM through route stays open.
  const left=a-project,right=clubBody.offset-clubBody.east
  m.slab(gate+1.411,.009,0,.166,2*exit-2.849,0x554f46,Skin.granite)
  for(const s of sides){
    m.box(gate+1.411+s*.106,.001,0,.055,.033,2*exit-2.849,limestone)
    m.slab(gate-2.34,.012,7.562*s,.682,.754,cement,Skin.granite)
    m.slab(gate-2.34,.016,7.562*s,.553,.621,0x6f6257,Skin.grille)
  }
  for(const s of sides)m.at(gate,0,s*exit,s>0?0:Math.PI,()=>{
    const gap=westBridge.halfOpening,span=right-left
    for(const t of sides){
      const edge=t*s>0?right-gate:gate-left
      m.box(t*(edge+gap)*.5,-.136,0,edge-gap+.052,3.632,.647,brick,Skin.limeBrick)
      m.box(t*(gap+.042),.004,.117,.143,3.175,.442,red)
      m.box(t*(gap-.043),.011,-.472,.069,3.116,.987,red)
      m.at(t*(gap-.079),.16,-.467,-Math.PI*.5*t,()=>{
        m.wall(0,.13,0,.914,1.68,0x762927)
        for(let j=0;j<8;j++){
          const v=(j:number,r:number):V3=>[r*Math.cos(j*Math.PI/4),2.236+r*Math.sin(j*Math.PI/4),.009]
          m.beam(v(j,.388),v(j+1,.388),.039,0xb65943,5)
          m.beam(v(j,.303),v(j+1,.303),.028,iron,5)
          if(j<4)m.beam(v(j,.291),v(j+4,.291),.019,iron,4)
        }
      })
      m.box(t*1.832,-.079,-.818,.486,3.517,.454,limestone,Skin.render)
    }
    m.box(0,3.124,0,gap*2+.131,.382,.665,brick,Skin.limeBrick)
    m.box(0,3.128,.233,gap*2+.177,.094,.285,red)
    m.box(s*((east+right)*.5-gate),3.146,.366,right-east+.167,.374,.109,limestone,Skin.render)
    const dx=s*((left+right)*.5-gate)
    m.box(dx,3.313,-.596,span+.029,.305,1.994,limestone,Skin.render)
    m.box(dx,3.585,-.596,span+.062,.125,2.089,plaster,Skin.render)
    m.box(dx,3.631,-1.572,span+.049,.146,.109,cement)
    // The short street-side eave stops at the projecting brick
    // corner, with a small kick and a stone cap at either end.
    m.at(s*((east+right)*.5-gate),3.576,0,0,()=>{
      const half=(right-east)*.5+.076
      tiledSlope(m,(a,u)=>[u*half,.41*a+.131*u**12*(1-a),1.042*(1-a)],steps,0x258394,28,highlight,false,'belt')
      const end:V2[]=[[0,.402],[0,.58],[.518,.389],[.83,.341],[.981,.369],
        [1.113,.516],[1.133,.446],[1.067,.205],[1.131,.134],[1.058,.099],[.639,.184]]
      for(const t of sides)m.at(t*half,0,0,0,()=>{
        panel(m,end,-.066,.066,cement,highlight,([z,y,d])=>[-d,y,z],Skin.render,true)
        m.beam([-.084,.158,1.061],[.084,.158,1.061],.053,limestone,9)
      })
    })
  })
}

// Flat, pale roofs over the two enclosed rooms. A lower opening on each
// side of the terrace accommodates the stair and its two runs of railings.
function terrace(m:Model) {
  const x=(west+parapet)*.5,w=west-parapet
  m.box(x,-.31,0,w,upper+.31,8.926,plaster,Skin.render)
  m.slab(x,upper+.011,0,w,8.9,0xe6dfd0,Skin.paving)
  for(const s of sides)m.at(x,0,0,s>0?0:Math.PI,()=>{
    const l=-w*.5,r=l+2.786,d=l*s,e=r*s,z=4.441
    m.box(s*(r+w*.5)*.5,-.37,7.804,w*.5-r,upper+.398,6.823,plaster,Skin.render)
    m.slab(s*(r+w*.5)*.5,upper+.04,7.804,w*.5-r,6.809,0xc7c3b8,Skin.sheet)
    m.box(s*(r+w*.5)*.5,upper,11.182,w*.5-r,.17,.143,weathered)
    clubRail(m,Math.min(d,e),Math.max(d,e),upper+.063,upper+.063,z,2)
    for(const t of [d,e])clubPier(m,t,upper,z,1.116)
    m.box((d+e)*.5,upper,z,r-l,.129,.187,cement)
    for(let i=0;i<22;i++){
      const h=upper*(22-i)/22
      m.box(s*(l+1.394),-.21,z+.153+.306*i,2.791,h+.21,.308,cement,Skin.paving)
    }
    const a=r*s
    m.box(a,upper,6.664,.221,.179,4.424,cement)
    m.box(a,upper+.159,6.664,.257,.114,4.461,highlight)
    m.at(a,upper+.247,6.664,Math.PI/2,()=>{
      clubRail(m,-2.21,2.21,0,0,0,3)
      clubPier(m,-2.21,0,0,1.134)
    })
    m.wall(s*(r+w*.5)*.5,.07,11.227,1.741,3.107,red,Skin.grille,8,1)
    m.box(s*(r+w*.5)*.5,3.133,11.234,2.062,.236,.219,limestone)
    m.at(s*(r+w*.5)*.5,3.637,0,0,()=>tiledSlope(m,(a,u)=>[u*2.751,.368*a,11.671-a*.971],steps,glaze,11))
  })
}

// Long western range. Roof lanterns, paired short vents and the flared
// ends of the walls are distinct from the three main tiled roofs.
function westWing(m:Model) {
  const w=parapet-back,x=(parapet+back)*.5,y=4.489
  m.box(x,-1.924,0,w,y+1.906,side*2,plaster,Skin.render,.881,true)
  m.box(x,y-.056,0,w+.033,.152,side*2,0xadaba2,Skin.paving)
  for(const s of sides){
    m.at(x,0,0,s>0?0:Math.PI,()=>{
      line(10,w-3.932,k=>casements(m,k,1.202,side+.019,2.039,1.956,3))
      m.at(0,3.902,0,0,()=>{
        tiledSlope(m,(t,u)=>[u*(w/2+.486),.581*t+.191*u**12,11.793-.917*t],steps,glaze,20)
      })
      m.box(0,y,10.579,w,.268,.233,weathered)
      m.box(0,y+.25,10.579,w,.088,.362,limestone)
      for(const u of [-14.381,-5.213,3.766,14.616]){
        m.box(u,y+.082,8.567,1.219,.523,.831,weathered)
        m.wall(u,y+.188,9.015,1.098,.331,0x443e35,Skin.grille,5,1)
        m.box(u,y+.59,8.567,1.391,.112,1.016,limestone)
      }
    })
    m.at(s>0?parapet:back,0,0,s*Math.PI*.5,()=>{
      for(const t of sides){
        casements(m,t*8.06,1.187,.016,2.338,1.87,4)
        const a=5.344,b=11.674
        m.at(0,3.908,0,0,()=>{
          tiledSlope(m,(k,u)=>[t*(a+b)*.5+(b-a)*.5*u,.507*k+.139*u**12,.741*(1-k)],steps,glaze,11)
        })
        m.box(t*8.273,4.386,-.023,5.838,.361,.331,plaster,Skin.render)
      }
      for(const [h,width] of [[4.412,11.558],[5.527,6.348],[6.581,3.65]]){
        m.box(0,h,-.162,width,1.186,.346,h>6?weathered:plaster,Skin.render)
        m.box(0,h+1.121,-.148,width+.103,.167,.514,cement)
        for(const t of sides)m.beam([t*(width*.5-.718),h+1.211,-.151],
          [t*(width*.5+.281),h+1.542,-.151],.124,limestone,5)
      }
    })
  }
  for(const [a,b] of [[back+.19,back+10.15],[back+11.351,parapet-.174]]) {
    const w=b-a,x=a+w*.5
    m.box(x,y,0,w,1.796,6.26,0x739097,Skin.sheet)
    for(const s of sides)m.at(x,0,0,s>0?0:Math.PI,()=>{
      const roof=(u:number,t:number):V3=>[u*w,6.361+.873*t,3.812*(1-t)]
      m.wall(0,5.217,3.156,w-.134,.921,0x41616a,Skin.glass,Math.round(w/.875),1)
      m.quad(roof(-.5,0),roof(.5,0),roof(.5,1),roof(-.5,1),0xc9d5db,Skin.sheet,w,3.815)
      m.box(0,6.244,3.712,w,.143,.195,0x607579)
      m.detail(()=>line(Math.ceil(w/1.216),w-.044,x=>m.beam(roof(x/w,0),roof(x/w,1),.037,0x728588,4)))
      m.at(0,y+.048,0,0,()=>{
        tiledSlope(m,(t,u)=>[u*w*.501,.793*t,5.746-t*2.718],steps,0x3d797e,12)
      })
    })
  }
  m.at(back+10.623,y,5.962,0,()=>{
    for(const s of sides){
      m.quad([-1.953,.058,s*1.019],[1.953,.058,s*1.019],[1.417,2.996,s*.759],[-1.417,2.996,s*.759],weathered,Skin.render)
      m.quad([s*1.953,.058,-1.019],[s*1.953,.058,1.019],[s*1.417,2.996,.759],[s*1.417,2.996,-.759],cement,Skin.render)
    }
    m.box(0,2.995,0,2.829,.156,1.518,0x554e44)
    line(8,2.593,u=>m.box(u,3.136,0,.145,.226,1.475,cement))
    m.box(0,3.342,0,3.023,.102,1.686,limestone)
  })
}

export function clubKitchen(m:Model) {
  crossWing(m)
  court(m)
  terrace(m)
  westWing(m)
}
