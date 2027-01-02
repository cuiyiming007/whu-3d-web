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
| [老图书馆厅廊](https://www.douyin.com/video/7543251144702020864)、[门旁石刻](https://www.douyin.com/video/7582366930742742321)、[屋顶营造与工期](https://www.hanshiyu.cool/wudawuding.pdf) | 工期与石刻纪年分列。门廊、山花、南侧附楼窗带和档案馆门的多角度资料见 [逐栋核对记录](BUILDINGS.md) |
| [武汉大学图书馆](https://zh.wikipedia.org/wiki/武汉大学图书馆)、[总馆鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_Library.jpg) 与 [入口](https://commons.wikimedia.org/wiki/File:Wuhan_University_Library_Front_View.jpg) | 总馆沿革、柱廊位置、书库与阅览楼的高差及屋面层次 |
| [武汉大学生命科学学院](https://bio.whu.edu.cn/) 和 [学院正面](https://commons.wikimedia.org/wiki/File:College_of_Life_Sciences_at_WHU.jpg) | 逸夫楼的弧形讲堂、外挑圆檐和沿弧面排列的院名 |
| [万林艺术博物馆简介](https://museum.whu.edu.cn/bggk.htm) 和 [外观照片](https://commons.wikimedia.org/wiki/Category:Wanlin_Art_Museum) | 开放时间、折面金属外墙、悬挑玻璃窗与屋顶平台 |
| [卓尔体育馆](https://commons.wikimedia.org/wiki/File:Wuhan_University_Zall_Stadium.jpg) | 体育馆叠层坡顶、线形天窗和前广场 |
| [教二](https://commons.wikimedia.org/wiki/File:Wuhan_University_No._2_Classroom_Building.jpg)、[教三](https://commons.wikimedia.org/wiki/File:3rd_classroom_building_of_whu.JPG)、[教五](https://commons.wikimedia.org/wiki/File:Wuhan_University_No._5_Classroom_Building.jpg) | 教二的交叉屋面、教三的楼层外廊、教五的中央门厅与半圆铺装 |

照片只用于观察。程序通过自建几何构件生成建筑、植物、行人和细部，浏览器中实时渲染。加载图截自本项目的初始视角。斋舍原有 108 级台阶，按资料中路基抬高后的 95 级可见台阶表现，分段与平台尺寸经过调整。十八栋是住宅区的名称，源自首批住宅数量。按地图中可定位的 1–14、16–21 栋设置 20 处住宅视角，数量不代表某一年的建筑普查结果。逐栋近照、楼号和推估部位见[住宅区的建筑对照](BUILDINGS.md)。

房屋及地貌采用近似尺寸。非重点建筑使用简化外壳，缺少楼层数据时按建筑大小估算。台基、建筑高度、屋脊、台阶、观景平台、山径、树木和步行动线经过艺术化处理。模型适合室外观赏与漫游，不适用于测绘、工程、文物修缮或现场指路。

各栋建筑的参考照片、修缮依据、三维近景入口与估算范围见[建筑核对记录](BUILDINGS.md)。

## 鲲鹏广场与樱顶

- [武大继续教育学院的广场正面照](https://cce.whu.edu.cn/info/1231/2925.htm)和[学校教育发展基金会的修缮记录](https://edf.whu.edu.cn/info/1325/3464.htm)用于辨认题名墙、雕塑与新旧石座。按 2013 年修缮后的面貌建模。
- [广场范围](https://www.openstreetmap.org/way/1495639562)、[石雕位置](https://www.openstreetmap.org/node/13246670884)和[六处绿地的轮廓](https://www.openstreetmap.org/relation/19755566)取自 OpenStreetMap。对照[航拍](https://news.qq.com/rain/a/20200407A0M3JL00)、[春季正面](https://m.thepaper.cn/baijiahao_6622479)和[台阶正反面](https://www.sina.cn/news/detail/5105086663493878.html)，在模型中细调台阶两侧的花坛边线，补齐题名墙旁的矮灌木和退台。保留原始地图文件，地图绘制、步行和三维花坛使用同一份修正轮廓。向东沿[弯曲步道](https://www.openstreetmap.org/way/1444783636)通往樱花大道，依据[桂园路过街点](https://www.openstreetmap.org/node/13255223607)放置斑马线。
- 结合[石雕侧面](https://www.flickr.com/photos/kenvol/414408882/)、[展翼近照](https://www.sohu.com/a/456762669_120701117)、[双翼与石座](https://www.flickr.com/photos/lilingxiao/13923817259/)和[仰视石座](https://m.meipian.cn/5gx16phz)，用多道截面描出鱼身、鹏首和翼缘，再按石座分块转折放置铭文。对照[旧碑近照](https://www.flickr.com/photos/arret530/49659037/)和修缮后的近照，按新石座手绘「北冥深廣　鯤翼垂天」「雲摶九萬　水擊三千」和左侧落款。笔形为近似，明暗模拟字口的深度。后方独立石碑只表现刻字行列。
- [湖北美术馆公共教育资料](https://wlt.hubei.gov.cn/hbmoa/ggjy/jyhd/qthd/202011/t20201120_3041338.shtml)同时刊出刘政德《鲲鹏展翅》1982 年石膏稿和校园照片。石膏稿用于辨识鱼尾、浪头与鹏身的关系，最终轮廓以实景为准。将[左侧低角度](https://mbd.baidu.com/newspage/data/dtlandingsuper?nid=dt_3731732552675667247)、[另一侧的旧照](https://baike.baidu.com/item/鲲鹏广场/3271962)、[正面](https://wapbaike.baidu.com/tashuo/browse/content?id=0705d713fc042ffd71a207b9)、[斜前方](https://club.autohome.com.cn/bbs/thread-c-4233-71608800-1.html)和[逆光侧影](https://www.sina.cn/news/detail/5105086663493878.html)等九幅实物照片中的喙尖、翼端、胸腹、尾羽、浪头和尾鳍标作参照点，估计各自的相机角度和透视缩短量。按各张照片的角度反复投影，核对喙背的平直段和端部的下扣。喙缝保留石芯，眼眶和颊线向颈侧收拢。正面核对冠羽中缝，斜下方核对颈部接缝与翼根的透空。用两侧的仰视图调整三层短羽的长短、间隙与收尖，重做鱼尾的凹口及浪头回卷的曲线。
- 又补入[侧面高清仰拍](https://www.douyin.com/video/7489531919298858281)、[近侧面](https://tw.trip.com/moments/detail/wuhan-145-120694904/)、[鱼鳞与浪纹](https://m.sohu.com/n/488848959/)、[尾鳍](https://www.meipian.cn/5kxaob8n)和[翼端](http://tuchong.com/1288733/12926085/)五个视角，一起核对十四张照片。重新估计喙尖的长度和下折面、瞳仁与下睑、双层眉棱、颊线和颈部接缝。用正面照校准双翼开口，用三张侧面和斜侧照片估计两侧翼面上七道刻线的起止位置。把刻线做成凹槽，内侧参照外侧延伸。三层短羽各有弧度和侧边翻折。沿弯曲的鱼背逐排排布鳞片，按照片里的凹槽方向重做扇形尾鳍和双层浪纹。照片没有给出实物尺度，也未能从正后方量取厚度。冠羽暂按中间一道槽、两侧各三瓣表现。槽深、背面鳞片的延续和羽片根部厚度按可见部分估计。
- [武汉大学基建管理部](https://jjglb.whu.edu.cn/info/1341/3612.htm)记载了四栋宿舍和券拱的关系。对照[屋面俯拍](https://tuchong.com/2354932/15814785/)、[临街一侧航拍](https://thepaper.cn/newsDetail_forward_28781645)及[门楼、天井与晒台](https://www.meipian.cn/4z4fe0xr)，按重复开间推算屋面进深和天井比例。另用[西端俯拍](https://www.hellorf.com/image/show/hi2240493822)对照四舍外墙、天井和晒台转角。四舍东侧接第三道楼梯，西侧向西南展开，墙面、顶层铺地及漫游边界共用这一组转角。樱顶南缘的观景平台位于门楼两旁，隔着低一层的晒台与沿街长檐相望。
- 从[过街楼内侧](https://www.douyin.com/video/7607830770925623667)、[临街券面](https://www.toutiao.com/article/7391038891517624871/)和[台阶下方](https://www.sina.cn/news/detail/5237590328610807.html)对照前后两道券拱。再对照[从上层平台看门洞](https://www.douyin.com/video/7481279659687071014)、[梯道内的侧窗和门楼](https://new.qq.com/rain/a/20240916Q06UMY00)及[两侧小瓦檐](https://www.sohu.com/a/341523801_220034)，用窗角、拱脚、花苞和檐头作参照。模型中露天梯道两墙相距约 5.5 米，内券净宽约 4.8 米，外券净宽约 4.6 米。梯道宽度包含两侧的斜石边，具体尺寸由照片估算。按[拱心](https://www.douyin.com/video/7354318324014009650)与[拱脚](https://www.douyin.com/video/7485742263126002978)近照，在券面两边排出对称卷叶，三处过街楼沿用这套纹样。
- [门楼转角](https://www.flickr.com/photos/jonesshen/9454048841/)、[山墙、双圆孔与红门](https://www.meipian.cn/54we251r)、[楼梯瓦棚](https://www.sohu.com/a/193174830_779031)、[晒台](https://www.flickr.com/photos/jonesshen/9456856942/)和[屋面边墙](https://www.flickr.com/photos/jonesshen/9456825058/)用于校对歇山顶、檐口、女儿墙和栏杆。步行面避开天井与晒台，保留三座门楼两侧的通道。
- 以上照片用于观察比例，网页不加载原照片。石雕尺寸、台阶高差、树位、屋顶曲率和装饰细部按照片估算，铺地与部分台阶为保证连续行走作了调整。

## 凌波门栈桥与东湖

- [凌波门栈桥](https://www.openstreetmap.org/relation/20291363) 位于[凌波门游泳池](https://www.openstreetmap.org/way/1289033500)。地图、三维桥面和步行边界共用 `campus.json` 的 `lingbo.deck` 外轮廓与两处开口。三处接岸口之间的跨度约 167 米，中桥从岸边到平台最远端约 60 米。旁边的[凌波门码头](https://www.openstreetmap.org/way/1485852927)另有位置。
- `lingbo.beach` 和 `lingbo.rope` 来自[近岸浅滩](https://www.openstreetmap.org/way/1485837534)及[游泳区浮绳](https://www.openstreetmap.org/way/1485837531)。场景按浅滩没入水中的单一水位呈现，岸边设置高低两层步道。参照[中部台阶](https://www.openstreetmap.org/way/1485837546)、[西侧台阶](https://www.openstreetmap.org/way/1485837538)、[书香道](https://www.openstreetmap.org/way/455186802)和[人行入口](https://www.openstreetmap.org/node/13613667184)布置道路。
- [桥面与桥墩实景](https://www.flickr.com/photos/higashimado/55142620159)、[侧面](https://commons.wikimedia.org/wiki/File:Lingbomen_20180406_102518.jpg)、[桥边近景](https://commons.wikimedia.org/wiki/File:Lingbomen_20180406_102820.jpg)、[游泳池石碑](https://commons.wikimedia.org/wiki/File:Stone_at_Lingbomen.jpg)、[校门](https://commons.wikimedia.org/wiki/File:Gate_of_the_Wuhan_University.jpg)和[湖边步道](https://commons.wikimedia.org/wiki/File:Wuhan_(49004).jpg)用于核对可见形态，图片未打包进网页。
- 校门选近年浅色石面版本。另参考[两座门柱与侧门](https://www.meipian.cn/5fsheb3a)、[临路一侧](https://www.meipian.cn/5lck5vzz)、[门房平面](https://www.openstreetmap.org/way/1477028022)及[武大校名近景](https://m.sohu.com/a/946981249_121948391)。[行政楼照片](https://www.sohu.com/a/135331166_355701)与凌波门上的校名用同一组手绘字形，横排与竖排分别布置。
- 桥墩间距、梯子、石碑位置、校门细节和上下两层步道的高差根据实景推估。模型中桥面高出水面约 1 米，岸边设 9 级台阶。远岸山形、市区轮廓与晨光是为了微缩景观绘制的示意，日出效果不随真实日期变化。水位、开放状态和通行条件以现场为准。

## 万林艺术博物馆

- [校方全景导览](https://wlmuseum.whu.edu.cn/vr/tour.html) 中的广场、台阶和入口视角用来检查底面与地面的关系。从[正面](https://commons.wikimedia.org/wiki/File:万林博物馆_20240326.jpg)检视临湖悬挑和侧墙下端，从[侧面](https://commons.wikimedia.org/wiki/File:Wanlin_Art_Museum.jpg)核对入口退距。
- 对照[俯瞰照片](https://commons.wikimedia.org/wiki/File:Wuhan_University_Wanlin_Art_Museum.jpg)、[主体外廓](https://www.openstreetmap.org/way/103752732)与[屋顶区域](https://www.openstreetmap.org/way/1488871589)布置折面屋顶、两段木阶和露台。对照[外墙材料介绍](https://news.whu.edu.cn/info/1003/43384.htm)及[屋顶木阶近照](https://www.thepaper.cn/newsDetail_forward_18621641)，分别表现手工敲打的铝板和木面板。上部金属外壳、下部内收的玻璃门厅、独立的台阶与广场采用不同的平面轮廓。悬挑下可通行，斜侧墙两端落到上层广场。
- 结合[近垂直航拍](https://www.peopleapp.com/rmharticle/30012598051)和斜侧俯瞰照片，用天窗角点、咖啡厅顶沿和木平台边缘对齐屋面坡度。两扇天窗朝向木阶，另有一扇在背坡，一扇靠近三角形凹口。凹口深度和天窗分格根据照片估计。
- 依据外观推估构件尺寸、玻璃倾角和幕墙分格。模型用 19 级踏步衔接约 3 米的高差，底座形状反映可见的建筑外形。未模拟地下室、隐藏承重构件或结构受力。展牌、门贴、室外座椅经过简化。

## 文理学部院楼

院名以[武汉大学院系设置](https://www.whu.edu.cn/jgsz/yxsz.htm)和院系网站为主，用公开地图中的建筑、院系位置和出入口互相核对。能确认楼宇但缺少入口资料时，步行视角取临路的一面。共用楼名称是查找线索，一座楼可有多个学院，院系也可能在其他楼有办公室或实验室。场景中的院名牌用于识别，尺寸和位置经过调整。

| 资料 | 建模依据 |
| --- | --- |
| [数学与统计学院](https://maths.whu.edu.cn/)、[机器人学院](https://robotics.whu.edu.cn/)、[雷军科技楼](https://www.openstreetmap.org/relation/20242739) | 共用楼位置与内院。分栋参考 `1481004653` 至 `1481004655`，入口取 `13704616375`。高度标注与照片中窗带分开使用，详见 [建筑核对记录](BUILDINGS.md) |
| [弘毅学堂通知](https://hyxt.whu.edu.cn/info/1281/30771.htm)、[本科生院楼](https://www.openstreetmap.org/way/103752735) | 2026 年 7 月通知所列办事点在北楼。两翼与连接部分参考地图。北楼六层窗、玻璃幕墙、圆柱与竖牌按实景近照，南侧入口布置与层高为推估 |
| [计算机学院](https://cs.whu.edu.cn/)、[计算机楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_computer_science_department.jpg)、[计算机楼轮廓](https://www.openstreetmap.org/relation/19172631) | 入口主楼、屋顶层次、端部楼梯塔和两座内院 |
| [电子信息学院](https://eis.whu.edu.cn/)、[地球与空间科学技术学院](https://esst.whu.edu.cn/)、[于刚·宋晓楼](https://www.openstreetmap.org/way/1472505869) | 依据[上部轮廓](https://www.openstreetmap.org/way/1268336440)、[南侧](https://www.openstreetmap.org/way/1477870028)及[北侧](https://www.openstreetmap.org/way/1477870029)穿楼通道加入退台和架空层。东门临桂园一路 |
| [聚英楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_chemistry_department.jpg)、[弧形讲堂](https://commons.wikimedia.org/wiki/File:College_of_Chemistry_and_Molecular_Science,Wuhan_University.jpg)、[聚英楼轮廓](https://www.openstreetmap.org/relation/19078055) | 两个院子、实验室屋面、弧形讲堂的竖向窗列与雨篷 |
| [文学院](https://chinese.whu.edu.cn/)、[历史学院](https://history.whu.edu.cn/)、[振华楼鸟瞰](https://commons.wikimedia.org/wiki/File:Wuhan_University_new_humanities_building.jpg) | 南翼遮阳板和中庭采光顶，三处入口参考[南翼](https://www.openstreetmap.org/way/1337114127)和[北、东翼](https://www.openstreetmap.org/way/1444619751) |
| [物理学院](https://physics.whu.edu.cn/)、[高等研究院](https://gdyjy.whu.edu.cn/lxwm.htm)、[国家卓越工程师学院](https://ncee.whu.edu.cn/about/zzjg.htm) | 物院新楼及老楼、五层扩建楼及底层通道、当代楼和高研楼的位置，喻鹏楼的共用情况 |
| [新闻与传播学院](https://journal.whu.edu.cn/)、[佩松楼入口](https://commons.wikimedia.org/wiki/File:SJC_of_Wuhan_University.jpg)、[艺术与文化学院](https://art.whu.edu.cn/)、[政治与公共管理学院](https://pspa.whu.edu.cn/)、[马克思主义学院](https://marx.whu.edu.cn/) | 九一二操场东侧院楼顺序、佩松楼台阶、人文馆的钟面及双翼 |
| [标本楼旧貌](https://commons.wikimedia.org/wiki/File:Museum_of_specimen_of_whu.JPG)、[标本楼地图](https://www.openstreetmap.org/way/103940636)、[科技与产业学院办公地址](https://sti.whu.edu.cn/sti/lxwm.htm)、[半山庐轮廓](https://www.openstreetmap.org/way/1382740439) | 标本楼的开间和轮廓，半山庐的三段砖楼和两处阳台。[修缮后的标本楼及半山庐门窗依据](BUILDINGS.md) |
| [武汉大学杜伦大学联合学院](https://wdj.whu.edu.cn/about/jgsz.htm)、[理学楼东北翼](https://www.openstreetmap.org/way/1444076092) | 官网注明理学楼东北角。共用老理学院的楼体，侧门取临路一侧，门框、台阶和院名牌为推估 |
| [前沿交叉学科研究院办公室](https://aais.whu.edu.cn/dwgk/bgs.htm)、[第 18 栋](https://www.openstreetmap.org/way/1460728030)、[南面近景](https://commons.wikimedia.org/wiki/File:18栋南面_20240320.jpg) | 三孔底层拱廊、双层敞廊及门牌，独立于面向第 19 栋的住宅区地标 |
| [国学院官网](https://guoxue.whu.edu.cn/)、[第 6 栋](https://www.openstreetmap.org/way/1037341278)、[振华楼内的地图标注](https://www.openstreetmap.org/node/13242699676) | 官网页脚列出文理学部六栋（环山南路），公开地图另标在振华楼。院系搜索按官网联系地址定位，不据此推断全部教学或办公地点。第 6 栋正面依据有 6 号门牌及「國學院」匾的照片，山墙和后门参照正面、楼上侧拍与背面照片，背面开窗间距参考同型住宅（见 [建筑对照](BUILDINGS.md)） |
| [法学院与外院航拍](https://commons.wikimedia.org/wiki/File:Wuhan_University_law_and_foreign_language_departments.jpg)、[法学院正面](https://commons.wikimedia.org/wiki/File:School_of_law_whu.JPG)、[外院正面](https://commons.wikimedia.org/wiki/File:Foreign_languages_whu.JPG) | 两组天井、相对的石框门廊与外院楼梯塔 |
| [经管院门厅](https://commons.wikimedia.org/wiki/File:E_and_M_School,_Wuhan_University.jpg)、[报告厅](https://commons.wikimedia.org/wiki/File:Economics_and_Magagement_School_of_WHU.JPG)、[信管院](https://commons.wikimedia.org/wiki/File:School_of_Information_Management,_Wuhan_University.jpg) | 亮胜楼弧形立面、入口雨篷，信管院的挑檐和叠套门框 |
| [国际教育学院沿革](https://sie.whu.edu.cn/gywm/gjjyxy/xygk.htm)、[枫园教学楼](https://www.openstreetmap.org/way/307265583) | 校方现用院名和旧名分开记录。长翼以蓝色入口的照片和急救设备所在位置校正，转角以两面红字和门前四级台阶定位。 |
| [人文社会科学研究院搬迁公告](https://ssroff.whu.edu.cn/info/1184/8061.htm)、[人文社科楼](https://www.openstreetmap.org/way/1337114129)、[爱平音乐厅](https://www.openstreetmap.org/way/1369415053) | 音乐厅轮廓包含在人文社科楼组团内，两条记录共同生成一组楼。参考[校方启用报道](https://news.whu.edu.cn/info/1002/455477.htm)和[航拍及立面](https://news.hubeidaily.net/pc/c_2423521.html)。月湖取关系 `20202472`，水岸、岛和桥取 `103940154`、`1476740535` 和 `1476740534`。 |

## 校门与教五

- 参考[校门航拍](https://commons.wikimedia.org/wiki/File:Wuhan_University_Gate.jpg)、[牌坊近景](https://commons.wikimedia.org/wiki/File:Wuhan_University_Paifang_2024.jpg)和[汉林广场](https://www.openstreetmap.org/relation/19724177)，保留进校主路的朝向、校训石、中央花坛和通往自强大道的分流。
- 对照[从教五望向广场](https://commons.wikimedia.org/wiki/File:Wuhan_University_Main_Quad.jpg)、[朝向教五的广场](https://commons.wikimedia.org/wiki/File:Wuhan_University_main_quad_2.jpg)与[珞珈广场轮廓](https://www.openstreetmap.org/relation/19724471)，处理半圆铺地、步道、大草坪和绿化岛。植物温室参照[建筑轮廓](https://www.openstreetmap.org/way/306232319)、[苗圃](https://www.openstreetmap.org/way/1442854556)和[东侧弧廊](https://www.openstreetmap.org/way/1442905490)。玻璃屋面、苗床和绿植按微缩比例表现。
- [花架轮廓](https://www.openstreetmap.org/way/1442905490)内的[步道](https://www.openstreetmap.org/way/1442905491)比廊顶长，模型在两端留出衔接铺地。梁柱与坐凳参考[花架外侧正面与柱间净空](https://www.thepaper.cn/newsDetail_forward_9168288)。草坪东南的[铺地和四个种植区](https://www.openstreetmap.org/relation/19731267)按同一组边界生成。

## 地图

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，依据 [开放数据库许可协议 ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 使用并提供处理后的地图数据库。

- 原始数据位于[武汉大学校本部及邻近区域](https://api.openstreetmap.org/api/0.6/map?bbox=114.345,30.532,114.378,30.552)。边界为东经 114.345° 至 114.378°、北纬 30.532° 至 30.552°。十八栋参照[关系 19994184](https://www.openstreetmap.org/relation/19994184)。
- [campus.json](public/data/campus.json) 保留校界、湖岸、1,637 段道路、821 个建筑轮廓、4 块试验田边界以及 236 个其他场地或地表区域，含校外近景。轮廓在局部平面中简化，小型或远处要素有筛选。网页的「漫游指南 → 关于模型与资料来源」也提供此文件。
- 以建筑轮廓的外接矩形中心判断是否在 `campus` 校界内。此处的校界是文理学部的地图边界，工学部等区域也在模型中。界内 386 条轮廓中，107 条对应独立模型，279 条按各楼资料补充墙体、屋面等细节。界外 435 条中，37 条对应独立模型，135 条逐楼细化，263 条用于表现周围环境。多个轮廓可能组成同一座楼。统计方法见 [contextPlan.ts](src/world/contextPlan.ts) 和 [context.test.mjs](tests/context.test.mjs)。模型类型不代表测绘精度。未能取得侧后立面实景的部分以邻面、同组建筑和俯视轮廓推算。
- 建筑外轮廓按 0.35 米的容差简化。与之前的简化结果相比，135 条轮廓增加了 697 个顶点，包括九区十四栋南墙凹口、工学部博士后公寓的六处突出墙面和珞南门外的梯间。这个容差用于取舍转角，不代表实测精度。`woodlandMask` 仅在树林采样时保留原来的避让范围。
- 武大一附小参照[武大校方的球场与内院照片](https://m.thepaper.cn/baijiahao_12925872)、[校方简介](https://fuxiao.whu.edu.cn/xxgk/xxjj.htm)、[从田径场看教学楼](https://www.meipian.cn/3w722ngy)与[沿街楼轮廓](https://www.openstreetmap.org/way/103747786)。操场、旧校舍和蓝色教学楼各用独立朝向。拱门两端沿地图所示墙面开洞，内外可以通行。田径场和球场之间的高差、台阶与挡墙在模型中配合地势设置。校徽和运动壁画由图形绘制。
- `plots` 保留[喷灌实验室南侧](https://www.openstreetmap.org/way/1485821116)、[乌鱼岭南侧](https://www.openstreetmap.org/way/1041862952)、[相邻的小块地](https://www.openstreetmap.org/way/1485821123)以及[侧船山路旁](https://www.openstreetmap.org/way/991212141)的田界。这里保留两处小于一般面积下限的建筑轮廓，包括约 59 平方米的[湖滨短棚](https://www.openstreetmap.org/way/1485821118)和约 35 平方米的[月湖南岸配房](https://www.openstreetmap.org/way/1476740529)。月湖南岸白顶旁的青绿色棚以影像推定，单独加在模型里。田埂的间隔、植被颜色和各棚的高度为估算。
- `avenues` 按道路索引、名称和单行标记收录 32 条命名道路的 82 段中心线。主路分车道的宽度、路灯、路牌和 52 处过街标线根据入口与路口位置布置。道路中心线有地图依据，标线与铺装细节为示意。樱花大道狮子山段沿用单独建模的路面和人行道。
- 依据[广场侧面与路口](https://news.qq.com/rain/a/20200407A0M3JL00)和[台阶外的铺装](https://www.sina.cn/news/detail/5105086663493878.html)，在鲲鹏广场西侧保留浅色石铺步道。道路在花坛与宋卿体育馆北端之间收窄。过街点取自地图，车道宽度随模型中墙脚和花坛的净距调整。老樱园食堂后墙、水工试验所和梅园食堂外的台阶、教三附楼及大气遥感观测站门前的路缘也与建筑分开。文体路在行政楼平台与九一二操场看台外侧顺坡连接。道路偏移量、坡度、灯位、树距及铺装用色均为估计。
- `songyuan` 记录松园一带补充的 10 个轮廓和新增路段的起始索引。保留[工学部图书馆](https://www.openstreetmap.org/way/153744434)、[结构楼](https://www.openstreetmap.org/way/153753164)、[九教](https://www.openstreetmap.org/way/153753514)和[电气工程学院报告厅](https://www.openstreetmap.org/way/380915252)，把原来截到文理学部边界外 280 米的[松园北路](https://www.openstreetmap.org/way/1383094440)和两侧街巷接起来。补齐[水工大厅](https://www.openstreetmap.org/way/173419309)、[实验教学中心](https://www.openstreetmap.org/way/306407472)、[八舍](https://www.openstreetmap.org/way/182357892)、[十二舍](https://www.openstreetmap.org/way/173419310)和[湖边](https://www.openstreetmap.org/way/306407470)相接的[两幢配房](https://www.openstreetmap.org/way/306407471)。依据[校方设计](https://jjglb.whu.edu.cn/info/1221/3212.htm)，三维场景、校园地图和步行范围用十四舍代替八舍和[十一舍](https://www.openstreetmap.org/way/182357906)，保留原始轮廓便于复核。道路索引从 0 开始。补齐北院石阶后，松园补充路段从索引 1,505 开始，命名道路和园路的引用同步更新。区分楼内走廊和室外路径，连廊和道路相交时按不同高度处理。
- [学生饭厅及俱乐部](https://www.openstreetmap.org/way/1443847861)在 OSM 位置上按[狮子山俯拍](https://jjglb.whu.edu.cn/info/1341/3692.htm)校准了与老法学院的相对位置。礼堂向西移约 1.6 米，朝向调整约 1°，保留从东桥脚通往樱顶的空地。按[东南侧照片](https://commons.wikimedia.org/wiki/File:武汉大学学生俱乐部_20240110.jpg)、[正面及背面](https://jjglb.whu.edu.cn/info/1151/2391.htm)中的门、檐、亮窗和桥柱位置估算透视，模型保留约 5.16 米长的梯段和上方平台，主体墙脚约 49.2 × 21.2 米。西院按连桥的上下两段平台、梯段与灰砖横楼重新估宽，院西侧的墙线向外退约 3.7 米。根据北院实景校对[北侧石阶](https://www.openstreetmap.org/way/1443996797)，与挡墙一起修正北梯及上下两端步道。小地图里的楼身、两侧入口、东西桥梯、院门、与老斋舍共用的转角和短路随之对齐。该调整仅用于本项目显示，没有修改原始 OSM 资料。
- [标本楼](https://www.openstreetmap.org/way/103940636)西墙在[校方实景](https://news.whu.edu.cn/info/1002/49917.htm)中接近两座实验楼间隙的中线。为校正从老理学院望过去时的遮挡，制图时把该轮廓及与之共点的短路端点在模型坐标系内平移（X −0.2 米，Z +2.5 米）。[俯视图](https://www.hellorf.com/image/show/hi2243201577)和[后排窗列](https://www.sina.cn/news/detail/5206057559261870.html)显示，实验楼之间的庭院宽于地图上的空隙。模型按屋檐间距加宽庭院，北排长墙仍保留八组三联窗。樱园北路靠东北楼的一段和通往标本楼的支路在地图与三维场景里使用相同的弯道。门前高差来自三层挑台与两侧檐口的视线配准，路面和台地标高均为估值，原始 OSM 文件不变。
- `garden` 收录教五草坪、教五楼前广场、温室周边和校门区域的细部。`courts` 合并同一天井被拆分的边线，保留 18 组建筑的 25 处内院边界，其中院系楼有 6 组 10 处。地图绘制时留空，模型按院落轮廓或分翼方式构建，出檐和低层连接体可以覆盖部分院落。
- `buildings` 的第二列为标注层数，0 表示没有标注。`buildingInfo` 保存可用的用途、楼名、高度、外墙及屋面颜色和附着在建筑外轮廓上的出入口节点。门址保留坐标和主门、普通门或应急门标记。未保留住户、门牌和联系方式。简化后的模型将入口投影到相应外墙。
- 中科新苑东侧[原住宅条楼](https://www.openstreetmap.org/way/127192215/history)与[三号楼](https://www.openstreetmap.org/way/1144286717/history)在 2023 年同次编辑中都标作 25 层的三号楼。窄楼当时标高 72 米，三号楼三天后也补记了 72 米。原住宅随后删掉了楼号。数据文件保留两条原记录。渲染时依据[施工航拍](https://3b3.cscec.com/xwzx/gsxw/202312/3740343.html)和[总平面图](https://www.sohu.com/a/697089491_220260)将窄楼按约七层处理。[商业裙房](https://www.openstreetmap.org/way/1144286721)与四号楼重叠的部分只绘塔楼。
- 住宅区的[林间石阶](https://www.openstreetmap.org/way/1268336181)以及[上排](https://www.openstreetmap.org/way/1268336180)、[中排](https://www.openstreetmap.org/way/1460728037)横向道路用于定位恩来小道。第 12、19 栋的住户与历史门牌见[武汉大学新闻网](https://news.whu.edu.cn/info/2271/486867.htm)。青砖的错缝根据第 19 栋南面窗间墙照片估算。
- 梅园小操场参考[舞台](https://www.openstreetmap.org/way/103753738)、[看台](https://www.openstreetmap.org/way/1443347843)和[放映室](https://www.openstreetmap.org/way/1443347863)的相对位置。看台及小于常规筛选面积的放映室作为附属结构另绘，侧边两间小楼对应 1443347849 和 1443347850。
- [落英湖的地图条目](https://www.openstreetmap.org/way/103751593) 曾用名含「鉴湖」。地标和搜索支持两种名称。湖心喷泉参考 [节点 13244569763](https://www.openstreetmap.org/node/13244569763)，东岸座椅、树列和学府路旁站点也参考地图。岸线采用 103751593 的轮廓，在地形上开口。结合 [1443329888](https://www.openstreetmap.org/way/1443329888) 和[岸边照片](https://zzgl.whu.edu.cn/info/1017/1019.htm)区分石栏、钢栏与下方支墩，参考[湖心喷泉照片](https://www.thepaper.cn/newsDetail_forward_9168288)配置多层出水。水花为静态几何，水位差、植物密度与喷泉高度为近似值。
- 梅园球场采用地图上四片篮球场和五片排球场的中心与长轴，南端挡墙和东侧围栏分别参考 [1443338266](https://www.openstreetmap.org/way/1443338266) 与 [1443338271](https://www.openstreetmap.org/way/1443338271)。表面色彩、分区和树列参考[俯视照片](https://www.sohu.com/a/456540613_120863305)，两层场地和中间车道的标高为模型设定。
- 总馆和生科院参考 [关系 19725659](https://www.openstreetmap.org/relation/19725659) 与 [关系 19728510](https://www.openstreetmap.org/relation/19728510) 的外廓和天井位置。万林和卓尔的定位分别参考 [建筑 103752732](https://www.openstreetmap.org/way/103752732) 与 [建筑 869323037](https://www.openstreetmap.org/way/869323037)。教一至教六按学部区分同号建筑，对照正门照片、地图入口和屋面资料，具体取舍见[教学楼核对表](BUILDINGS.md#教学楼)。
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

- 题字使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 的字符子集，遵循 [SIL Open Font License 1.1](public/font-license.txt)。八一路牌楼两面、行政楼和凌波门的校名由手绘轮廓生成三维笔画。鲲鹏石座正面题刻由程序绘制笔形。其余界面和建筑文字使用系统字体。
- [Three.js](https://threejs.org/) 遵循 [MIT 许可](public/three-license.txt)。版本见 `package-lock.json`。
- 兼容渲染器 [raster.wasm](public/data/raster.wasm) 由 [本项目的 AssemblyScript 源码](software/raster.ts) 编译。站点与单文件版本均包含本地运行所需的资源。
