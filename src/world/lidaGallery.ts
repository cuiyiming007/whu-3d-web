import { Model, Skin } from './mesh.ts'
import { random, type V3 } from './math.ts'
import { sides } from './details.ts'

// The narrow strip of the gallery seen under the arch. Use warm washes
// for the spot above the frames, and abstract shapes for the old prints.
function panel(c:CanvasRenderingContext2D){
  c.scale(c.canvas.width/318,c.canvas.height/662)
  const lamp=c.createRadialGradient(127,145,40,131,148,487)
  lamp.addColorStop(0,'#ffcfac')
  lamp.addColorStop(.34,'#dda183')
  lamp.addColorStop(1,'#593e31')
  c.fillStyle=lamp
  c.fillRect(0,0,318,662)
  const box=(col:string,...args:[number,number,number,number])=>{
    c.fillStyle=col
    c.fillRect(...args)
  }
  for(const x of [27,240]){
    box('#652619',x,141,206,163)
    box('#ffdab0',x+5,146,196,153)
    box('#40271f',x+11,152,184,137)
    box('#a33722',x+11,277,184,12)
    box('#edb082',x+30,282,113,2)
  }
  const r=random(394)
  for(let i=0;i<180;i++)box(r()<.4?'#db9a70':'#a37153',251+r()*66,152+r()*55,3,4)
  box('#842c1d',240,307,82,61)
  for(let i=0;i<10;i++)box('#d29271',244,312+5*i,56+r()*34,2)
  for(const [x,y,a,coat] of [[99,199,8,'#673825'],[120,180,10,'#261d19'],[167,189,10,'#331f19'],
    [74,177,16,'#c38057'],[189,175,14,'#9e6241'],[145,193,14,'#281c19'],[295,203,11,'#31201a']] as const){
    c.fillStyle=coat
    c.beginPath()
    c.moveTo(x-2.25*a,277)
    c.lineTo(x-2.25*a,y+2*a)
    c.quadraticCurveTo(x,y-a,x+2.25*a,y+2*a)
    c.lineTo(x+2.25*a,277)
    c.fill()
    c.fillStyle='#f8bd8f'
    c.beginPath()
    c.ellipse(x,y,a,a*1.26,.18,0,Math.PI*2)
    c.fill()
    box('#57301f',x-a,y-a*1.26,a*1.6,a*.56)
  }
}

export function exhibit(m:Model,x:number,y:number,z:number,foyer=false){
  m.at(x,y,z,0,()=>{
    // The two glass cases meet to the right of the centre line.
    m.wall(0,0,0,1.147,2.635,0xffe1bb)
    const edge=foyer?.212:-.098
    if(foyer)m.label(0,1.23,.024,1.143,2.46,'序厅展板','#ffead3','#d89368',undefined,panel)
    else{
      m.wall(0,1.122,.018,1.062,.78,0x883c28)
      m.wall(0,1.148,.027,1.01,.726,0xfeebca)
      m.wall(0,1.216,.04,.936,.628,0xad7954)
    }
    for(const [l,r] of [[-.556,edge],[edge,.561]]){
      const u=(l+r)/2,w=r-l-.007
      m.box(u,.403,.243,w,.089,.426,0x4c3327)
      m.box(u,.493,.235,w,.184,.397,0xc59b72,Skin.glass)
      m.detail(()=>{
        for(const t of sides){
          m.box(u+t*(w/2-.041),0,.249,.081,.412,.384,0x49342c)
          m.box(u+t*(w/2-.006),.471,.435,.012,.21,.012,0x514435)
        }
        m.wall(u,.509,.439,w-.018,.124,0xbf8657)
        for(let j=0;j<3;j++)m.wall(u+w*(j-1)/3.5,.557,.446,w*.263,.032,j===1?0xf1cca1:0xe9b56c)
        m.box(u,.667,.439,w,.012,.016,0xa7825e)
      })
    }
  })
}

export function visitorDesk(m:Model,u:number,y:number,z:number){
  m.box(u,y,z+.352,.736,.068,.521,0x47434a)
  m.box(u,y+.067,z+.312,.544,.426,.274,0x58575d)
  const p=(s:number,t:number):V3=>[u+s*.491,y+.701+t*.208,z+.355-t*.263]
  m.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),0x6e6e72)
  m.box(u,y+.456,z+.616,.982,.049,.053,0x474446)
  m.box(u,y+.873,z+.089,.976,.042,.05,0x5a5654)
  for(const s of sides)m.beam(p(s,-1),p(s,1),.019,0x454044,5)
  const q=(s:number,t:number):V3=>[u+s*.437,y+.703+t*.169,z+.358-t*.2137]
  m.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),0x25262b,Skin.glass)
  m.box(u+.261,1.773,z+.02,.124,.123,.026,0xe5dad2)
  m.box(u,1.864,z+.016,.613,.015,.018,0xd2c7bd)
  m.box(u+.26,1.891,z+.021,.018,2.121,.021,0xddd4c8)

  // Slender vase on the front sill, with yellow cut flowers.
  const v=-5.055,w=7.068
  m.column(v,1.615,w,.044,.213,0xb7c7b1,8,.023,Skin.glass)
  for(const [dx,dy,dz] of [[-.048,.397,-.046],[.007,.423,.049],[.067,.376,0]]){
    m.beam([v,1.818,w],[v+dx,1.62+dy,w+dz],.005,0x455524,4)
    m.ellipsoid(v+dx*.5-.029,1.899,w+dz*.5,.039,.013,.022,0x657836,6,3)
    m.ellipsoid(v+dx,1.631+dy,w+dz,.044,.031,.043,0xfabe31,8,4)
  }

  const b=-2.253
  m.box(b,y,z+.283,.291,.526,.379,0x6085a1)
  m.box(b,y+.452,z+.283,.306,.096,.396,0x8798a8)
  m.box(b,y+.537,z+.283,.327,.021,.4,0x78abc9)
  m.box(b,y+.551,z+.283,.286,.083,.348,0x5988a9)
  m.box(b,y+.629,z+.275,.268,.019,.322,0x3a4757)
  m.wall(b,y+.555,z+.462,.208,.071,0x29323c)
}
