// Secondary roofs on the approaches to campus. Keep the colour of an
// observed pitched surface separate from that of a flat deck below it.
export type EdgeRoof={
  kind:'garden'|'small'|'bays'|'tile'|'hip'|'loggia'|'tin'|'wing'|'lean'|'dining'|'club'|'patch'
  paint:number
  floors?:number
  pitch?:number
}

export const edgeRoofs:Record<string,EdgeRoof>={}
const roofs=(spec:EdgeRoof,...ids:number[])=>{
  for(const id of ids)edgeRoofs[id]=spec
}

// The H plans east of 珞南六路 have both a hipped roof and flat corners.
// The smaller pair are staggered. West of the gate the side bays are narrow.
for(let i=1492233383;i<=1492233398;i++)
  roofs({kind:'garden',paint:0x995744},i)
roofs({kind:'small',paint:0x9f5845},1492233402,103641777)
roofs({kind:'bays',paint:0xbf7454},104453201,1479978224,1479978225,1479978229)
roofs({kind:'bays',paint:0x777775},1479978226,1479978227,1479978228)
roofs({kind:'hip',paint:0xc17c5d},103641775)
roofs({kind:'tile',paint:0xbd7052},1494474453,173389947,106474452,1481020751,103637112)
roofs({kind:'loggia',paint:0xbc7055},104449642,104449646,1481020744,1481020746,1481020748)
roofs({kind:'club',paint:0xba7150,floors:2},104450163)
roofs({kind:'dining',paint:0x7aa5ba,floors:2,pitch:4.41},104373483)

// Long, shallow blue sheet roofs. The three sides of the northern
// court descend with the ground towards the tennis courts.
roofs({kind:'tin',paint:0x6c91aa,floors:1,pitch:5.46},306232323,1387843584,306232322)
roofs({kind:'tin',paint:0x6c8eae,floors:1,pitch:3.83},1477337895)
roofs({kind:'wing',paint:0x6687a3,floors:1,pitch:4.24},1478425348)
roofs({kind:'tin',paint:0x81a6be},153741419,153741422,153741411,153741416)
roofs({kind:'tin',paint:0x566e99},153743115)
roofs({kind:'lean',paint:0x6f789d},1382900372)
roofs({kind:'lean',paint:0x7f999c},127192203)
roofs({kind:'patch',paint:0x6c89aa},1478891264,1478891271,1498655456)
