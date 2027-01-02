import { Model, Skin } from './mesh.ts'
import { facade } from './details.ts'
import { hippedTiles } from './campusEaves.ts'
import { shade, type V2 } from './math.ts'
import type { Block } from './contextPlan.ts'
import { swan, swanGround } from './swan.ts'
import { commercial, enterpriseA, enterpriseB } from './enterprise.ts'
import { podium, type Skyline } from './skylinePlan.ts'

// Positive Z in the callback is the street side of this particular bay.
function bay(m:Model,[x,z]:V2,[u,v]:V2,draw:(w:number)=>void){
  m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>draw(Math.hypot(u-x,v-z)))
}

function name(m:Model,words:string,x:number,y:number,z:number,h:number,ink:string){
  Array.from(words).forEach((word,i)=>m.label(x,y-h*1.211*i,z,h,h,word,ink,'transparent'))
}

export function podiumWall(m:Model,b:Block,e:Block['edges'][number],s:Skyline){
  if(s.kind==='swan')return swanGround(m,b,e,s)
  if(s.kind==='enterpriseA'||s.kind==='enterpriseB')return commercial(m,b,e,s)
  const {width:w}=e,{wall,window,kind}=s
  const finish=kind==='luojia'?0x7d7269:wall
  const plinth=shade(finish,.712),border=shade(finish,.851)
  m.wall(0,b.low-1.47,0,w,b.y-b.low+1.47,plinth,Skin.ashlar)
  m.wall(0,b.y,0,w,b.h-b.y+.51,finish,Skin.panel)
  const doors=b.doors.filter(v=>v.wall===e)
  const count=Math.max(1,Math.round(w/7.37)),step=w/count
  if(w<2.46)return
  const lobby=kind==='fengyi'&&doors.some(t=>t.role==='main')
  if(lobby){
    const top=b.h-b.y+.51
    m.wall(0,b.y,.022,w,top,0x694e45,Skin.panel)
    // The gold frame is in front of the dark two-storey lobby.
    m.box(0,b.y+6.614,1.488,w-.304,.783,3.291,0xbe9960,Skin.metal)
    m.box(0,b.y+6.341,1.434,w-.496,.271,3.171,0x58423c,Skin.panel)
    for(const k of [-1,1])m.box(k*(w/2-.701),b.low-.765,2.588,.85,b.y+7.389-b.low,.913,0xceba83,Skin.panel)
    m.wall(0,b.y+3.327,.074,w-2.281,2.412,0x513e37,Skin.curtain,5,2)
    return
  }
  if(kind==='sakura'&&w>14){
    const span=w/Math.round(w/7.231)
    const top=b.h-b.y+.376
    for(let i=0;i<Math.round(w/span);i++){
      const x=(i+.5)*span-w/2
      m.wall(x,b.y+.472,.045,span-1.453,top-1.892,0x548ca9,Skin.curtain,6,9)
      m.box(x-span/2+.373,b.y,.184,.951,top,.498,wall,Skin.panel)
    }
    m.box(0,b.y+4.428,.192,w,.604,.492,0x574b3c)
    m.box(0,b.h-.558,.305,w+.121,.684,.839,0x605745)
    return
  }
  if(kind==='kaiwu'&&w>16){
    const top=b.h-b.y+.312
    const ends=w*.174
    for(const k of [-1,1]){
      m.wall(k*(w-ends)/2,b.y+.441,.029,ends-.832,top-1.416,0x608fa1,Skin.curtain,4,12)
      m.box(k*(w/2-ends),b.y,.376,1.096,top,.859,wall,Skin.panel)
    }
    const span=w-2*ends-1.153
    for(let j=0;j<4;j++){
      m.wall(0,b.y+5.52+4.225*j,.075,span,2.21,0x73939b,Skin.curtain,Math.round(span/2),2)
      m.box(0,b.y+7.693+4.225*j,.242,span,.526,.581,0xbfb7a6,Skin.ashlar)
    }
    if(!doors.length)m.wall(0,b.y+.517,.045,span,3.754,window,Skin.curtain,Math.round(span/2),2)
    m.box(0,b.h-.637,.442,w,.897,.962,0xaba292)
    return
  }
  let y=b.y
  for(const [j,rise] of s.courses.entries()){
    const main=kind==='kaiwu'||kind==='sakura'
    const sill=main?.387:.736
    for(let i=0;i<count;i++){
      const x=step*(i+.5-count/2)
      const entry=doors.some(d=>Math.abs(x-d.center)<(step+d.width)/2&&y<d.sill+3.46&&y+rise>d.sill)
      if(!entry){
        const extent=step*(kind==='fengyi'?.669:.893)
        const vh=rise-sill-(main?.431:.652)
        m.wall(x,y+sill,.041,extent,vh,window,Skin.curtain,Math.round(extent/1.46),2)
        if(kind==='luojia')m.box(x,y+sill-.232,.188,extent+.163,.239,.471,0x544c45)
      }
    }
    if(j&&main)m.box(0,y-.218,.084,w,.371,.231,border)
    y+=rise
  }
  m.box(0,y-.537,.171,w,.381,.419,border)
}

// The commercial base is 23.40 m high. The much narrower office slab
// stands along one long side. A pair of glazed slots runs to its cornice.
function kaiwu(m:Model,s:Skyline,height:number,levels:number){
  const w=49.93,d=22.53,h=height-1.644
  m.at(-4.9,0,9.184,0,()=>{
    facade(m,w,d,(width,i)=>{
      const long=i%2===0
      m.wall(0,-.48,0,width,h+.48,s.wall,Skin.panel)
      if(long){
        const gap=2.934,span=w-2*gap,n=19
        m.wall(0,.12,.033,span,h-.11,0x536e79,Skin.curtain,n*2,levels)
        for(let j=0;j<=n;j++)
          m.box(span*(j/n-.5),0,.211,.854,h,.455,s.wall,Skin.panel)
        for(let j=1;j<levels;j++)
          m.wall(0,h*j/levels-.526,.082,span,1.174,0xb8b5ad,Skin.panel)
        for(const k of [-1,1])m.wall((width/2-1.133)*k,0,.073,1.791,h,0x598c9f,Skin.curtain,2,levels)
      }else{
        m.wall(-1.692,.251,.047,2.047,h-.251,0x68787a,Skin.curtain,2,levels)
        for(let j=0;j<levels;j++)
          m.wall(0,h*j/levels+.827,.029,width,.192,0xb8b2a8,Skin.panel)
        if(i===1)name(m,'中科开物',-6.768,h-4.177,.095,2.843,'#356a80')
      }
    })
    m.box(0,h-.002,0,w+.976,.423,d+.814,0x847f76)
    m.box(0,h+.389,0,w-2.821,height-h-.389,d-1.87,0xb1ada3,Skin.louver)
  })
}

function luojia(m:Model,s:Skyline,height:number,levels:number){
  // Both facades are concentric. The room divisions converge towards
  // the courtyard. Carry the roof around the two solid end walls.
  m.at(5,0,-1,.587,()=>{
    const h=height-1.041,n=12
    const arc=(radius:number,i:number):V2=>{
      const a=(i/n-.5)*1.014
      return [radius*Math.sin(a),38.716-radius*Math.cos(a)]
    }
    const front=Array.from({length:n+1},(_,i)=>arc(36.933,i))
    const back=Array.from({length:n+1},(_,i)=>arc(57.413,n-i))
    const ring=[...front,...back]
    for(let i=0;i<ring.length;i++){
      const end=i===n||i===2*n+1
      bay(m,ring[i],ring[(i+1)%ring.length],w=>{
        m.wall(0,-.513,0,w,h+.514,s.wall,Skin.panel)
        if(end){
          const side=i===n?1:-1
          m.wall(side*w*.299,0,.037,2.083,h,0x6b706c,Skin.curtain,2,levels)
          if(i===2*n+1)name(m,'珞珈山宾馆',-2.73,h-3.219,.111,2.13,'#986246')
        }else{
          const street=i<n
          m.wall(0,.062,.036,w-.047,h-.052,street?0x637e88:0x81959b,Skin.curtain,3,levels)
          for(let j=0;j<levels;j++){
            m.wall(0,j*h/levels,.074,w,street?1.058:1.392,street?0x908980:0xc3b5a0,Skin.panel)
            if(street)m.box(0,j*h/levels-.034,.189,w,.185,.427,0xdecfb8)
          }
          m.box(-w/2,0,.224,.296,h,.514,0xe5d9c6,Skin.panel)
        }
        m.box(0,h-.048,.323,w+.351,.633,1.32,0x615d58)
        m.wall(0,h+.399,0,w,height-h-.399,0xc5c2ba,Skin.panel)
      })
    }
    m.polygon(ring,height,0xb2b0a9,Skin.membrane)
  })
}

function fengyi(m:Model,s:Skyline,height:number,levels:number){
  const w=30.317,d=17.824,h=height-8.072
  // Red roof above the separate hall, on the diagonal axis of the podium.
  m.at(-10.38,.036,.295,.779,()=>hippedTiles(m,32.824,29.849,4.108,0xba6d4f,s.wall))
  m.at(23.351,0,-2.117,-Math.PI/2,()=>{
    facade(m,w,d,(width,i)=>{
      const broad=!(i%2)
      m.wall(0,-.484,0,width,h+.485,s.wall,Skin.panel)
      const n=broad?6:3,x=broad?4.293:1.049
      const step=broad?3.341:3.74
      for(let j=0;j<n;j++){
        const u=x+(j-n/2+.5)*step
        if(broad&&j===2)m.wall(u,.054,.032,2.751,h-.052,0xd5c6aa,Skin.panel)
        for(let k=0;k<levels;k++){
          m.wall(u,(k+.318)*h/levels,.068,1.87,h*.379/levels,s.window,Skin.curtain,2,1)
        }
      }
      if(i===0)name(m,'丰颐大酒店',-10.29,h-5.718,.092,2.29,'#977243')
    })
    m.box(0,h,0,w,.324,d,0xbdbbb1)
    m.box(-1.765,h+.28,0,15.639,3.584,14.437,0x938974,Skin.louver)
    for(const k of [-1,1]){
      for(let i=-2;i<=2;i++)m.box(-1.765+i*3.666,h+.317,k*7.382,.378,3.51,.449,s.wall)
      m.box(k*13.5,h+.267,2.695,2.634,2.231,7.785,s.wall,Skin.panel)
    }
    m.at(-1.765,h+3.883,0,0,()=>hippedTiles(m,17.953,16.947,1.993,0xb36650,s.wall))
    m.box(-1.765,h+5.014,0,8.36,1.339,8.378,0x865d4b,Skin.louver)
    m.at(-1.765,height-1.782,0,0,()=>hippedTiles(m,9.871,9.371,1.782,0xa05a49,s.wall))
  })
}

function sakura(m:Model,s:Skyline,height:number,levels:number){
  const h=height-5.168
  // Follow the slant of the podium all the way to the street curve.
  // At the back the small re-entrant corner continues above the shops.
  const front:V2[]=[[-32.264,11.992],[-24.618,12.644],[-16.273,13.356],[-8.668,14.022],[1.367,14.339]]
  for(let i=1;i<=9;i++){
    const a=1.204*i/9
    front.push([1.367+30.436*Math.sin(a),14.339+30.436*(Math.cos(a)-1)])
  }
  const ring:V2[]=[...front,[20.57,-5.774],[16.745,-10.939],[13.297,-8.662],[9.068,-13.86],[5.104,-11.41],[7.58,-7.466],
    [-1.075,-1.23],[-6.164,-1.34],[-5.77,-6.349],[-26.096,-7.147],[-26.567,-1.838],[-32.204,-2.173]]
  for(let i=0;i<ring.length;i++){
    bay(m,ring[i],ring[(i+1)%ring.length],w=>{
      const outer=i<front.length-1,office=i===1
      m.wall(0,-.464,0,w,h+.465,s.wall,Skin.panel)
      m.wall(0,.127,.042,w*(outer?.981:.682),h-.209,office?0x6287a6:0x6c8186,
        Skin.curtain,Math.max(2,Math.round(w/1.18)),levels)
      if(outer){
        for(let j=0;j<levels;j++){
          const y=j*h/levels,skirt=office?j%4===0:i<4||j%2===0
          m.wall(0,y,.092,w,office?.673:.858,0x837c70,Skin.panel)
          if(skirt)m.box(0,y-.101,.477,w+.136,office?1.048:i<4?.318:.484,1.146,0xdbc9aa)
        }
        m.box(-w/2,-.087,.435,i%3===0?.893:.643,height-.428,1.034,s.wall,Skin.panel)
        m.box(0,height-1.176,.483,w+.352,1.174,1.272,0xd0bfa0)
        if(i+2===front.length)m.box(w/2,0,.17,.7,height-.43,.534,s.wall)
      }
    })
  }
  m.polygon(ring,h+.002,0x96938b,Skin.membrane)
  m.box(-17.941,h,-.527,13.968,2.257,7.32,0xc2b295,Skin.louver)
  m.box(9.643,h,3.476,11.427,2.907,6.652,0xbab3a3,Skin.panel)
}

// On the long elevation the eight middle bays tie the openings together
// in pairs. The seven bays to either side retain individual spandrels.
function hongshan(m:Model,s:Skyline,height:number,levels:number){
  const w=60.77,d=16.972,h=height-1.783,step=w/22
  const sill=0xcec6b6,rib=0xeddfc8
  m.at(1.279,0,5.221,0,()=>{
    facade(m,w,d,(width,i)=>{
      m.wall(0,-.493,0,width,h+.608,s.wall,Skin.panel)
      if(i%2){
        m.wall(0,.068,.042,5.579,h-.206,0x617a7f,Skin.curtain,4,levels)
        for(let j=1;j<levels;j++)
          m.wall(0,j*h/levels-.397,.063,width,.78,sill,Skin.panel)
        return
      }
      for(const t of [-1,1]){
        const x=t*7.5*step,span=step*7
        m.wall(x,.028,.064,span,h-.044,s.window,Skin.curtain,14,levels)
        for(let j=0;j<levels;j++)
          m.box(x,h*j/levels,.152,span,.879,.347,sill,Skin.panel)
        for(let j=0;j<=7;j++)
          m.box(t*(j+4)*step,0,.419,j===0?.835:.379,h,.868,rib,Skin.panel)
      }
      const center=step*8
      m.wall(0,.028,.047,center,h-.036,0x617c82,Skin.curtain,16,levels)
      for(let j=0;j<levels;j++)
        m.box(0,h*j/levels,.188,center,j%2?.211:1.116,j%2?.409:.818,j%2?0x899798:rib,Skin.panel)
      for(let j=-3;j<=3;j++)
        m.box(j*step,0,.367,.519,h+.177,.935,rib,Skin.panel)
      m.box(0,h-.03,.138,w+.896,.503,1.976,0xcabb9f,Skin.panel)
    })
    m.platform(0,h,0,w+.391,.404,d+.413,s.wall,Skin.panel,0x908b7c,Skin.membrane)
    const glass=0x578d8b
    for(const t of [-1,1]){
      m.box(1.282*t,h+.383,t*5.071,43.154,1.066,4.584,glass,Skin.skylight)
      m.box(t*28.506,h+.391,0,2.463,1.043,d-.611,sill,Skin.metal)
      m.detail(()=>{
        for(let j=-3;j<=3;j++)
          m.box(t*27.233,h+.425,j*2.156,1.643,1.313,1.96,0xa59d8c,Skin.louver)
        for(let j=-9;j<=9;j++)
          m.box(t*1.282+j*2.228,h+1.414,t*5.071,.097,.114,4.612,0x8baca1)
      })
    }
    m.box(24.278,h+.398,.124,3.773,1.288,14.348,glass,Skin.skylight)
  })
}

export function skyline(m:Model,b:Block,s:Skyline){
  const {frame:f}=b
  const height=s.height-podium(s),levels=s.floors-s.courses.length
  m.at(f.x,b.h+.51,f.z,f.yaw+(f.c<0?Math.PI:0),()=>
    ({kaiwu,luojia,fengyi,sakura,hongshan,enterpriseA,enterpriseB,swan})[s.kind](m,s,height,levels))
}
