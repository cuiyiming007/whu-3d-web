# 珞珈漫游的资料来源与建模方法

## 取景年代与建筑

场景按当代武汉大学文理学部的空间关系组织。历史年代指建筑的主要建造时期。现存外观、校门和樱花大道等当代景物在同一场景中出现。

| 资料 | 用于核对的内容 |
| --- | --- |
| [武汉大学 · 校园生活与早期建筑群](https://www.whu.edu.cn/whsh.htm#md31) | 早期校园布局和主要建筑 |
| [武汉大学新闻网 · 最美大学与曾经的建筑商](https://news.whu.edu.cn/info/1003/44842.htm) | 营建背景和建筑沿革 |
| [武汉大学早期建筑](https://zh.wikipedia.org/wiki/武汉大学早期建筑) 与 [珞珈山](https://zh.wikipedia.org/wiki/珞珈山) | 建筑名称、年代、屋顶形制、台阶、山体和周边环境 |
| [Wikimedia Commons · 武汉大学早期建筑](https://commons.wikimedia.org/wiki/Category:Early_architecture_of_Wuhan_University) 与 [武汉大学图书馆](https://commons.wikimedia.org/wiki/Category:Wuhan_University_Library) | 立面比例、屋檐、窗列、牌匾与屋顶配色 |
| [Wikimedia Commons · 珞珈山十八栋](https://commons.wikimedia.org/wiki/Category:Eighteen_villas_of_Wuhan_University) | 2024 年的 17 至 21 栋外观照片，尤其是 [18 栋南面](https://commons.wikimedia.org/wiki/File:18栋南面_20240320.jpg) 和 [19 栋南面](https://commons.wikimedia.org/wiki/File:19栋南面_20240320.jpg) |
| [武汉大学图书馆](https://zh.wikipedia.org/wiki/武汉大学图书馆)、[总馆鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_Library.jpg) 与 [入口](https://commons.wikimedia.org/wiki/File:Wuhan_University_Library_Front_View.jpg) | 总馆沿革、柱廊位置、书库与阅览楼的高差及屋面层次 |
| [武汉大学生命科学学院](https://bio.whu.edu.cn/) 和 [学院正面](https://commons.wikimedia.org/wiki/File:College_of_Life_Sciences_at_WHU.jpg) | 逸夫楼的弧形讲堂、外挑圆檐和沿弧面排列的院名 |
| [万林艺术博物馆简介](https://museum.whu.edu.cn/bggk.htm) 和 [外观照片](https://commons.wikimedia.org/wiki/Category:Wanlin_Art_Museum) | 开放时间、折面金属外墙、悬挑玻璃窗与屋顶平台 |
| [卓尔体育馆](https://commons.wikimedia.org/wiki/File:Wuhan_University_Zall_Stadium.jpg) | 体育馆叠层坡顶、线形天窗和前广场 |
| [教二](https://commons.wikimedia.org/wiki/File:Wuhan_University_No._2_Classroom_Building.jpg)、[教三](https://commons.wikimedia.org/wiki/File:3rd_classroom_building_of_whu.JPG)、[教五](https://commons.wikimedia.org/wiki/File:Wuhan_University_No._5_Classroom_Building.jpg) | 教二的交叉屋面、教三的楼层外廊、教五的中央门厅与半圆铺装 |

照片只用于观察。程序通过自建几何构件生成建筑、植物、行人和细部，浏览器中实时渲染。加载图截自本项目的初始视角。斋舍原有 108 级台阶，按资料中路基抬高后的 95 级可见台阶表现，分段与平台尺寸经过调整。十八栋是住宅区的名称，源自首批住宅数量。建模取自地图中保留的住宅轮廓，数量不代表某一年的建筑普查结果。

房屋及地貌采用近似尺寸。非重点建筑使用简化外壳，缺少楼层数据时按建筑大小估算。台基、建筑高度、屋脊、台阶、观景平台、山径、树木和步行动线经过艺术化处理。模型适合室外观赏与漫游，不适用于测绘、工程、文物修缮或现场指路。

## 鲲鹏广场与樱顶

- [鲲鹏广场](https://www.openstreetmap.org/way/1495639562)和[石雕位置](https://www.openstreetmap.org/node/13246670884)取自校园地图。[广场步行面](https://www.openstreetmap.org/relation/19755566)中的六个内环用于花坛和步行边界。广场铺装接到教二前坪，东侧沿[弯曲步道](https://www.openstreetmap.org/way/1444783636)通往樱花大道。依据[桂园路过街点](https://www.openstreetmap.org/node/13255223607)放置斑马线。为给花坛留出路缘，按模型道路宽度微调了这段弯道。
- 参照[广场正面和台阶](https://www.flickr.com/photos/123113322@N02/13981011545/)、[石雕侧面](https://www.flickr.com/photos/kenvol/414408882/)、[双翼与石座](https://www.flickr.com/photos/lilingxiao/13923817259/)和[仰视照片](https://www.flickr.com/photos/higashimado/54332640161/)手工绘制截面，连接成鲲鹏的曲面。题字参照[碑文近照](https://www.flickr.com/photos/arret530/49659037/)，用浏览器字体竖排。石雕朝向、尺寸、石材色泽、树位与灯具为实景推估。
- 对照[樱顶门楼及天井](https://www.flickr.com/photos/jonesshen/9454048841/)、[晒台](https://www.flickr.com/photos/jonesshen/9456856942/)和[屋面边墙](https://www.flickr.com/photos/jonesshen/9456825058/)调整老斋舍。门楼墙体、低台基、天井和屋面矮墙使用与模型对应的步行边界。天井宽度与铺地为方便漫游做了调整，便于从三道拱门两侧走到观景处。

## 凌波门栈桥与东湖

- [凌波门栈桥](https://www.openstreetmap.org/relation/20291363) 位于[凌波门游泳池](https://www.openstreetmap.org/way/1289033500)。地图、三维桥面和步行边界共用 `campus.json` 的 `lingbo.deck` 外轮廓与两处开口。三处接岸口之间的跨度约 167 米，中桥从岸边到平台最远端约 60 米。旁边的[凌波门码头](https://www.openstreetmap.org/way/1485852927)另有位置。
- `lingbo.beach` 和 `lingbo.rope` 来自[近岸浅滩](https://www.openstreetmap.org/way/1485837534)及[游泳区浮绳](https://www.openstreetmap.org/way/1485837531)。场景按浅滩没入水中的单一水位呈现，岸边设置高低两层步道。参照[中部台阶](https://www.openstreetmap.org/way/1485837546)、[西侧台阶](https://www.openstreetmap.org/way/1485837538)、[书香道](https://www.openstreetmap.org/way/455186802)和[人行入口](https://www.openstreetmap.org/node/13613667184)布置道路。
- [桥面与桥墩实景](https://www.flickr.com/photos/higashimado/55142620159)、[侧面](https://commons.wikimedia.org/wiki/File:Lingbomen_20180406_102518.jpg)、[桥边近景](https://commons.wikimedia.org/wiki/File:Lingbomen_20180406_102820.jpg)、[游泳池石碑](https://commons.wikimedia.org/wiki/File:Stone_at_Lingbomen.jpg)、[校门](https://commons.wikimedia.org/wiki/File:Gate_of_the_Wuhan_University.jpg)和[湖边步道](https://commons.wikimedia.org/wiki/File:Wuhan_(49004).jpg)用于核对可见形态，图片未打包进网页。
- 桥墩间距、梯子、石碑位置、校门细节和上下两层步道的高差根据实景推估。模型中桥面高出水面约 1 米，岸边设 9 级台阶。远岸山形、市区轮廓与晨光是为了微缩景观绘制的示意，日出效果不随真实日期变化。水位、开放状态和通行条件以现场为准。

## 万林艺术博物馆

- [校方全景导览](https://wlmuseum.whu.edu.cn/vr/tour.html) 中的广场、台阶和入口视角用来检查底面与地面的关系。从[正面](https://commons.wikimedia.org/wiki/File:万林博物馆_20240326.jpg)检视临湖悬挑和侧墙下端，从[侧面](https://commons.wikimedia.org/wiki/File:Wanlin_Art_Museum.jpg)核对入口退距。
- 对照[俯瞰照片](https://commons.wikimedia.org/wiki/File:Wuhan_University_Wanlin_Art_Museum.jpg)、[主体外廓](https://www.openstreetmap.org/way/103752732)与[屋顶区域](https://www.openstreetmap.org/way/1488871589)布置折面屋顶、红色步道和露台。上部金属外壳、下部内收的玻璃门厅、独立的台阶与广场采用不同的平面轮廓。悬挑下可通行，斜侧墙两端落到上层广场。
- 依据外观推估构件尺寸、玻璃倾角和幕墙分格。模型用 19 级踏步衔接约 3 米的高差，底座形状反映可见的建筑外形。未模拟地下室、隐藏承重构件或结构受力。展牌、门贴、室外座椅经过简化。

## 文理学部院楼

院名以[武汉大学院系设置](https://www.whu.edu.cn/jgsz/yxsz.htm)和院系网站为主，用公开地图中的建筑、院系位置和出入口互相核对。能确认楼宇但缺少入口资料时，步行视角取临路的一面。共用楼名称是查找线索，一座楼可有多个学院，院系也可能在其他楼有办公室或实验室。场景中的院名牌用于识别，尺寸和位置经过调整。

| 资料 | 建模依据 |
| --- | --- |
| [数学与统计学院](https://maths.whu.edu.cn/)、[机器人学院](https://robotics.whu.edu.cn/)、[雷军科技楼](https://www.openstreetmap.org/relation/20242739) | 共用楼位置、长方形内院与玻璃立面 |
| [弘毅学堂通知](https://hyxt.whu.edu.cn/info/1281/30771.htm)、[本科生院楼](https://www.openstreetmap.org/way/103752735) | 2026 年 7 月通知所列办事点在北楼。南北两翼、中央连接部分和两处出入口参考地图，楼高、屋面与立面为推估 |
| [计算机学院](https://cs.whu.edu.cn/)、[计算机楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_computer_science_department.jpg)、[计算机楼轮廓](https://www.openstreetmap.org/relation/19172631) | 入口主楼、屋顶层次、端部楼梯塔和两座内院 |
| [电子信息学院](https://eis.whu.edu.cn/)、[地球与空间科学技术学院](https://esst.whu.edu.cn/)、[于刚·宋晓楼](https://www.openstreetmap.org/way/1472505869) | 折转的青色屋缘、玻璃门厅及楼翼 |
| [聚英楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_chemistry_department.jpg)、[弧形讲堂](https://commons.wikimedia.org/wiki/File:College_of_Chemistry_and_Molecular_Science,Wuhan_University.jpg)、[聚英楼轮廓](https://www.openstreetmap.org/relation/19078055) | 两个院子、实验室屋面、弧形讲堂的竖向窗列与雨篷 |
| [文学院](https://chinese.whu.edu.cn/)、[历史学院](https://history.whu.edu.cn/)、[振华楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_new_humanities_building.jpg) | 南翼遮阳板和中庭采光顶，三处入口参考[南翼](https://www.openstreetmap.org/way/1337114127)和[北、东翼](https://www.openstreetmap.org/way/1444619751) |
| [物理学院](https://physics.whu.edu.cn/)、[高等研究院](https://gdyjy.whu.edu.cn/lxwm.htm)、[国家卓越工程师学院](https://ncee.whu.edu.cn/about/zzjg.htm) | 物院新楼及老楼、低层连廊、当代楼和高研楼的位置，喻鹏楼的共用情况 |
| [新闻与传播学院](https://journal.whu.edu.cn/)、[佩松楼入口](https://commons.wikimedia.org/wiki/File:SJC_of_Wuhan_University.jpg)、[艺术与文化学院](https://art.whu.edu.cn/)、[政治与公共管理学院](https://pspa.whu.edu.cn/)、[马克思主义学院](https://marx.whu.edu.cn/) | 九一二操场东侧院楼顺序、佩松楼台阶、人文馆的钟面及双翼 |
| [标本楼正面](https://commons.wikimedia.org/wiki/File:Museum_of_specimen_of_whu.JPG)、[标本楼地图](https://www.openstreetmap.org/way/103940636)、[科技与产业学院办公地址](https://sti.whu.edu.cn/sti/lxwm.htm)、[半山庐轮廓](https://www.openstreetmap.org/way/1382740439) | 标本楼外立面与院名，半山庐三段砖楼和两处阳台 |
| [武汉大学杜伦大学联合学院](https://wdj.whu.edu.cn/about/jgsz.htm)、[理学楼东北翼](https://www.openstreetmap.org/way/1444076092) | 官网注明理学楼东北角。共用老理学院的楼体，侧门取临路一侧，门框、台阶和院名牌为推估 |
| [前沿交叉学科研究院办公室](https://aais.whu.edu.cn/dwgk/bgs.htm)、[第 18 栋](https://www.openstreetmap.org/way/1460728030)、[南面近景](https://commons.wikimedia.org/wiki/File:18栋南面_20240320.jpg) | 三孔底层拱廊、双层敞廊及门牌，独立于面向第 19 栋的住宅区地标 |
| [国学院官网](https://guoxue.whu.edu.cn/)、[第 6 栋](https://www.openstreetmap.org/way/1037341278)、[振华楼内的地图标注](https://www.openstreetmap.org/node/13242699676) | 官网页脚列出文理学部六栋（环山南路），公开地图另标在振华楼。院系搜索按官网联系地址定位，不据此推断全部教学或办公地点。第 6 栋采用地图轮廓与周边住宅样式，立面与门廊为推估 |
| [法学院与外院航拍](https://commons.wikimedia.org/wiki/File:Wuhan_University_law_and_foreign_language_departments.jpg)、[法学院正面](https://commons.wikimedia.org/wiki/File:School_of_law_whu.JPG)、[外院正面](https://commons.wikimedia.org/wiki/File:Foreign_languages_whu.JPG) | 两组天井、相对的石框门廊与外院楼梯塔 |
| [经管院门厅](https://commons.wikimedia.org/wiki/File:E_and_M_School,_Wuhan_University.jpg)、[报告厅](https://commons.wikimedia.org/wiki/File:Economics_and_Magagement_School_of_WHU.JPG)、[信管院](https://commons.wikimedia.org/wiki/File:School_of_Information_Management,_Wuhan_University.jpg) | 亮胜楼弧形立面、入口雨篷，信管院的挑檐和叠套门框 |

## 校门与教五

- 参考[校门航拍](https://commons.wikimedia.org/wiki/File:Wuhan_University_Gate.jpg)、[牌坊近景](https://commons.wikimedia.org/wiki/File:Wuhan_University_Paifang_2024.jpg)和[汉林广场](https://www.openstreetmap.org/relation/19724177)，保留进校主路的朝向、校训石、中央花坛和通往自强大道的分流。
- 对照[从教五望向广场](https://commons.wikimedia.org/wiki/File:Wuhan_University_Main_Quad.jpg)、[朝向教五的广场](https://commons.wikimedia.org/wiki/File:Wuhan_University_main_quad_2.jpg)与[珞珈广场轮廓](https://www.openstreetmap.org/relation/19724471)，处理半圆铺地、步道、大草坪和绿化岛。植物温室参照[建筑轮廓](https://www.openstreetmap.org/way/306232319)、[苗圃](https://www.openstreetmap.org/way/1442854556)和[东侧弧廊](https://www.openstreetmap.org/way/1442905490)。玻璃屋面、苗床和绿植按微缩比例表现。

## 地图

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，依据 [开放数据库许可协议 ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 使用并提供处理后的地图数据库。

- 原始数据位于[武汉大学校本部及邻近区域](https://api.openstreetmap.org/api/0.6/map?bbox=114.345,30.532,114.378,30.552)。边界为东经 114.345° 至 114.378°、北纬 30.532° 至 30.552°。十八栋参照[关系 19994184](https://www.openstreetmap.org/relation/19994184)。
- [campus.json](public/data/campus.json) 保留校界、湖岸、1,504 段道路、807 个建筑轮廓以及 236 个场地或地表区域，含校外近景。轮廓在局部平面中简化，小型或远处要素有筛选。网页的「漫游指南 → 关于模型与资料来源」也提供此文件。
- `avenues` 按道路索引、名称和单行标记收录 27 条命名道路的 65 段中心线。主路分车道的宽度、路灯、路牌和 49 处过街标线根据入口与路口位置布置。道路中心线有地图依据，标线与铺装细节为示意。樱花大道狮子山段沿用单独建模的路面和人行道。
- `garden` 收录教五草坪、教五楼前广场、温室周边和校门区域的细部。院楼专用的 `courts` 保留 6 组建筑的 10 处内院边界。地图绘制时留空，模型按院落轮廓或分翼方式构建，出檐和低层连接体可以覆盖部分院落。
- [落英湖的地图条目](https://www.openstreetmap.org/way/103751593) 曾用名含「鉴湖」。地标和搜索支持两种名称。湖心喷泉参考 [节点 13244569763](https://www.openstreetmap.org/node/13244569763)，东岸座椅、树列和学府路旁站点也参考地图。岸线护栏、垂柳、睡莲和喷泉样式为艺术化设计。
- 总馆和生科院参考 [关系 19725659](https://www.openstreetmap.org/relation/19725659) 与 [关系 19728510](https://www.openstreetmap.org/relation/19728510) 的外廓和天井位置。万林和卓尔的定位分别参考 [建筑 103752732](https://www.openstreetmap.org/way/103752732) 与 [建筑 869323037](https://www.openstreetmap.org/way/869323037)。教一、教四和教六可核验的立面资料较少，优先保留轮廓与朝向，再以附近教室的窗格与材料推演外观。
- 坐标采用局部近似米制平面。原点在老图书馆附近，X 轴沿老斋舍，Z 轴正向朝樱花大道。地图将场景旋回北向朝上。道路宽度、楼层缺省值及缩放规则见 [prepare_map.py](tools/prepare_map.py) 和 [grounds.ts](src/world/grounds.ts)。
- 东湖的水域掩膜和岸线来自同一份 OpenStreetMap 数据。处理后的地图及岸线数据按 ODbL 1.0 提供，保留以下地表模型的原始署名与使用条件。

## 高程

地表模型取自 [Copernicus DEM GLO-30](https://doi.org/10.5270/ESA-c5d3d65) 的 [N30 E114 数据块](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N30_00_E114_00_DEM/Copernicus_DSM_COG_10_N30_00_E114_00_DEM.tif)。原始数据及许可说明见 [Copernicus Data Space](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)。

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

地表数据含树冠与建筑的影响。处理时先对局部数据做分位数滤波和平滑，重采样到 15 米间距，调整局部高度基准，再结合湖岸生成 [relief.bin](public/data/relief.bin)。该文件有 213 列、177 行，按行保存无符号字节，解码公式为 `h = 0.5 × value − 3`。重采样没有增加原始测量精度。[terrain.ts](src/world/terrain.ts) 进一步调整狮子山、九一二操场和珞珈山的局部坡度及台地。

### 可选的数据再生成

正常开发和构建直接使用随附数据即可。需要重新处理时，将上面的地图 XML 保存为 `area.osm`，高程数据保存为 `terrain.tif`，在装有对应依赖的 Python 环境中运行下列命令。

```sh
python3 -m pip install numpy scipy 'shapely>=2' tifffile imagecodecs
python3 tools/prepare_map.py area.osm terrain.tif
```

此步骤会重写两个数据文件。在线地图持续变化，换用新快照后须复核校界、湖岸、建筑编号、镜头落点与碰撞测试。

## 字体与程序

- 题字使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 的字符子集，遵循 [SIL Open Font License 1.1](public/font-license.txt)。其余界面和建筑文字使用系统字体。
- [Three.js](https://threejs.org/) 遵循 [MIT 许可](public/three-license.txt)。版本见 `package-lock.json`。
- 兼容渲染器 [raster.wasm](public/data/raster.wasm) 由 [本项目的 AssemblyScript 源码](software/raster.ts) 编译。站点与单文件版本均包含本地运行所需的资源。
