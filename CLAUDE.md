# YIFAN.ZU 个人作品集网站

这是一个单文件 HTML 网站(`index.html`),所有 CSS 和 JS 都内嵌在这一个文件里,没有外部依赖(除了 Google Fonts)。图片资源在同级的 `images/` 文件夹里,通过相对路径引用,详见下方"图片资源"一节。

## 项目背景

这是根据一张设计截图仿制的个人作品集页面,风格是浅色、留白多、带衬线感的建筑师/产品经理个人主页。整个开发过程都是在 Claude.ai 网页版里通过对话完成的,现在迁移到本地用 VS Code + Claude Code 继续维护。

## 页面结构(自上而下)

1. **Hero 区**:左右两栏(无分割线)。右栏是 logo(手绘气泡字体 "YIFAN",`images/logo.png`)+ 标语 "ARCHITECT · PRODUCT MANAGER · AI EXPLORER"
2. **导航栏**(顶部一次,`position:fixed`,z-index 400,叠在所有 section 之上):三栏 grid 布局,左边品牌名 YIFAN.ZU,中间 HOME/ABOUT/WORKS,右边 LANGUAGE/CONTACT
3. **About 区**:左侧照片(黑白建筑照),右侧两段简介文字 + 经历表格(KPF / Perkins Eastman / Dezhou Institute / ECADI 四段经历)
4. **Works 首页横幅区**(`.works-hero`,id="works",About 下方 / Coverflow 上方):整屏高度,底部对齐一行巨大的横向跑马灯文字 "WORKS · PRODUCT · AI · AIGC · ARCHITECTURE",纯 CSS `@keyframes` 无限循环从右向左滚动(`.works-marquee` 内复制两份文案,`translateX(0)→translateX(-50%)` 做无缝循环),点击顶部导航 WORKS(`href="#works"`)会滚动定位到这里;详见下方"Works 横幅"一节
5. **项目 Coverflow 区**(`.proj-coverflow`,About/Works 横幅下方):真 3D 立体书翻页浏览器,37 张卡片对应 `Yifan_Portfolio.pdf` 的 37 个跨页,居中卡片最大最清晰、平铺不旋转,两侧卡片以页面中缝为共享书脊,用 `perspective` + `rotateY` 向后翻开(带真实的梯形透视变形),可拖拽/滚轮/方向键左右翻页,循环滚动;详见下方"项目 Coverflow"一节
6. **Works 分类网格区**(`.works-grid`,id="worksGrid",Coverflow 下方):按 PRODUCT / AI EXPERIMENTS / ARCHITECTURE WORKS 三个类目分组的静态项目列表,每类两列卡片,卡片标题文字用 `position:sticky` 悬浮在图片上方,随滚动条钉住直到图片底边追上文字再一起滚走;详见下方"Works 分类网格"一节

## 设计规范(改动时请保持一致,除非用户明确要求改)

- 背景:浅色径向渐变,CSS 变量 `--bg-a:#d6dcd2`、`--bg-b:#ecdfc4`
- 字体:Inter(Google Fonts),导航文字 11.5px 大写字距拉宽
- 墨色/细线:`--ink:#1c1c1a`、`--hair:#d0d2c9`
- Logo 最大宽度 810px

## 图片资源(`images/` 文件夹,2026-08-14 起)

所有图片都已从"远程 Unsplash 链接 / base64 内嵌"迁移成本地文件,放在 `index.html` 同级的 `images/` 文件夹里,用相对路径引用:

- `images/logo.png` —— Hero logo(原来是 base64 内嵌 PNG,已提取成独立文件)
- `images/about-photo.jpg` —— About 区照片
- `images/proj-01-meridian-pavilion.jpg` ~ `proj-06-northfield-studio.jpg` —— 只剩光标悬浮特效池 `TRAIL_IMAGES` 在用(独立数组,和 Coverflow 已经脱钩,见下方"项目 Coverflow"一节),目前还是占位图(人像/建筑类 stock photo)
- `images/book/page-01.jpg` ~ `page-37.jpg` —— Coverflow(书本翻页效果)每页一张,**真实内容**:2026-08-19 用 Python `pymupdf` 从桌面 `Yifan_Portfolio.pdf`(37 页)按 `zoom = 85/72` 逐页渲染成 JPEG(约 85dpi,单页 150-300KB,共约 8MB)。**换新版 PDF 时,把新 PDF 重新按这个流程渲染后覆盖 `images/book/` 整个文件夹即可**,如果新 PDF 页数或页面长宽比不同,要同步改 `index.html` 里 `PROJ_PAGE_COUNT` 和 `PROJ_BREAKPOINTS` 的卡片宽高比(详见"项目 Coverflow"一节)
- About 照片等其余占位图:**以后要换真实图,直接用同名文件覆盖 `images/` 里对应的文件即可,不用改 `index.html` 代码**;如果要换文件名或加新图,才需要改代码里的引用路径
- Works 分类网格(`.works-grid`)六张卡片目前**没有图**,只是纯灰色色块(`#dbdbd6`),这是设计上刻意留白,不是漏加占位图
- 详细的图片/文字填充状态清单在 [CONTENT.md](CONTENT.md),换完图或填完文案后可以更新那份文档里的状态

**踩过的坑**:在 Windows + PowerShell 环境下,千万不要用 `Get-Content` / `Set-Content` 不带 `-Encoding` 参数去读写整个 `index.html` 再存回去——PowerShell 5.1 在没有 BOM 时会用系统 ANSI 代码页(中文 Windows 上是 GBK/936)去解码文件,把 UTF-8 多字节字符(页面里的 `·`、编辑器工具栏的中文文案)错误解码成别的字符,再按 UTF-8 写回去就永久损坏了(而且是有损的、字节错位的,不能简单靠一次编码转换逆向恢复,尤其是三字节的中文字符会跟后续字节错位)。改文本内容一律用 `Edit` 工具做字符串级替换,或者在 Node.js 里显式指定 `'utf8'` 编码读写;只有像"提取 base64 图片"这种纯 ASCII 操作用 PowerShell 才是安全的。真出现这种整文件编码损坏,VS Code 的本地历史(`%APPDATA%\Code\User\History\<hash>\entries.json` + 对应的 `.html` 快照)是可用的恢复手段。

## 内置的可视化编辑器(重要,已经写好,不要重复造轮子)

页面里内置了一个类似 Figma 的所见即所得编辑器,固定在页面左上角(工具栏)和右侧(属性面板):

- 点击"进入编辑模式"进入编辑态,页面里所有带 `class="ed"` 的元素都可以点击选中
- 拖拽元素左上角的 ✥ 手柄可以自由移动位置,拖右下角手柄可以缩放
- 双击文字元素可以直接改文案(`contenteditable`)
- 右侧面板可以调字号、颜色、背景色、透明度、圆角
- 支持撤销/重做(`Ctrl/Cmd+Z` / `Ctrl+Shift+Z`)
- 支持对齐吸附参考线
- "导出HTML" 按钮会去掉编辑器自身的界面元素,导出一份干净的静态 HTML
- "重置" 按钮恢复到最初状态

**改代码时要注意**:所有可编辑元素都要带 `class="ed"` 和 `data-type="text|image|image-bg|container"`,否则编辑器认不出来。导出逻辑里有个白名单会剔除编辑器自身的 DOM(`#edToolbar,#selOverlay,#edPanel,#guideV,#guideH,script`),新增编辑器相关的 DOM 元素记得也要加进这个剔除列表。

## 动效

### 1. 鼠标悬浮图片特效(hero 区域)
鼠标在 hero 区域移动时,会在光标附近弹出缩略图,停留一小段时间后缩小消失。用的是 `class="cursor-trail-img"` 的元素,`spawnTrailImage()` 函数负责生成。图片池是 `images/` 里的 6 张本地图(和 Coverflow 的 `PROJ_ITEMS` 共用同一批文件,见上方"图片资源"一节)。`withinHomeArea()` 负责按 `clientY` 把生成范围限制在 nav 底部到 hero 底部之间。

**踩过的坑**:`.cursor-trail-img` 必须用 `position:absolute`(配合 `spawnTrailImage()` 里把 `window.scrollX/scrollY` 加进 `left/top`),不能用 `position:fixed`。原因:图片存活期约 1.2s(pop-in + 停留 + fade-out),如果用 `fixed`(视口坐标),生成之后无论页面怎么滚动,图片都会继续悬浮在当前视口位置不动,即使 `withinHomeArea()` 只在 hero 区域内生成过——只要生成时机对但生成后用户快速往下滑,图片就会"跟着视口"悬停在 About/Works 等下方区块上方,看起来像是特效泄漏到了 hero 以外。改成 `absolute` + 加滚动偏移量后,图片是钉在文档坐标上的,一旦滚动离开 hero,图片跟着页面内容一起滚走,视觉上才会真正"只出现在首屏"。

### 2. 导航文字悬浮效果
鼠标划过导航链接(HOME/ABOUT/WORKS 等)时,文字会逐字弹跳(`waveNavText()`),同时在光标位置弹出一个扩散波纹(`spawnNavRipple()`)。

两个特效在编辑模式下都会被临时禁用,避免和拖拽/选中冲突。

## Works 横幅(`.works-hero`)

About 和 Coverflow 之间的整屏过渡区,只是一个纯 CSS 的横向跑马灯标题,没有 JS 逻辑:

- 文案 "WORKS · PRODUCT · AI · AIGC · ARCHITECTURE" 在 `.works-marquee` 里写了两份(两个 `<span>`),靠 `@keyframes worksMarquee` 把整个 flex 容器从 `translateX(0)` 滚动到 `translateX(-50%)` 再无缝循环,视觉上就是文字不停从右往左流动
- 字号用 `clamp(56px, 12vw, 200px)` 做响应式,屏幕越宽字越大,和参考截图里"文字几乎顶满全屏宽度"的比例保持一致
- `body.edit-mode .works-marquee` 会把动画暂停(`animation-play-state:paused`),避免编辑模式下画面一直在跑造成干扰
- 遵循 `prefers-reduced-motion` 关闭动画
- 这两个 `<span>` **没有**用 `class="ed"`——原因和项目 Coverflow 的卡片一样(见下一节):transform 是持续跑动画的,和编辑器"用 left/top 冻结元素位置"的假设不兼容
- 曾经短暂尝试过把这个 section 挪到页面最顶部(Hero 之上),后来按用户要求撤销了——它就是"Works 页面"的开头,应该紧贴在 About 之后 / Coverflow 之前,`id="works"` 也留在它自己身上不动,`z-index:1` 低于顶部 fixed 导航(`z-index:400`),不会盖住导航栏

## 项目 Coverflow(`.proj-coverflow`,2026-08-19 起是真 3D "立体书翻页"效果,取代了更早的翻书画廊)

About 区下方的横向书本浏览器,鼠标左右拖拽 = 翻页。卡片数组 `PROJ_ITEMS` 用 `for` 循环生成(不是手写的项目列表),`PROJ_PAGE_COUNT = 37` 控制生成几项,每项指向 `images/book/page-01.jpg` ~ `page-37.jpg`(37 页 = 桌面 `Yifan_Portfolio.pdf` 逐页渲染的图片,详见上方"图片资源"一节)。DOM 只在 `projRenderCards()` 里创建一次,之后每帧只改 `transform`/`opacity`/`zIndex`,不碰 layout 属性。**换新 PDF 时**:改 `PROJ_PAGE_COUNT`,重新渲染图片覆盖 `images/book/` 文件夹,如果新 PDF 的页面长宽比不是 √2(A 系列纸张常见比例),要同步改下面 `PROJ_BREAKPOINTS` 里的 `cardW`/`cardH` 比例,否则 `object-fit:cover` 会裁到页面内容。

- **这版效果的关键是真的 3D,不是 2D 效果冒充的**:`.proj-stage` 设了 `perspective`(CSS 变量 `--proj-perspective`,按屏宽分三档,数值越小透视越夸张),`.proj-inner` 设了 `transform-style:preserve-3d`,每张 `.proj-card` 用 `rotateY()` 沿书脊(舞台水平中线)向后翻开——这样每张页面天然带梯形/透视变形(近书脊的边窄、远书脊的边看起来更靠后),这是纯 2D `rotate()` 做不出来的效果,像素级还原参考图里"立体书摊开"的观感。**这里踩过两轮弯路**:第一版做成了"从舞台下方一个共享支点用 2D `rotate()` 扇形展开"(像摊开的一副牌);用户反馈说要做成"booklet"后改成了"每远一步只做很小幅度 2D `translate`+`rotate`,层层错开紧贴堆叠"的效果;两版都被否了,用户最终要的是"立体书翻开"——即真正的 3D 透视翻页,不是 2D 平面上模拟的堆叠或扇形。如果以后又要调这块效果,**先确认清楚要的是纯 2D 堆叠/扇形,还是真 3D 透视翻页**,这三种视觉差异很大,别凭感觉混着改
- 书脊两侧的翻页方向是镜像的:右侧的页(`d>0`)以自己左边缘为轴(`transform-origin:'0% 50%'`),向右翻开;左侧的页(`d<0`)以自己右边缘为轴(`transform-origin:'100% 50%'`),向左翻开;正中间的页(`d===0`)不旋转、平铺。每张卡片默认是水平居中定位的(`left:50%` + 负 `margin-left`),所以两侧的页还需要额外 `translateX(±cardW/2)` 把旋转轴移到书脊上——这一步在 `projUpdateTransforms()` 里做,不在 `projCardStyle()` 里,因为要用到当前断档的 `cardW`
- **踩过的坑(拖拽时画面发糊、发虚)**:这个 `±cardW/2` 的偏移量最初是常量,只要 `d` 一离开精确的 `0`(比如拖拽拖到 `d=0.02`),`sign` 立刻从 `0` 跳到 `±1`,偏移量瞬间从 `0` 跳成整整半张卡片宽——也就是说本该在中心平铺、毫无偏移的当前页,只要一开始拖拽就会突然被拽向一侧,产生一次肉眼可见的跳变。现在 `projCardStyle()` 多算了一个 `hingeT = Math.min(absD, 1)`,让偏移量在 `absD` 从 0 到 1 的区间里跟着线性爬升(`hingeX = cardW/2 * hingeT`),而不是直接摆到位,这样卡片从"当前页"过渡到"正在被翻开的邻页"是连续的,不会有跳变
- **踩过的坑(每页看起来很透明、糊成一片)**:最早用的是"离中心越远越透明"的连续衰减(`oStep`/`oMin`),这在只有一两张卡片重叠时没问题,但 37 页层层叠加时,前面好几张卡片同时半透明,画面会变成好几层图案互相透视叠加的"雾蒙蒙"效果,尤其拖拽途中最明显。改成了 `visibleCount`(桌面 4、平板/手机 3)以内的页面**保持完全不透明**(纸不是玻璃,不应该透光),只有超出 `visibleCount - 1` 步之后的最后一步做线性淡出到 0,避免看不见的卡片从"完全不透明"直接消失产生的硬切
- 核心状态是浮点数 `projActive`(当前"逻辑位置",拖拽时是小数,松手后吸附成整数索引);每张卡到中心的有符号距离由 `projDist(i, projActive, PROJ_COUNT)` 用环形最短路径算出(`((i - active + count/2) % count) - count/2`),所以是无限循环轮播,不会有跳帧
- 所有幅度参数(`angleStep`/`scaleStep`/`scaleMin`/`visibleCount`/`perspective`)在 `PROJ_BREAKPOINTS` 里按屏宽分三档(手机 ≤640/平板 ≤1024/桌面),响应式和 `prefers-reduced-motion` 都在 `projCardStyle` 里处理(reduced-motion 时退化成不旋转、纯 scale/opacity 衰减的平铺效果,不会有人被硬塞一个转来转去的 3D 动画)。**2026-08-19 上线后调过两轮,一轮比一轮更平**:第一版 `angleStep`(24-26deg)+ `perspective`(1000-1800px)书翻得比较陡,像从侧面看一本立起来快合上的书;改成 `angleStep` 11-13deg + `perspective` 2200-3800px 后用户还要求"再摊开多一些",于是又降到 `angleStep` 7-8deg + `perspective` 3400-5500px。`visibleCount` 跟着涨了两轮(桌面 4→5→5,平板 3→4→5,手机 3→4→4)——每页占的水平投影空间越来越小,能多露出几页也不挤。现在整体观感接近一本摊平放在桌上、从正面略偏上方俯视的书,而不是立起来看书脊
- **拖拽方向 2026-08-19 反转过一次**:原来是 `dx = 当前X - 起始X`、`projActive = 起始值 - dx/dragUnit`(鼠标向左拖 `projActive` 增大、翻下一页),用户反馈要"和现在的反方向",改成了 `projActive = 起始值 + dx/dragUnit`(鼠标向右拖才翻下一页)。**这个反转是三处联动的,不能只改一处**:①`pointermove` 里的 `projActive` 增量公式、②`projEndDrag` 里根据松手瞬间速度顺势甩下去的 `velIndexPerMs = -projVelX/unit` 也要同步去掉负号(否则松手时的惯性方向会和拖拽中途的方向反着来,产生别扭的对冲感)、③横向滚轮手势 `projStage.addEventListener('wheel', ...)` 里 `e.deltaX > 0 ? 1 : -1` 也翻成 `? -1 : 1`,保持鼠标滚轮横滑和拖拽的方向感一致。方向键(`ArrowLeft`/`ArrowRight`)没有改,用户只要求"鼠标控制"反向,键盘是另一套输入,维持原样
- 拖拽用 Pointer Events(鼠标/触摸统一),拖动中直接改 `projActive` 并同步更新 transform,做到实时跟手;松手时用最近 ~130ms 的指针速度把 `projActive` 投影到未来位置再取整,决定吸附到哪张卡(`PROJ_COAST_MS`),真正的"回弹"动画交给 CSS `transition`(`.proj-inner.snapping .proj-card`,时长在 CSS 变量 `--proj-snap-ms` 里),没有手写的 JS 补间循环
- 拖动距离 ≤7px(`PROJ_CLICK_THRESHOLD`)算点击不算拖拽:点中心卡片弹出 lightbox(`#projLightbox`),点侧边卡片则导航过去
- 只有横向的滚轮/触控板手势(`|deltaX| > |deltaY|`,即触控板左右滑或 Shift+滚轮)才会切一张卡(`PROJ_WHEEL_COOLDOWN` 冷却时间);普通鼠标纵向滚轮不会被拦截,直接让页面正常向下滚动
- **踩过的坑**:最早的实现是不分方向地对所有滚轮事件 `e.preventDefault()`,注释写的是"不劫持正常页面滚动"但代码其实反着来——只要鼠标停在 `.proj-stage` 区域内用鼠标滚轮往下滚,页面滚动会被整个吞掉,变成一直切卡片,用户会感觉"滚到这里卡住滚不动了"。改成只在横向手势(`|deltaX| > |deltaY|`)时才 `preventDefault`,纵向滚轮直接放行
- 编辑模式下拖拽/滚轮/点击均被禁用(`if(editMode) return`),不会和可视化编辑器冲突;这些卡片元素**没有**用 `class="ed"`,原因和原来的翻书画廊一样——DOM 是固定的但 transform 每帧都在变,和编辑器"用 left/top 冻结元素位置"的假设不兼容

## Works 分类网格(`.works-grid`,和跑马灯横幅、Coverflow 是并存的第三段,不是替换关系)

Coverflow 下方的静态项目列表,按类目分组,纯 CSS 效果,没有 JS 逻辑:

- 结构是 `.wg-cat`(一个类目)→ `.wg-cat-label`(类目标题,如 "PRODUCT")→ `.wg-cat-row`(两列 grid)→ 若干 `.wg-card`
- 每张 `.wg-card` 内部是 `.wg-caption`(标题 + 副标题)叠在 `.wg-image`(灰色占位块,`data-type="image-bg"`,换真实项目时直接改 `background`)上面,`.wg-caption` 用 `height:0` 让它在文档流里不占位置、`transform:translateY(28px)` 把可见内容视觉下移,不能用 `padding-top` 做这个偏移——padding 会撑开盒子实际占用的流内高度,直接把图片挤下去(踩过这个坑)
- "文字钉住直到图片追上来"这个效果就是纯 `.wg-caption{position:sticky;top:110px;}`:`.wg-card` 的高度(等于图片高度)就是它的可粘滞范围,滚动到这个范围内文字贴着 `top:110px`(避开顶部 fixed 导航,110px 这个值取自 `.about` 已有的 `scroll-margin-top`)不动,滚出这个范围后跟着图片一起走
- `.wg-caption-title`/`.wg-caption-sub` **没有**用 `class="ed"`,原因和 works-marquee/coverflow 一样:编辑器的 `freezeBox()` 只处理 `position:static` 元素(见 index.html 里 freezeBox 函数),遇到 `position:sticky` 不会转成 `absolute`,拖拽会失效甚至可能破坏粘滞效果;`.wg-cat-label` 和 `.wg-image` 是普通文档流元素、没有这个问题,所以带了 `class="ed"`,可以正常编辑
- **踩过的坑**:`position:sticky` 一度完全不生效(文字跟着卡片一起滚,不会钉住)。根因是全局重置里 `html` 和 `body` 都单独设了 `overflow-x:hidden`(`html,body{...}` 规则块里那份是多余的,`html` 单独的规则已经够了),两个祖先同时裁剪 x 轴会在 Chromium 里制造出重复的滚动容器,导致 sticky 定位的 containing block 计算错乱。已经把 `html,body{}` 规则块里重复的 `overflow-x:hidden` 删掉,只保留 `html` 单独那条,水平滚动条不受影响(实测 `scrollWidth === clientWidth`),但这也意味着**以后任何新 sticky 元素都不用再额外处理这个问题了**,如果又出现 sticky 失效,先检查是不是有人在 body 或其他祖先上重新加了单独的 overflow-x

## 已知限制

- **页面翻页(Hero/About/Works 横幅/Coverflow/分类网格 这五个整屏区块之间的切换)不再用 CSS `scroll-snap`,而是完全由 JS 驱动**(2026-08-14 起)。这是踩了三轮 CSS-only 方案的坑之后的最终结论,详情见下面三条,**以后不要再把 `scroll-snap-type` 加回 `html`**,除非先读完这三条、确认新方案哪里不够用了再动手:
  1. 最早是 `scroll-snap-type:y mandatory` + `scroll-behavior:smooth` 都挂在 `html` 上。当某个吸附 section 的实际内容高度明显超过 100vh 时(比如 `.works-grid` 三个类目摞起来约 1700px),`mandatory` 会在几乎每次滚动手势结束时都把视口强行拉回最近的吸附点,导致滚到 section 中间时反复"吸回顶部"。修法是把 `.works-grid` 收紧成 `height:100vh;overflow-y:auto` 的内部滚动容器(nested scroll container),对外表现为刚好一屏高的吸附单元——这一层现在依然保留(见下面 `.works-grid` 那条),因为新方案的 JS 分页逻辑也要靠它来判断"内部内容有没有滚到底"。
  2. 光解决了①之后,`scroll-behavior:smooth` 和 `scroll-snap-type:y mandatory` 同时存在还会导致普通鼠标滚轮(离散的一格一格滚动,不是触控板那种连续动量滚动)在整屏切换时卡顿——每一格滚轮事件都会打断/重启浏览器正在跑的 smooth 缓动动画,和 snap 自带的吸附缓动互相打架。去掉 `scroll-behavior:smooth` 能缓解,但引出了③。
  3. 即使去掉 `scroll-behavior:smooth`,只保留纯 `scroll-snap-type:y mandatory`,普通(非动量)鼠标滚轮的单次滚轮事件的位移量通常远小于一屏高度的 50%,达不到 Chromium mandatory 吸附判断"是否前进到下一个吸附点"的阈值,于是每一格都被判定为"没滚够"而弹回原位——表现就是"鼠标停在原地不动、慢慢转滚轮,完全滚不动、上下都不行"。这是 `scroll-snap-type:mandatory` 配合非动量鼠标滚轮的已知通病,不是本项目独有的 bug,纯 CSS 方案在这个输入设备上治不好。
  
  最终方案:`html` 上完全不设置 `scroll-snap-type`(也不设置 `scroll-behavior`),`.hero/.about/.works-hero/.proj-coverflow/.works-grid` 这五个 section 也都去掉了 `scroll-snap-align`,改成在 `document.querySelectorAll('.nav a').forEach(...)` 那段代码之后的 `wheel-driven full-page pager` 区块里,用 JS 监听全局 `wheel` 事件:纵向滚轮手势(`|deltaY|>=|deltaX|`,避免和 coverflow 的横向滚轮切卡逻辑抢事件)一律 `preventDefault()`,通过 `pagerCurrentIndex()`(比较五个 section 的 `getBoundingClientRect()`)算出当前在哪个 section,再用 `target.scrollIntoView({behavior:'smooth', block:'start'})` 精确前进/后退一个 section,`pagerLocked` + `PAGER_COOLDOWN`(850ms)在动画播放期间继续吞掉滚轮事件防止半路被原生滚动打断。`.works-grid` 因为自己是 `overflow-y:auto` 的内部滚动容器,pager 会先检查它的 `scrollTop` 是否已经到顶/到底,没到底之前纵向滚轮就直接放行给原生内部滚动处理,到底之后才会继续前进到下一个 section,再往后滚就是 `.spacer`/`.end-line` 这段没有注册进 pager 的自由滚动尾部内容,不会被拦截。这套方案对触控板的连续动量滚动、Windows 上常见的离散步进鼠标滚轮都是"一次手势正好走一屏",不依赖浏览器自己去猜阈值。点击导航栏 HOME/ABOUT/WORKS 这类内部锚点链接也复用同一套 `scrollIntoView({behavior:'smooth'})`(在 nav click 监听器里,`e.preventDefault()` 之后调用),和滚轮走的是两条独立路径但用同一个 API,行为一致。`pagerEnabled()` 只在桌面宽度(`min-width:761px`)生效,手机端(`max-width:760px`)本来就该让内容自然流动,`.works-grid` 在那个断点下也覆盖回 `height:auto;overflow-y:visible`。`.wg-caption{position:sticky;top:110px}` 的钉住效果不受影响,因为 sticky 依旧相对最近的滚动祖先 `.works-grid` 定位。**连带要注意**:`.works-grid` 是独立滚动容器,内部滚动不会触发 `window` 的 `scroll` 事件,可视化编辑器原本只监听 `window.addEventListener('scroll', ...)` 来刷新选中框(`updateOverlay()`)——已经额外给 `.works-grid` 补了一个同样的 scroll 监听器,以后再给别的 section 做同样的"内部滚动容器化"处理时记得同步加。如果以后想加新的整屏 section,记得同步把它加进 JS 里的 `pagerSections` 数组(现在硬编码在 `wheel-driven full-page pager` 那段的开头),光加 CSS 高度不会自动被 pager 识别到
- `position:fixed` 用得比较多(工具栏、面板),在某些嵌入式 iframe 预览环境里可能显示异常,直接用浏览器打开本地文件是最稳妥的预览方式
- Works 区现在是"跑马灯横幅 + 项目 coverflow"两段(见上两节),但点击 coverflow 中心卡片打开的还是图片 lightbox,不是独立的项目详情页——coverflow 这条路径目前没有真正的 Project Detail 页面/路由,只是占位交互
- `.works-grid` 这条路径**从 2026-08-19 起有了真正的站内项目详情页**:`.project-detail` 是一个 `position:fixed;inset:0;z-index:600` 的全屏 overlay(比 nav 的 400、proj-lightbox 的 500 都高,比 `#edToolbar` 的 9999 低),单栏长文排版类似 Medium 文章(标题/简介/正文分段配图/技术栈表格/结尾 CTA 按钮外链到线上 demo)。`.works-grid` 里的卡片如果要接入详情页,把外层容器从 `<div class="wg-card">` 换成 `<button type="button" class="wg-card" data-project="某id">`,再新建一个 `id="pd-某id"` 的 `.project-detail` 结构;JS 里的 `pdOpen(id)`/`pdCloseAll()`(在 `document.querySelectorAll('.wg-card[data-project]')` 绑定处附近)是通用的,不用为每个新项目重写。第一个案例是 `#pd-eastern-vitality`,可以照抄它的结构。**踩过的坑**:详情页顶部的返回按钮(`.pd-back`)最初放在左上角,和常驻的 `#edToolbar`(固定在 `top:16px;left:16px;z-index:9999`)重叠、被完全挡住点不到——`.project-detail` 内的任何固定/粘性定位在左上角的可交互元素都要避开这块区域,已经把 `.pd-topbar` 改成 `justify-content:flex-end`(按钮放右上角)解决;背景图/首图如果和站点的米色调背景(`--bg-a`/`--bg-b`)颜色太接近也会出现"图片其实加载成功了但看起来像没加载"的假象(见 CONTENT.md 里 Eastern Vitality 那条),排查时先用脚本检查 `getComputedStyle` 的 `background-image` 和网络请求的 `Content-Type`,不要只看视觉
- "导出 HTML" 按钮会把 `<script>` 整个剥掉,所以导出的静态 HTML 里 coverflow 和 `.project-detail` 都会失去交互(和原来的翻书画廊一样,这是导出功能本身的既有局限,不是这次改动引入的)

## 建议的后续开发方式

- 直接用浏览器打开 `index.html` 可以立即看到效果和使用内置编辑器
- 也可以 `npm install` 一次,然后 `npm run dev` 起本地 live-reload 服务器(`live-server`,详见 README),改完保存自动刷新浏览器;这个依赖只用于本地开发,不影响 `index.html` 单文件零依赖的性质
- 如果要写代码级别的改动(加新 section、调整动效参数、修 bug),就在 VS Code 里用 Claude Code 改
- 每次改完建议先本地预览确认没有破坏现有的编辑器功能,再决定是否需要更新这份 CLAUDE.md
