import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

const metal=0x53463e,shell=0xdadad2
export function brackets(m:Model,x:number,y:number,drop=.306,paint=metal) {
  for(const s of sides){
    const u=x+s*.303
    m.box(u,y-.041,.349,.035,.043,.458,paint)
    m.beam([u,y-drop,.132],[u,y-.03,.47],.024,paint,4)
  }
}

export function outdoorUnit(m:Model,x:number,y:number,vertical=false,drop=.306) {
  m.box(x,y,.348,.873,.581,.379,shell,Skin.render)
  m.beam([x-.107,y+.287,.549],[x-.107,y+.287,.543],.25,0x605f5a,14,0)
  m.wall(x+.286,y+.362,.545,.166,.104,0x9b9991)
  brackets(m,x,y,drop)
  line(10,.42,d=>{
    const a=Math.sqrt(.06-d*d)
    if(vertical)m.wall(x-.107+d,y+.287-a,.556,.013,a*2,shell)
    else m.wall(x-.107-a,y+.287+d,.556,a*2,.013,shell)
  })
}

// The round object on the southwest wall has moved in the later
// photograph. Its shallow bowl sits on the box below a vacant bracket.
function receiver(m:Model) {
  const iron=0x55504a
  m.at(-7.26,3.638,0,-.098,()=>{
    m.box(0,0,.354,.562,.615,.369,0xbebdb7,Skin.render)
    m.wall(-.026,.055,.543,.367,.507,0x6b6c68,Skin.metal)
    for(let j=0;j<13;j++)m.wall(-.026,.073+j*.038,.548,.363,.014,0xa6a59d)
    m.box(.01,.604,.439,.047,.21,.079,iron)
    brackets(m,0,0,.334)
    const point=(a:number,r:number):[number,number,number]=>{
      const t=Math.sin(a)*r,d=r*r*.91
      return [r*Math.cos(a),.998+t*.923+d*.385,.392-t*.385+d*.923]
    }
    const n=18,p=(j:number,r:number)=>point(j*2*Math.PI/n,r)
    for(let j=0;j<n;j++){
      m.tri(p(0,0),p(j,.137),p(j+1,.137),0xb3bfca,Skin.render)
      m.quad(p(j,.137),p(j,.266),p(j+1,.266),p(j+1,.137),0xc0cad2,Skin.render)
      m.beam(p(j,.266),p(j+1,.266),.009,0xd4d6d0,4)
    }
    m.beam([.01,.764,.531],[.01,1.058,.73],.016,iron,6)
    m.beam([.01,1.042,.744],[.01,1.03,.678],.041,iron,7)
  })
  m.beam([-7.694,5.875,.412],[-7.39,6.16,.361],.016,iron,5)
  m.beam([-7.694,6.141,.422],[-7.39,6.16,.361],.014,iron,5)
  m.beam([-7.39,6.16,.361],[-7.221,6.15,.168],.015,iron,5)
  m.beam([-7.295,6.159,.188],[-7.252,4.707,.169],.009,iron,5)
}

// In recent views some brackets on the sunny facade are empty. The
// suspended units below the west sills face the student club courtyard.
export function lawFittings(m:Model,i:number){
  if(i===0){
    for(const x of [-11.116,-7.385,-5.569,-1.491,5.497,11.102]){
      brackets(m,x,8.322,.348,0x654939)
      for(const s of sides)m.box(x+s*.303,7.931,.212,.026,.41,.032,0x4f423a)
    }
    for(const x of [-5.549,-4.184])outdoorUnit(m,x,3.417,x< -5)
    outdoorUnit(m,6.435,3.422)
    outdoorUnit(m,-6.418,.973)
    m.beam([-4.462,3.493,.207],[-4.638,2.128,.201],.023,0x855d3c)
    m.beam([-4.638,2.128,.201],[-1.91,.534,.311],.03,0xe0d9c7)
    receiver(m)
    m.beam([1.839,3.232,.181],[1.883,3.998,.163],.027,0x6d5a49)
    m.beam([1.882,3.995,.163],[1.548,4.259,.195],.027,0x6d5a49)
    m.beam([1.547,4.257,.195],[.292,4.052,.193],.027,0x6d5a49)
    return
  }
  if(i===2){
    for(const x of [-13.899,13.924]){
      outdoorUnit(m,x,3.869,true)
      outdoorUnit(m,x*.839,.984)
    }
    return
  }
  for(const x of [-11.963,-8.631,-5.219,1.847,5.292,8.654,12.143]){
    if(i===3&&x>0)brackets(m,x,8.216)
    else outdoorUnit(m,x,8.216)
  }
  for(const x of [-13.607,-8.536,-2.879,.458,4.644,9.428,13.803])
    outdoorUnit(m,x,Math.abs(x)<1?3.864:3.477,x>0)
  for(const x of [-10.209,2.072,5.193,9.354,14.933])
    outdoorUnit(m,x,1.022)
}

export function doubleUnit(m:Model,x:number,y:number) {
  brackets(m,x,y,.482)
  m.box(x,y,.309,1.152,1.346,.467,0xc0bdb3,Skin.render)
  m.wall(x+.246,y,.554,.011,1.346,0x6c635e)
  m.wall(x+.391,y+1.181,.552,.195,.084,0x385663)
  for(const a of [.337,1.011]){
    const u=x-.157,v=y+a
    m.beam([u,v,.565],[u,v,.548],.295,0x343639,16,0)
    for(const r of [0,1,2])m.at(u,v,.571,0,()=>{
      const p=(t:number,d:number):[number,number,number]=>[d*Math.cos(t+r*2.0944),d*Math.sin(t+r*2.0944),0]
      m.quad(p(0,.036),p(.15,.259),p(.682,.242),p(.275,.04),0x525756)
    })
    m.beam([u,v,.593],[u,v,.568],.053,0xa29b8d,8,0)
  }
}
