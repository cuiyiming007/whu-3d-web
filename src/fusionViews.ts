import type { DetailView } from './places.ts'
import { fusion as f, fusionPoint as pt } from './world/fusionPlan.ts'

export const fusionViews:DetailView[]=[
  {slug:'fusion',label:'融合基地',
    venue:{title:'科教融合协同创新基地',subtitle:'中科院与武汉大学共建',era:'弘毅门外',
      pin:pt(17.15,46.87,20.05),aliases:'融合基地 创新基地 科教融合 科教融合基地 中科武大 中科武大融合创新基地 武大智谷'},
    text:'弘毅门外，八一路与珞狮北路交会处有一座十六层的玻璃楼。最上面的长楼横跨两翼，下方留出露台和采光井。靠路一侧的幕墙折成一道道竖棱。',
    eye:pt(143.466,97.991,72.917),target:pt(-2.87,33.417,0),fov:37,
    portrait:{eye:pt(156.418,103.351,54.944),target:pt(-4.431,34.98,.368)},
    frame:[pt(37.61,.08,24.94),pt(37.61,.12,-33.16),pt(-37.33,71.22,33.36),pt(-37.231,71.26,-33.303),
      pt(-10.35,71.249,33.328),pt(-10.34,71.247,-33.334),pt(21.654,19.911,33.265)],
    start:{walk:f.world(51.127,18.871),face:f.world(37.551,15.112),pitch:15.88,walkFov:68,walkSpan:10.047}},
  {slug:'fusion-court',label:'架空庭院',
    venue:{title:'融合基地南庭',subtitle:'八一路一侧',era:'弘毅门外',pin:pt(.37,2.16,39.273),aliases:'融合基地南门 创新基地南门'},
    text:'从两排白字旁边走进来，两侧是向外伸出的玻璃雨棚。南翼在头顶跨过庭院，尽头又透出一线天光。转身向外看，能看到幕墙下缘的锯齿。',
    eye:pt(2.352,2.217,62.74),target:pt(.224,13.152,30.764),fov:54,lookout:true,
    frame:[pt(-5.361,.222,39.119),pt(6.316,.218,39.23),pt(-10.591,19.78,33.32),
      pt(12.176,19.79,33.416),pt(.133,25.541,33.356)],
    portrait:{eye:pt(2.454,2.097,69.239),target:pt(.431,12.569,32.339)},
    start:{walk:f.world(7.881,43.748),face:f.world(3.51,17.654),pitch:12.9,walkFov:64,walkSpan:12.913}},
]
