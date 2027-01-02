import { besideHall, besideBoguan } from './wingPlan.ts'
import { Frame } from './math.ts'

// Only the two lakeside houses are tagged greenhouses on the map.
// Elsewhere a light glazed roof or a dark screen describes the visible
// construction. It does not establish what work takes place inside.
type Roof='tile'|'hip'|'sheet'|'tunnel'|'glazed'|'shade'|'annex'|'stepped'|'terrace'|'netWings'|'lowDeck'|'recess'|'deck'
interface Outbuilding {
  roof:Roof
  floors:number
  pitch:number
  rise:number
  wall:number
  cap:number
  warmTrim?:boolean
}

export const shortTunnel='1485821118'
export const longTunnel='1485821117'
export const glazedPair='1382717932'
export const glazedEast='1382717931'
export const longScreen='1477326475'
export const westTerrace='169549505'
export const narrowStore='1480926107'
export const shadedWest='1476740525'
export const moonAnnex='1476740529'
export const whiteRoof='1476740526'
export const brownRoof='1476740530'

// A lower, green, ridged roof is visible just south of the white rectangle
// in both aerial views. It has no separate outline in the map extract.
export const sideHouse=new Frame(864.953,175.489,-.231)
export const sideW=13.328,sideD=9.265
export const sideOutline=[[-1,-1],[1,-1],[1,1],[-1,1]]
  .map(([a,b])=>sideHouse.world(a*sideW/2,b*sideD/2))

const slate:Outbuilding={roof:'tile',floors:2,pitch:3.342,rise:1.548,wall:0xd6d0bd,cap:0x737573}
const red:Outbuilding={...slate,warmTrim:true,pitch:3.064,rise:1.398,wall:0xd5c4a6,cap:0xc47b57}
const shed:Outbuilding={roof:'sheet',floors:1,pitch:3.204,rise:.812,wall:0xc9ccbb,cap:0x778d91}
const deck:Outbuilding={...shed,roof:'deck',pitch:3.6,wall:0xd1caba,cap:0x979081}
const tunnel:Outbuilding={roof:'tunnel',floors:1,pitch:2.342,rise:1.298,wall:0xb2c9c5,cap:0xc5d4d0}
const span:Outbuilding={...tunnel,roof:'glazed',pitch:2.966,rise:.947,wall:0x88a9a3,cap:0xbbd0c9}
const screen:Outbuilding={roof:'shade',floors:1,pitch:2.883,rise:.61,wall:0x657766,cap:0x535f52}

export const outbuildings:Partial<Record<string,Outbuilding>>={
  // 水工所东侧的双翼和博观楼南侧的折角配楼。
  [besideHall]:{...slate,roof:'recess',floors:1,pitch:3.407,wall:0xc3b9a4,cap:0x59645f},
  [besideBoguan]:{...slate,roof:'recess',pitch:3.69,wall:0xd3cbb9,cap:0x80685b},
  // 二附小外侧、湖滨和桂园。浅灰色板顶一分为二，东科技楼
  // 相邻的两个屋面在拐角处退到同一段蓝棚。
  '153743128':{...deck,pitch:2.96,cap:0x878a6b},
  '103947055':{...deck,pitch:3.712,cap:0x74584d},
  '1477325029':{...slate,floors:1,pitch:3.489,rise:1.012,cap:0x715448},
  '1392378068':{...shed,cap:0xb9b9ae,pitch:3.441},
  '1477870027':{...deck,floors:2,pitch:3.542,cap:0x796354},
  '103948540':{...deck,pitch:4.482,cap:0xb8b1a1,wall:0xded3bd},
  // 梅园北坡、珞珈山庄旁和枫园路口。林下两处没有可辨认的
  // 正面照片。保留简洁的低檐口与挡土墙，避免杜撰楼名。
  '1446606543':{...slate,roof:'hip',floors:1,pitch:3.247,rise:1.497,cap:0x6e7168},
  '1280494563':{...deck,pitch:4.046,wall:0xc9c3b3,cap:0x8c8e81},
  '1446392080':{...slate,pitch:3.118,cap:0x746a60,rise:1.203},
  '1478678708':{...shed,pitch:3.525,cap:0x657d96},
  '103751585':{...slate,cap:0x795a51,wall:0xc9bda8},
  '1493545720':{...deck,pitch:3.239,cap:0xab9f87},
  '1392319214':{...deck,floors:2,pitch:3.239,cap:0x71645d},
  // 物理学院、博观楼、校门和珞珈山路附近。
  '1443265138':{...deck,pitch:3.862,cap:0x8a887d},
  '1484792064':{...deck,pitch:3.016,cap:0x827d68},
  '1382747106':{...shed,pitch:3.565,rise:1.122,cap:0x6f889e},
  '1382747107':{...deck,pitch:3.323,cap:0x6d8ca6},
  '1481008768':{...shed,pitch:3.012,cap:0x918477},
  '1481028905':{...deck,pitch:3.164,cap:0x86847a},
  '1480167623':{...deck,pitch:3.262,cap:0xb4a888},
  '103639628':{...deck,pitch:3.744,cap:0xa68e72},
  // 珞东路与扬波路。白色大跨和蓝色长房靠山的一侧窗带升高。
  '1478699960':{...shed,pitch:3.324,cap:0x637d94,rise:.625},
  '1382740429':{...deck,floors:2,pitch:3.911,wall:0xbda687,cap:0x927d6a},
  '103746727':{...deck,pitch:3.41,cap:0x938979},
  '103746732':{...red,pitch:3.117,rise:1.615,cap:0x995846},
  '1387946064':{...shed,pitch:6.362,wall:0xd6d5c8,cap:0xe4e2d1,rise:1.755},
  '103746733':{...red,floors:1,pitch:3.04,cap:0xb76d53},
  '1387946065':{...shed,pitch:3.712,cap:0x7994a3,rise:1.042},
  // 环山北路沿线可见的几组红瓦、浅色和蓝色板顶。
  '1383419860':{...red,floors:1,pitch:3.525,cap:0xba6749},
  '1387843572':{...slate,floors:1,pitch:3.834,cap:0x69574e},
  '103938957':{...deck,floors:2,pitch:3.456,cap:0x695750},
  '103751592':{...slate,cap:0x745046,rise:1.561},
  '1383419859':{...red,floors:1,pitch:3.36,cap:0xb7694c},
  '1382747105':{...shed,pitch:3.688,cap:0x87a3b1},
  '1382747104':{...shed,pitch:4.734,cap:0xd2cbbc,rise:1.503},
  '1382747102':{...deck,pitch:4.594,cap:0x847762},
  '103938945':{...slate,pitch:3.195,cap:0x795a4f,rise:1.051},
  '103938947':{...deck,floors:2,pitch:3.712,cap:0xb97854},
  // 湖滨。两座小棚分列空地两端。东侧长房平面有一个横向凸出。
  [shortTunnel]:{...tunnel,rise:1.263},
  [longTunnel]:tunnel,
  '1491381731':{...shed,roof:'annex',pitch:3.571,cap:0x638694},
  // 桂园北坡。四座相邻的灰瓦房的屋脊分别沿各自的长边，坡顶高度随进深变化。
  '153743114':{...slate,roof:'hip',rise:2.094,cap:0x60636b},
  '153743117':{...slate,rise:1.523},
  '1383028678':{...slate,rise:1.428},
  '1383028679':{...slate,rise:1.886},
  '1383028677':{...slate,rise:1.353,cap:0x686962},
  '1477870009':{...shed,pitch:6.93,rise:1.26,cap:0xa35140},
  '1472505852':{...shed,pitch:3.786,cap:0x707f85},
  // 外院西边的田地。西边是两列采光棚，东边是两列深色网棚。
  '1382717930':{...shed,roof:'stepped',pitch:4.049,wall:0xc8c2a6,cap:0xa17158},
  '1382717929':{...shed,pitch:2.947,cap:0x899ba0},
  [glazedPair]:span,
  [glazedEast]:{...span,pitch:2.863,rise:1.121,cap:0x98b8af},
  '1477327852':{...screen,cap:0x646f5c},
  [longScreen]:{...screen,pitch:3.382,rise:.838},
  // 侧船山路和月湖之间的低矮建筑。东侧折角楼有一段红褐色坡顶。
  [shadedWest]:{...screen,roof:'netWings',pitch:2.771,rise:.393},
  '1476740528':{...shed,pitch:3.394,rise:.63,cap:0x646762},
  [moonAnnex]:{...shed,pitch:2.869,rise:.509,cap:0x646765},
  '1476740527':{...shed,pitch:3.156,rise:.515,cap:0x69716d},
  [whiteRoof]:{...shed,roof:'lowDeck',pitch:4.123,cap:0xdedbd0,wall:0xdad4c5},
  [brownRoof]:{...shed,roof:'lowDeck',pitch:3.287,cap:0x8d8272,wall:0xd0c4aa},
  // 枫园路南面的两排红瓦房。
  '103938944':{...red,rise:1.272},
  '103938948':red,
  [narrowStore]:{...shed,pitch:2.523,rise:.327,cap:0x697577},
  [westTerrace]:{roof:'terrace',floors:4,pitch:3.54,rise:0,wall:0xd9d6ca,cap:0x9a9383},
}
