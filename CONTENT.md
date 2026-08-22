# 内容填充清单

这份文档只是一张清单,用来跟踪 `index.html` 里哪些图片/文字是占位内容、哪些已经是真实内容。填完某一项后可以把状态改成"已确认",或者直接告诉 Claude Code 改哪一项,我会同步改 `index.html`。

## 图片(已迁移到本地 `images/` 文件夹,2026-08-14)

以前图片全部是 Unsplash 远程链接 + 一个 base64 内嵌 logo,现在已经改成本地文件引用。**以后要换图,把新文件用同样的文件名放进 `images/` 文件夹覆盖旧文件即可**,不用改代码;如果想换文件名,告诉 Claude Code 改一下 `index.html` 里的引用路径就行。

| 文件 | 用在哪里 | 状态 |
|---|---|---|
| `images/logo.png` | Hero 区手绘 "YIFAN" logo | 已有真实 logo(从原 base64 提取) |
| `images/about-photo.jpg` | About 区左侧黑白照片 | **占位图**(Unsplash 建筑照),待换成本人/项目照片 |
| `images/proj-01-map.jpg` ~ `proj-26-axonometric-aerial.jpg` | 光标悬浮特效池(`TRAIL_IMAGES`),不影响 Coverflow | **真实内容**,2026-08-20 从 `D:\Downloads\website\cover image` 批量缩放(最长边 900px)+ 转 JPEG 而来,替换了原来 6 张虚构占位图;当天分两批处理,先是文件夹里最初的 19 张(`proj-01`~`proj-19`),用户后来往同一文件夹又加了 7 张(`proj-20`~`proj-26`:Truman Show 拼贴、混合媒材拼贴、剧院/酒庄渲染图、mapping 图、鸟瞰轴测) |
| `images/book/page-01.jpg` ~ `page-37.jpg` | Coverflow(书本翻页效果)每页一张 | **真实内容**,2026-08-19 从桌面 `Yifan_Portfolio.pdf`(37 页)渲染而来 |

Works 分类网格(`.works-grid`,PRODUCT / AI EXPERIMENTS / ARCHITECTURE WORKS 六张卡片)目前**没有任何图片**,只是纯灰色色块(`#dbdbd6`)——这是原设计里刻意留的占位样式,不是漏加了图。等你有真实项目图后告诉我,我会补剩余文件(建议命名 `wg-product-02.jpg`、`wg-ai-01.jpg`、`wg-ai-02.jpg`、`wg-arch-01.jpg`、`wg-arch-02.jpg`)并把 CSS 背景图接上。

- `images/pd-ev-hero.gif`、`pd-ev-target.gif`、`pd-ev-exercises.gif`、`pd-ev-records.gif` —— Eastern Vitality 项目的真实产品界面截图(动图),2026-08-19 从 `D:\Downloads\GIF\1.gif/2.gif/3.gif/5.gif` 复制而来(`4.gif` 和 `3.gif` 内容重复,只留了一份)。`pd-ev-hero.gif` 同时用作 PRODUCT 第一张卡片的背景图(`.wg-image--eastern-vitality`)和项目详情页的头图。**踩过的坑**:最初想用同目录里的 ChatGPT 生成插画(`wg-product-eastern-vitality.jpg`,已删除)做卡片背景,插画本身是米白/浅灰配色,和站点背景色(`--bg-b:#ecdfc4`)几乎融为一体,缩略图尺寸下完全看不出图案——换成对比度更高的真实界面截图 gif 后才清晰可辨,以后挑卡片缩略图时优先选背景是纯白、内容有明显深色文字/UI 的素材,不要选和站点背景同色系的插画。

## 文字内容

### About 简介(`.about .content`,三段)—— 看起来已是真实内容

> I am a designer transitioning from architecture into product and AI. Currently pursuing a Master of Architecture at Columbia University...
> (共三段,讲背景转型、建筑训练如何影响做产品的方式、对 AI-native 产品/AIGC 的兴趣)

**状态:待你确认是否是最终版本**,如果要改措辞或加内容直接告诉我。

### 经历表格(`.about .table`,4 行)—— 看起来已是真实内容

| COMPANY | ROLE | YEAR |
|---|---|---|
| KOHN PEDERSEN FOX ASSOCIATES PC | DESIGN STRATEGY INTERN | MAY 2026 - AUG 2026 |
| PERKINS EASTMAN | DESIGN INTERN | JUN 2025 - AUG 2025 |
| DEZHOU INSTITUTE OF ARCHITECTURAL DESIGN | ARCHITECTURAL INTERN | JUN 2022 - AUG 2022 |
| ECADI | ARCHITECTURA INTERN | DEC 2021 - JAN 2022 |

**状态:待确认**,另外第四行 "ARCHITECTURA INTERN" 疑似拼写笔误(少了 L,应为 ARCHITECTURAL),确认后我可以顺手改掉。

### Hero 标语(`.tagline`)

> ARCHITECT · PRODUCT MANAGER · AI EXPLORER

**状态:待确认**是否是最终定稿。

### Coverflow(`PROJ_ITEMS`,2026-08-19 起改成"书本翻页"效果)—— 真实内容,不再是虚构占位项目

原来的 6 张虚构占位项目卡片(MERIDIAN PAVILION 等)已经整体替换成书本翻页浏览器:37 张卡片,每张对应 `images/book/page-01.jpg` ~ `page-37.jpg`(从桌面 `Yifan_Portfolio.pdf` 逐页渲染,页面本身就是设计好的排版内容,不需要再单独填标题/分类标签)。卡片宽高比也从人像 3:4 改成了 PDF 跨页的 `1190.55 x 841.89pt`(约 1.4142:1,√2 比例,和 A 系列纸张一致),让 `object-fit:cover` 不会裁到页面内容。

视觉效果经过三轮迭代:第一版做成了"从舞台下方一个共享支点用 2D `rotate()` 向外扇形展开"(像摊开的一副牌);用户反馈要做成"booklet"后改成了"每张卡片只做很小幅度 2D `translate`+`rotate` 叠加、紧密堆叠层层错开";这版又被否了——用户要的其实一直是"立体书翻开",即真正的 3D 透视效果,不是 2D 平面上模拟的堆叠或扇形。现在这版用了真 3D:`.proj-stage` 加了 `perspective`,`.proj-inner` 加了 `transform-style:preserve-3d`,每张卡片用 `rotateY()` 沿书脊(舞台水平中线)向后翻开,天然带梯形透视变形——这是纯 2D `rotate()`/`translate()` 无论如何调参数都做不出来的效果。

- `PROJ_ITEMS` 用 `for` 循环生成(不是手写数组),`PROJ_PAGE_COUNT = 37` 控制生成几项;`proj-meta-name`/`proj-meta-sub` 对每一页都是同一句静态文案("YIFAN ZU — PORTFOLIO" / "Selected Works · 2022–2025"),没有为每一页单独编标题——37 页每页配一条独立说明工作量很大且容易和 PDF 里页面本身的排版文字重复,所以只保留页码计数器(`01 / 37`)标示进度
- 书脊两侧镜像翻页:右侧页以自己左边缘为轴向右翻开,左侧页以自己右边缘为轴向左翻开,中间那页平铺不转;`PROJ_BREAKPOINTS` 里用 `visibleCount`(桌面 4、平板/手机 3)控制可见范围,范围内的页面**保持 100% 不透明**、只在最后一步淡出到 0,不再用"离中心越远越透明"的连续衰减
- **2026-08-19 上线后马上收到反馈修的两个问题**:①拖拽刚开始的瞬间会有一次跳变(当前页突然被拽向一侧),原因是把旋转轴移到书脊的水平偏移量原来是常量,`d` 一离开精确的 `0` 就整个跳到位;改成偏移量跟着 `absD`(0→1 的区间)线性爬升就连续了。②之前每页离中心越远越透明,37 页层层叠加导致画面看起来雾蒙蒙的、糊成一片(尤其拖拽过程中最明显);改成"可见范围内的页面完全不透明,只有最后一步做线性淡出"解决,这也是上面 `visibleCount` 替换掉旧版 `oStep`/`oMin` 的原因
- 拖拽/滚轮/键盘左右/点击开 lightbox 的交互逻辑完全没变(本来就是"左右拖拽切换 relative index"的实现,天然符合"拖拽翻页"的需求),只是现在切换的是 37 页而不是 6 个项目
- 光标悬浮特效池 `TRAIL_IMAGES` 是独立数组,和 Coverflow 完全脱钩;2026-08-20 已把原来 6 张虚构占位图换成 19 张真实作品图(`images/proj-01-map.jpg` ~ `proj-19-zoomin.jpg`),详见上方图片表格
- **如果以后要换成新版 PDF**:改 `PROJ_PAGE_COUNT`,用同样的方式重新渲染页面图片覆盖 `images/book/` 文件夹(渲染时用的是 Python `pymupdf`,`zoom = 85/72` 约合 85dpi,单页在这个分辨率下约 150-300KB,37 页共约 8MB,如果 PDF 页数或长宽比变了记得同步检查 `PROJ_BREAKPOINTS` 里的宽高比是否还匹配)

### Works 分类网格(`.works-grid`,6 张卡片标题 + 副标题)—— 全部是占位文案

PRODUCT / AI EXPERIMENTS / ARCHITECTURE WORKS 三个类目下,每张卡片标题都直接复用了类目名(如 "PRODUCT"),副标题统一是占位字符串 "Brand brand brand, brand"。

**状态:PRODUCT 两张卡片均已填真实内容,ARCHITECTURE 第二张也已填真实内容。**

- 第一张——"EASTERN VITALITY"(Baduanjin 实时动作追踪训练平台)。点击卡片**不再跳出站外**,而是在站内打开一个 Medium 文章排版风格的项目详情页(`#pd-eastern-vitality`,单栏长文,标题/简介/正文分段配图,内容整理自作者本人的 [Medium 文章](https://medium.com/@zg2527/a-digital-platform-for-traditional-chinese-health-practices-7b9e6e526d34)),详情页末尾有一个 "View Live Demo" 按钮外链到 Render 部署 (`https://eastern-vitality-1.onrender.com`)。
- 第二张——"AI DAILY NEWS AUTOMATION"(2026-08-22 新增,`#pd-n8n-pipeline`)。一个 n8n workflow:RSS 采集 140+ 条全球新闻,经时效/去重过滤 + LLM 结构化编辑判断(`category`/`impactScore`/`confidence`/`isMajorNews`/`newsType` 等字段)+ 确定性选题规则筛出当天 Top 3,再由 LLM 生成英文 image prompt、本地 Forge/SDXL 出图、程序精确渲染中文标题摘要合成最终视觉日报。详情页内容整理自用户提供的中文项目复盘文档,翻译改写成英文,素材来自 `D:\Downloads\website\n8n`(9 张 n8n workflow/JSON 截图 + 4 张 `daily-news*.jpg` 成品日报)。**没有外链 demo/GitHub**,所以这版详情页末尾没有 `.pd-cta` 按钮区块,直接以 Key Takeaways 收尾。
- ARCHITECTURE 第二张——"INSTANT SHELTER"(2026-08-22 新增,`#pd-instant-shelter`)。Columbia GSAPP 2025 Spring Studio 个人作业(instructor: Maria Rius Ruiz):一套围绕帝国大厦部署的可移动模块化气球应急基础设施,能针对火灾/空气污染/极端高温/大规模伤亡等城市突发事件"抵达—运作—转化—消失"。内容直接采用用户提供的英文项目文案(未改写),按 h2 分节(Research / From One Disaster to a General System / Site / A Fleet of Modular Airborne Units / Operation Cycle / Conclusion)。素材来自 `D:\Downloads\website\damage control-...\damage control` 文件夹里的 7 个文件(`1.pdf`/`2.png`/`3.jpg`/`4.png`/`5.png`/`6.jpg`/`7.pdf`),**按图片实际内容而非文件序号**匹配进各小节(该文件夹里数字命名只是原始导出顺序,不完全对应叙述顺序——比如 `3.jpg` 实际是 Chernobyl 数据图、`5.png` 实际是模块透视图,不是文件名序号暗示的位置);同目录下的 `damage control.pdf`(2 页)是这个项目的官方摘要跨页,提供了真实的 studio/location/instructor 元数据,用在了详情页的 byline 里。**没有外链 demo/GitHub**,详情页末尾没有 `.pd-cta` 区块。新增了 `.pd-gallery--duo` CSS(`.pd-gallery` 的 2 栏变体,响应式行为和原版一致:桌面 2 栏 → ≤1024px 仍 2 栏 → ≤760px 横向滚动单行)用于三处并排图。

**如果以后要加新的项目详情页**,复制一份 `#pd-eastern-vitality` / `#pd-n8n-pipeline` / `#pd-instant-shelter` 的结构改 id、改内容,再给对应卡片加 `data-project="新id"` 即可,`pdOpen`/`pdCloseAll` 逻辑是通用的不用改。其余 3 张卡片(AIGC ×2、ARCHITECTURE 第一张)**待填写**,每张需要:真实项目名(标题)+ 一行简短描述(副标题)。

**n8n 详情页素材清单**(`images/` 内,均已从原图缩放/转格式,不是原始大小):
- `pd-n8n-cover.jpg`——用作 PRODUCT 第二张卡片背景图(`.wg-image--n8n-pipeline`)和详情页顶部大图,同一张图两处复用(和 `pd-ev-*` 的复用模式一致)
- `pd-n8n-workflow-overview.webp`——整体 workflow 截图,详情页里用了新增的 `.pd-figure-wide` class 让它突破 720px 正文栏宽度、更醒目(复刻原文档"这张图要尽可能大"的要求)
- `pd-n8n-llm-chain.webp` / `pd-n8n-select-stories.webp` / `pd-n8n-sdxl-generation.webp`——普通全宽 figure
- `pd-n8n-structured-output.webp` / `pd-n8n-visual-prompt.webp` / `pd-n8n-generation-input.webp`——用 `.pd-figure-half` 半宽显示(和 `pd-ev-cover.png` 同款处理)
- `pd-n8n-iteration.webp`——放在"06 / Iteration"小节里
- `pd-n8n-daily-news-01~04.jpg`——对应源文件夹 `daily-news.jpg`/`daily-news 2/3/4.jpg`(依次是 2026.08.22/08.20/08.14/08.13 四天的成品日报截图,均为 1080×1920 手机长图缩放而来)。**01(08.22,TikTok 粉色插画那版)挑选作为正文正文"08 / Editorial Composition"小节的大图**,02/03/04 三张放进"Multiple Daily Runs"小节新增的 `.pd-gallery` 里(桌面三栏并排、平板两栏、手机横向滑动 `scroll-snap`)——四选一时是实际读图之后选的,不是默认取第一张

**新增的通用 CSS**(以后其它详情页也能复用):`.pd-figure-wide`(`figure` 突破 720px 正文栏、封顶 1100px,居中)、`.pd-gallery` + 三档响应式(桌面三栏 grid / ≤1024px 两栏 / ≤760px 横向滚动单行,配 `scroll-snap-type:x mandatory`)。

**Instant Shelter 详情页素材清单**(`images/pd-is-*`,均从源文件转换/缩放而来,不是原始大小):
- `pd-is-render-01.jpg` / `pd-is-render-02.jpg`——两张全彩轴测渲染图(源 `1.pdf`/`2.png`),用作详情页开头的并排 hero 组图,`pd-is-render-01.jpg` 同时用作 ARCHITECTURE 第二张卡片的背景图(`.wg-image--instant-shelter`)
- `pd-is-chernobyl-data.jpg`(源 `3.jpg`)+ `pd-is-contamination-diagram.jpg`(源 `4.png`)——Chernobyl 数据信息图 + 污染扩散剖面图,并排放在 "Research: Chernobyl and the Spread of Contamination" 小节
- `pd-is-module-perspective.jpg`(源 `5.png`,原图标注 "PERSPECTIVE")——模块类型透视图,用 `.pd-figure-wide` 整宽显示在 "A Fleet of Modular Airborne Units" 小节
- `pd-is-module-exploded.jpg`(源 `6.jpg`)+ `pd-is-cycle-diagram.jpg`(源 `7.pdf`,原图标注 DETECT/DEPLOY/OPERATE/DEPART)——模块爆炸图 + 四阶段运作循环图,并排放在 "Operation Cycle" 小节
