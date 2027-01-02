import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { TAU, type V2, type V3 } from './math.ts'

export function brassPlate(m:Model,x:number,y:number,z:number,name:'文　学　院'|'法　学　院'|'图　书　馆'){
  const scale=name==='图　书　馆'?.884:1
  const lines=['全国重点文物保护单位','武汉大学早期建筑',name,'中华人民共和国国务院','二〇〇一年六月二十五日公布','湖北省人民政府立']
  m.box(x,y-.254*scale,z,.773*scale,.505*scale,.057,0x906927,Skin.metal)
  m.label(x,y,z+.033,.751*scale,.479*scale,lines.join('\n'),'#4c311e','#cead70',undefined,c=>{
    c.scale(c.canvas.width/384,c.canvas.height/246)
    const field=c.createLinearGradient(0,0,51,235)
    field.addColorStop(0,'#bd9257')
    field.addColorStop(.52,'#e2c37e')
    field.addColorStop(1,'#bd9147')
    c.fillStyle=field
    c.fillRect(0,0,384,246)
    c.fillStyle='#45341d'
    c.textAlign='center'
    c.textBaseline='middle'
    for(const [i,row] of lines.entries()){
      const a=i>2
      const pitch=[26,39,58,14.8,14.8,14.8][i]
      c.font=(i===1||i===2?'bold ':'')+(a?14:i===0?21:27)+'px "KaiTi","STKaiti","Noto Serif CJK SC",serif'
      for(const [j,v] of [...row].entries())c.fillText(v,192+pitch*(j-(row.length-1)*.5),[36,91,131,183,202,221][i])
    }
  })
}

const gym=['全国重点文物保护单位','武汉大学早期建筑','（体育馆）',
  '中华人民共和国国务院','二〇〇一年六月二十五日公布','湖北省人民政府立']
const water=['全国重点文物保护单位','武汉大学早期建筑','（华中水工试验所）',
  '中华人民共和国国务院2001年6月25日  公布','湖北省人民政府2019年12月27日     立']

const residence=['全国重点文物保护单位','武汉大学早期建筑','（李达故居）',
  '中华人民共和国国务院2001年6月25日  公布','湖北省人民政府2023年5月29日       立']

function inscription(c:CanvasRenderingContext2D,lines:string[]) {
  const lab=lines!==gym
  c.scale(c.canvas.width/384,c.canvas.height/256)
  c.textAlign='center'
  c.textBaseline='middle'
  const sizes=lab?[15,24,18,11,11]:[16,25,21,13,13,13]
  const pitch=lab?[16,31,17,10.1,10.1]:[16,31,27,14,14,14]
  const rows=lines===residence?[76,116,155,211,228]:lab?[56,115,153,201,221]:[52,84,121,172,191,210]
  lines.forEach((line,i)=>{
    c.font='bold '+sizes[i]+'px "KaiTi","STKaiti","Noto Serif CJK SC",serif'
    c.fillStyle=i===1?(lab?'#c9534d':'#f4cdcc'):'#e2d8c1'
    for(const [j,v] of [...line].entries())c.fillText(v,192+(j-(line.length-1)/2)*pitch[i],rows[i])
  })
  c.translate(lab?63:48,lab?54:35)
  c.lineWidth=1.25
  c.strokeStyle='#d8cba9'
  for(const r of [18.4,15.9,12.6]){
    c.beginPath()
    c.arc(0,0,r,0,TAU)
    c.stroke()
  }
  for(let j=0;j<12;j++){
    c.beginPath()
    c.moveTo(5.8,-1)
    c.quadraticCurveTo(7.5,3.9,12,4.7)
    c.stroke()
    c.rotate(TAU/12)
  }
}

const stone=0xcac7b9,shade=0xa49c8c,pale=0xe4e0d4
// The headstone runs up in two 45-degree shoulders and then steps
// down to a recessed rectangular cartouche. The inside corners of the
// frame carry frets around the edges of the black plate.
function edge(m:Model,s:number,points:V2[],front=.111,r=.013) {
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i]
    m.beam([x*s,y,front],[u*s,v,front],r,pale,4)
  }
}

function corner(m:Model,s:number) {
  const contour:V2[]=[[.436,1.702],[.552,1.702],[.552,1.765],[.718,1.765],[.872,1.614],[.872,1.444]]
  const z=.092
  m.box(.668*s,1.448,0,.416,.157,.18,stone,Skin.granite)
  for(let i=1;i<contour.length;i++){
    const [x,y]=contour[i-1],[u,v]=contour[i]
    if(x!==u&&i<contour.length-1){
      for(const k of sides)m.quad([s*x,1.521,k*z],[s*u,1.521,k*z],[s*u,v,k*z],[s*x,y,k*z],stone,Skin.granite)
    }
    m.quad([s*x,y,-z],[s*u,v,-z],[s*u,v,z],[s*x,y,z],stone,Skin.granite)
  }
  m.detail(()=>{
    edge(m,s,contour,.101,.014)
    edge(m,s,[[.84,1.506],[.84,1.591],[.702,1.731],[.58,1.731],[.58,1.673],
      [.469,1.673],[.469,1.535],[.623,1.535],[.623,1.62],[.551,1.62],[.551,1.575]],.112)
    edge(m,s,[[.593,1.674],[.673,1.674],[.781,1.577],[.712,1.577],[.712,1.476]])
    for(const k of sides){
      const y=k>0?.466:1.459
      m.box(s*.746,y-.062+.044*k,0,.126,.112,.182,stone,Skin.granite)
      edge(m,s,[[.678,y-.002*k],[.678,y+.102*k],[.739,y+.102*k],[.795,y+.054*k],[.795,y],
        [.755,y],[.755,y+.041*k],[.709,y+.041*k],[.709,y]],.103,.012)
    }
  })
}

export function protectionTablet(m:Model,site:'gym'|'hydraulics'|'lida'){
  const lines=site==='gym'?gym:site==='lida'?residence:water
  m.box(0,.456,0,1.53,1.028,.107,0x363733,Skin.granite)
  m.wall(0,.469,.061,1.455,1.002,0x333736)
  m.label(0,.968,.066,1.433,.978,lines.join('\n'),'#faf5e3','transparent',undefined,ctx=>inscription(ctx,lines))
  m.box(0,.306,0,1.741,.154,.16,stone,Skin.granite)
  m.box(0,.441,0,1.586,.036,.189,pale)
  m.box(0,1.481,0,.961,.231,.178,stone,Skin.granite)
  m.box(0,1.472,0,1.523,.035,.226,pale)
  m.box(0,1.498,.063,.889,.168,.116,shade)
  m.box(0,1.513,.089,.852,.128,.074,stone,Skin.granite)
  for(const s of sides){
    const x=s*.957
    m.at(x,0,0,0,()=>{
      m.box(0,-.117,0,.353,.168,.577,shade,Skin.granite)
      m.box(0,.023,0,.309,.204,.439,stone,Skin.granite)
      m.box(0,.221,0,.362,.056,.483,pale)
      m.box(0,.266,0,.19,1.333,.21,stone,Skin.granite)
      m.box(0,1.564,0,.219,.064,.223,pale)
      m.column(0,1.617,0,.089,.247,0xb9b5a7,16,.087,Skin.granite)
      m.detail(()=>{
        for(const k of sides){
          m.box(0,.05,k*.311,.232,.059,.309,pale)
          m.ellipsoid(0,.136,k*.217,.117,.063,.071,stone,9,4)
          m.box(0,.184,k*.128,.235,.059,.372,shade)
        }
        // Stagger the turns of the relief round each cylinder.
        for(let row=0;row<3;row++)for(let j=0;j<5;j++){
          const p=(i:number):V3=>{
            const t=i*.644,r=.043-.0031*i,u=(j+.5*(row%2))*TAU/5+r*11.45*Math.cos(t)
            return [.091*Math.cos(u),1.66+.081*row+r*Math.sin(t),.091*Math.sin(u)]
          }
          for(let i=0;i<13;i++)m.beam(p(i),p(i+1),.009,pale,4)
        }
      })
    })
    corner(m,s)
  }
}
