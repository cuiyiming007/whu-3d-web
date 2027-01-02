import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { sixthDoor } from './sites.ts'

const trim=0xb5aea5,rail=0x766b5b

/** Use the view from the steps with the folding grille raised. The glazed
 * sides stop at the pair of pulls. A little of the blue door, dado and
 * ceiling lights can be seen from outside. The depth is approximate. */
export function sixthLobby(m:Model){
  const {jamb,inside,inner}=sixthDoor
  const end=inner-8.2
  const w=inside*2
  m.box(0,-.193,end*.5+.031,w,.193,.101-end,0x938a7b,Skin.terrazzo,.778)
  m.slab(0,.004,-.524,1.446,.971,0x524640)
  m.wall(0,0,end+.031,w,2.83,0xa29a90,Skin.render,3,2,.748)
  m.wall(0,0,end+.054,w,1.201,0x887f75,Skin.washed)
  m.box(0,.019,end+.064,w,.094,.019,rail)
  m.box(0,2.721,end*.5,w,.138,-end,0x827f77)
  for(const s of sides){
    m.box(s*(inside-.011),0,end*.5,.024,1.086,-end,0x9b9588,Skin.washed)
    const width=1.796-jamb
    m.wall(s*(jamb+width/2),.015,.202,width,2.591,0x243533,Skin.curtain,1,1,.803)
    m.box(s*1.766,0,.201,.069,2.587,.134,trim)
    m.box(s*jamb,0,.188,.049,2.256,.098,0x524e42)
    m.box(s*(jamb+width/2),1.054,.243,width,.031,.037,0xb39366,Skin.patina)
    m.box(s*(jamb+width/2),.016,.237,width,.054,.044,rail)
    // A slim pair of pulls returns to the frame at the ends.
    const x=(jamb-.073)*s
    for(const y of [.625,1.202])m.box((jamb-.038)*s,y,.24,.096,.023,.083,0xd1c8b5)
    m.box(x,.513,.29,.026,.798,.034,trim,Skin.patina)
  }
  m.wall(0,2.126,.17,2*jamb,.501,0x34403f,Skin.curtain,2,1)
  m.box(0,2.121,.188,2*jamb+.051,.052,.086,0xddd3bf)
  m.box(0,2.572,.237,3.598,.083,.12,0xa8a393)
  m.box(0,2.952,.189,3.6,.566,.393,0x90897b,Skin.washed)
  // Right of the circular character the edge of the blue door is
  // screened by the glass side panel when viewed from the steps.
  const door=.817,seal=-.392
  m.box(door,.008,end+.073,.823,1.823,.087,0x222d35)
  m.wall(door,.052,end+.128,.743,1.697,0x254259,Skin.lacquer)
  m.slab(-.119,.006,-1.529,1.187,.537,0x682d2c)
  m.label(seal,1.896,end+.058,.314,.314,'静','#5c2223','transparent')
  m.detail(()=>{
    line(8,3.375,u=>m.box(u,2.601,.339,.018,.367,.026,trim))
    line(4,.303,u=>m.box(0,2.819+u,.313,3.566,.014,.023,rail))
    for(const v of [-.526,-1.669]){
      m.box(0,2.68,v,1.32,.064,.171,0x52524d)
      m.box(0,2.657,v,1.269,.026,.083,0xf7f5e8)
    }
    for(const s of sides){
      const x=door+s*.163
      for(const [y,h] of [[.134,.394],[.627,.631],[1.359,.237]]){
        m.wall(x,y,end+.134,.25,h,0x40576e)
        m.wall(x,y+.024,end+.138,.215,h-.043,0x14263a)
      }
    }
    m.box(.541,.92,end+.168,.138,.019,.04,trim)
    m.wall(-.466,1.429,end+.086,.574,.178,0x262c40)
    m.wall(-.751,1.413,end+.091,.044,.201,0x75766e)
    for(let i=0;i<28;i++){
      const at=(a:number):[number,number,number]=>
        [seal+.161*Math.sin(a),1.896+.161*Math.cos(a),end+.059]
      m.beam(at(i*Math.PI/14),at((i+1)*Math.PI/14),.011,0x612826,5)
    }
  })
}
