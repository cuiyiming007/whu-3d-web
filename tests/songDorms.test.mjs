import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Model } from '../src/world/mesh.ts'
import { place, namedView } from '../src/places.ts'
import { Relief } from '../src/world/terrain.ts'
import { WalkingSurface } from '../src/world/walking.ts'
import { contextBlock } from '../src/world/context.ts'
import { songCourts, home6, home16, going, ninthShop } from '../src/world/songCourtsPlan.ts'
import { courtApproach } from '../src/world/songCourtEntries.ts'
import { streetPlan } from '../src/world/streetPlan.ts'
import { blockPlan, hasModel } from '../src/world/contextPlan.ts'
import { firstDormitory } from '../src/world/songDormOne.ts'
import { pairedDormitories } from '../src/world/songDormPairs.ts'
import { seventhDormitory } from '../src/world/songDormSeven.ts'
import { northDorms, pathAxis, entry1, toe1, bed1, dorm7, lobby7, front7, level7, shop7 } from '../src/world/songDormPlan.ts'
import { songFourteen } from '../src/world/songFourteen.ts'
import { songFourteenCourt } from '../src/world/songFourteenCourt.ts'
import { formerEight, formerEleven, song14, ground14, lobby14, path14, plaza14, plazaZ, inner, end } from '../src/world/songFourteenPlan.ts'
import { close, probe } from './measure.mjs'

const read=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
const data=JSON.parse(read('campus.json')),relief=new Relief(read('relief.bin')),surface=new WalkingSurface(relief,data)

test('松园十四舍同一座楼跨两个旧地块。三段围合屋顶、室外台阶和羽毛球场共用一张步行地图',()=>{
  assert.ok(hasModel(formerEight)&&hasModel(formerEleven))
  const view=namedView(place('songyuan'),'工学部学生14舍')
  assert.equal(view.slug,'student14')
  assert.match(view.venue.era,/设计/)
  const {y}=probe(m=>{songFourteen(m);songFourteenCourt(m,relief)})
  const roof=(u,v)=>y(...song14.world(u,v))-ground14
  const floor=(u,v)=>surface.floor(...song14.world(u,v))
  for(const u of [-43.97,0,43.97]){
    const z=u===0?-9.87:1.78
    assert.ok(roof(u,z)>17.9&&roof(u,z)<18.4)
    assert.ok(roof(u-(u===0?23.82:5.872),z)>19.4)
    assert.equal(floor(u,z),null)
  }
  assert.ok(Number.isFinite(floor(62.1,-6.8)))
  assert.equal(floor(inner+2,end-2),null)
  close(floor(inner-2,end-2),ground14+path14)
  close(floor(0,.12),ground14+lobby14)
  for(const u of [-2.671,0,2.671]){
    let last
    for(let v=.012;v<=41.375;v+=.172){
      const h=floor(u,v)
      assert.ok(h!==null&&(!last||Math.abs(h-last)<.204))
      if(v<29.147)close(h,y(...song14.world(u,v),6.817))
      last=h
    }
  }
  for(const u of [-20.44,-12.264,-4.088,4.088,12.264,20.44]){
    assert.equal(floor(u,plazaZ),null)
    close(floor(u,plazaZ+2),plaza14+.098)
  }
  assert.ok(Number.isFinite(floor(0,plazaZ)))
})

test('工学部一舍拱窗前有两段台阶，两端二、三舍各只有转角处起坡顶',()=>{
  const p=place('songyuan')
  for(const i of [1,2,3,7])assert.equal(namedView(p,'工学部'+i+'舍').slug,'student'+i)
  const {y}=probe(firstDormitory)
  const top=(x,z)=>y(...northDorms.world(x,z))
  assert.ok(top(0,0)>top(-29,0)+5.89&&top(0,0)>top(29,0)+5.89)
  const pair=probe(pairedDormitories)
  for(const s of [-1,1]){
    assert.ok(pair.y(...northDorms.world(s*89,-1))>pair.y(...northDorms.world(s*65,-1))+5.126)
    assert.equal(pair.y(...northDorms.world(s*61,-21)),undefined)
  }
  for(const u of [-2.735,0,2.314]){
    let last,n=0
    for(let z=entry1+.533;z<toe1+.433;z+=.087){
      const q=northDorms.world(pathAxis+u,z),h=surface.floor(...q)
      assert.ok(h!==null&&h>relief.meshHeight(...q))
      close(h,y(...q,bed1+2.109))
      if(last&&last>h+.06)n++
      last=h
    }
    assert.equal(n,17)
  }
})

test('工学部七舍南门与北侧自强超市分开落地，店名与门牌方向相反',()=>{
  const p=place('songyuan')
  assert.equal(namedView(p,'第八连锁店').slug,'shop')
  const {y}=probe(seventhDormitory)
  assert.ok(y(...dorm7.world(0,5))>y(...dorm7.world(37,5))+4.737)
  for(const x of [-3.02,0,2.43]){
    for(let z=front7+.524;z<21.5;z+=.131){
      const q=dorm7.world(lobby7+x,z),h=surface.floor(...q)
      assert.ok(h!==null&&h>relief.meshHeight(...q))
      close(h,y(...q,level7+2.012))
    }
    const a=dorm7.world(lobby7+x,shop7-.691),b=dorm7.world(lobby7+x,front7+.791)
    close(surface.floor(...a),y(...a,level7+1))
    assert.ok(surface.floor(...a)<surface.floor(...b)-1.667)
  }
})

function residences(){
  return Object.entries(songCourts).map(([id,{n,entry}])=>{
    const b=blockPlan(data.buildings.find(b=>b[0]===id),data,relief)
    return {b,n,entry}
  })
}

test('松园南北两排宿舍及十五舍底商可定位。逐级走过正门踏步，避开柱脚、扶梯和六舍格栅',()=>{
  const p=place('songyuan')
  for(const {b,n,entry} of residences()){
    assert.equal(namedView(p,'工学部'+n+'舍').slug,'student'+n)
    assert.equal(b.style.song.n,n)
    const {y}=probe(m=>{contextBlock(m,b);courtApproach(m,b)})
    for(const e of n===15?[entry,ninthShop]:[entry]){
      const at=(u,v)=>e.frame.world(u,v)
      for(const x of [-.24,0,.24]){
        for(const v of [e.depth-.141,...Array.from({length:e.steps},(_,i)=>e.depth+(i+.5)*going)]){
          const q=at(x*e.width,v),h=surface.floor(...q)
          assert.notEqual(h,null,n+' '+v)
          close(h,y(...q,e.sill+.422))
        }
        const dz=e.depth-e.toe-.993
        const end=surface.move(at(e.width*x,e.toe+.841),e.frame.s*dz,e.frame.c*dz)
        close(e.frame.local(...end)[1],e.depth-.152)
      }
      if(e.steps)assert.equal(surface.floor(...at(e.width/2+.1,e.depth+going)),null)
      if(e===home6)assert.equal(surface.floor(...at(0,1.1)),null)
      if(n===15&&e!==ninthShop)assert.equal(surface.floor(...at(2.27,.667)),null)
    }
  }
  assert.equal(namedView(p,'第九连锁店').slug,'ninth')
})

test('十六、十七舍屋架可见透空，十七舍东翼比西翼高一层，十六舍巷道从台阶下方经过',()=>{
  for(const {b,n,entry} of residences()){
    if(n<16)continue
    const {y}=probe(m=>contextBlock(m,b))
    const h=(u,v)=>y(...entry.frame.world(u,v))-b.h
    const x=n===16?0:-.393,z=n===16?-4.731:-4.198
    const roof=n===16?.931:b.pitch+.861
    close(h(x+2,z),roof+.408)
    close(h(x+1,z+3.574),roof+1.911+.322)
    close(h(x+1.642,z+1.642),roof+1.911+2.475+.459-2.386*1.642/(n===16?3.5745:3.4365))
    const crown=h(x,z)
    assert.ok(crown>roof+4.813&&crown<roof+(n===16?4.921:5.836))
    if(n===17){
      close(h(-10,-2.65),b.pitch+.908)
      close(h(10,-2.65),.074)
    }
  }
  const lanes=data.roads.filter(([,p])=>p.some(([x,z])=>x===227.8&&z===-78.6)).map(([,p])=>streetPlan(p))
  assert.equal(lanes.length,2)
  assert.deepEqual(lanes[0].at(-1),lanes[1][0])
  for(const lane of lanes)for(let i=1;i<lane.length;i++){
    for(let j=0;j<=48;j++){
      const q=lane[i].map((a,k)=>a+(lane[i-1][k]-a)*j/48)
      const [u,v]=home16.frame.local(...q)
      if(Math.abs(u)<4.22)assert.ok(v-2.32>home16.toe)
    }
  }
})

test('十五舍与十六舍隔巷取景，横竖屏相机到门口、台阶和屋架之间都不能穿过对面的楼',()=>{
  const mat=new MeshBasicMaterial({side:DoubleSide})
  for(const [house,other] of [[16,15],[15,16]]){
    const {b}=residences().find(v=>v.n===other)
    const m=new Model()
    contextBlock(m,b)
    const walls=m.chunks(mat,'对面楼').map(c=>c.mesh)
    const v=namedView(place('songyuan'),'工学部'+house+'舍')
    for(const shot of [v,v.portrait]){
      const eye=new Vector3(...shot.eye)
      for(const point of [shot.target,...shot.frame]){
        const dir=new Vector3(...point).sub(eye),far=dir.length()
        const ray=new Raycaster(eye,dir.normalize(),.002,far)
        assert.equal(ray.intersectObjects(walls).length,0,house+'舍 '+point)
      }
    }
  }
})
