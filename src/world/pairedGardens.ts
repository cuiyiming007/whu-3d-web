import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { line, palm, sides } from './details.ts'
import { random, shade, type V3 } from './math.ts'
import { apron, lane, wall, front, guides, fanPalm, notice } from './pairedPlan.ts'

function readingStand(m:Model,no:number){
  const [x,z,yaw]=guides[no]
  m.at(x,apron,z,yaw,()=>{
    readingBoard(m,1.052,.57,.922,1.261,.114,.12,0x74422c,0xa04439)
    m.box(0,0,0,.324,.037,.238,0x60381e,Skin.metal)
    m.detail(()=>{
      line(5,.342,z=>{
        const y=1.096-.595*z
        m.beam([-.448,y,z],[.448,y,z],.009,0xdebdac,4)
      })
      for(const s of sides)m.beam([s*.526,.922,.285],[s*.526,1.261,-.285],.012,0xb46b53,4)
    })
  })
}

function plot(m:Model,no:number){
  const seed=random(2493+no)
  if(no===4){
    const {x,z,h}=fanPalm
    m.column(x,.073,z,1.58,.068,0x69783e,25,1.589,Skin.lawn)
    palm(m,x,z,h,.129,1.187)
    // Fan-shaped leaves hang below the fresh crown. The folded faces
    // alternate in colour, with narrow slits at the tips.
    for(let i=0;i<17;i++){
      const a=i*2.399,dx=Math.sin(a),dz=Math.cos(a)
      const leaf=(r:number,w:number,y:number):V3=>[x+dx*r+dz*w,h+y,z+dz*r-dx*w]
      const b=leaf(.958,.008,.448-i*.099)
      m.beam([x,h,z],b,.058,0x6c6638,5)
      for(let j=-8;j<9;j++){
        const tip=(k:number,fold:number)=>leaf(
          1.986-.007*k*k+fold,.127*k,.236-i*.147-.857*Math.cos(.139*k)+fold)
        m.tri(b,tip(j-.477,0),tip(j,.059),i<10?0x3b582b:0x32442d)
        m.tri(b,tip(j,.059),tip(j+.477,0),i<10?0x516e35:0x455429)
      }
    }
    // The smaller wooden notice sits behind the palm, near the brass plate.
    m.at(notice.x,apron,notice.z,.379,()=>{
      for(const s of sides)m.box(s*.326,0,0,.046,1.415,.07,0x70492e)
      m.box(0,.869,0,.783,.454,.079,0x967045,Skin.decking)
      m.detail(()=>m.wall(0,.968,.042,.634,.17,0xcab18d,Skin.grille,5,3))
    })
    m.detail(()=>{
      for(let j=0;j<43;j++){
        const a=j*2.338,r=.278+.406*seed()
        const t:V3=[x+r*Math.sin(a),h-3.066+seed()*1.346,z+r*Math.cos(a)]
        m.beam([x,h-.424,z],t,.067,shade(0x775c3c,.823+.429*seed()),4)
      }
      for(let j=0;j<114;j++){
        const a=j*2.399,r=1.565*Math.sqrt(seed())
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
        m.tri([u-.066,.132,v],[u+.048,.132,v+.061],[u,.201+seed()*.159,v-.05],shade(0x869b43,.68+.67*seed()))
      }
    })
  }else if(no===5){
    m.box(.019,apron,4.67,5.826,.041,2.873,0x776846,Skin.lawn)
    for(const s of sides){
      m.column(s*2.006,.127,4.062,.039,2.022,0x836343,7,.017)
      m.ellipsoid(s*.947,.47,3.674,.412,.431,.367,0x4c6a33,9,5,false,Skin.foliage)
      m.detail(()=>line(5,1.267,(y,j)=>{
        const x=s*2.006
        m.beam([x,1.216+y,4.062],[x+(j%2?.218:-.267),1.612+y,4.062+.218*Math.cos(j*4.32)],.014,0x815d35,4)
      }))
    }
    m.detail(()=>{
      for(let j=0;j<48;j++){
        const x=seed()*4.959-2.488,z=4.819+seed()*1.119,h=.159+seed()*.128
        m.ellipsoid(x,h-.017,z,.137,.151,.117,shade(0x658139,.881+seed()*.32),5,3,false,Skin.foliage)
        if(j%3===0)m.column(x,h+.117,z,.072,.059,j%2?0x9d382e:0xd8b062,5)
      }
    })
  }else if(no===9){
    // The flowering tree stands in the rounded end of the planting bed.
    m.column(-2.258,.082,4.994,1.501,.05,0x615238,20,1.51,Skin.lawn)
    m.box(.006,apron,4.782,4.596,.041,3.104,0x675b44,Skin.lawn)
    const root:V3=[-2.341,.126,5.178]
    m.column(...root,.131,2.363,0x564635,7,.078,Skin.rubble)
    // Pick all eleven crowns before the blossom callbacks draw from
    // the same sequence, even when the trim is generated immediately.
    const crowns=Array.from({length:11},()=>shade(0x375937,.85+.379*seed()))
    for(const [j,tint] of crowns.entries()){
      const a=j*2.399,d=1.159-.061*j
      const x=root[0]+Math.cos(a)*d,z=root[2]+Math.sin(a)*d,y=2.539+.332*j
      m.beam([root[0],1.658,root[2]],[x,y,z],.069,0x614834,5)
      m.ellipsoid(x,y,z,1.052,1.326,1.021,tint,9,6,false,Skin.foliage)
      m.detail(()=>{
        for(let i=0;i<4;i++){
          const u=Math.cos(i*1.584+a),v=Math.sin(i*1.584+a)
          m.ellipsoid(x+u*1.024,y+.37*seed(),z+v,.067,.069,.076,0xb53932,6,3,false,Skin.foliage)
        }
      })
    }
  }
  if(guides[no])readingStand(m,no)
}

export function pairedGardens(m:Model,no:number){
  plot(m,no)
  // Small drifts of leaves on the shaded stone, heavier below the trees.
  m.detail(()=>{
    const r=random(63*no+16)
    for(let i=0;i<181;i++){
      const rear=i<78
      const x=rear?r()*18-9:r()*7.378-3.689,z=rear?-front-.192-2.014*r():wall+.092+r()**1.163*3.351
      if(rear&&Math.abs(x)<2.389||!rear&&no===5&&Math.abs(x)<2.957)continue
      const y=rear?lane+.01:no===9&&z<6.321&&x<2.274?.141:apron+.009
      const a=r()*Math.PI*2,u=Math.cos(a)*.07,v=Math.sin(a)*.07
      const color=[0x76643b,0xa7884e,0xc7a264,0x8d5830][i%4]
      m.quad([x-u,y,z-v],[x-v*.44,y+.007,z+u*.44],[x+u,y,z+v],[x+v*.44,y+.007,z-u*.44],color)
    }
  })
}
