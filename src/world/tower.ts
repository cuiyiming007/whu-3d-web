import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { random, shade, TAU, type V3 } from './math.ts'
import { TOWER, TOWER_BASE } from './terrain.ts'
import { radius, wallZ, serviceDoor, lantern, lowRoof, highRoof, sill, lintel } from './towerPlan.ts'
import { tankFoot } from './towerGround.ts'
import { oldPaint, weatheredWash } from './towerWash.ts'
import { ironDoor } from './towerDoor.ts'
import { pavilionRoof } from './pavilionRoof.ts'

const lime=0xe3daba, ochre=0xb79d4d, shadow=0x8d8168, roof=0x3e6d78, trim=0xd5c9ab
const metal=0x393931, pine=0x372f29
const c=Math.cos(Math.PI/8),s=Math.sin(Math.PI/8)
const panel=1.387,skirt=.682,shoulder=4.817,ring=5.418

// The upper octagon is hollow. Light passes through two sets of bars
// when seen from the trail. Only the service door has a solid leaf.
function arch(m:Model,x:number,y:number,z:number,w:number,top:number,r:number,h:number,entry=false) {
  const depth=entry?.206:.176,inner=0x756855
  m.at(x,y,z,0,()=>{
    for(const side of sides) {
      const width=w-r-side*x
      const a=side*r,b=a+side*width
      if(entry)m.wall((a+b)/2,-y,0,width,skirt,ochre,Skin.lime)
      const start=entry?skirt-y:0
      m.wall((a+b)/2,start,0,width,top-start,lime,Skin.lime,width,top-start,.9)
      if(!entry){
        // Mitre the inside corners as well as the outside ones.
        const v=b-side*depth*s/c
        m.wall((a+v)/2,0,-depth,Math.abs(v-a),top,inner,Skin.lime)
      }
      const bottom=entry?-y:0
      m.quad([a,bottom,0],[a,bottom,-depth],[a,h,-depth],[a,h,0],trim,Skin.render,depth,h-bottom)
      m.box(a*.984,0,.002-depth,.029,h,depth*.107,metal)
    }
    const fill=(d:number,color:number)=>{
      m.wall(0,h+r,d,2*r,top-h-r,color,Skin.lime)
      for(let i=-8;i<8;i++){
        const a=p(i,d),b=p(i+1,d)
        if(i===-1)m.tri(a,[b[0],h+r,d],[a[0],h+r,d],color,Skin.lime)
        else if(i===0)m.tri(a,b,[b[0],h+r,d],color,Skin.lime)
        else m.quad(a,b,[b[0],h+r,d],[a[0],h+r,d],color,Skin.lime)
      }
    }
    function p(i:number,d:number):V3{
      const a=i*Math.PI/16
      return [r*Math.sin(a),h+r*Math.cos(a),d]
    }
    fill(0,lime)
    if(entry)ironDoor(m,depth)
    else fill(-depth,inner)
    for(let i=-8;i<8;i++) {
      const a=p(i,0),b=p(i+1,0),l=p(i,-depth),k=p(i+1,-depth)
      if(entry)m.tri([0,h,-depth],k,l,pine)
      m.quad(a,l,k,b,trim,Skin.render)
    }
    m.box(0,h-.017,-.086,2*r,.034,.044,metal)
    m.box(0,-.074,-depth/2+.024,2*r+.054,.078,depth+.078,trim,Skin.render)
    // Each upright flares from its own foot at the springing line.
    // The separate fanlight above the door has a single hub.
    for(let i=-3;i<=3;i++){
      const a=p(i*2,-.086),u=entry?0:r*i/4
      if(!entry)m.box(u,0,-.086,.027,h,.028,metal)
      m.beam([u,h,-.086],a,.017,metal,5)
    }
    m.detail(()=>{
      for(let i=-8;i<8;i++)m.beam(p(i,-.086),p(i+1,-.086),.021,metal,5)
      if(!entry)m.box(0,.077,-.085,r*2,.022,.029,metal)
    })
  })
}

function serviceWall(m:Model,z:number){
  const {x,foot,r,height}=serviceDoor
  arch(m,x,foot,z,panel,3.281,r,height,true)
  // Shallow circular air vent over the door.
  m.wall(0,3.335,z,2*panel,shoulder-3.335,lime,Skin.lime)
  m.at(-.242,4.284,z+.008,0,()=>{
    for(let i=0;i<16;i++){
      const point=(j:number,r:number,d:number):V3=>[Math.cos(j*TAU/16)*r,Math.sin(j*TAU/16)*r,d]
      m.tri([0,0,.003],point(i,.17,.003),point(i+1,.17,.003),pine)
      m.quad(point(i,.17,.003),point(i,.203,.041),point(i+1,.203,.041),point(i+1,.17,.003),shadow)
    }
    m.detail(()=>{
      for(const i of [-1,0,1])m.box(i*.078,-.148,.024,.014,.296,.02,0x676051)
    })
  })
}

function pipe(m:Model,x:number,z:number){
  const finish=0x535742
  m.beam([x,.037,z],[x,3.326,z],.042,finish,7)
  m.beam([x-.076,3.312,z],[x+.209,3.312,z],.028,finish,6)
  m.box(x-.013,2.607,z-.041,.285,.392,.154,0x67776b,Skin.metal)
  for(const h of [.399,1.473,2.602,2.994,3.341])m.box(x,h,z,.135,.037,.132,metal)
}

function tank(m:Model,j:number){
  const w=radius*s,z=radius*c,back=wallZ
  for(const side of sides){
    const x=side*(w+panel)/2
    m.box(x,0,back+.027,w-panel,skirt,.102,ochre,Skin.lime,.81)
    m.box(x,skirt,back+.027,w-panel,ring-skirt,.102,lime,Skin.lime,.84)
    // A pair of small consoles, one to each side of the octagonal arris.
    const u=side*(w-.284)
    m.box(u,ring+.01,z+.092,.213,.091,.257,trim)
    m.box(u,ring+.091,z+.109,.254,.067,.317,shadow)
    m.box(u,ring+.158,z+.137,.262,.184,.328,trim,Skin.lime)
    m.box(u,ring+.342,z+.167,.278,.068,.383,shadow)
  }
  m.box(0,shoulder,back+.027,2*panel,ring-shoulder,.102,lime,Skin.lime,.956)
  m.wall(0,shoulder-.058,back+.009,panel*2,.062,0x847857,Skin.render)
  for(const side of sides)m.wall(side*(panel-.016),.036,back+.008,.032,shoulder-.041,0xb0a17d,Skin.render)
  if(j===1)serviceWall(m,back)
  else{
    m.wall(0,0,back,2*panel,skirt,ochre,Skin.lime)
    weatheredWash(m,j,panel,back,skirt,shoulder,lime)
    m.detail(()=>{
      if(j===0){
        for(const [x,y,w] of [[-1.148,1.343,.706],[-.39,1.349,.702],[-.242,.873,.477],[.296,.89,.864]])
          oldPaint(m,x,y,back+(y>1?.012:.015),w,.493,0x373c50)
        oldPaint(m,-1.449,5.005,z+.011,.446,.138,0x3a3943)
        m.box(1.243,0,z+.108,.336,.464,.399,shadow,Skin.render)
        m.box(1.243,.452,z+.113,.41,.061,.478,trim)
      }else if(j===6){
        for(const x of [-1.008,.051,.736])oldPaint(m,x,.876,back+.015,.447,.535,0x687581)
      }else if(j===7){
        oldPaint(m,-1.382,4.922,z+.011,.635,.142,0x948467)
        pipe(m,.848,z+.153)
        // The cable wraps around the lip of the cornice.
        const path=[[.034,.035],[.034,5.374],[.149,5.453],[.149,5.732],[.469,5.789],
          [.731,5.951],[.988,6.078],[1.247,6.513]]
        const point=(i:number):V3=>[w+s*path[i][0],path[i][1],z+c*path[i][0]]
        for(let i=1;i<path.length;i++)m.beam(point(i-1),point(i),.029,metal,6)
      }
    })
  }
}

// Keep a clear approach to the door and a narrow path around the tank.
function undergrowth(m:Model){
  const rand=random(193109)
  for(let i=0;i<42;i++){
    const a=TAU*(i+.4*rand())/42
    if(a>.419&&a<1.219||a>5.34&&a<5.93)continue
    const radius=8.019+.844*rand()
    const x=Math.sin(a)*radius,z=Math.cos(a)*radius
    const h=.221+rand()*.371
    const color=shade(i%3?0x70873c:0x596e32,.769+rand()*.418)
    m.ellipsoid(x,-.02,z,.938,h*.688,.776,shade(color,.796),7,3,true,Skin.foliage)
    for(let j=0;j<3;j++){
      const u=x+rand()-.5,v=z+rand()-.5,l=h*(.83+rand()*.61)
      for(let k=0;k<13;k++){
        const angle=k*2.4,p=Math.cos(angle),q=Math.sin(angle)
        const breadth=rand()*.245+.185,r=rand()*.252+.293
        const x0=u+p*breadth*.35,z0=v+q*breadth*.35
        const leaf=shade(color,.838+rand()*.463)
        const e=l*(1.248-r)
        const tip:V3=[u+p*(r+.182),l*(1.661-1.54*r),v+q*(r+.182)]
        const a:V3=[u+p*r-q*.043,e,v+q*r+p*.043],b:V3=[u+p*r+q*.043,e,v+q*r-p*.043]
        m.quad([x0-q*.062,0,z0+p*.062],[x0+q*.062,0,z0-p*.062],b,a,leaf,Skin.plain,1,1,.515)
        m.tri(a,b,tip,shade(leaf,1.15))
      }
    }
  }
}

// WHU gives the overall height. The transitions between the two octagons
// and the overhangs follow the modern views from the trail, not equal tiers.
export function mountainTower(m:Model) {
  m.at(TOWER.x,TOWER_BASE,TOWER.z,TOWER.yaw,()=>{
    m.detail(()=>{
      tankFoot(m)
      undergrowth(m)
    })
    m.column(0,-.552,0,radius+.081,.57,trim,8,radius+.079,Skin.lime)
    m.column(0,.013,0,radius-.452,5.519,shadow,8,radius-.452,Skin.render)
    m.column(0,ring,0,radius+.058,.056,shadow,8)
    m.column(0,ring+.056,0,radius+.083,lowRoof-ring-.481,trim,8,radius+.094,Skin.lime)
    m.column(0,lowRoof-.448,0,radius+.134,sill-lowRoof+.428,lime,8,lantern-.06,Skin.render)
    m.column(0,sill-.169,0,lantern+.057,.183,trim,8,lantern+.045,Skin.render)
    m.column(0,lintel-.029,0,lantern+.035,.131,trim,8)
    for(let j=0;j<8;j++)m.at(0,0,0,j*TAU/8,()=>{
      tank(m,j)
      const w=lantern*s,z=lantern*c
      m.tri([-w,lintel,z],[w,lintel,z],[0,lintel,0],0x615441)
      m.tri([-w+.078,sill+.014,z-.176],[0,sill+.014,0],[w-.078,sill+.014,z-.176],0x897b60)
      arch(m,0,sill,z,w,lintel-sill,.495,1.132)
    })
    pavilionRoof(m,{n:8,eave:lowRoof,r:6.845,neck:lantern-.021,rise:sill-lowRoof-.046,lift:.717,tile:roof,crest:trim})
    pavilionRoof(m,{n:8,eave:highRoof,r:4.876,neck:.327,rise:3.857,lift:.675,tile:roof,crest:trim})
    // An octagonal collar and two rounded beads sit immediately
    // above the gathered hips. The crown flares again at its rim.
    const plinth=0xbfb195,cup=0x726352
    for(const [y,r,h,t,color] of [
      [14.573,.548,.201,.486,plinth],[14.768,.486,.096,.523,shadow],
      [14.855,.523,.116,.437,trim],[14.966,.437,.087,.46,plinth],
      [15.046,.466,.127,.331,plinth],[15.168,.327,.106,.316,cup],
      [15.272,.339,.079,.403,shadow],[15.345,.403,.06,.398,plinth],
      [15.402,.398,.146,.373,cup],[15.544,.373,.763,.471,cup],
      [16.303,.471,.121,.496,cup],[16.42,.494,.077,.427,plinth],
    ])m.column(0,y,0,r,h,color,12,t,Skin.lime)
    m.column(0,16.495,0,.37,.005,0x4e4940,12)
  })
}
