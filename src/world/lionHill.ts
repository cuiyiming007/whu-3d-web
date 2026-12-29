import { Model, Skin } from './mesh.ts'
import { band, bronze, light, stone, gray, plaster, jade, tile, wood, walnut, shadow, glass, bracketRow, facade, finial, line, railing, roof, sides, stairs, arch, windowBay } from './details.ts'
import { AVENUE, LIBRARY, ARCHES, DORM, stepFront, RISER } from './terrain.ts'
import type { V3 } from './math.ts'

function gallery(m:Model,side:number) {
  // Each passage opens onto the stairs on the back of a gateway, with a row
  // of successively higher entrances named after the Thousand Character Classic.
  m.at(side*2.83,0,43.9,-side*Math.PI/2,()=>{
    for(let i=0;i<9;i++) {
      const z=(i-4)*2.76
      const x=side*z
      for(let j=0;j<4;j++){
        if(2.15+j*3.7 < 15-(z+11)*.535) continue
        windowBay(m,x,1.38+j*3.72,0,1.37,1.95,wood,2,3)
      }
    }
    for(let j=1;j<=3;j++) {
      const h=19*j*RISER, pos=stepFront(19*j)+.78
      const x=(pos-43.9)*side
      m.box(x,h-.04,.08,2.10,2.86,.3,band)
      m.wall(x,h,.246,1.72,2.68,walnut)
      m.wall(x,h+.12,.26,1.51,2.36,wood,Skin.grille,6,1)
      m.box(x,h+2.72,.105,2.34,.18,.46,light)
      m.detail(()=>{
        m.box(x,h+1,.3,.064,.35,.15,bronze)
        m.box(x,h+3.02,.04,1.1,.38,.18,shadow)
      })
    }
  })
}

function gateway(m:Model,x:number) {
  m.at(x,AVENUE,0,0,()=>{
    const r=2.84
    const h=LIBRARY-AVENUE
    for(const s of sides) {
      m.box(5.33*s,-.55,62,5,16.57,9.39,stone,Skin.stone,.73,true)
      m.box(5.33*s,.08,66.8,5.06,.74,.42,band,Skin.stone)
      m.box(5.33*s,.79,66.88,5.2,.18,.64,light)
      m.box(7.67*s,.8,66.71,.34,h-.78,.27,band)
      m.box(3.06*s,.8,66.72,.4,8.0,.2,band)
      for(let i=0;i<4;i++) windowBay(m,s*6.18,1.75+i*3.55,66.74,1.04,1.56,wood,2,3)
      windowBay(m,s*1.78,12.9,66.77,1.20,1.9,wood,2,3)
      m.at(0,0,57.23,Math.PI,()=>windowBay(m,s*1.78,12.9,0,1.20,1.9,wood,2,3))
      m.box(5.33*s,15.33,62,5.03,.19,9.59,light)
      gallery(m,s)
      m.detail(()=>{
        for (let j=0;j<3;j++) {
          const a=s*(3.45+j*.47)
          m.box(a,2.1,66.735,.11,6.0,.1,light)
        }
        m.column(s*3.2,8.28,66.85,.29,.19,bronze,8)
      })
    }
    arch(m,r,8.58,h,66.76,57.26,stone,0xe1c9a1)
    // The opening has real depth. Recesses, arch scrolls and lamps face the stairwell.
    m.detail(()=>{
      for (const s of sides) {
        for(let i=0;i<18;i++){
          const point=(t:number):V3=>[s*(2.93+Math.sin(t)*(.22-t*.017)),8.88+Math.cos(t)*(.22-t*.017),66.844]
          m.beam(point(i*.5),point((i+1)*.5),.044,shadow,4)
        }
      }
      m.beam([0,10.25,61.8],[0,11.36,61.8],.045,walnut)
      m.ellipsoid(0,10.22,61.8,.21,.28,.21,0xffefc4)
      m.box(0,12.04,66.856,.44,.37,.18,light)
    })
    for(let i=0;i<95;i++) {
      const start=stepFront(i), end=stepFront(i+1)
      m.box(0,i*RISER-.24,(start+end)/2,5.72,RISER+.24,start-end+.01,i%19===18?gray:0xd7c9b4,Skin.paving,.77,true)
      m.detail(()=>m.box(0,(i+1)*RISER-.04,start,5.64,.04,.044,light))
    }
    for (const s of sides) {
      for(let i=0;i<5;i++){
        const a=stepFront(i*19), end=a-.312*19
        m.beam([s*2.72,i*19*RISER+.08,a],[s*2.72,(i+1)*19*RISER+.08,end],.115,band,4)
      }
    }
    m.box(0,h,DORM.towerZ,DORM.baseWidth,DORM.step,DORM.baseDepth,band,Skin.paving)
    m.box(0,h+DORM.step,DORM.towerZ,DORM.towerWidth,3.68,DORM.towerDepth,plaster,Skin.stone,.87)
    facadeTower(m,h)
    roof(m,0,h+4.3,62,15.65,11.23,3.55,{lift:1.12})
  })
}

function facadeTower(m:Model,h:number) {
  m.at(0,h,DORM.towerZ,0,()=>facade(m,DORM.towerWidth,DORM.towerDepth,(width,idx)=>{
    if (idx%2===0) {
      line(5,9.36,x=>windowBay(m,x,.65,0,1.88,2.28,wood,3,3))
      line(6,11.64,x=>m.box(x,.26,.08,.26,3.43,.27,stone))
    } else windowBay(m,0,.34,0,1.4,2.44,walnut)
    bracketRow(m,width,idx%2?8:12,3.91,0)
  }))
}

export function dormitories(m:Model) {
  const w=DORM.wellWidth, wing=(48.35-w)/2
  for(const x of DORM.bays) m.at(x,AVENUE,0,0,()=>{
    const y=LIBRARY-AVENUE
    // Uniform roof level, even though the base climbs the hillside.
    m.box(0,-.86,48.55,48.35,y-2.74,35.92,gray,Skin.stone,.75,true)
    const [[a,b],[c,d]]=DORM.wells
    for(const [lo,hi] of [[30.59,a],[b,c],[d,66.51]]) {
      m.box(0,y-3.6,(lo+hi)/2,48.35,3.6,hi-lo,stone,Skin.stone,.71,true)
      m.slab(0,y+.045,(lo+hi)/2,48.34,hi-lo,0xe6d9bf,Skin.paving)
    }
    for(const s of sides) {
      const center=s*(w+wing)/2
      m.box(center,y-3.6,(a+d)/2,wing,3.6,d-a,stone,Skin.stone,.79,true)
      m.slab(center,y+.045,(a+d)/2,wing,d-a,0xe6d9bf,Skin.paving)
      // A continuous band of lighter flagstones leads past both wells and
      // round the tower to the viewing edge above Cherry Blossom Avenue.
      m.slab(s*18.46,y+.054,47.19,2.38,33.12,0xf3e4cd,Skin.paving)
      for(const edge of sides)m.slab(s*18.46+edge*1.23,y+.058,47.19,.1,33.12,band)
      m.box(s*19.47,-.5,61.26,9.4,y-3.1,10.61,stone,Skin.stone,.75,true)
      m.box(s*23.87,y,45.04,.46,.69,25.8,stone)
      m.box(s*23.87,y+.69,45.04,.57,.14,25.9,light)
      m.box(s*23.87,y+.78,45.04,.63,.14,25.9,tile)
      m.box(s*23.85,y-.22,44.96,.82,.21,26.1,band)
    }
    m.box(0,-.3,(d+66.69)/2,34.5,15.09,66.69-d,0xcfc4ae,Skin.stone,.72,true)
    m.box(0,.0,66.66,37.64,1.19,.26,band,Skin.stone)
    m.box(0,1.18,66.68,37.66,.12,.44,light)
    // Two stepped light wells leave the corridor windows exposed at roof level.
    for (const [rear,front] of DORM.wells) {
      m.slab(0,y-3.52,(rear+front)/2,w,front-rear,0x938675,Skin.paving)
      for(const z of [rear,front]) {
        const back=z===rear
        m.box(0,y,z,w+.2,.39,.34,stone)
        m.box(0,y+.39,z,w+.42,.115,.49,light)
        m.at(0,y-3.51,z,back?0:Math.PI,()=>{
          line(10,w-3.6,u=>windowBay(m,u,.78,.06,1.67,2.02,wood,3,3,false))
          line(11,w-.27,u=>m.box(u,.11,.12,.24,3.36,.23,band))
          m.box(0,3.13,.11,w+.21,.24,.33,light)
        })
      }
      for(const s of sides) {
        m.box(s*w/2,y,(rear+front)/2,.35,.5,front-rear,stone)
        m.box(s*w/2,y+.39,(rear+front)/2,.46,.115,front-rear+.28,light)
      }
    }
    m.detail(()=>{
      const cloth=[0xe7cfaa,0x64899e,0xf5f1e4,0xbb7468,0xe5decd,0xb4cace]
      // Drying racks stand on the lower sun terrace, clear of the roof walk.
      const floor=y-3.52
      line(7,w-5,(u,i)=>{
        if((i+Math.floor(x/27))%3===0)return
        for (const side of sides)m.column(u+1.78*side,floor,d-1.45,.043,1.56,walnut,5)
        m.beam([u-1.79,floor+1.55,d-1.45],[u+1.79,floor+1.55,d-1.45],.046,band,4)
        line(i%2?3:4,2.7,(v,j)=>{
          const h=.55+.16*((i+j)%3)
          m.wall(u+v,floor+1.55-h,d-1.45,.67,h,cloth[(i+j+Math.abs(x/27))%6])
        })
      })
    })
    m.box(0,y,DORM.parapetZ,48.44,.65,.31,stone,Skin.stone)
    m.box(0,y+.65,DORM.parapetZ,48.54,.13,DORM.capDepth,0xc6baa6)
    m.detail(()=>{
      const length=48.54/28
      line(28,48.54-length,(u,i)=>m.box(u,y+.78,DORM.parapetZ,length-.014,.017,
        DORM.capDepth+.006,i%3===0?0xd8cebb:0xddd4c2))
    })
    m.box(0,15.44,66.67,37.64,.57,.18,band)
    for(let i=0;i<4;i++) line(11,33.15,(u,j)=>{
      const f=i===3 ? 1.55 : 1.83
      windowBay(m,u,1.67+i*3.48,66.71,f,1.88,wood,3,3)
      if(j<10) m.box(u+1.65,1.48+i*3.48,66.75,.23,2.85,.22,stone)
    })
    for (let i=0;i<4;i++) {
      const yy=1.38+3.48*i
      m.box(0,yy,66.69,37.68,.15,.31,band)
      m.box(0,yy+2.62,66.69,37.68,.11,.27,stone)
    }
    m.quad([-18.98,14.13,67.88],[18.98,14.13,67.88],[18.98,15.5,66.58],[-18.98,15.5,66.58],tile,Skin.roof,37.96,1.98)
    m.box(0,14,67.8,38.08,.14,.21,jade)
    m.box(0,15.45,66.57,38.1,.13,.29,bronze)
    if (Math.abs(x)>60) {
      const s=Math.sign(x)
      m.box(s*21.75,-.55,62.01,5.5,16.56,9.51,stone,Skin.stone,.78,true)
      m.box(s*23.87,y,62.07,.46,.65,8.58,stone)
      m.box(s*23.87,y+.65,62.07,.57,.14,8.58,light)
      m.at(24.2*s,0,48.5,s*Math.PI/2,()=>{
        line(9,31,(u,i)=>{
          for(let j=0;j<4;j++){
            if(j*3.8+3 < (16+u*s)*.44)continue
            windowBay(m,u,1.48+j*3.58,.03,i%3===0?1.05:1.55,1.9)
          }
        })
      })
    }
  })
  // All three stairways are accessible from both the roof terrace and the avenue.
  ARCHES.forEach(x=>gateway(m,x))
  m.box(0,LIBRARY-.84,11.2,215,.87,39.45,0xe6d8bc,Skin.paving)
  for(const x of [-54,0,54]) {
    m.slab(x,LIBRARY+.056,17.2,6.3,26.8,0xf2e4cb,Skin.paving)
    for(const s of sides) m.slab(x+s*3.14,LIBRARY+.06,17.2,.16,26.8,band)
  }
}

function libraryWing(m:Model) {
  m.box(0,-.72,0,10.55,13.2,14.8,stone,Skin.stone,.86,true)
  m.box(0,0,0,11.1,1.1,15.2,band,Skin.stone)
  m.box(0,1.1,0,11.02,.22,15.29,light)
  m.box(0,10.65,0,10.81,.21,15.1,band)
  facade(m,10.55,14.8,(width,i)=>{
    const count=i%2?6:4
    const span=width-3.97
    line(count,span,(u)=>{
      windowBay(m,u,2.94,.05,1.37,4.04,walnut,3,6)
      windowBay(m,u,7.57,.05,1.37,1.85,walnut,3,3)
      m.wall(u,10.14,.056,1.25,.47,glass,Skin.grille,4,1)
    })
    for (const s of sides) {
      const a=s*(width/2-.64)
      m.box(a,.82,.09,1.05,11.33,.39,stone,Skin.stone,.83)
      m.box(a,1.32,.19,1.26,.29,.58,band)
      m.box(a,10.66,.19,1.28,.24,.58,light)
      m.box(a,11.13,.19,1.51,.26,.8,band)
    }
    for (const h of [2.56,7.15,9.68]) m.box(0,h,.16,width-.94,.21,.24,band)
    bracketRow(m,width,count*2+2,12.38,0)
  })
  m.at(0,0,0,Math.PI/2,()=>roof(m,0,12.83,0,18.2,13.8,4.05,{lift:1.26}))
  m.at(0,0,6.34,0,()=>{
    const base=14.34
    for (let i=-3;i<=3;i++) m.box(i*.77,base,.08,.12,2.77-.51*Math.abs(i),.14,walnut)
    m.box(0,base+.72,.101,5.95,.13,.14,walnut)
    m.box(0,base+1.38,.101,3.68,.13,.14,walnut)
    for(const s of sides)m.beam([s*3.64,base+.05,.11],[0,base+2.63,.11],.105,band,5)
  })
}

export function oldLibrary(m:Model) {
  m.at(0,LIBRARY,0,0,()=>{
    m.box(0,-1.7,-20.97,26,18.55,25.56,stone,Skin.stone,.80,true)
    // South portico, with two projecting side reading rooms.
    m.box(0,0,-7.69,38.6,12.02,11.78,plaster,Skin.stone,.82,true)
    m.box(0,.12,-7.48,38.91,1.22,11.97,band)
    m.box(0,10.1,-7.51,38.8,.33,12.13,band)
    roof(m,0,12.35,-7.77,43.2,16.75,5.16,{lift:1.38})
    for (const s of sides) m.at(s*15.55,0,-6.54,0,()=>libraryWing(m))
    m.box(0,1.31,-1.76,18.72,9.52,.2,shadow)
    line(5,14.94,(x,i)=>{
      const portal=i!==0&&i!==4
      const w=3.04
      m.wall(x,1.49,-1.58,w,8.6,glass,Skin.glass,4,7)
      if (portal) {
        m.box(x,1.32,-1.49,2.99,4.03,.3,walnut)
        m.wall(x,1.54,-1.32,2.63,3.51,0x49616a,Skin.glass,4,4)
        m.box(x,1.32,-1.18,.12,3.97,.15,wood)
        m.box(x,5.36,-1.22,3.45,.24,.42,bronze)
      }
      m.wall(x,8.22,-1.29,2.69,1.72,0x3c4e4b,Skin.grille,10,4)
    })
    line(6,18.58,(x,i)=>{
      for(const s of sides) {
        const u=x+s*.20
        m.column(u,1.36,-1.11,.177,9.79,band,10,.156)
        m.box(u,1.3,-1.09,.38,.55,.55,light)
        m.box(u,10.17,-1.07,.43,.41,.57,light)
      }
      if(i===0||i===5) m.box(x,1.1,-.96,.72,10.5,.84,stone,Skin.stone)
    })
    m.box(0,7.98,-1.15,18.75,.17,.61,band)
    m.box(0,10.15,-1.1,19.5,.49,.68,stone)
    bracketRow(m,19.7,18,11.98,-1.03)
    m.box(0,10.4,-.6,7.05,1.38,.35,0x715039)
    m.label(0,11.12,-.407,6.85,1.11,'館　書　圖','#ffe5a2','#674735')
    m.box(0,.06,-.4,19.84,1.27,3.31,stone,Skin.paving)
    stairs(m,0,.055,4.7,17.54,1.3,3.53,8,true)
    for(const s of sides) m.box(s*9.26,.06,1.13,.91,1.25,4.91,band,Skin.stone)
    // North book stacks, service towers and the connecting central gallery.
    for(const s of sides) {
      m.at(s*18.11,0,-30.3,0,()=>{
        m.box(0,-2,0,16.75,16.3,15.49,stone,Skin.stone,.76,true)
        facade(m,16.75,15.49,(width)=>{
          line(6,width-3.75,x=>windowBay(m,x,2.73,0,1.33,8.55,walnut,2,7))
          line(7,width-1.22,x=>m.box(x,1.69,.13,.48,10.25,.46,band))
          bracketRow(m,width,14,14.08,0)
        })
        roof(m,0,14.57,0,19.74,18.4,4.6,{lift:.99})
      })
      m.column(13.02*s,2,-18,1.17,17,band,8)
      for(const h of [16.43,17.35,18.99]) m.column(13.02*s,h,-18,1.39,.29,light,8)
      m.box(12.56*s,13.5,-11.76,1.48,4.43,1.61,stone)
    }
    m.wall(0,1.54,-33.83,19.1,10.49,glass,Skin.glass,11,7)
    m.box(0,13.42,-19.75,27.7,3.65,21.8,stone,Skin.stone)
    m.box(0,16.99,-19.75,28.1,.41,22.4,light)
    for(const s of sides) {
      m.column(12.07*s,15.23,-8.6,.69,3.77,band,8)
      m.column(12.07*s,18.86,-8.6,.79,.23,stone,8)
      m.column(12.07*s,19.09,-8.6,.51,.83,band,8)
      m.column(12.07*s,19.92,-8.6,.68,.31,light,8)
    }
    // The crowning lantern has paired crossing gables, clerestory and a seven-ring finial.
    m.at(0,17.36,-16.38,0,()=>{
      m.box(0,0,0,21.6,6.13,19.02,plaster,Skin.stone,.92)
      m.box(0,2.61,0,21.97,.28,19.36,band)
      m.box(0,4.64,0,22.1,.27,19.48,light)
      m.box(0,5.66,0,22.32,.45,19.76,band)
      facade(m,21.6,19.02,(width,i)=>{
        const n=i%2?5:6
        line(n,width-3.91,x=>windowBay(m,x,3.03,0,2.28,1.41,shadow,4,2))
        line(n+1,width-.83,x=>m.box(x,2.75,.18,.74,2.91,.5,stone,Skin.stone))
        bracketRow(m,width,n*3,6.19,.17)
        line(5,6.8,x=>m.wall(x,.96,.027,1.15,.54,shadow,Skin.grille,4,2))
        if(!i) railing(m,[-11.72,.04,1.36],[11.72,.04,1.36],1.04,2.01,band)
        m.detail(()=>{
          line(n*3,width-1.21,x=>{
            m.beam([x,5.56,.09],[x,6.53,1.47],.116,bronze,5)
            m.box(x,6.31,1.06,.27,.23,1.03,walnut)
          })
        })
      })
      roof(m,0,6.68,0,25.49,25.49,7.51,{crossing:true,lift:2.72})
      finial(m,14.31,1.34)
    })
  })
}

export function flankingHalls(m:Model) {
  for(const s of sides) m.at(s>0?84:-73,LIBRARY,s>0?3:-4,s>0?0:-.138,()=>{
    m.box(0,-2,0,31.8,17.08,39,plaster,Skin.stone,.74,true)
    m.box(0,.06,0,32.39,.78,39.57,band)
    m.box(0,11.21,0,32.08,.25,39.31,light)
    m.box(0,14.74,0,32.21,.48,39.42,shadow)
    facade(m,31.8,39,(width,i)=>{
      const bays=i%2 ? 10 : 8
      line(bays,width-5.05,(x,j)=>{
        for(let level=0;level<3;level++) {
          const high = j<2 || j>=bays-2
          windowBay(m,x,1.48+level*3.34,0,high?1.24:1.78,high?2.52:1.73,walnut,3,3,false)
        }
        windowBay(m,x,11.92,0,2.75,2.27,wood,4,3)
      })
      line(bays+1,width-1.18,x=>m.box(x,11.36,.16,.49,3.67,.36,band))
      bracketRow(m,width,bays*2,15.24,0)
      for(const u of sides) m.box(u*(width/2-.55),0,.065,.74,14.99,.2,band,Skin.stone)
      if((s>0&&i===3)||(s<0&&i===1)){
        m.box(0,1,.15,7.62,5.98,.61,stone)
        windowBay(m,0,1.12,.52,5.5,4.7,wood,6,4)
        stairs(m,0,.04,3.42,7.51,1.08,3,7,true)
      }
    })
    m.at(0,0,0,Math.PI/2,()=>roof(m,0,15.69,0,42.83,35.26,7.83,{hip:true,lightwell:true,lift:s>0?1.65:.65}))
  })
}
