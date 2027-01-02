import { Model, Skin } from './mesh.ts'
import { line, sides, facade } from './details.ts'
import { tablet } from './centralTablet.ts'
import { tiledRim } from './tiledRim.ts'
import { bicycle, visitor } from './grounds.ts'
import { lerp, type V3 } from './math.ts'
import { mainPortico, bookPortico, colonnades, jambs, vestibule, pierFront, ramp, ledge } from './centralPlan.ts'

const frost=0xecebe6,alabaster=0xdfded6,cap=0xc7c6bc,granite=0xc6bfb4
const shade=0xa2a09b,glass=0x3b4d55,frame=0x3e3836,copper=0x774834,ink=0x393735
type Portico=typeof mainPortico

/** The old doors have one row of three bronze crosses with a small
 * central ring. On the main portico the tall transoms have a finer web. */
function grille(m:Model,w:number,h:number,side:boolean) {
  const col=side?0x78634e:0x947e63
  m.wall(0,0,0,w,h,0x31404a,Skin.glass,side?3:4,1)
  m.detail(()=>{
    const n=side?3:4,k=side?1:4
    line(n,w-w/n,u=>{
      const a=w/(2*n)
      for(let i=0;i<k;i++){
        const y=(i+.5)*h/k,b=.5*h/k
        for(const s of sides)m.beam([u-a,y-s*b,.059],[u+a,y+s*b,.059],side?.021:.013,col,4)
        if(side){
          for(let j=0;j<8;j++){
            const p=(t:number):V3=>[u+.067*Math.sin(t*Math.PI/4),y+.067*Math.cos(t*Math.PI/4),.073]
            m.beam(p(j),p(j+1),.014,0xb3a086,5)
          }
        }else if(i)m.wall(u,y-b,.076,a*2,.025,0x715a43)
      }
    })
    line(n+1,w,u=>m.box(u,0,.022,.044,h,.084,frame))
    if(!side)m.box(0,0,.047,.086,h,.102,frame)
  })
}

function tallDoors(m:Model,p:Portico) {
  const {w,level,eave,x}=p
  const e=p===bookPortico
  m.at(x,0,vestibule,0,()=>{
    // Deep pale jambs between the leaves give the back wall a second
    // order of much slimmer piers. At E they carry the same square joints.
    const skin=e?Skin.panel:Skin.render
    const {count,spacing:step,gap}=jambs(p)
    m.wall(0,level-.067,.021,w,eave-level,e?frost:alabaster,skin,w/.783,14,.86)
    line(e?7:9,(e?6:8)*step,(u,i)=>{
      const main=Math.abs(u)<step*1.17
      const width=e?2.442:2.061
      if(e&&!main){
        for(const y of [2.171,6.549]){
          m.wall(u,y,.075,.641,3.42,glass,Skin.glass,1,2)
          m.wall(u,y+2.39,.087,.647,.065,frame)
        }
        return
      }
      if(i===0||i===8)return
      const y=level,leaf=e?3.293:3.027,lower=e?.427:.828,upper=e?1.288:1.237
      const a=leaf+lower,h=e?.773:2.205,crown=y+a+h+upper
      const w=width
      m.wall(u,y,.042,w+.18,eave-level-.44,frame)
      m.wall(u,y+.041,.053,w,leaf-.042,0x25333a,Skin.glass,2,2)
      m.wall(u,y+leaf,.066,w,lower,copper)
      m.at(u,y+a,.084,0,()=>grille(m,w,h,e))
      m.wall(u,y+a+h,.075,w,upper,0x895b46)
      m.wall(u,crown,.074,w,eave-.614-crown,0x614a3e,Skin.grille,1,35)
      m.detail(()=>{
        for(const s of [-1,0,1])m.box(u+w*.476*s,y,.113,.113,leaf,.12,main?copper:ink)
        for(const s of sides){
          m.box(u+s*.101,y+.889,.185,.037,.668,.05,0xc59f62)
          m.box(u+s*w*.527,y,.134,.106,eave-y-.742,.142,copper)
          m.box(u+s*(w/2+.133),y,.191,.146,eave-y-.263,.37,frost,skin)
        }
        m.box(u,y+.131,.116,w,.191,.106,copper)
        m.box(u,y+leaf-.167,.107,w,.118,.144,copper)
        for(let v=crown+.043;v<eave-.6;v+=.139)m.wall(u,v,.097,w,.057,0x4a3830)
      })
      if(!e&&Math.abs(u)<.04){
        m.wall(0,y,.214,w-.043,leaf,0x262629)
        m.wall(0,y+leaf,.225,w,.083,copper)
      }
    })
    line(count,(count-1)*step,u=>{
      // The door and the paving stay on the existing threshold.
      const w=step-gap
      m.box(u,level,.229,w,eave-level-.293,.48,e?frost:0xeee9e1,skin)
      if(e)m.wall(u,level,.481,w,eave-level-.293,frost,skin,2,14,.816)
    })
    if(e)return
    m.wall(1.941,level+.816,.498,.594,1.348,0x7f3427)
    m.wall(1.941,level+1.906,.511,.32,.152,0xdab990)
    m.wall(1.941,level+2.487,.498,.876,.607,0x544944)
    m.detail(()=>{
      for(let j=0;j<3;j++)m.wall(1.941,level+2.61+.119*j,.508,.627,.044,0xb7aa8f)
      for(const s of sides)m.box(1.941+.307*s,level,.506,.042,.836,.06,ink)
    })
    m.slab(0,level+.031,3.553,2.071,7.118,0xa13128)
  })
}

function lozenge(m:Model,x:number,y:number,z:number,r:number){
  const p=(k:number,d:number,t:number):V3=>[x+Math.sin(k*Math.PI/2)*d,y+Math.cos(k*Math.PI/2)*d,z+t]
  for(let k=0;k<4;k++){
    m.quad(p(k,r,0),p(k,r-.039,.033),p(k+1,r-.039,.033),p(k+1,r,0),k%3?shade:frost)
    m.quad(p(k,r-.039,.033),p(k,r-.076,0),p(k+1,r-.076,0),p(k+1,r-.039,.033),k%3?frost:cap)
  }
}

function relief(m:Model,w:number,main:boolean,y:number) {
  m.at(0,y,.445,0,()=>{
    const centre=w/2-.761
    for(const s of sides){
      lozenge(m,s*(w/2-.384),0,0,.274)
      for(const k of [.051,.13])m.box(s*(centre+k),-.246,.014,.03,.492,.043,shade)
      m.box(0,s*.243,.003,centre*2,.051,.061,s<0?frost:cap)
      for(const sign of sides){
        const a=centre-.064,b=s*.239
        m.beam([a*sign,b,.022],[(a-.08)*sign,b*.49,.025],.021,cap,5)
        m.beam([a*sign,b,.035],[(a-.08)*sign,b*.49,.046],.021,frost,5)
      }
    }
    if(main)return
    const n=w>4?4:2
    line(n,centre*1.54*(n-1)/n,u=>{
      for(const shift of [0,.034]){
        const p=(x:number,y:number):V3=>[u+x,y+shift,.027+shift/2]
        const path=[p(-.135,.224),p(-.062,.084),p(.037,.007),p(.113,-.21)]
        for(let j=1;j<path.length;j++)m.beam(path[j-1],path[j],.025,shift?frost:0xbfbcb4,5)
      }
    })
  })
}

/** Two fretted beams frame a real opening with paired vertical bars.
 * Over the doors they bridge all three bays without an intermediate pier. */
function frettedLintel(m:Model,w:number,main:boolean) {
  m.box(0,0,0,w,.876,.891,frost,Skin.render)
  m.box(0,2.206,0,w,.865,.89,alabaster,Skin.render)
  for(const s of sides)for(let i=0;i<2;i++)
    m.box((w/2-.29-.407*i)*s,.862,-.221,.157,1.367,.534,alabaster)
  m.detail(()=>{
    for(const y of [.811,2.194])m.box(0,y,.36,w,.077,.27,0xd6d5cf)
    for(const y of [.433,2.556])relief(m,w,main,y)
  })
}

function keyFret(m:Model,u:number,y:number){
  // Two opposed keys at the centre of each E opening.
  m.at(u,y,-.082,0,()=>{
    const path=[[.042,.477],[.192,.477],[.192,.326],[.103,.326],[.103,.418],
      [.042,.418],[.042,.251],[.209,.251],[.209,.208],[-.214,.208]]
    for(const v of sides)for(const sign of sides){
      for(let j=1;j<path.length;j++){
        const [x,a]=path[j-1],[z,b]=path[j]
        const t=.39
        m.box((x+z)*.5*sign,v*((a+b)*.5-t)-(.028+Math.abs(a-b)/2),0,
          .058+Math.abs(z-x),.056+Math.abs(b-a),.111,0xaaa69a)
      }
    }
  })
}

/** White panelled piers, the through openings over the lower beam, and
 * the much wider stone nameplate in the centre of the new portico. */
function order(m:Model,p:Portico) {
  const e=p===bookPortico
  const {x,pitch,w,eave,level}=p
  const h=eave-(e?2.511:3.546),skin=e?Skin.panel:Skin.render
  const shaft=e?.879:.99,base=shaft+.311
  m.at(x,0,pierFront,0,()=>{
    for(const u of p.columns) {
      const v=u*pitch
      m.box(v,level,0,base,.794,1.353,alabaster,skin,.867)
      m.box(v,level+.779,0,base+.109,.143,1.463,cap)
      const rise=eave-level-1.312
      m.box(v,level+.917,0,shaft,rise,1.129,frost,skin,.897)
      m.box(v,eave-.902,.521,.425,.445,.989,cap)
      m.detail(()=>{
        if(e)m.wall(v,level+.913,.569,shaft,rise,frost,skin,1,14,.934)
        for(const y of [h+.166,e?h+.705:eave-1.279]){
          m.box(v,y,.583,.342,.326,.115,alabaster,Skin.granite)
          if(Math.abs(u)===4.5)for(const s of sides)m.box(v+s*shaft/2,y,0,.112,.339,.364,alabaster)
        }
      })
    }
    if(e) {
      m.box(0,h,0,w,.914,1.037,frost,skin)
      m.wall(0,h,.529,w,.914,frost,skin,38,2)
      m.box(0,h+1.645,0,w,.395,1.037,frost,skin)
      m.box(0,h+.832,.033,pitch-shaft,1.178,1.044,frost,skin)
      line(7,pitch*6,(u,i)=>{
        if(i===3)return
        for(const j of [-1.269,-.885,.885,1.269])m.box(u+j,h+.907,-.064,.115,.759,.326,alabaster)
        m.detail(()=>keyFret(m,u,h+1.261))
      })
      tablet(m,true,h+.898)
    }else{
      m.at(0,h,0,0,()=>frettedLintel(m,pitch*3-shaft+.01,true))
      for(const s of sides) {
        line(3,2*pitch,u=>m.at(3*pitch*s+u,h,0,0,()=>frettedLintel(m,pitch-shaft+.011,false)))
        m.at(s*pitch*4.5,h,-3.214,s*Math.PI/2,()=>frettedLintel(m,5.345,false))
        m.box(s*13.467,level+.413,0,3.32,.22,.829,alabaster,Skin.ashlar)
      }
      tablet(m,false,h+.859)
    }
    line(e?15:19,(e?7:9)*pitch,(u,i)=>{
      if(i%2)m.box(u,eave-.85,.468,.392,.424,1.164,cap)
      // The front three bays share a lintel, but their two brackets remain.
      else if(!e&&Math.abs(u)<pitch)m.box(u,eave-.88,.463,.427,.463,1.096,cap)
    })
  })
  const back=57.996
  m.box(x,eave-.569,(back+65.076)/2,w,.582,65.076-back,frost,skin,.942)
  m.detail(()=>{
    const n=e?7:9
    // Recessed square light fittings visible between the lintels.
    line(n,(n-1)*pitch,u=>{
      for(const z of [60.261,63.038]){
        m.box(x+u,eave-.653,z,.691,.097,.739,shade)
        m.box(x+u,eave-.673,z,.598,.028,.654,0xfff8db)
        m.box(x+u,eave-.689,z,.052,.026,.661,alabaster)
      }
    })
    for(const z of [59.011,61.661,64.27])
      m.box(x,eave-.603,z,w,.072,.083,0xc3c2bc)
    line(n+1,n*pitch,u=>m.box(x+u,eave-.633,61.576,.145,.088,6.724,0xdbd9cf))
  })
  tiledRim(m,[[x-w/2,65.047],[x+w/2,65.047],[x+w/2,back],[x-w/2,back]],eave,1.37,1.107,.167,
    0x316f62,alabaster,0x636262,false,{cast:true,deck:Skin.membrane})
}

function lantern(m:Model,x:number,y:number,z:number) {
  m.at(x,y,z,0,()=>{
    m.box(0,0,0,1.414,.333,1.414,cap,Skin.granite)
    m.box(0,.314,0,1.176,.257,1.176,frost)
    m.box(0,.57,0,.931,1.434,.931,0x9ea996,Skin.glass)
    m.box(0,1.957,0,1.26,.142,1.26,cap)
    m.detail(()=>{
      facade(m,.987,.987,()=>m.wall(0,.604,.019,.892,1.324,0xbdcec3))
      for(const u of sides)for(const v of sides)m.box(u*.48,.529,v*.48,.087,1.497,.087,frame)
    })
    facade(m,1.479,1.479,()=>{
      m.tri([-.74,2.079,0],[.74,2.079,0],[0,2.741,-.739],alabaster)
      m.beam([.74,2.112,0],[0,2.741,-.739],.065,0x968975,5)
    })
    m.column(0,2.624,0,.115,.341,0x867155,8,.061)
  })
}

export function cycad(m:Model,x:number,z:number,c:number,base=mainPortico.level,scale=1){
  m.at(x,base,z,0,()=>{
    m.column(0,.001,0,.311*scale,.509*scale,c,12,.427*scale)
    m.column(0,.497*scale,0,.454*scale,.114*scale,0x746043,12)
    m.column(0,.607*scale,0,.391*scale,.087*scale,0x625346,12)
    m.detail(()=>{
      m.column(0,.692*scale,0,.119*scale,.48*scale,0x68512d,6)
      for(let i=0;i<23;i++){
        const len=i%3===2?.552:1.087,tilt=i%3===2?.596:0
        const at=(t:number,w:number):V3=>[w*scale,(t*(.764+tilt)+.681*Math.sin(2.93*t))*scale,t*len*scale]
        m.at(0,.85*scale,0,i*2.398,()=>{
          for(let j=0;j<5;j++){
            const a=j/5,b=(j+1)/5,u=.118*Math.sin(a*Math.PI),v=.118*Math.sin(b*Math.PI)
            const green=i%2?0x436341:0x557648
            if(!j)m.tri(at(a,0),at(b,v),at(b,-v),green,Skin.foliage)
            else if(j===4)m.tri(at(a,-u),at(a,u),at(b,0),green,Skin.foliage)
            else m.quad(at(a,-u),at(a,u),at(b,v),at(b,-v),green,Skin.foliage)
          }
        })
      }
    })
  })
}

function steps(m:Model,p:Portico) {
  const {x,top,foot,steps:n,half,w,level}=p
  const run=(foot-top)/n
  m.box(x,-.533,(top+vestibule)/2,w,level+.533,top-vestibule,granite,Skin.granite)
  for(let i=0;i<n;i++){
    const h=lerp(ledge,level,(i+1)/n)
    m.box(x,0,foot-(i+.5)*run,half*2,h,run+.004,i%2?0xd4cec4:0xbebbad,Skin.granite,.729,true)
    m.detail(()=>m.box(x,h-.042,foot-i*run,half*2,.043,.082,frost))
  }
  for(const s of sides){
    const edge=x+s*(half+.224),z=(top+foot)/2
    m.box(edge,0,z,.449,level+.134,foot-top+.064,cap,Skin.granite)
    if(p===bookPortico) {
      const u=x+s*(half+3.664)
      m.box(u,0,z-.274,7.313,level+1.004,foot-top-.219,alabaster,Skin.panel)
      m.box(u,level+.991,z-.274,7.381,.179,foot-top+.039,frost)
      lantern(m,x+s*(half+.894),level+1.168,z+.093)
    }else{
      cycad(m,x+6.811*s,65.357,0x78663e)
    }
  }
}

function incline(m:Model) {
  const {l,r,top,foot}=ramp
  const h=mainPortico.level
  m.box((r+l)/2,0,(top+vestibule)*.5,r-l,h,top-vestibule,granite,Skin.granite)
  m.quad([l,ledge,foot],[r,ledge,foot],[r,h,top],[l,h,top],granite,Skin.granite)
  for(const u of [l,r]){
    m.quad([u,0,foot],[u,0,top],[u,h,top],[u,ledge,foot],cap,Skin.granite)
    const c=0x858782
    for(const y of [.127,.512,.928])m.beam([u,ledge+y,foot],[u,h+y,top],.041,c,6)
    line(7,foot-top,(a,i)=>m.column(u,lerp(h,ledge,i/6),a+(top+foot)/2,.049,.954,c,6))
  }
}

/** Two entrances to the west. Both have three sets of doors. Only the
 * original has stone lanterns and a narrow, central flight of steps. */
export function porticoes(m:Model) {
  m.slab(-6.67,ledge,69.937,151.396,23.877,0xccc5ba,Skin.paving)
  for(const p of colonnades) {
    steps(m,p)
    tallDoors(m,p)
    order(m,p)
    for(const s of sides) {
      m.slab(p.x+s*p.half,ledge+.01,74.062,.287,10.867,0x8f847a)
      m.slab(p.x+s*p.half*.927,ledge+.01,74.063,.083,10.869,shade)
    }
    m.slab(p.x,ledge+.009,77.773,p.half*2,.271,0x8e857f)
  }
  incline(m)
  for(const x of [-16.8,-57.95,-6.862,-25.87]) {
    const z=x===-16.8||x===-57.95?70.75:72.57
    m.box(x,.061,z,2.854,.247,2.854,cap,Skin.granite)
    m.box(x,.307,z,2.593,.076,2.593,0x777449,Skin.foliage)
  }
  visitor(m,mainPortico.x-2.922,ledge,70.73,-2.24,0x556d82)
  visitor(m,mainPortico.x+.327,mainPortico.level,62.72,2.818,0x8e442f)
  visitor(m,bookPortico.x+1.563,ledge,72.041,1.384,0xb79770)
  m.detail(()=>{
    for(const x of [46,61,-9]){
      line(7,5.83,(u,i)=>m.at(x+u,ledge,70.23+.282*Math.sin(i),.41+.38*Math.sin(i*4.7),
        ()=>bicycle(m,[0xb99243,0x527771,0x66666b][i%3],i%2===0)))
    }
  })
}
