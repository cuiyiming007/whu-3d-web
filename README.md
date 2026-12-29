# 珞珈漫游 · 武汉大学校本部

**创作者　cuiyiming**　·　[进入三维校园](https://cuiyiming007.github.io/whu-3d-web/)

一座可从空中俯瞰、也能落地步行的校园微缩模型。以今天的校本部为底，聚焦民国时期的早期建筑群。打开后从狮子山南侧看向老斋舍和老图书馆，可以拖动视角，点击地标飞近，再切换到步行。

## 先走一段

在[鲲鹏广场](https://cuiyiming007.github.io/whu-3d-web/#kunpeng)点「从这里漫游」，再选「沿樱花大道到老斋舍」。走近石座读碑文，绕到雕塑侧面看双翼，再穿过花坛间的小路去樱花大道。广场列在校园地图的「经典地标」中，编号 55。

到达[老斋舍](https://cuiyiming007.github.io/whu-3d-web/#dorm/walk)后，选「自动走到老图书馆」。从中间的拱门穿过，沿 95 级石阶登上樱顶。在老图书馆前点「走到樱顶观景」，跟着浅色石板路绕过天井，就能到南侧矮墙边俯瞰樱花大道。三座拱门左右两边都能走，途中可以暂停、拖动转头，也能用键盘或摇杆自由移动。

想直接看风景，可以在老斋舍介绍卡上点[樱顶观景](https://cuiyiming007.github.io/whu-3d-web/#dorm/terrace)。右上角的「漫游指南」也能单独启动各段自动步行。

另一条路线从「行政楼」进入步行。面向行政楼，走到左右任一侧楼梯外端，向中间拱洞上方的平台走，再向外折返，沿第二段台阶上到行政楼前。北侧老理学院的圆穹顶与南侧工学院的方形玻璃顶隔着九一二操场相望。

在「全部」中选「珞珈山水塔」，进入步行后转身，沿浅色山径下坡，向右拐进十九栋前的院子。也可以从地图直接选择「十八栋」。沿山路向西走到[第 18 栋](https://cuiyiming007.github.io/whu-3d-web/#aais/walk)，在三座白边拱门下能横穿整条外廊。在「六一纪念亭」能沿台阶走到亭中的石碑前。

想看今天的校园，可以从[鉴湖北岸](https://cuiyiming007.github.io/whu-3d-web/#lake/walk)出发，点「沿湖走到万林馆」，绕过垂柳与喷泉，上台阶进入悬挑下方。从[万林馆外](https://cuiyiming007.github.io/whu-3d-web/#wanlin/walk)点「看万林馆，走到总馆」，会沿宽台阶走近玻璃门厅，从西侧平台离开，再沿科技路走向总馆前的柱廊。

也可以从[校门牌楼](https://cuiyiming007.github.io/whu-3d-web/#gate/walk)出发，穿过牌坊和汉林广场，沿[自强大道](https://cuiyiming007.github.io/whu-3d-web/#ziqiang/walk)走到教五楼。到达后点下一段路线，穿过[珞珈广场](https://cuiyiming007.github.io/whu-3d-web/#quad/walk)的大草坪和林荫步道，终点是[植物温室](https://cuiyiming007.github.io/whu-3d-web/#greenhouse)。漫游指南中可以单独启动这几段自动步行。

在[凌波门栈桥](https://cuiyiming007.github.io/whu-3d-web/#lingbo)，选「从这里漫游」会落在[岸边台阶](https://cuiyiming007.github.io/whu-3d-web/#lingbo/walk)。点「沿栈桥看东湖」，从中间的桥走入湖中，绕过西侧水域，在观景台停下。想自己走，也可以从东、西两头上岸，经西侧台阶和斑马线走回凌波门。选[看日出](https://cuiyiming007.github.io/whu-3d-web/#lingbo/sunrise)可直接在横桥上看晨光照过东湖。

## 浏览方式

| 功能 | 操作 |
| --- | --- |
| 环视、缩放 | 单指或鼠标拖动，双指捏合、滚轮或右侧加减号 |
| 平移 | 双指拖动，鼠标右键或按住 Shift 拖动，也可用 WASD |
| 调整俯瞰中心 | 双击地面，或在大地图中点选位置 |
| 切换地标 | 点模型上的标记、底部地标栏，或用介绍卡上的前后箭头 |
| 步行 | 拖动转头，WASD 或摇杆移动，Shift 加速，双击地面向目标直行 |
| 地图 | 点左下角缩略图、「全部」、步行位置提示或按 M。55 个地标，按经典地标、校园新貌、教学楼和院系分类。可直接搜索「鲲鹏」「樱顶」「东湖」「生科院」「教1」「落英湖」「机器人学院」等名称 |
| 方向与复位 | 点击罗盘朝北，点标题、全景或数字 0 回到起点 |
| 纯净画面 | H 隐藏或恢复界面，隐藏后也能轻点恢复 |
| 返回 | Esc 逐级关闭弹窗、退出步行或回到全景 |

可切换春、夏、秋、冬及日出、日间、黄昏三种光线。顶部标记按钮可以开关浮动标签。若操作系统启用「减少动态效果」，地标切换时直接到达，自动步行仍由用户主动开启。

## 启动和交付

源码位于 `main` 分支。使用带 npm 的 Node.js 22.13 或更高版本，建议 Node.js 24。

```sh
git clone --branch main https://github.com/cuiyiming007/whu-3d-web.git
cd whu-3d-web
npm ci
npm run dev -- --host 0.0.0.0 --port 5173 --strictPort
```

| 命令 | 结果 |
| --- | --- |
| `npm run build` | TypeScript 类型检查和 Vite 构建。将整个 `dist/` 目录部署到静态服务器，支持子目录 |
| `npm run preview -- --host 0.0.0.0 --port 4173 --strictPort` | 通过 HTTP 检查上一步的构建 |
| `npm run standalone` | 生成 `release/Luojia.html`。保存为本地 HTML 后用现代浏览器打开，无需服务器或联网 |
| `npm test` | 用 Node 内置测试运行器检查地形、通行、地标、视角恢复及兼容渲染器 |
| `npm run raster` | 修改 `software/raster.ts` 后，同步编译 `public/data/raster.wasm` |

单文件已内嵌模型、字体、地图数据、材质和脚本。外部资料链接只在点击后访问。如果文件管理器的预览窗口禁止执行脚本，请用浏览器打开下载的文件，或使用静态服务器版本。常规 `dist/index.html` 依赖同目录资源，需要通过 HTTP 访问。

## 地标入口

在网址后追加片段可直接定位。例如 `#library` 俯瞰老图书馆，`#dorm/walk` 落在老斋舍前。片段记录地标及模式，自由移动时不会持续改写地址。

| 地标 | 片段 | 地标 | 片段 |
| --- | --- | --- | --- |
| 老斋舍 | `#dorm` | 老图书馆 | `#library` |
| 樱顶观景 | `#dorm/terrace` | 鲲鹏广场 | `#kunpeng` |
| 行政楼 | `#admin` | 珞珈山 | `#mountain` |
| 樱花大道 | `#sakura` | 校门牌楼 | `#gate` |
| 老理学院 | `#science` | 宋卿体育馆 | `#gym` |
| 老文学院 | `#arts` | 老法学院 | `#law` |
| 珞珈山水塔 | `#tower` | 九一二操场 | `#field` |
| 十八栋 | `#villas` | 六一纪念亭 | `#pavilion` |
| 凌波门栈桥 | `#lingbo` | 栈桥日出 | `#lingbo/sunrise` |
| 万林艺术博物馆 | `#wanlin` | 鉴湖（落英湖） | `#lake` |
| 图书馆总馆 | `#central` | 卓尔体育馆 | `#zall` |
| 自强大道 | `#ziqiang` | 珞珈广场 · 教五草坪 | `#quad` |
| 植物温室 | `#greenhouse` | 院系地图 | `#schools` |
| 教一楼 | `#teaching1` | 教二楼 | `#teaching2` |
| 教三楼 | `#teaching3` | 教四楼 | `#teaching4` |
| 教五楼 | `#teaching5` | 教六楼 | `#teaching6` |

### 文理学部院系

[打开院系地图](https://cuiyiming007.github.io/whu-3d-web/#schools)可在[桂园](https://cuiyiming007.github.io/whu-3d-web/#schools/west)、[九一二及珞珈山](https://cuiyiming007.github.io/whu-3d-web/#schools/middle)、[枫园](https://cuiyiming007.github.io/whu-3d-web/#schools/east)三个片区切换。26 个院系入口中，生命科学学院在桂园片区，编号为 19。文、史、哲三个入口共用振华楼。按学院全名、常用简称或楼名搜索即可跨区定位。文学院和老文学院、法学院和老法学院各有独立地标。

| 楼宇或入口 | 可搜索的院系或别名 | 片段 |
| --- | --- | --- |
| 生命科学学院 · 逸夫楼 | 生科院 | `#biology` |
| 雷军科技楼 | 数学与统计学院、机器人学院 | `#leijun` |
| 本科生院北楼 | 弘毅学堂办事地点 | `#hongyi` |
| 计算机楼 | 计算机学院、人工智能学院 | `#computer` |
| 于刚·宋晓楼 | 电子信息学院、地球与空间科学技术学院 | `#yugang` |
| 聚英楼 | 化学与分子科学学院 | `#chemistry` |
| 振华楼南入口 | 文学院 | `#zhenhua` |
| 振华楼北入口 | 历史学院 | `#history` |
| 振华楼东入口 | 哲学学院 | `#philosophy` |
| 物院新楼和老楼 | 物理学院、物理科学与技术学院 | `#physics` |
| 高研楼、当代楼和喻鹏楼 | 高等研究院、国家卓越工程师学院 | `#advanced` |
| 佩松楼 | 新闻与传播学院 | `#journalism` |
| 人文馆 | 政治与公共管理学院、艺术与文化学院 | `#humanities` |
| 马克思主义学院 | 马院 | `#marxism` |
| 社会学院 | 社会学系 | `#sociology` |
| 标本楼 | 中国边界与海洋研究院 | `#specimen` |
| 半山庐 | 科技与产业学院办公室 | `#banshan` |
| 理学楼东北角 | 武汉大学杜伦大学联合学院 | `#durham` |
| 珞珈山第 18 栋 | 前沿交叉学科研究院办公室 | `#aais` |
| 珞珈山第 6 栋 | 国学院官网联系地址 | `#guoxue` |
| 外国语言文学学院 | 外院 | `#languages` |
| 法学院 | 新法学院 | `#lawschool` |
| 亮胜楼 | 经济与管理学院 | `#economics` |
| 信息管理学院 | 信管院 | `#information` |
| 留学生教育学院 | 留学生院 | `#international` |
| 人文社科楼 | 爱乐音乐厅 | `#socialresearch` |

每个地标片段后可加 `/walk` 直接步行。片区链接只打开地图。共用楼的归属和名称来自院系网站和公开地图，实际办公地点可能随时间变动。

## GitHub Pages

在 `main` 分支修改源码。每次推送都会触发[发布工作流](.github/workflows/pages.yml)，使用 Node.js 24 安装锁定的依赖，编译 WebAssembly，运行测试、TypeScript 检查和生产构建。检查通过后，工作流将 `dist/` 发布到 `gh-pages` 分支，并核对[线上版本](https://cuiyiming007.github.io/whu-3d-web/version.json)中的提交号。

GitHub Pages 的发布源为 `gh-pages` 分支的根目录。该分支的网页由工作流维护。构建失败时保留已发布版本。可在 [Actions](https://github.com/cuiyiming007/whu-3d-web/actions/workflows/pages.yml) 查看记录或重新运行最近一次发布。

## 模型及代码

- `src/world/lionHill.ts` 和 `src/world/landmarks.ts` 从几何构件生成主建筑。拱洞有真实的开口和纵深，三处楼梯均可双向穿行。屋檐、窗格、斗拱、屋脊、宝顶及玻璃采光顶都随视角变化。
- `src/world/terrain.ts`、`grounds.ts` 和 `trees.ts` 负责地形、校园道路、背景建筑和分层植被。`residences.ts` 依据地块的朝向和大小生成山腰住宅和外廊。随机生成使用固定种子。
- `src/world/sites.ts` 统一新增建筑的方位、台地与碰撞边界。`academics.ts`、`classrooms.ts`、`museum.ts` 和 `stadium.ts` 分别生成院馆、教学楼、万林和卓尔场馆。
- `src/world/collegeSites.ts` 和 `schoolPlaces.ts` 记录院楼、台阶与地标入口。`westSchools.ts`、`hillSchools.ts` 和 `eastSchools.ts` 生成各组院楼。`collegeGrounds.ts` 把门前石板、绿篱、自行车及步行边界连到周围道路。
- `src/world/entrance.ts`、`quad.ts`、`conservatory.ts` 负责校门来路、教五草坪和植物温室。
- `src/world/streets.ts` 和 `pavement.ts` 将道路、路缘与标线逐段投射到地形三角面。`lake.ts` 生成岸线、垂柳、喷泉和湖畔设施。接近鉴湖或凌波门时，镜像相机切到对应水位，绘制岸边和桥墩倒影。
- `src/world/lingboPlan.ts` 记录凌波门水位、岸线和台阶高度。`lingbo.ts` 使用带两个内环的栈桥轮廓建模，`eastLake.ts` 绘制远岸。
- `src/world/kunpeng.ts` 按截面生成鲲鹏石雕，沿地图轮廓铺设广场和花坛。`trails.ts` 定义广场通向樱花大道的步道和老图书馆至樱顶的观景路线。
- `src/world/walking.ts` 计算行走高度和碰撞。`src/navigation.ts` 处理飞行、鼠标、触控及推荐路线。
- `src/places.ts` 定义文字、镜头和步行起点。`src/map.ts` 根据同一份地理数据绘制小地图与校园地图。
- 默认使用 Three.js 和 WebGL 2。浏览器没有硬件加速时，应用可用 WebAssembly 在 Canvas 2D 上渲染同一套三维几何体。移动中会调节分辨率和细节，停下后重绘精细画面。查询参数 `?cpu` 和 `?gpu` 可用于分别调试两条渲染路径。
- 常规启动无需 Python。可选工具 `tools/capture_poster.py` 从运行中的应用截取初始帧作为加载背景。地理数据再生成步骤见 [DATA.md](DATA.md)。

## 浏览器回归测试

在额外装好 Python Playwright 和 Chromium 后，运行以下命令。可以用 `--chromium` 指定 Chromium 可执行文件。测试会检查地标切换、介绍卡、完整地图、摇杆或键盘移动、自动游览、栈桥日出、季节光照、快捷键与地图数据下载。

```sh
npm run standalone
python3 tests/browser.py --tour
python3 tests/browser.py --mobile
```

云端浏览器管理策略禁止 `file://` 时，加 `--inline` 将生成的 HTML 直接送入断网测试页。也能在运行预览服务后传入 `--url` 测试部署版本。传入 `--screenshots` 及目录可保存测试过程的截图。

## 还原范围

以文理学部的建筑外观、室外空间与游览体验为主。院系位置限于能从公开资料定位的楼宇，未覆盖其他学部或所有办公点。教一、教四和教六的立面以地图轮廓、周边楼宇风格作近似推演。宿舍、周边城区与植被作了简化。山顶观景处、部分通道、道路宽度、斑马线位置、湖岸设施、树木、行人、踏步和建筑细节经过艺术化调整。室内空间未建模。场景无法替代测绘资料、文保复原图或实地导航。史料、地图和许可见 [DATA.md](DATA.md)。
