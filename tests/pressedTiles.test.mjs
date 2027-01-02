import test from 'node:test'
import assert from 'node:assert/strict'
import { close, probe } from './measure.mjs'
import { Vector3 } from 'three'
import { Model, Skin } from '../src/world/mesh.ts'
import { secondHouse } from '../src/world/two.ts'
import { bayCorners, front, board } from '../src/world/twoPlan.ts'
import { cornerPorch } from '../src/world/crossPorch.ts'
import { house1, house3 } from '../src/world/crossPlan.ts'
import { pressedEave } from '../src/world/villaTiles.ts'
import { crossRoof, serviceRoof } from '../src/world/crossRoof.ts'
import { pairedHouse } from '../src/world/pairedHouse.ts'
import { rearDoor } from '../src/world/pairedDoors.ts'
import { pairedRoof } from '../src/world/pairedRoof.ts'
import * as pair from '../src/world/pairedPlan.ts'
import { readingBoard } from '../src/world/villaSigns.ts'
import { twentieth } from '../src/world/twenty.ts'
import { nineteenth } from '../src/world/nineteen.ts'
import { eighteenth } from '../src/world/eighteen.ts'
import * as villa18 from '../src/world/eighteenPlan.ts'
import { fourteenth } from '../src/world/fourteen.ts'
import { HOUSE_3, HOUSE_14, HOUSE_17 } from '../src/world/villaPlan.ts'
import { seventeenth } from '../src/world/seventeen.ts'
import { sixteenth } from '../src/world/sixteen.ts'
import { thirteenth } from '../src/world/thirteen.ts'
import { twelfth } from '../src/world/twelve.ts'
import { centre, front as front12, span, pier } from '../src/world/twelvePlan.ts'
import { eleventh } from '../src/world/eleven.ts'
import { eighth } from '../src/world/eight.ts'
import { tenth } from '../src/world/ten.ts'
import { atticWall } from '../src/world/crossDormer.ts'

test('机压瓦每片有两道起伏，截断的檐口仍与整块瓦同相',()=>{
  const width=.207
  for (const offset of [0,.081]){
    const h=probe(m=>pressedEave(m,1.24,.542,0x655651,offset))
    const y=t=>h.y(t*width-offset,.043)
    assert.ok(y(0)>y(.25)+.018 && y(.5)>y(.75)+.014)
    close(y(0),y(1),.0003)
    close(y(.25),y(.75),.0003)
    assert.equal(h.top(.103-offset,.043),Skin.pressedTile)
  }
})

test('第 1 栋正坡和转折的东坡都铺灰瓦，烟囱顶各有两个出烟口',()=>{
  const h=probe(m=>crossRoof(m,house1,0x908679))
  for(const [x,z] of [[-1,1],[4,5],[5,1]])assert.equal(h.top(x,z),Skin.pressedTile)
  for(const z of [2.414,-1.035]){
    for(const s of [-1,1])close(h.y(-3.942,z+s*.181),9.071)
    close(h.y(-3.942,z),8.752)
  }
})

test('第 1 栋附房两扇横窗的浅色中梃位于玻璃和边框之间',()=>{
  const h=probe(m=>serviceRoof(m,house1,0x908679))
  for(const x of [-5.553,-8.293]){
    close(h.z(x,4.638),1.611)
    for(const s of [-1,1]){
      close(h.z(x+s*.372,4.638),1.553)
      close(h.z(x+s*.764,4.638),1.643)
    }
  }
})

test('第 3 栋老虎窗三格，左右两扇向外开不同角度，中央玻璃内退',()=>{
  const h=probe(m=>atticWall(m,house3,0x908679,7.974,.961))
  close(h.z(-.067,7.253),.202)
  close(h.z(.381,7.253),-.114)
  close(h.z(.846,7.253),.09)
})

test('第 2 栋两扇凸窗的斜墙与占地一致，正面四排瓦沿坡铺至窗台下',()=>{
  const h=probe(secondHouse)
  for(const s of [-1,1]){
    const corners=bayCorners(s)
    for(const [l,r] of [[0,3],[1,2]]){
      const [a,b]=corners[l],[c,d]=corners[r]
      for(const t of [.25,.5,.75])
        close(h.z(a+t*(c-a),2.261,front+.804),b+t*(d-b),.005)
    }
    for(const z of [.171,.552,.743,.874]){
      const x=s*3.226
      close(h.y(x,front+z,5.9),4.437-.938*z)
      assert.equal(h.top(x,front+z,5.9),Skin.pressedTile)
    }
  }
  close(h.y(-.235,.084),11.912)
  for(const x of [-3.096,3.096]){
    close(h.y(x,-2.973),8.568)
    assert.equal(h.top(x,-2.707),Skin.pressedTile)
  }
  close(h.y(5.279,-4.131),7.636)
  assert.ok(h.y(5.279,-3.63)-h.y(3.096,-3.63)>.64)
  for(const x of [7.9605,8.287,8.6135])close(h.y(x,-2.746),8.354,.011)
  close(h.z(board.x,1.6,board.z+.325),board.z+.043)
})

test('第 3 栋每跨五根弯杆，只有两根贯通到木扶手',()=>{
  const h=probe(m=>cornerPorch(m,house3,0x888377))
  for(let i=-2;i<=2;i++){
    const x=2.3455+i*.719/6
    close(h.z(x,3.649),5.419)
    if(i%2)close(h.z(x,4.116),5.364)
    else assert.ok(h.z(x,4.116)<3)
  }
})

test('第 6 栋阳台下层正面十二根、上层十三根，侧面各六根，间隔均可透视',()=>{
  const h=probe(m=>pairedHouse(m,6))
  const side=probe(m=>m.at(0,0,0,-Math.PI/2,()=>pairedHouse(m,6)))
  const clear=pair.span-2*pair.pier
  for(const [y,n] of [[3.45,12],[6.36,13]]){
    for(let k=1;k<2*n;k++){
      const x=pair.centre+(k-n)*clear/(2*n)
      const z=h.z(x,y)
      if(k%2)close(z,pair.front+.003)
      else assert.ok(z<=pair.wall+.01)
    }
    for(let k=1;k<12;k++){
      const z=pair.wall+pair.heel+k*pair.sideOpening/12
      const x=side.z(-z,y)
      if(k%2)close(x,pair.half+.003)
      else assert.equal(x,undefined)
    }
  }
})

const paired={brick:0x999894,trim:0xe4e2d8,paint:0x63302a,tile:0x814638}
test('后门气窗的放射条止于内环，第 7 栋短条止于第二道弧，第 9 栋分成十格',()=>{
  const bar=(n,f,angle)=>{
    const a=Math.PI*angle
    return panes[n].z(.72*f*Math.cos(a),4.845+.665*f*Math.sin(a))>-.08
  }
  const panes={}
  for(const no of [6,7,9])panes[no]=probe(m=>rearDoor(m,{...paired,no}))
  assert.ok(bar(6,.46,1/8)&&!bar(7,.46,1/8))
  assert.ok(bar(7,.81,1/8)&&bar(7,.46,1/4))
  assert.ok(bar(7,.636,3/16)&&!bar(6,.636,3/16))
  for(let j=1;j<20;j++)assert.equal(bar(9,.793,j/20),j%2===0)
  close(panes[6].z(.229,4.001),-.068,.005)
  close(panes[7].z(.229,4.001),-.109,.005)
})

test('第 7 栋两扇弧顶窗有竖向窗梃，压瓦面与主烟囱的泛水贴合',()=>{
  const h=probe(m=>m.at(0,0,0,Math.PI,()=>pairedRoof(m,{...paired,no:7})))
  const z=pair.front+.539-1.826
  for(const s of [-1,1]){
    const x=s*1.617
    for(const j of [-1,0,1])close(h.z(x+.5055*j,10.486),z+.053,.01)
    close(h.z(x+.246,10.486),z+.002,.006)
    assert.ok(h.z(x,11.073)>z+.04)
    close(h.y(s*.2195,pair.projection/2+.99),13.428)
    assert.equal(h.top(s*3.117,z),Skin.pressedTile)
  }
  close(h.y(.629,2.184),9.024+.648*(pair.front+.539-2.184)+.024)
})

test('第 8 栋北面两窗之间有楼号，外机上方保留旧支架',()=>{
  const h=probe(m=>m.at(0,0,0,Math.PI,()=>eighth(m)))
  assert.equal(h.top(1.937,4.81),Skin.pressedTile)
  close(h.z(0,7.184),6.237)
  for(const x of [-2.961,-2.334]){
    close(h.z(x,5.579),6.665)
    close(h.z(x,5.847),6.246)
  }
})

test('闻一多纪念馆两端烟囱各有四根白管，台阶踏面在门槛下两侧石条之间',()=>{
  const h=probe(tenth)
  for(const s of [-1,1]){
    const x=s*8.893
    for(let j=-3;j<=3;j++)
      close(h.y(x,-1.207+j*.1905),j%2?12.568:11.757)
    assert.equal(h.top(s*2.35,3.982),Skin.pressedTile)
    const mid=s*6.223
    close(h.y(mid,3.993,.489),.371)
    close(h.y(mid+.647,3.993,.489),.328)
    close(h.y(mid,4.118,.489),.217)
    assert.equal(h.top(mid,4.118,.489),Skin.granite)
    assert.equal(h.top(mid+.647,4.118,.489),Skin.stone)
    for(const x of [-.414,-.009,.327])for(const y of [.791,1.478,2.079])
      close(h.z(mid+x,y),3.984,.004)
  }
})

test('解说牌斜面和支架没有穿插，加载近景前已登记牌面文字',()=>{
  const stand=probe(m=>readingBoard(m,.926,.457,.933,1.266,.293,.166,0x442c24,0xb94e4d))
  for(const x of [-.143,0,.143])for(const z of [-.08,-.04,0,.04,.08])
    close(stand.y(x,z),1.0995-.333*z/.457,.0003)
  const m=new Model('deferred')
  eleventh(m)
  const guide=m.labels.find(l=>l.words==='第 11 栋')
  assert.ok(guide?.basis && guide.draw)
  const [x,y,z]=guide.basis[1]
  close(guide.yaw,-.042)
  close(y/Math.hypot(x,z),.333/.457,.0004)
  close(Math.hypot(x,y,z),1,.0004)
})

test('第 11 栋的两坡瓦谷收在门廊短脊，两侧檐线错开，两烟道各三管',()=>{
  const h=probe(eleventh)
  for(const [x,z] of [[-4.261,-1.779],[4.111,-1.508]]){
    for(let j=-1;j<=1;j++)close(h.y(x,z+.3865*j),12.858)
    close(h.y(x,z+.193),12.219)
  }
  for(const [x,z] of [[.606,1.571],[.699,-4.057]])assert.equal(h.top(x,z),Skin.weathered)
  const z=2.95+.703-(11.038-9.466)/.529
  for(const s of [-1,1]){
    for(const t of [.31,.684]){
      const u=-2.01+s*(2.605+.344)*t,v=z+(3.653-z)*t
      for(const k of [-1,1]){
        const q=v+k*.126
        close(h.y(u,q),11.038-t*1.572+(k<0?.126*.529:0),.003)
        assert.equal(h.top(u,q),Skin.pressedTile)
      }
    }
  }
})

test('第 12 栋两户正面每层各有十一根方栏，拱廊上敞开，前后瓦面在主墙内侧',()=>{
  const h=probe(twelfth)
  const step=(span-2*pier)/11
  for(const s of [-1,1]){
    for(const y of [3.584,6.72]){
      for(let i=-5;i<=5;i++){
        const x=s*centre+i*step
        close(h.z(x,y),front12+.003)
        // The pot behind the eastern railing is visible through one gap.
        if(i<5)assert.equal(h.z(x+step/2,y,front12+.141,.37),undefined)
      }
    }
    close(h.y(s*centre,front12-.944),6.25)
    assert.equal(h.top(s*5.734,-.517),Skin.pressedTile)
  }
})

test('第 13 栋的屋谷沿山墙两侧汇到短脊，后坡两扇老虎窗分开',()=>{
  const h=probe(thirteenth)
  for(const s of [-1,1]){
    for(const t of [.292,.681]){
      const u=s*3.092*t,v=3.615-1.368/.512*(1-t)
      for(const k of [-1,1]){
        const z=v+k*.126
        close(h.y(u,z),10.861-t*1.368+(k<0?.126*.512:0),.003)
        assert.equal(h.top(u,z),Skin.pressedTile)
      }
    }
    assert.ok(h.y(s*1.47,-4.894)>10.66)
    for(const dz of [-.325,0,.325])close(h.y(s*4.561,dz-1.6065),11.954)
  }
  close(h.y(0,-4.894),9.493+1.186*.512,.003)
})

test('第 16 栋西阳台十一根直栏，四根侧栏收在砖墩，东附房和两根烟管朝北',()=>{
  const h=probe(sixteenth),west=probe(m=>m.at(0,0,0,Math.PI/2,()=>sixteenth(m)))
  const n=(3.343-.694)/11
  for(const y of [3.162,5.964]){
    for(let i=-5;i<=5;i++){
      const z=-2.0225+i*n
      close(west.z(z,y,6.72),6.374,.006)
      if(i<5)assert.equal(west.z(z+n/2,y,6.72,.66),undefined)
    }
    for(let i=0;i<4;i++){
      const x=-6.043+(i+.5)*1.238/4
      close(h.z(x,y,0),-.348,.006)
      if(i<3)assert.equal(h.z(x+1.238/8,y,0,.68),undefined)
    }
    close(h.z(-6.219,y,0),-.341)
  }
  for(const s of [-1,1])close(h.y(1.707+s*.192,-3.292),12.102)
  close(h.y(1.707,-3.292),11.636)
  for(const [x,z] of [[2.817,1.312],[.225,-11.261],[-5.016,-5.102]])
    assert.equal(h.top(x,z),Skin.pressedTile)
  const east=probe(m=>m.at(0,0,0,-Math.PI/2,()=>sixteenth(m)))
  close(east.z(8.213,4.401),4.531)
  close(east.z(8.53,4.401),4.705)
  close(east.z(10.592,4.315),4.5685,.005)
})

test('第 17 栋上下阳台十二根正栏、五根侧栏，山墙后东西各一支烟管',()=>{
  const h=probe(seventeenth)
  const east=probe(m=>m.at(0,0,0,-Math.PI/2,()=>seventeenth(m)))
  for(const s of [-1,1]){
    close(h.y(s*4.014,-2.765),12.464)
    close(h.y(s*4.014,-2.524),12.012)
  }
  for(const y of [3.391,6.456]){
    const step=2.966/12,turn=1.318/5
    for(let i=0;i<12;i++){
      const x=2.227+(i-5.5)*step
      close(h.z(x,y),5.373,.003)
      if(i<11)assert.equal(h.z(x+step/2,y,5.714,.711),undefined)
    }
    for(let i=0;i<5;i++){
      const x=-4.724+(i+.5)*turn
      close(east.z(x,y,4.96),4.549,.003)
      if(i<4)assert.equal(east.z(x+turn/2,y,4.96,.751),undefined)
    }
  }
  close(east.z(11.176,4.153,5),4.4245,.004)
  close(east.z(11.176,3.763,5),4.4725,.005)
  for(const [x,z] of [[1.81,-11.442],[-2.113,-7.252],[3.253,3.989]])
    assert.equal(h.top(x,z),Skin.pressedTile)
  const m=new Model()
  seventeenth(m)
  assert.equal(typeof m.labels.find(l=>l.words.includes('荆'))?.draw,'function')
})

test('第 18 栋南廊只有下层的西跨多一根正栏，西墙拱门上方两扇窄窗各自外开',()=>{
  const {upper,wall,front,half,third,second,pierDepth,rearDepth}=villa18
  const h=probe(m=>eighteenth(m,0x985741))
  const west=probe(m=>m.at(0,0,0,Math.PI/2,()=>eighteenth(m,0x985741)))
  for(const [level,y] of [second+.506,third+.561].entries()){
    const rail=(mesh,l,r,face,n)=>{
      const step=(r-l)/n
      for(let i=0;i<n;i++){
        const x=l+(i+.5)*step
        close(mesh.z(x,y,face+.1),face+.014,.002)
        if(i<n-1)assert.equal(mesh.z(x+step/2,y,face+.1,.391),undefined)
      }
    }
    for(const [j,n] of [level?9:10,9,14].entries())rail(h,upper[j][1],upper[j+1][0],front,n)
    rail(west,wall+rearDepth,front-pierDepth,half,6)
  }
  for(const x of [-1.642,-1.331,-3.651])assert.ok(west.z(x,7.863)>half+.099)
  close(west.z(-4.057,7.863),half-.162,.012)
  for(let i=0;i<4;i++)close(h.y(-5.468,.113+(i-1.5)*.359),12.493)
})

test('第 19 栋两翼各一座长烟道，脊后是方烟道，红木门退在石槛后',()=>{
  const h=probe(nineteenth)
  const z=-.958
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)close(h.y(6.181*s+(j-1.5)*.379,z-.226),13.371)
    for(const t of [-1,1])close(h.y(-.279+.2355*t,z+s*.2065-.891),13.492)
    close(h.y(4.918*s,3.256,1.17),.506)
    close(h.y(4.918*s,3.492,1.17),.371)
    assert.equal(h.top(s*.125,2.369),Skin.pressedTile)
  }
  close(h.z(4.918,1.948,3.506),1.859)
  close(h.z(-4.918,1.972,3.506),3.1645)
  close(h.z(6.296,1.918,3.506),3.2095)
  const m=new Model()
  nineteenth(m)
  assert.equal(typeof m.labels.find(l=>l.words==='周恩来旧居')?.draw,'function')
})

test('第 20 栋西墙三联窗有七道细横杆，四台外机分三层，斜槽低于两旁压顶',()=>{
  const m=probe(twentieth)
  const w=probe(t=>t.at(0,0,0,Math.PI/2,()=>twentieth(t)))
  for(const x of [1.91,2.392,2.88]){
    for(let j=0;j<7;j++){
      const y=3.81+.6825+(j-3)*1.135/8
      close(w.z(x,y,14),9.599,.004)
      close(w.z(x,y+.045,14),9.579,.004)
    }
  }
  for(const [x,y] of [[3.274,2.665],[2.229,2.665],[-.857,3.368],[2.041,6.464]])
    close(w.z(x,y,14),10.263)
  for(const s of [-1,1]){
    const trough=m.y(s*10.017,-2.247,2.316)
    for(const a of [9.879,10.157])assert.ok(m.y(s*a,-2.247,2.316)>trough+.129)
    assert.equal(m.top(8.817*s,.278),Skin.pressedTile)
  }
})

test('上排住宅的弧顶窗贴合各自屋坡，十九栋的近距窗对在北侧',()=>{
  const a=probe(m=>eighteenth(m,0x985741))
  for(let j=0;j<4;j++)close(a.y(5.468,-3.125+(j-1.5)*.359),12.493)
  for(const [x,z] of [[-1.369,5.357],[3.786,.118],[-4.025,.118]])
    assert.equal(a.top(x,z),Skin.weathered)
  for(const x of [-1.396,1.396])assert.equal(a.top(x,.332),Skin.glass)
  const b=probe(nineteenth),c=probe(twentieth)
  for(const s of [-1,1]){
    for(const [x,z] of [[2.887,1.429],[1.622,-3.203]]){
      assert.equal(b.top(s*x+.07,z),Skin.weathered)
      assert.equal(b.top(s*(x+1.114),z),Skin.pressedTile)
    }
    assert.equal(c.top(s*4.239+.07,2.078),Skin.weathered)
    assert.equal(c.top(s*4.583+.07,-2.16),Skin.weathered)
  }
  close(b.z(.24,2.881,-7,4,1),-5.229)
  close(c.y(1.522,0),12.134)
})

test('第 4、5 栋端部各四管，红窗罩前宽后窄，后坡瓦面沿斜脊收拢',()=>{
  for(const no of [4,5]){
    const h=probe(m=>pairedRoof(m,{...paired,no}))
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)close(h.y(s*6.232+(j-1.5)*1.124/3,-1.567),12.975)
      for(const [x,z] of [[2.259,.904],[1.57,-3.537]])assert.equal(h.top(x*s,z),Skin.render)
      for(const [x,z] of [[3.982,-3.811],[1.921,-5.337],[6.365,-4.573]]){
        close(h.y(s*x,z),9.024+.648*(6.117+z))
        assert.equal(h.top(s*x,z),Skin.pressedTile)
      }
    }
  }
})

test('三栋和十四栋截瓦不重合，十七栋窄斜沟两边的瓦面都向上',()=>{
  for(const [v,draw] of [[HOUSE_3,m=>serviceRoof(m,house3,0x858788)],[HOUSE_14,fourteenth],[HOUSE_17,seventeenth]]){
    const m=new Model()
    m.at(v.x,v.base,v.z,v.yaw,()=>draw(m))
    const A=new Vector3(),B=new Vector3(),C=new Vector3(),normal=new Vector3()
    let count=0
    for(const {mesh} of m.chunks(undefined,'tiles')){
      const {attributes:{surface,position,normal:n},index}=mesh.geometry
      for(let i=0;i<index.count;i+=3){
        const a=index.getX(i)
        if(surface.getZ(a)!==Skin.pressedTile)continue
        A.fromBufferAttribute(position,a)
        B.fromBufferAttribute(position,index.getX(i+1)).sub(A)
        C.fromBufferAttribute(position,index.getX(i+2)).sub(A)
        normal.fromBufferAttribute(n,a)
        assert.ok(B.cross(C).dot(normal)>0,`第 ${v.no} 栋的瓦面反向或塌缩于 ${A.toArray()}`)
        count++
      }
    }
    assert.ok(count>100)
  }
})
