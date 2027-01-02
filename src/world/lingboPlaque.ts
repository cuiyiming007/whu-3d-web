import { Model } from './mesh.ts'
import { type V2, type V3 } from './math.ts'

// Perspective-corrected positions on the green tablet. Keep the small left
// dots and the open counter in each character. No font substitution.
const characters:number[][][][]=[
  [
    [[235,212,231,233,216,239,218,246,228,246,230,252,226,255,205,264,207,266,216,264,217,267,
      210,278,203,284,204,286,215,283,223,268,232,260,264,254,260,248,244,251,239,249,239,244,
      249,237,251,233,249,231,240,230,242,214]],
    [[251,264,250,267,260,276,266,277,265,268]],
    [[231,271,214,295,193,313,205,312,212,301,221,298,227,300,229,304,225,309,213,317,213,319,
      225,318,233,309,238,307,251,313,258,324,277,328,286,326,283,321,256,311,244,302,243,298,
      252,279,237,277],
     [238,281,230,283,228,288,231,293,235,294,238,292,240,285]],
    [[196,271,176,292,176,296,179,299,183,299,189,291,198,274]],
    [[184,241,185,250,190,252,197,251,193,243,188,240]],
  ],
  [
    [[232,369,230,379,232,384,230,387,229,395,226,398,212,404,213,408,211,411,205,441,202,450,
      188,469,194,468,202,462,209,452,211,440,215,438,225,443,228,448,222,455,208,464,209,466,
      219,465,237,454,247,459,252,470,257,473,273,476,289,475,290,473,286,469,257,457,243,446,
      249,423,238,419,237,403,244,399,250,401,250,405,245,411,247,412,260,409,265,404,253,396,
      238,393,235,386,239,370],
     [226,406,218,411,216,427,222,432,233,438,236,428,233,426,224,426,228,409]],
    [[178,418,174,430,173,451,175,459,179,463,192,450,197,439,199,426,198,425,185,448,177,450,
      175,447,177,439,187,423,184,420]],
    [[185,390,184,404,191,407,200,406,200,403,198,400]],
  ],
  [
    [[244,530,217,536,216,540,219,546,241,538,246,538,249,541,251,561,252,609,247,613,222,611,
      240,622,263,627,265,624,262,571,263,545,266,536,257,530]],
    [[192,527,190,543,196,547,204,548,206,545,205,541,195,527]],
    [[185,557,182,574,182,609,183,613,188,615,191,612,192,583,196,562,189,557]],
  ],
]

const centerX=223,centerY=425,unit=1/700
function character(c:CanvasRenderingContext2D,i:number) {
  c.save()
  c.scale(c.canvas.width/161,c.canvas.height/142)
  c.translate(-centerX+80.5,71-[269,423,577][i])
  c.fillStyle='#fff9e8'
  for(const letter of characters[i]){
    c.beginPath()
    for(const line of letter){
      c.moveTo(line[0],line[1])
      for(let j=2;j<line.length;j+=2)c.lineTo(line[j],line[j+1])
      c.closePath()
    }
    c.fill('evenodd')
  }
  c.restore()
}

/** Each end steps around three concave cuts. Draw the perimeter clockwise. */
function rim(quarter:V2[]):V2[]{
  const top=[...quarter,...quarter.slice().reverse().map(([x,y]):V2=>[2*centerX-x,y])]
  return [...top,...top.slice().reverse().map(([x,y]):V2=>[x,2*centerY-y])]
}

const outer=rim([[34,153],[43,152],[48,148],[50,143],[50,117],
  [61,112],[71,104],[78,92],[82,78],[82,70],[96,70],[102,68],[106,62],[107,43]])
const sea=rim([[51,171],[60,166],[65,159],[67,151],[67,129],
  [77,122],[85,114],[92,102],[96,93],[98,86],[105,86],[113,84],[121,75],[124,61]])
const band=rim([[118,155],[127,151],[136,145],[142,136],[146,126]])
const field=rim([[135,168],[142,164],[149,158],[155,151],[159,143]])

/** Shallow incised wave fans, with paired curls where they overlap. */
function waves(c:CanvasRenderingContext2D){
  c.save()
  c.scale(c.canvas.width/446,c.canvas.height/850)
  c.beginPath()
  for(const line of [sea,band]){
    c.moveTo(...line[0])
    for(const p of line.slice(1))c.lineTo(...p)
    c.closePath()
  }
  c.clip('evenodd')
  c.lineWidth=2.65
  c.lineCap='round'
  const wave=(x:number,y:number,tilt:number,n:number)=>{
    c.save()
    c.translate(x,y)
    c.rotate(tilt)
    for(let j=0;j<n;j++){
      c.beginPath()
      c.arc(0,0,78-j*9,-3.093,-.135)
      c.stroke()
    }
    c.stroke(new Path2D('M-56 -17Q-25 -34 -12 -13C-4 1 -16 13 -26 2Q-6 11 -19 -9Q-33 -23 -55 -6M-8 -24Q22 -46 36 -24C51 1 17 8 23 -12Q28 0 30 -12Q29 -25 14 -25'))
    c.restore()
  }
  c.strokeStyle='#193c43'
  wave(180,159,-.44,3)
  wave(267,149,.33,5)
  wave(176,823,-.1,4)
  wave(277,823,.48,5)
  for(const side of [-1,1]){
    c.save()
    if(side===1){c.translate(446,0);c.scale(-1,1)}
    for(let i=0;i<6;i++)wave(117,178+i*114+(side<0?38:0),-.797,i%2?4:6)
    c.restore()
  }
  c.restore()
}

export function lingboPlaque(m:Model){
  const pt=([x,y]:V2,z:number):V3=>[(x-centerX)*unit,(centerY-y)*unit,z]
  const inset=(a:V2[],b:V2[],z:number,d:number)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      m.quad(pt(a[i],d),pt(a[i],z),pt(a[j],z),pt(a[j],d),0x8a918e)
      m.quad(pt(a[i],z),pt(b[i],z),pt(b[j],z),pt(a[j],z),0xecefe4)
      m.quad(pt(b[j],d),pt(b[j],z),pt(b[i],z),pt(b[i],d),0x91a59e)
    }
  }
  const face=(a:V2[],z:number,tint:number)=>{
    for(let i=0;i<a.length;i++)m.tri([0,0,z],pt(a[(i+1)%a.length],z),pt(a[i],z),tint)
  }
  inset(outer,sea,.053,0)
  face(sea,.042,0x326066)
  inset(band,field,.054,.042)
  face(field,.046,0x295159)
  m.label(0,0,.048,446*unit,850*unit,'海水纹\n凌波门','#1f3b3d','transparent',undefined,waves)
  for(const [i,ch] of [...'凌波门'].entries()){
    const y=(centerY-[269,423,577][i])*unit
    m.label(0,y,.055,161*unit,142*unit,ch,'#fff9e8','transparent',undefined,c=>character(c,i))
  }
}
