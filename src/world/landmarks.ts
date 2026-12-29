import { Model, Skin } from './mesh.ts'
import { doors } from './collegeSites.ts'
import { ADMIN, ADMIN_BASE, ATHLETICS, MEMORIAL, PAVILION_BASE, SCIENCE } from './terrain.ts'
import { arch, arcadeHall, band, bracketRow, bronze, facade, finial, glass, jade, light, line, plaster, railing, roof, shadow, sides, stairs, stone, tile, turns, walnut, windowBay, wood } from './details.ts'
import { TAU, type V3 } from './math.ts'

function skylight(m: Model) {
  const green=0x346472
  const layer=(base:number,b:number,a:number,h:number,color:number)=>{
    m.box(0,base-.32,0,b*2,.32,b*2,jade)
    for(const angle of turns) m.at(0,base,0,angle,()=>{
      const p: V3=[-b,0,b], q:V3=[b,0,b], r:V3=[a,h,a], s:V3=[-a,h,a]
      m.quad(p,q,r,s,color,Skin.glass,8,4)
      m.beam(p,q,.18,band)
      m.beam(q,r,.182,bronze)
      for(let u=-.8;u<.9;u+=.2) m.beam([b*u,.02,b],[a*u,h+.02,a],.073,green,5)
      for(let i=1;i<4;i++) {
        const l=b+(a-b)*i/4
        m.beam([-l,h*i/4,l],[l,h*i/4,l],.068,green)
      }
    })
  }
  layer(0,17.72,13.2,1.93,0x346386)
  m.box(0,1.92,0,26.28,1.43,26.28,shadow)
  facade(m,26.28,26.28,()=>line(12,24.8,x=>m.box(x,1.86,.13,.26,1.24,.28,light)))
  layer(3.27,14.35,1.12,4.05,0x86afa9)
  m.column(0,7.24,0,1.54,.5,band,12)
  finial(m,7.62,1.97)
}

function dome(m:Model,y:number,r:number,h:number,col:number) {
  m.column(0,y-.2,0,r*1.03,.25,band,24)
  m.ellipsoid(0,y,0,r,h,r,col,28,10,true)
  for(let k=0;k<12;k++) {
    const u=k*TAU/12
    const pt=(t:number):V3=>[r*Math.cos(t)*Math.sin(u),y+h*Math.sin(t),r*Math.cos(t)*Math.cos(u)]
    for(let i=0;i<8;i++) m.beam(pt(i*TAU/32),pt((i+1)*TAU/32),r*.012,shadow,5)
  }
  m.column(0,y+h,0,r*.075,.2,bronze)
}

export function administration(m:Model) {
  m.at(ADMIN.x,ADMIN_BASE,ADMIN.z,ADMIN.yaw,()=>{
    // Main hall faces north across the playing field.
    m.box(0,-1.36,0,29.34,22.5,32,stone,Skin.stone,.8,true)
    m.box(0,.1,0,29.95,1.06,32.66,band,Skin.stone)
    m.box(0,17.48,0,30.21,.53,32.92,band)
    m.box(0,18.01,0,30.38,.21,33.12,light)
    m.box(0,18.22,0,28.87,2.98,31.8,plaster)
    m.box(0,21.17,0,30.6,.56,33.61,shadow)
    facade(m,29.34,32,(w,i)=>{
      line(11,w-2.84,x=>windowBay(m,x,18.68,-.08,1.52,1.51,band,2,2,false))
      bracketRow(m,w,21,21.2,.13)
      for(const s of sides) {
        m.box(s*(w/2-.69),0,.12,1.24,17.44,.5,plaster,Skin.stone,.83)
        m.box(s*(w/2-.69),16.81,.27,1.55,.37,.58,light)
      }
      if(i!==0) {
        line(6,21.4,x=>windowBay(m,x,2.24,.01,3.18,12.54,shadow,3,7))
        return
      }
      for (const s of sides) {
        m.box(s*7.48,2.59,.08,6.31,12.68,.37,shadow)
        m.wall(s*7.48,2.74,.29,6.04,12.39,glass,Skin.glass,6,9)
        m.box(s*7.48,2.47,.34,.27,12.81,.37,band)
        for(const v of [5.9,9.24,12.51]) m.box(s*7.48,v,.28,6.64,.22,.41,band)
        m.box(s*3.62,2.46,.36,.64,10.34,.78,light)
      }
      m.box(0,2.55,.08,6.2,8.33,.61,shadow)
      m.wall(0,2.77,.41,5.68,7.67,glass,Skin.glass,6,7)
      m.box(0,3,.52,.17,7.62,.19,stone)
      m.box(0,6.38,.51,5.72,.22,.18,band)
      m.box(0,10.7,.18,8.6,3.36,.87,light)
      m.label(0,12.37,.64,7.94,2.58,'武汉大学','#a53529','#eadbbc')
      m.box(0,2.47,.35,22.88,.25,1.25,light)
    })
    m.at(0,21.76,0,0,()=>skylight(m))
    m.box(0,0,16.87,26.08,2.55,2.17,band,Skin.stone)
    stairs(m,0,.04,23.57,12.28,2.52,5.65,15,true)
    for(const s of sides) {
      m.at(s*11.88,0,23.14,0,()=>{
        m.box(0,0,0,5.33,9.51,5.31,plaster,Skin.stone,.86)
        m.box(0,4.15,0,5.61,.37,5.64,band)
        m.box(0,9.27,0,5.79,.45,5.81,band)
        facade(m,5.33,5.31,()=>{
          windowBay(m,0,5.15,0,1.21,2.99,walnut,2,4)
          m.box(0,4.81,.07,2.14,.24,.42,band)
        })
        dome(m,9.72,2.53,2.08,0x8d8170)
        railing(m,[-2.51,4.38,2.93],[2.51,4.38,2.93],.7,2,stone)
      })
      for(const b of [-12.16,13.75]) m.at(s*33.43,0,b,0,()=>arcadeHall(m,15.82,11.7,21.22,3,.92))
      m.box(s*23.68,-1.2,-21,21.32,10.31,8.67,stone,Skin.stone)
      roof(m,s*23.68,9.53,-21,24.86,10.79,2.71,{simple:true})
      m.box(s*33.4,0,.49,7.4,6.38,9.67,band)
    }
    // Retaining terrace, double return staircases and masonry portal.
    m.box(0,-.41,4,103,.48,60.17,0xe0d3bb,Skin.paving)
    m.slab(0,.09,30,104,7.84,0x9b9c91,Skin.road)
    m.box(0,-10.1,35,98,10.13,1.92,0xb3a387,Skin.stone,.56)
    m.box(0,-.2,35.07,100,.36,2.5,stone)
    for (const s of sides) {
      railing(m,[s*21.55,0,35.89],[s*49,0,35.89])
      railing(m,[0,0,35.89],[s*17.6,0,35.89])
      // Step flights are solid all the way down to the retaining wall.
      m.at(s*4.66,-5.8,38.5,-s*Math.PI/2,()=>{
        stairs(m,0,0,0,4.2,5.8,12.94,35,true,-4.35)
      })
      m.at(s*8.24,-7.27,42.73,s*Math.PI/2,()=>{
        stairs(m,0,0,0,4.2,1.47,3.58,9,true,-2.9)
      })
      m.at(s*20.87,-10,42.73,s*Math.PI/2,()=>{
        stairs(m,0,0,0,4.2,2.73,6.11,17,true,-.14)
      })
      m.box(s*11.5,-10.13,42.73,6.52,2.86,4.18,0xb6a489,Skin.stone,.62)
      m.box(s*11.5,-7.38,42.73,6.64,.16,4.21,stone,Skin.paving)
      railing(m,[s*8.24,-7.22,44.71],[s*14.76,-7.22,44.71])
      railing(m,[s*8.24,-7.22,40.76],[s*14.76,-7.22,40.76])
      m.box(s*19.58,-10.18,38,3.96,10.18,5.21,0xb09f82,Skin.stone,.67)
      m.box(s*19.58,-.06,38,4.12,.16,5.21,stone,Skin.paving)
      railing(m,[s*17.6,.08,40.48],[s*21.5,.08,40.48])
      railing(m,[s*21.5,.08,40.48],[s*21.5,.08,35.89])
      m.box(s*3.83,-10.12,40.55,1.66,4.33,8.5,0xb3a081,Skin.stone,.68)
      m.box(s*35.26,-10.1,40.72,27.38,3.01,1.69,0xa4967b,Skin.stone,.64)
      m.box(s*35.26,-7.15,40.72,27.55,.17,1.89,light)
    }
    m.at(0,-10,44.79,0,()=>{
      arch(m,3.03,.74,4.21,0,-6.56,band,light)
      m.wall(0,0,-2.5,6.08,3.91,0x3d382e,Skin.grille,15,1)
      m.slab(0,4.22,-4.49,9.32,9.34,stone,Skin.paving)
      railing(m,[-4.66,4.22,-.08],[4.66,4.22,-.08])
    })
  })
}

export function scienceHall(m:Model) {
  m.at(SCIENCE.x,SCIENCE.base,SCIENCE.z,SCIENCE.yaw,()=>{
    m.column(0,-.7,0,17.46,15.21,stone,8,17.26,Skin.stone)
    m.column(0,14.38,0,17.62,1.18,band,8,17.77)
    m.column(0,15.57,0,14.07,3.1,light,12)
    for(let i=0;i<8;i++) m.at(0,0,0,i*TAU/8,()=>{
      m.box(0,.15,16.2,13.47,1,.47,band)
      line(3,7.8,x=>windowBay(m,x,3,16.19,2.96,9.34,walnut,3,6))
      m.box(0,11.46,16.26,12.14,.57,.72,band)
      m.box(0,3,16.23,.46,9.48,.43,stone)
      m.box(0,15.75,13.22,6.1,1.91,.15,glass,Skin.glass)
    })
    dome(m,18.68,13.64,8.5,0x918778)
    stairs(m,0,0,22.74,11.54,2.86,6.55,17,true)
    for(const s of sides) {
      m.at(s*42.88,0,-16,0,()=>arcadeHall(m,37.6,14.2,17.54,4))
      m.at(s*42.41,0,7.9,0,()=>arcadeHall(m,36.81,12.6,13.12,3))
      m.box(s*21.13,-1,6.5,12,8.82,7.73,band,Skin.stone)
      roof(m,s*21.13,8.13,6.5,14.6,9.59,2.65,{simple:true})
      m.box(s*50,-.9,-3.8,7.72,10.2,11.1,stone,Skin.stone)
    }
    // A side entrance to the northeastern wing, sharing the historic walls.
    const {localFrame:f,front,landing,width,rise,run}=doors.durham
    m.at(f.x,0,f.z,f.yaw,()=>{
      stairs(m,0,.087,front,width,rise,run,4,false,-.23)
      m.box(0,-.23,landing/2,width,.317+rise,landing+.025,band,Skin.stone)
      m.box(0,.62,.21,3.74,3.49,.77,band,Skin.stone)
      for(const s of sides){
        m.box(1.47*s,.67,.62,.41,3.38,.44,light,Skin.stone)
        m.box(1.47*s,.67,.62,.53,.41,.54,stone)
        m.box(.58*s,.68,.62,1.15,2.41,.07,wood)
        m.wall(.58*s,1.56,.665,.98,1.38,glass,Skin.glass,3,4)
        m.box(.11*s,1.45,.71,.046,.39,.05,bronze)
      }
      m.box(0,3.06,.6,2.57,.58,.21,walnut)
      m.wall(0,3.14,.72,2.35,.39,glass,Skin.glass,8,1)
      m.box(0,3.79,.51,4.17,.3,1.06,stone)
      m.box(0,4.09,.56,4.39,.13,1.15,light)
      m.box(0,3.44,.72,3.07,.48,.14,walnut)
      m.label(0,3.67,.81,2.91,.46,'武汉大学杜伦大学联合学院','#f1e1ae','transparent')
    })
    m.box(0,-.52,19.38,134,.59,13.75,0xe0d4c2,Skin.paving)
    stairs(m,0,-7.98,37.65,11.54,8.05,11.4,47,true)
    stairs(m,0,-12.92,62.56,11.54,5.1,8.14,30,true)
    for(const side of sides) {
      railing(m,[side*5.8,.08,26.12],[side*60,.08,26.12])
    }
  })
}

export function songqing(m:Model) {
  m.at(-232,15,149,Math.PI/2-.1,()=>{
    m.box(0,-.93,0,43.7,12.04,27.6,stone,Skin.stone,.85)
    m.box(0,.12,0,45.32,.88,29.84,band,Skin.stone)
    m.box(0,5.79,0,45.63,.73,29.28,band,Skin.stone)
    facade(m,43.7,27.6,(width,i)=>{
      line(i%2?7:11,width-3.81,x=>{
        windowBay(m,x,1.26,.08,2.53,3.94,wood,4,4)
        windowBay(m,x,6.86,.08,2.63,3.2,walnut,4,4)
      })
      line(i%2?8:12,width-.52,x=>m.box(x,.5,1.39,.6,10.64,.6,band,Skin.stone))
      bracketRow(m,width,i%2?13:19,10.98,1.34)
    })
    stairs(m,0,0,18.31,19.9,.98,3.64,6)
    roof(m,0,11.59,0,50.56,34.34,5.72,{hip:true,lift:1.51})
    m.box(0,13.1,0,37.9,3.16,19.68,shadow)
    facade(m,37.9,19.68,(width)=>m.wall(0,14.24,.05,width,1.64,glass,Skin.glass,width/1.54,2))
    roof(m,0,16.49,0,40.58,22.16,3.26,{lift:.65})
    m.box(0,18.51,0,35.21,2.61,12.54,shadow)
    facade(m,35.21,12.54,(width)=>m.wall(0,18.73,.05,width,1.94,glass,Skin.glass,width/1.63,2))
    roof(m,0,21.46,0,37.86,15.62,2.8,{lift:.24})
  })
}

function pagodaRoof(m: Model, y: number, r: number, h: number, top: number, n=8) {
  for(let j=0;j<n;j++) m.at(0,y,0,j*TAU/n,()=>{
    const point=(u:number,v:number):V3=>{
      const a=u*Math.PI/n, radius=(1-v)*r+v*top
      return [Math.sin(a)*radius,h*(.45*v+.55*v*v)+.64*Math.pow(u,4)*(1-v),Math.cos(Math.PI/n)*radius]
    }
    for(let i=0;i<8;i++) {
      const a=i/4-1,b=a+.25
      for(let k=0;k<5;k++){
        const s=k*.2,t=s+.2
        m.quad(point(a,s),point(b,s),point(b,t),point(a,t),tile,Skin.roof,.96,h/5)
        if (!i) m.beam(point(a,s),point(a,t),.12,bronze)
      }
      m.beam(point(a,0),point(b,0),.12,jade)
    }
  })
}

export function mountainTower(m:Model) {
  m.at(679,85,721,-.21,()=>{
    m.column(0,-1,0,8.5,1.21,band,8,8.5,Skin.paving)
    m.column(0,.21,0,5.97,8.59,stone,8,5.67,Skin.stone)
    m.column(0,.21,0,6.23,.95,band,8,6.23,Skin.stone)
    m.column(0,8.79,0,6.41,.41,shadow,8)
    pagodaRoof(m,9.3,7.65,2.79,3.57)
    m.column(0,11.56,0,3.9,3.46,plaster,8)
    for(let i=0;i<8;i++) m.at(0,0,0,i*TAU/8,()=>{
      windowBay(m,0,3.24,5.47,1.61,3.48,wood,3,5)
      windowBay(m,0,12.24,3.61,1.74,2.33,walnut,3,3)
      bracketRow(m,3.08,4,15.03,3.54)
      m.column(-2.15,.8,5.27,.24,8.27,band,8)
    })
    pagodaRoof(m,15.06,5.95,3.9,.25)
    finial(m,18.78,.76)
  })
}

/** Three shallow steps, an open hexagonal bay and a stone memorial. */
export function memorialPavilion(m:Model) {
  m.at(MEMORIAL.x,PAVILION_BASE,MEMORIAL.z,0,()=>{
    const cinnabar=0xa83828
    m.column(0,-.38,0,5.48,.429,band,18,5.48,Skin.paving)
    m.box(0,-.16,8.13,2.56,.224,7.6,0xd4c9b0,Skin.paving)
    for(const s of sides)m.box(s*1.29,-.17,8.13,.15,.268,7.4,stone)
    for(let i=0;i<3;i++) {
      const r=4.25-i*.34
      m.column(0,i*.17-.12,0,r,.29,i===2?stone:band,6,r,Skin.paving)
    }
    m.box(0,.51,0,1.18,.2,.9,band,Skin.stone)
    m.box(0,.71,0,.86,.14,.63,light)
    m.box(0,.85,0,.58,1.46,.27,0xcac4af,Skin.stone)
    m.box(0,2.31,0,.69,.1,.37,stone)
    for(let i=0;i<6;i++)m.at(0,0,0,i*TAU/6,()=>{
      const x=-1.43,z=Math.sqrt(3)*1.43
      m.column(x,.51,z,.29,.23,shadow,10)
      m.column(x,.74,z,.23,.15,band,10,.175)
      m.column(x,.89,z,.17,3.41,cinnabar,12,.153)
      m.column(x,3.57,z,.21,.13,bronze,12)
      m.box(x,3.7,z,.48,.21,.52,jade)
      m.box(0,3.91,z,2.86,.26,.33,cinnabar)
      m.box(0,4.17,z,2.86,.14,.41,bronze)
      for(const s of sides) {
        m.beam([x,3.73,z],[x+s*.58,3.99,z],.09,cinnabar,5)
        m.beam([s*1.31,4.16,z],[s*1.97,4.78,3.46],.09,jade,5)
      }
      for(let j=0;j<8;j++){
        const t=j*.125-.4375
        m.beam([t*1.9,4.16,1.62],[t*3.88,4.42+.53*(t*2)**4,3.43],.058,cinnabar,5)
      }
    })
    m.box(0,3.57,2.69,1.83,.58,.13,bronze)
    m.label(0,3.86,2.76,1.74,.49,'六一纪念亭','#ffdfa0','#284240')
    m.column(0,4.26,0,3.33,.15,walnut,6)
    pagodaRoof(m,4.42,4.1,2.03,.16,6)
    finial(m,6.39,.38)
  })
}

export function* otherHalls() {
  const m=new Model()
  m.at(-125,34,4,-.265,()=>arcadeHall(m,47.5,10.4,20.38,2))
  m.at(-177,34,-10,-.265,()=>arcadeHall(m,49,10.4,20.38,2))
  yield m
}

export function athleticField(m: Model) {
  const [x,z]=ADMIN.world(0,140)
  m.at(x,ATHLETICS+.076,z,-.108,()=>{
    // Stadium outline formed by 2 straight segments and 2 semicircles.
    const oval=(r:number,y:number,color:number)=>{
      const pts:[number,number][]=[]
      for (const s of sides) for(let i=0;i<=30;i++) {
        const a=i*Math.PI/30
        pts.push([s*r*Math.cos(a),s*(33+r*Math.sin(a))])
      }
      m.polygon(pts,y,color)
    }
    oval(60,.01,0xb96850)
    for(let i=0;i<=7;i++){
      const r=60-1.22*i
      oval(r,.02+.012*i,0xf9dbb5)
      oval(r-.108,.026+.012*i,0xc78167)
    }
    oval(51.2,.128,0x91ae63)
    for(let i=0;i<12;i++) m.slab(0,.14,48.125-8.75*i,68,8.75,i%2?0x91ad59:0x9cb868,Skin.court)
    for(const s of sides) {
      m.slab(s*34,.154,0,.17,105,light)
      m.slab(0,.154,s*52.5,68,.17,light)
      for(const [w,d] of [[40,16.5],[18.32,5.5]]) {
        for(const sign of sides) m.slab(w/2*sign,.157,s*(52.5-d/2),.16,d,light)
        m.slab(0,.158,s*(52.5-d),w,.16,light)
      }
      for(const sign of sides) m.column(sign*3.67,.16,s*52.5,.075,2.43,light,6)
      m.beam([-3.67,2.59,s*52.5],[3.67,2.59,s*52.5],.085,light)
      for(let i=0;i<6;i++) m.box(s*(63.6+i*.85),0,0,.88,.43*(i+1),75,band,Skin.stone,.7)
    }
    m.slab(0,.154,0,68,.17,light)
    for(let i=0;i<48;i++) {
      const a=i*TAU/48,b=(i+1)*TAU/48
      m.beam([9.15*Math.cos(a),.153,9.15*Math.sin(a)],[9.15*Math.cos(b),.153,9.15*Math.sin(b)],.079,light,4)
    }
  })
}
