import { Model, Skin } from './mesh.ts'
import { letter } from './campusLettering.ts'
import { random, shade } from './math.ts'

// Each character on the street wall is a separate white casting.
// The terminals turn into the horizontal bars, with unusually thin joins
// across 园 and a short upper stroke on the right of 食.
const casts:number[][][][]=[
  [
    [[1,19,17,19,17,0,27,0,32,4,32,19,39,19,43,23,40,25,32,25,32,100,24,100,17,95,17,25,3,25]],
    [[5,32,13,32,14,38,13,86,10,91,2,91,5,87]],
    [[33,32,40,32,43,37,44,82,48,88,40,88,35,82]],
    [[38,26,43,22,48,4,52,0,68,0,65,6,91,6,96,10,63,10,59,22,54,26]],
    [[44,27,48,21,84,21,92,25,96,32,96,49,100,49,100,54,96,54,96,78,100,78,100,83,96,83,96,97,92,99,58,99,55,93,82,93,82,83,56,83,47,79,44,73,44,54,40,54,40,49,44,49],[58,26,58,49,82,49,82,33,80,29,77,26],[58,54,58,72,62,77,82,77,82,54]],
    [[61,31,69,31,75,36,76,45,68,45,64,42]],[[61,57,71,57,76,63,78,73,70,72,65,69]],
  ],[
    [[1,6,7,3,17,2,17,80,21,88,27,92,83,92,83,11,80,6,75,2,89,2,95,5,99,12,99,97,22,97,12,95,6,90,1,81]],
    [[25,17,66,17,73,14,71,20,68,23,26,23,21,20]],
    [[20,37,69,37,77,33,77,40,72,42,67,42,67,76,69,81,78,82,77,85,62,85,56,83,53,78,53,42,46,42,46,77,43,82,38,85,21,85,21,82,29,80,31,76,31,42,21,42,18,40]],
  ],[
    [[1,30,9,27,22,8,28,4,36,2,63,2,75,6,91,26,100,29,97,32,83,32,77,31,63,12,58,9,42,9,36,12,24,28,19,32,0,33]],
    [[11,31,43,31,43,21,55,21,61,24,61,31,78,31,85,33,90,39,90,68,28,68,28,87,32,92,53,92,50,98,25,98,17,96,11,89],[28,36,28,47,74,47,74,40,70,36],[28,52,28,63,74,63,74,52]],
    [[28,71,44,71,72,91,89,95,97,96,94,99,70,99,61,97]],
    [[74,71,90,71,87,77,81,81,64,81,63,78,70,77]],
  ],[
    [[10,2,27,2,30,10,35,14,41,14,41,2,51,2,58,5,58,20,91,20,96,24,96,44,79,44,79,29,75,25,22,25,22,44,5,44,5,20,41,20,41,17,24,17,15,14]],
    [[66,14,71,12,76,3,95,1,90,11,84,15,66,17]],
    [[17,36,25,32,75,32,83,37,83,61,71,63,24,63,17,60],[33,38,33,55,36,58,67,58,67,39,62,37]],
    [[42,65,52,65,58,68,58,76,79,76,88,73,86,79,82,81,58,81,58,93,89,93,97,90,96,97,89,99,10,99,5,97,2,93,42,93,42,81,13,81,9,79,7,76,42,76]],
  ],
]

export function canteenName(m:Model,width:number,east=false) {
  const interval=width/3.87
  m.box(0,0,-.03,width*.964,.051,.044,0x3e4644,Skin.metal)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*interval
    letter(m,casts[i],x,.011,100,100,interval*.00762,.054,0xf6f3e7,interval*.00717)
    if(i===3)break
    for(const s of [-1,1])m.box(x+.5*interval,s<0?-.343*interval:.058*interval,-.005,
      .031,.301*interval,.039,0xeceee4,Skin.metal)
    m.box(x+.5*interval,-.021,.012,.041,.041,.042,0xfff9ee)
  }
  if(east){
    for(const [i,word] of ['Mei','Yuan','Canteen'].entries()){
      m.label(width*.542,.147-.086*i,.031,.248,.082,word,'#eee0a3','transparent')
    }
    m.box(width*.531,-.197,.022,.077,.107,.034,0xaf2832)
    return
  }
  m.box(width*.535,.08,-.009,.128,.183,.045,0x921729)
  m.label(width*.535,.176,.044,.134,.181,'武\n大','#fff7e7','transparent')
}

/** Thin, irregularly cleft layers. A few stones stand proud of the field.
 * Keep the terrace sign clear of the high points on the wall. */
export function courses(m:Model,w:number,h:number,angled=false){
  const rng=random(419),n=Math.round(h/.059),pitch=h/n
  for(let j=0;j<n;j++){
    let u=-w/2+(angled?Math.max(0,2*(j+1)/n-1)*w:0)
    while(u<w/2){
      const right=Math.min(w/2,u+.112+rng()*.348),z=.013+rng()*.032
      if(right-u<.024)break
      const c=shade(0x706b69,.617+.793*rng())
      m.wall((right+u)/2,j*pitch,z,right-u-.004,pitch-.006,c,Skin.granite)
      if(z>.034){
        m.quad([u,j*pitch+pitch,z],[right,j*pitch+pitch,z],[right,j*pitch+pitch,0],[u,j*pitch+pitch,0],shade(c,1.148))
      }
      u=right
    }
  }
}
