import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { findPlaces, namedView } from '../src/places.ts'
import { Model } from '../src/world/mesh.ts'
import { kunpengStone } from '../src/world/kunpengStone.ts'

// Calibrated perspective projections of the photographs listed under
// 鲲鹏展翅 in BUILDINGS.md. Coordinates are in the original images, with
// the origin at top left. The sculpture's local datum is the plinth top.
const oblique=[
  [2803.635817,739.704946,5842.381631,4745.780158],
  [3948.900435,-5134.225458,-1111.713507,29096.248591],
  [.811767,.484674,-.327554,11.795859],
]
const profile=[
  [356.62564,410.63614,2669.460841,6624.048862],
  [2229.124013,-1581.730697,64.881647,12691.651128],
  [.742309,.673265,.00052,9.934007],
]
const below=[
  [1625.184154,300.575261,-210.424923,2499.5924],
  [-20.261124,-442.346509,-1652.136392,3810.307408],
  [-.011044,.850578,-.546459,7.210347],
]

const stone=new Model()
kunpengStone(stone)
const [{mesh}]=stone.chunks(new MeshBasicMaterial(),'鲲鹏展翅')

// Intersect the projected triangle edges with a row or column. A vertex
// nearest to a sample can miss a tip or a carved notch by several pixels.
function scan(camera,horizontal=false){
  const {index,attributes:{position}}=mesh.geometry
  const u=new Float64Array(position.count),v=new Float64Array(position.count)
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i)-5.02,z=position.getZ(i)
    const dot=([a,b,c,d])=>a*x+b*y+c*z+d
    const depth=dot(camera[2])
    u[i]=dot(camera[horizontal?1:0])/depth
    v[i]=dot(camera[horizontal?0:1])/depth
  }
  return (pixel,lo=-Infinity,hi=Infinity)=>{
    let min=Infinity,max=-Infinity
    const cut=pixel+.5
    for(let i=0;i<index.count;i++){
      const a=index.getX(i),b=index.getX(i%3===2?i-2:i+1)
      if((u[a]<cut)===(u[b]<cut))continue
      const at=v[a]+(v[b]-v[a])*(cut-u[a])/(u[b]-u[a])
      if(at<lo||at>hi)continue
      min=Math.min(min,at)
      max=Math.max(max,at)
    }
    return [min,max]
  }
}

function near(value,photo,tolerance=3){
  assert.ok(Math.abs(value-photo-.5)<=tolerance,`轮廓投影 ${value.toFixed(2)}，照片第 ${photo} 像素`)
}

test('鲲鹏斜侧近照的双眉、喙背和内扣的下缘',()=>{
  const column=scan(oblique)
  for(const [x,brow] of [[902,869],[921,867],[936,872],[947,876]]){
    near(column(x)[0],brow)
  }
  for(const [x,top,bottom] of [[971,880,964],[980,878,945],[990,874,931],[998,874,925],[1006,874,922],[1015,874,921]]){
    const [a,b]=column(x,830,1030)
    near(a,top)
    near(b,bottom)
  }
})
test('正侧与正下方的鹏首投影分别限制喙的长度和宽度',()=>{
  const column=scan(profile),line=scan(profile,true)
  near(column(832)[0],620)
  near(column(862)[0],628)
  for(const [x,top,bottom] of [[877,631,655],[884,631,653],[888,633,651]]){
    const [a,b]=column(x,610,685)
    near(a,top)
    near(b,bottom)
  }
  near(line(638)[1],890)
  near(line(646)[1],890)
  // Exclude the two wings that flank the head in the upward view.
  const row=scan(below,true)
  for(const [y,left,right] of [[77,341,353],[81,340,353],[85,339,354],[89,339,354]]){
    const [a,b]=row(y,320,370)
    near(a,left,2)
    near(b,right,2)
  }
})

test('翼背接上三层短羽，下方朝鱼身平滑收进',()=>{
  const line=scan(oblique,true)
  // Turn under the trailing edge of the wing, the three tips and the
  // changing curvature above the first broad row of scales.
  for(const [y,x] of [[1162,412],[1195,414],[1239,362],[1253,339],[1274,296],
    [1298,253],[1314,235],[1365,209],[1420,194],[1430,195],[1450,234],[1478,220],[1511,206]]){
    near(line(y)[0],x)
  }
  const side=scan(profile,true)
  for(const [y,x] of [[696,620],[725,613],[734,597],[763,524],[783,514],[810,509],[827,528]]){
    near(side(y)[0],x)
  }
})

test('近照里的鱼背、尾鳍回钩、长斜边与鳍根弧线',()=>{
  const line=scan(oblique,true)
  for(const [y,x] of [[1540,195],[1632,167],[1689,150],[1752,130],[1798,112],
    [1865,22],[1876,16],[1888,12],[1898,10],[1917,10],[1934,16],
    [1975,34],[2017,54],[2070,77],[2103,92],[2127,115]]){
    near(line(y)[0],x,2.5)
  }
})

test('用实景对照册的标题搜入石雕细节，区分翼下尾羽和鱼尾',()=>{
  for(const [q,slug] of [['鲲鹏',undefined],['鲲鹏广场',undefined],['鹏首','head'],['鲲鹏 头部','head'],
    ['鱼尾','tail'],['鲲尾与鳍','tail'],['鲲尾与鳍尖','tail'],['尾鳍','fin'],['三层短羽','plumes'],['尾羽','plumes']]){
    const results=findPlaces('classic',q)
    assert.deepEqual(results.map(p=>p.id),['kunpeng'],q)
    assert.equal(namedView(results[0],q)?.slug,slug,q)
  }
})
