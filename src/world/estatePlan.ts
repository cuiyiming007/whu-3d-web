// These are shapes seen in the overheads. "kind" describes a floor plan,
// not a building name. The key always remains the original map outline.
export type Estate={
  kind:'fourBays'|'splitBays'|'threeBays'|'courtEnd'|'twoBays'|'slab'|'parallel'|'marketRow'|'oldShop'|'round'|'officeRow'|'court'|'fork'|'redRow'|'greyRow'|'saw'|'notched'|'stagger'
    |'streetSlab'|'treeRow'|'treeEnd'|'shortWing'|'joint'|'longReturns'|'patched'|'shallowPair'|'officeEnd'|'deepWings'|'linkedHip'|'luodong'|'clayGable'|'southSlab'|'southCourt'
  wall:number
  deck:number
  pitch?:number
  floors?:number
  units?:number
  base?:number
  entry?:[number,number]
  screen?:boolean
  mirror?:boolean
  patch?:number
}

export const estates:Record<string,Estate>={}
function group(spec:Estate,...ids:number[]){
  for(const id of ids)estates[id]=spec
}

// 茶港门 to the west side of the stadium. The two groups of parallel
// rows face the same way. Only the southernmost short one is flat.
group({kind:'court',wall:0xd4cbba,deck:0x938a7b,pitch:2.978,floors:7},128247476)
group({kind:'fork',wall:0xdbd1bc,deck:0x8b8879,pitch:2.962,floors:6},1383195513,1480979203,1480979204)
group({kind:'greyRow',wall:0xe2d5ba,deck:0xa19b88,pitch:2.91,floors:6,units:6},128247480)
group({kind:'redRow',wall:0xe6d5b7,deck:0xafa08d,pitch:2.934,floors:6,units:6},128247470,128247482)
group({kind:'redRow',wall:0xe2ceb8,deck:0xaa9d89,pitch:2.934,floors:6,units:8},128247471,128247477,128247479,128247475)
group({kind:'saw',wall:0xe3d7c3,deck:0x8a867a,pitch:2.95,floors:7},1383195510)
group({kind:'notched',wall:0xd5caba,deck:0x938f80,pitch:2.934,floors:7,units:4},128247469)
group({kind:'notched',wall:0xd5cabb,deck:0x968f80,pitch:2.934,floors:7,units:2},128247472)
const stagger:Estate={kind:'stagger',wall:0xe2d9cc,deck:0x817e72,pitch:2.948,floors:7}
group(stagger,128247503,1480982240,1480982244,1480982245,1480982246)
group({...stagger,mirror:true},1480982241,1480982242)

// 东中区. The north-side projections are visible above the trees.
// Each side of the terrace has a different elevation on the slope.
group({kind:'round',wall:0xdaced0,deck:0x948f83,pitch:2.926,floors:7},103747032,103639630)
group({kind:'officeRow',wall:0xddd4bf,deck:0x948b7d,pitch:2.969,floors:6},103747577)

// West and north of the Li Da residence. The stepped units in the
// middle rows meet at an offset. The three shorter units do too.
group({kind:'fourBays',wall:0xd9ccbd,deck:0x938a7d,pitch:2.963,floors:7},1480172603,1480167636,1480167634)
group({kind:'fourBays',wall:0xded4c9,deck:0x8d8376,pitch:2.953,floors:7},1480172606,1480172605)
group({kind:'splitBays',wall:0xded5c8,deck:0x908881,pitch:2.93,floors:7},1480167629,1480167627,1480167626)
group({kind:'splitBays',wall:0xd6cabc,deck:0x948579,pitch:2.94,floors:7},103747573,1480167628,1480167625)
group({kind:'threeBays',wall:0xe1d6c5,deck:0xbba68f,pitch:2.931},103747549)
group({kind:'twoBays',wall:0xd7c8b8,deck:0x948b85,pitch:2.964,floors:6},103747542)
group({kind:'courtEnd',wall:0xdcd1c1,deck:0x979282,pitch:3.121,floors:5},103747539)
group({kind:'slab',wall:0xded2bc,deck:0x898882,pitch:2.961,floors:6,patch:0x9ba9ab},1480172604)
group({kind:'slab',wall:0xd5c6b5,deck:0x8b8982,pitch:2.961,floors:6,patch:0xac644e},103747568)
group({kind:'oldShop',wall:0xd2c5ae,deck:0xb7ad95,pitch:3.104,floors:6},103747538)
group({kind:'parallel',wall:0xd0c2ab,deck:0xa99c8c,pitch:3.04,floors:6},103747576)
group({kind:'parallel',wall:0xe1d6c1,deck:0x9b9388,pitch:2.954,floors:7,patch:0x6383b6},103747028,103747036)
group({kind:'parallel',wall:0xdaceb9,deck:0x9e9584,pitch:2.954,floors:7},103747038)
group({kind:'marketRow',wall:0xcdbda6,deck:0x9d9787,pitch:3.202,floors:6},1479939761)

// 北三区. The two rows on either side of 珞北二路 have short returns on
// the south. The three broad projections on the west run the other way.
group({kind:'streetSlab',entry:[10.926,4.665],wall:0xddd2b8,deck:0xa49786,pitch:3.046,floors:6},103937246)
group({kind:'treeRow',wall:0xe2d2b6,deck:0x9c897c,pitch:2.951,floors:7},103937245)
group({kind:'treeEnd',wall:0xe3d8c7,deck:0xa59887,pitch:2.944,floors:6},1383028686)
group({kind:'treeEnd',entry:[-.912,6.9],wall:0xe2d4c0,deck:0xa19180,pitch:2.944,floors:6},103937237)
group({kind:'treeEnd',wall:0xdad0be,deck:0x6e6762,pitch:2.987,floors:4},1383028685)
group({kind:'shortWing',wall:0xd9c9b1,deck:0x9e8e7d,pitch:2.924,floors:6},1480961968,1480961970,1480961971,103937232)
group({kind:'shortWing',wall:0xdbccb4,deck:0x907c6c,pitch:2.92,floors:6},1480961969,1480961972,1480961974)
group({kind:'shortWing',wall:0xd8c6ac,deck:0x655b56,pitch:2.925,floors:6},1480961973)
group({kind:'joint',wall:0xe3d7bf,deck:0xa29685,pitch:2.962,floors:7},103937230)
group({kind:'longReturns',wall:0xdac9b6,deck:0xb7a692,pitch:2.941,floors:7},103937243,1480961963)
group({kind:'patched',wall:0xe6d9c4,deck:0xbaa998,pitch:2.952,floors:7,patch:0xb5755e},1480961967)
group({kind:'patched',wall:0xddcbb3,deck:0x898073,pitch:2.959,floors:7},1480961966)
group({kind:'patched',wall:0xe0c9b6,deck:0xa09685,pitch:2.949,floors:7},103937235)
group({kind:'patched',wall:0xdbc7af,deck:0x918275,pitch:2.933,floors:7},103937236,103937239,103937241)
group({kind:'fourBays',wall:0xdbc8b2,deck:0xa19685,pitch:2.942,floors:7},1480961965)

// 南三区. Two continuous red tile ridges. The last deep block has
// three cuts on the south yet only two on the north.
group({kind:'patched',wall:0xd7c9af,deck:0x7b6e67,pitch:2.938,floors:7},103639641)
group({kind:'longReturns',wall:0xe0cba8,deck:0x998c7a,pitch:2.931,floors:7},103639639)
group({kind:'fourBays',wall:0xe0c498,deck:0xa09281,pitch:2.94,floors:7,screen:true},103640982,1479923688)
group({kind:'fourBays',wall:0xe1c69e,deck:0xa89882,pitch:2.94,floors:7,screen:true},103639633,1479923689)
group({kind:'shallowPair',wall:0xd1c0ab,deck:0x776961,pitch:2.957,floors:6},103640987)
group({kind:'officeEnd',entry:[.157,4.1],wall:0xe3d8c6,deck:0x918675,pitch:3.176,floors:4},1383028684)
group({kind:'redRow',wall:0xe3c9a1,deck:0xaa9687,pitch:2.926,floors:6,units:8},103640979,103640954)
group({kind:'deepWings',wall:0xd9bfa0,deck:0x9c9082,pitch:2.955,floors:6},103640952)
group({kind:'deepWings',wall:0xd5c2a8,deck:0x8d8277,pitch:2.958,floors:7},103640983)

group({kind:'linkedHip',wall:0xe7dac4,deck:0x5d5c63,pitch:3.078,floors:6,base:9.358},229798122,1479927976)

// The seventeen addresses between 珞东一路 and 珞东门. The low road
// and the three short blocks uphill have quite different silhouettes.
group({kind:'luodong',wall:0xd6c6b8,deck:0x8b8376,pitch:2.934,floors:6},1478705994,1478705993,103745615)
group({kind:'luodong',wall:0xe0d4c5,deck:0xc2b8a3,pitch:2.934,floors:6},103745619)
group({kind:'luodong',wall:0xd5c8bb,deck:0x918a7b,pitch:2.934,floors:6},103745629,103745606)
group({kind:'luodong',wall:0xddd1c4,deck:0xa39e90,pitch:2.969,floors:6},103745613)
group({kind:'luodong',wall:0xd7c8b9,deck:0x8e8374,pitch:2.954,floors:6},103745620,103745627)
group({kind:'luodong',wall:0xddd0bf,deck:0x9e9382,pitch:2.947,floors:7},103745607,103745617,103745610)
group({kind:'luodong',wall:0xdbcbbc,deck:0x989084,pitch:2.948,floors:7},103745623,103745621)
group({kind:'luodong',wall:0xe1d6ca,deck:0x91897a,pitch:2.959,floors:7},103745618,1478816035,103745608)

// 北三区南排 and the two rows immediately below the neighbourhood offices.
group({kind:'patched',wall:0xd4c4ae,deck:0x9f917e,pitch:2.942,floors:7},103937238,103937242)
group({kind:'patched',wall:0xd1bda4,deck:0x887a6d,pitch:2.936,floors:6},103937233)
group({kind:'patched',wall:0xe1c6a6,deck:0x978778,pitch:2.936,floors:7},103640969)
group({kind:'patched',wall:0xd8b998,deck:0x897968,pitch:2.936,floors:7},103640960)

// 南三区 on either side of 珞南五路. Units count the open stair screens
// on the uphill face, not the number of flats.
group({kind:'southSlab',wall:0xe4d4c0,deck:0x94847a,pitch:2.941,floors:7,units:4},103639635)
group({kind:'southSlab',wall:0xd9c7b1,deck:0xa09484,pitch:2.935,floors:7,units:6},103639640)
group({kind:'clayGable',wall:0xdec7ae,deck:0x87716b,pitch:2.923,floors:6,units:3},103640978)
group({kind:'clayGable',wall:0xe1c9a9,deck:0x887a6e,pitch:2.923,floors:6,units:3},103640972)
group({kind:'southCourt',wall:0xe3d3bf,deck:0x999384,pitch:3.064,floors:4},103640965)
group({kind:'southSlab',wall:0xd6bfa0,deck:0x938979,pitch:2.94,floors:7,units:3},103640990,103640988,103640967)
group({kind:'southSlab',wall:0xdac2a8,deck:0x8e7f72,pitch:2.947,floors:6,units:3},103640971,103640976)
group({kind:'southSlab',wall:0xe2d3bc,deck:0x8e7d70,pitch:2.928,floors:7,units:3},103640958,103640062,103640981)
group({kind:'southSlab',wall:0xdac9b4,deck:0x9b8e7a,pitch:2.928,floors:7,units:3},103640064,103640063)
group({kind:'southSlab',wall:0xd9c9b2,deck:0x8e8170,pitch:2.953,floors:6,units:2},103640951,103640970,103640067)
group({kind:'southSlab',wall:0xdbc2a5,deck:0x9e8f7c,pitch:2.974,floors:6,units:2},103640977,103640986,103640066)
