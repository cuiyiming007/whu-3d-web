import type { Context } from './collegeParts.ts'
import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { coolingUnits } from './campusFittings.ts'
import { bridgePiers, chinese, history, philosophy, wings } from './zhenhuaPlan.ts'
import { deck, literatureRoof } from './zhenhuaRoof.ts'
import { base, shell, rail, vent, historyGate, southGate, philosophyGate } from './zhenhuaDoors.ts'

const glass=0x516879,green=0x315854,edge=0x416866

/** Dark fenestration lies a full blade depth behind the cut stone. */
function glazing(m:Model,x:number,w:number,y:number,h:number,n:number,z=-.919) {
  m.wall(x,y,z,w,h,glass,Skin.curtain,n,1,.77)
  m.detail(()=>{
    m.wall(x,y+h*.676,z+.024,w,.094,0x1e3035)
    m.wall(x,y+h*.924,z+.023,w,.066,0x26383b)
    m.wall(x,y+.063,z+.029,w,.123,0x273133)
  })
}

function narrowBays(m:Model,w:number,count:number) {
  const cap=deck-.241,y=4.368
  for(let j=0;j<=4;j++) {
    const a=j===0?.072:y+(cap-y)*(j-1)/4,b=y+(cap-y)*j/4
    const spacing=(w-3.022)/count
    glazing(m,0,w-2.993,a,b-a,count)
    m.detail(()=>{
      if(j!==0)line(count,spacing*(count-1),x=>{
        m.wall(x,a+.927,-.883,spacing-.317,.062,0x354244)
        m.wall(x,a+2.71,-.88,spacing-.319,.064,0x283635)
      })
    })
    m.box(0,b-.121,-.513,w,.212,1.016,shell)
    m.box(0,b-.48,-.851,w,.491,.175,0xd5cec0,Skin.panel)
    for(const s of sides) {
      const x=s*(w*.5-.764)
      m.box(x,a,-.473,1.528,b-a,.946,j===0?base:shell,Skin.panel)
      if(j>0){
        m.wall(x,a+.095,.018,1.414,b-a-.19,vent,Skin.louver)
        m.detail(()=>line(26,b-a-.369,u=>m.wall(x,(a+b)/2+u,.073,1.393,.053,0x898078)))
      }
    }
  }
  line(count-1,(w-3.022)*(1-2/count),x=>{
    m.box(x,.033,-.46,.483,y-.174,.925,base,Skin.panel)
    m.box(x,y-.134,-.454,.469,cap-y+.256,.924,shell,Skin.panel)
  })
  m.box(0,cap-.048,-.757,w,deck-cap+1.337,1.519,shell,Skin.panel)
  m.detail(()=>line(count+3,w-.056,x=>m.wall(x,cap,.015,.026,1.605,0x938a7a)))
}

function corner(m:Model,w:number){
  const cap=deck-.226
  m.wall(0,.016,-.521,w,cap-.019,0x405e79,Skin.curtain,Math.ceil(w/1.476),10)
  line(Math.ceil(w/1.48)+1,w-.123,u=>m.box(u,.074,-.14,.072,cap-.08,.493,rail))
  line(51,cap-.327,t=>{
    m.box(0,cap*.5+t,-.032,w,.084,.574,rail)
    m.detail(()=>m.wall(0,cap*.5+t+.059,.259,w,.024,0x74848c))
  })
  m.box(0,cap-.063,-.566,w,deck-cap+1.396,1.155,shell,Skin.panel)
}

function literature(m:Model) {
  const {x,z}=chinese
  // Keep the core behind the recessed glazing, including the return at
  // the threshold. The two short ends wrap all the way round the corner.
  m.box(-18.158,-1.481,35.457,38.126,deck+1.46,38.232,0x4d4e49)
  m.at(x,0,z,0,()=>{
    southGate(m)
    for(const s of sides)m.at(s*12.098,0,0,0,()=>narrowBays(m,14.042,10))
    m.at(20.031,0,-.107,0,()=>corner(m,1.94))
  })
  for(const s of sides)m.at(-18.168+s*20.082,0,36.562,s*Math.PI/2,()=>{
    const front=s<0?10.115:9.031,back=5.854,half=21.474
    m.at(-s*(half-front/2),0,-.019,0,()=>corner(m,front))
    m.at(s*(front-back)/2,0,.004,0,()=>narrowBays(m,2*half-front-back,s<0?19:20))
    m.at(s*(half-back/2),0,-.017,0,()=>corner(m,back))
  })
  m.at(-18.163,0,15.068,Math.PI,()=>{
    for(const s of sides)m.at(10.223*s,0,.004,0,()=>narrowBays(m,19.677,14))
    m.box(0,0,-.437,1.051,deck,.913,0xe0d9c9,Skin.panel)
  })
  literatureRoof(m)
}

const levels=[.042,4.061,7.826,11.638,15.448,20.424]
function band(m:Model,start:number,end:number,k:number,n:number) {
  const w=end-start
  if(w<.06)return
  const floor=k===0,up=k===4
  const a=levels[k],b=levels[k+1],h=b-a,d=up?1.608:.782
  m.at((start+end)/2,a,0,0,()=>{
    const pitch=w/n,tall=floor?base:shell
    glazing(m,0,w,.016,h-.012,n*(up||floor?3:4),-d+.012)
    m.box(0,-.062,-d/2,w,.258,d+.039,tall,Skin.panel)
    if(!up)m.box(0,h-.482,-d+.127,w,.468,.25,floor?base:0xe0dacb,Skin.panel)
    line(n,w-pitch,x=>{
      if(floor){
        m.box(x-pitch/2+.299,.126,-d/2,.638,h-.132,d,base,Skin.panel)
        m.box(x+pitch/2-.282,.126,-d/2,.591,h-.132,d,base,Skin.panel)
        return
      }
      m.box(x-.589,.18,-d*.5,up?1.101:.887,h-.208,d,shell,Skin.panel)
      const a=pitch/2-.605
      m.box(x+a,.181,-d*.49,1.193,h-.202,d*.981,0xe2dfd2,Skin.panel)
      m.wall(x+a,.207,.022,1.018,h-.252,vent,Skin.louver)
      if(!up)for(const s of sides){
        const p=x-.589+s*(pitch-.306)*.25
        if(pitch<4.77)continue
        m.box(p,.192,-d/2,.417,h-.197,d+.029,shell,Skin.panel)
      }
    })
    for(const s of sides)m.box(s*(w/2-.091),.069,-d/2,.191,h-.052,d,shell,Skin.panel)
  })
}

// Seen from the east square, a broad pier stands directly over the middle
// of the door. The narrow intermediates stop one floor below the soffit.
function fins(m:Model,l:number,r:number,k:number,east:boolean){
  const top=k===4,a=levels[k],b=levels[k+1],d=top?2.139:.941,y=b-a
  const pitch=east?6.244:6.133,phase=east?0:2
  const w=r-l
  if(w<=0)return
  m.at((l+r)*.5,a,0,0,()=>{
    m.wall(0,.016,-d,w,y,top?0x485d72:0x5c7285,Skin.curtain,Math.ceil(w/1.54),1,.817)
    m.box(0,.004,-d*.5,w,.357,d+.004,shell,Skin.panel)
    m.box(0,y-.841,-d+.117,w,.841,.221,top?0x918e81:0xccc9bf,Skin.panel)
    m.detail(()=>{
      for(const h of [.424,2.684])m.wall(0,h,.022-d,w,.073,0x2c343c)
      m.wall(0,y-.948,-d+.049,w,.067,0x29343e)
    })
    for(const s of sides)m.box(s*(w/2-.094),.082,-d/2,.193,y-.076,d,shell,Skin.panel)
  })
  const step=pitch/4
  for(let i=Math.ceil(l/step);i<=Math.floor(r/step);i++){
    const u=i*step
    if(top&&i%2)continue
    const screen=(i+phase)%4!==0&&i%2===0
    const size=i%2?.419:screen?1.404:.948
    const left=Math.max(l,u-size/2),right=Math.min(r,u+size/2),length=right-left,x=(left+right)/2
    if(length<.05)continue
    m.box(x,a+.289,-d/2,length,y-.257,d,shell,Skin.panel)
    if(screen&&length>1.051) {
      m.wall(x,a+.367,.017,.967,y-.414,vent,Skin.louver)
      m.detail(()=>line(Math.round(y/.123),y-.517,h=>m.wall(x,a+y*.5+.172+h,.025,.956,.046,0x8d8a89)))
    }else if(!top&&i%2!==0&&u<r-1.361&&u>l+1.361){
      m.detail(()=>{
        for(const s of sides){
          m.wall(u+s*.704,a+1.379,-d+.054,.973,.064,0x2d3842)
          m.wall(u+s*.704,a+1.433,-d+.048,.942,.826,((i+8*k)%7)===s?0x374f60:0x698093,Skin.curtain)
        }
      })
    }
    if(top&&length>.499){
      m.box(x,19.807,-1.906,length,.293,3.791,shell)
      m.detail(()=>m.box(x,19.283,-d*.5,length+.009,.044,d,0xc8c1af))
    }
  }
}

function northAndEast(m:Model) {
  const h=levels[5]
  // Left and right of the projecting canopies the ground floor is open.
  // Returning the reveals to the rear glazing also closes all short ends.
  for(let i=0;i<wings.length;i++){
    const [x,z]=wings[i],[u,v]=wings[(i+1)%wings.length]
    const w=Math.hypot(x-u,z-v),n=Math.max(1,Math.round(w/6.531))
    const e=x===philosophy.x&&u===x,b=z===history.z&&v===z
    m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      m.box(0,-1.04,-.594,w,1.113,1.164,base,Skin.granite)
      m.box(0,h-.425,-.36,w+.13,.777,1.015,0x466462,Skin.louver)
      m.box(0,h+.022,.413,w+1.704,.526,.891,green,Skin.louver)
      m.box(0,h+.505,.474,w+1.869,.081,.961,edge)
      m.detail(()=>{
        for(let j=1;j<=3;j++)m.box(0,h-.403,.257*j,w+.106,.479,.079,green)
      })
      if(e||b){
        const a=e?(z+v)*.5-philosophy.z:(x+u)*.5-history.x
        m.at(a,0,0,0,()=>{
          const l=-w/2-a,r=w/2-a
          for(let k=0;k<5;k++){
            if(e&&k===0){
              // The lower storey stops at the portal. A full band here
              // would project a row of plinths through the inner steps.
              band(m,l,-8.946,k,4)
              band(m,8.946,r,k,4)
              continue
            }
            const cut=e&&k===1?8.946:b&&!k?history.w*.5:0
            if(!cut)fins(m,l,r,k,e)
            else {
              fins(m,l,-cut,k,e)
              fins(m,cut,r,k,e)
            }
          }
          for(let j=0;j<5;j++){
            const d=1.93-.243*j
            m.box((l+r)/2,20.651-.231*j,-1.08+d*.5,w+.226,.097,d,edge)
          }
        })
      }else for(let k=0;k<5;k++)band(m,-w/2,w/2,k,n)
    })
  }
  m.at(philosophy.x,0,philosophy.z,Math.PI/2,()=>philosophyGate(m))
  m.at(history.x,0,history.z,Math.PI,()=>historyGate(m))
  m.polygon(wings,h+.057,0xa7adae,Skin.paving)
  for(const [l,r,n,s] of [[-29.81,-3,-29.55,-13.224],[-15.12,12.36,-48.68,-29.8],
    [13.22,31.7,-42.11,-24.5],[32.01,45.824,-42,19.53],[5.814,19.925,15.053,34.47],
    [20.303,31.8,5.626,26.6]]){
    const w=r-l,d=s-n
    line(1+Math.round(w/6.14),w,x=>m.slab(x+(r+l)/2,h+.104,(n+s)/2,.693,d,0xc8c9bf))
    line(1+Math.round(d/6.14),d,v=>m.slab((r+l)/2,h+.112,v+(n+s)/2,w,.647,0xc9c9be))
  }
  for(const [x,z,w,d] of [[-11.19,-23.38,7.79,6.72],[12.27,-37.26,4.695,7.656],[26.514,14.386,4.91,8.67]]){
    m.box(x,h,z,w,3.199,d,0xe6daca,Skin.panel,.893)
    m.box(x,h+3.061,z,w+.218,.227,d+.254,0xc9c1af)
    m.slab(x,h+3.299,z,w-.429,d-.446,0x928a80,Skin.paving)
    m.wall(x,h+.078,z+d*.5+.023,w*.609,2.55,0x526768,Skin.curtain,3,2)
  }
  for(const [x,z] of [[-24.717,-21.9],[21.25,11.896],[18.687,12.236]]){
    m.at(x,h+.187,z,Math.PI/2,()=>coolingUnits(m,5,1.214))
  }
  // Collectors are in two ranks, with a smaller group on the return.
  for(const [x,z,n] of [[9.237,26.27,5],[15.29,26.27,5],[21.572,22.4,2]]){
    const w=n*1.085
    for(let j=0;j<(n===5?8:4);j++){
      const t=z+(j-(n===5?3.5:1.5))*1.91
      m.box(x,h+.091,t,w,.203,1.297,0x82827c)
      m.quad([x-w/2,h+.228,t+.753],[x+w/2,h+.228,t+.753],[x+w/2,h+.714,t-.749],
        [x-w/2,h+.714,t-.749],0x354352,Skin.metal,n,1)
    }
  }
}

function courtyard(m:Model) {
  // Layer 1 (OSM 1444619752): enclose only the halls at ground level.
  // The projecting galleries cross paths on the north and south sides.
  const gray=0xc7bcae
  for(const [l,r,n,s,h] of [[-34.66,.298,-7.451,8.46,12.84],[3.21,13.347,-7.77,4.967,9.247],
    [13.326,31.714,-9.354,1.578,8.731]]){
    const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n
    m.box(x,-.71,z,w,h+.71,d,0xddd8ca,Skin.panel)
    m.box(x,h-.177,z,w+.218,.39,d+.212,gray)
    m.slab(x,h+.225,z,w-.617,d-.552,0xa9aba8,Skin.paving)
    for(let i=0;i<4;i++)m.at(x,0,z,i*Math.PI/2,()=>{
      const a=i%2?d:w,b=i%2?w:d
      for(let k=0;k<Math.floor(h/4);k++){
        m.wall(0,.737+k*4,b/2+.032,a-1.067,2.927,0x3e5357,Skin.curtain,Math.ceil(a/1.61),2)
        m.box(0,3.598+k*4,b/2+.147,a-.576,.194,.458,gray)
      }
    })
  }
  for(const x of bridgePiers)for(const z of [-7.585,8.58])
    m.box(x,-.153,z,.553,12.685,.661,gray,Skin.panel)
  for(const [x,z,w,d,angle,n] of [[-11.412,11.735,3.898,6.77,0,2],
    [-11.412,-10.171,3.898,6.023,0,2],[1.76,-1.693,7.106,3.774,Math.PI/2,1],
    [3.679,20.982,3.674,3.944,Math.PI/2,4]]){
    m.at(x,0,z,angle,()=>{
      for(let i=1;i<=n;i++) {
        const y=4.054*i
        m.box(0,y-.416,0,w,.504,d,gray,Skin.panel)
        m.box(0,y,.093,w-.204,3.682,d-.312,0x525a5e,Skin.panel)
        for(const s of sides)m.at(s*w/2,0,0,s*Math.PI/2,()=>{
          m.wall(0,y+.313,-.044,d-.183,2.321,0x425b61,Skin.curtain,Math.round(d/1.417),1)
          m.box(0,y+2.551,0,d,1.217,.217,0xc1c1b7,Skin.panel)
        })
        if(i===n)m.box(0,y+3.686,0,w+.258,.191,d,0xbdbfb7,Skin.paving)
      }
    })
  }
}

export function zhenhua({m}:Context) {
  literature(m)
  northAndEast(m)
  courtyard(m)
}
