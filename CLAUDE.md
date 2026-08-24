# YIFAN.ZU 个人作品集网站

这是一个单文件 HTML 网站(`index.html`),所有 CSS 和 JS 都内嵌在这一个文件里,没有外部依赖(除了 Google Fonts)。图片资源在同级的 `images/` 文件夹里,通过相对路径引用,详见下方"图片资源"一节。

## 项目背景

这是根据一张设计截图仿制的个人作品集页面,风格是浅色、留白多、带衬线感的建筑师/产品经理个人主页。整个开发过程都是在 Claude.ai 网页版里通过对话完成的,现在迁移到本地用 VS Code + Claude Code 继续维护。

## 页面结构(自上而下)

1. **Hero 区**:左右两栏(无分割线)。右栏是 logo(手绘气泡字体 "YIFAN",`images/logo.png`)+ 标语 "ARCHITECT · PRODUCT MANAGER · AI EXPLORER"
2. **导航栏**(顶部一次,`position:fixed`,z-index 400,叠在所有 section 之上):三栏 grid 布局,左边品牌名 YIFAN.ZU,中间 HOME/ABOUT/WORKS,右边 LANGUAGE/CONTACT
3. **About 区**:左侧照片(黑白建筑照),右侧两段简介文字 + 经历表格(KPF / Perkins Eastman / Dezhou Institute / ECADI 四段经历)
4. **Works 首页横幅区**(`.works-hero`,id="works",About 下方 / Coverflow 上方):整屏高度,底部对齐一行巨大的横向跑马灯文字 "WORKS · PRODUCT · AI · AIGC · ARCHITECTURE",纯 CSS `@keyframes` 无限循环从右向左滚动(`.works-marquee` 内复制两份文案,`translateX(0)→translateX(-50%)` 做无缝循环),点击顶部导航 WORKS(`href="#works"`)会滚动定位到这里;详见下方"Works 横幅"一节
5. **项目 Coverflow 区**(`.proj-coverflow`,About/Works 横幅下方):真正的书本翻页浏览器(2026-08-20 第五次改版,取代了同一天更早的扁平 filmstrip),37 张 `Yifan_Portfolio.pdf` 单页渲染图(`images/book/page-NN.jpg`,每张本身已经是一个完整跨页,比如 page-01.jpg = 封面+目录)两两一组配成 19 组"对页"(`PROJ_PAIRS`),同一时刻只有当前这一组的左右两张跨页图可见(等于同时看到 4 个版面);点右侧箭头/向右拖/滚轮/方向键前进时,右边那张跨页会绕着书脊(左边缘)向左翻转过去、盖住左边那张,翻完后变成下一组的左右两页,左侧箭头是完全镜像的反向翻页——DOM 里只有当前这一组的两张静态图 + 一个翻页时才出现的双面翻转覆盖层,不再是许多张卡片排成一条队伍滑动;详见下方"项目 Coverflow"一节
6. **Works 分类网格区**(`.works-grid`,id="worksGrid",Coverflow 下方):按 PRODUCT / AI EXPERIMENTS / ARCHITECTURE WORKS 三个类目分组的静态项目列表,每类两列卡片,卡片标题文字在图片正下方、和图片左边缘对齐;详见下方"Works 分类网格"一节

## 设计规范(改动时请保持一致,除非用户明确要求改)

- 背景:浅色径向渐变,CSS 变量 `--bg-a:#d6dcd2`、`--bg-b:#ecdfc4`
- 字体:Inter(Google Fonts),导航文字 11.5px 大写字距拉宽
- 墨色/细线:`--ink:#1c1c1a`、`--hair:#d0d2c9`
- Logo 最大宽度 810px

## 图片资源(`images/` 文件夹,2026-08-14 起)

所有图片都已从"远程 Unsplash 链接 / base64 内嵌"迁移成本地文件,放在 `index.html` 同级的 `images/` 文件夹里,用相对路径引用:

- `images/logo.png` —— Hero logo(原来是 base64 内嵌 PNG,已提取成独立文件)
- `images/about-photo.png` —— About 区照片。**2026-08-20 改成带透明通道的 PNG**(原来是不透明 JPG):用 OpenCV 从四角+四边中点 `floodFill`(`FLOODFILL_FIXED_RANGE`,阈值 14)取连通的背景纸张区域转成透明,再高斯模糊羽化边缘,这样人像四周直接透出页面自己的渐变背景色,不需要背景色和图片背景色手动对色。同时去掉了原来 `.about .photo` 上的 `filter:grayscale(1)`(黑白建筑照风格),现在这张是彩色人像插画。**换图注意**:这不再是"直接同名覆盖"能处理的场景——如果新图背景不是干净、和四周连通的纯色/近纯色(比如背景本身有复杂纹理或人物贴边构图导致背景不连通),floodFill 会漏掉或错删部分区域,需要重新跑一遍脚本并检查效果,不能只是覆盖文件;换成不透明背景图时记得把 CSS 背景色/filter 加回来
- `images/proj-01-map.jpg` ~ `proj-26-axonometric-aerial.jpg` —— 只有光标悬浮特效池 `TRAIL_IMAGES` 在用(独立数组,和 Coverflow 已经脱钩,见下方"项目 Coverflow"一节)。2026-08-20 换成了真实作品图(从 `D:\Downloads\website\cover image` 批量缩放到最长边 900px、转 JPEG),同一天分两批做的:先处理了当时文件夹里的 19 张(`proj-01`~`proj-19`),之后用户往同一个文件夹又加了 7 张(`film.jpg`/`final.jpg`/`theatre.jpg`/`winery.jpg`/`winery 2.jpg`/`MAPPING.png`/`axo.jpg`),按相同流程追加成了 `proj-20`~`proj-26`。`TRAIL_IMAGES` 数组配一个同下标顺序的 `TRAIL_COLORS`(每项是该图缩略图的平均 RGB),`pickNextTrailIndex()`(2026-08-20 加入)每次从一个洗过牌的下标队列里取图,但会跳过和上一张颜色距离(redmean 公式,`trailColorDist()`)小于 `TRAIL_COLOR_MIN_DIST=70` 的候选,避免色调相近的图连续弹出;队列用完就重新洗牌补满,不是简单的顺序循环。**以后源文件夹里再加新图,流程是**:看一眼新文件内容起个描述性文件名、用 Python Pillow 缩放到最长边 900px + 转 JPEG quality 82 存进 `images/`、把路径追加进 `TRAIL_IMAGES` 数组末尾,**同时**用 Pillow 算一下这张图缩略图(如 60×60)的平均 RGB、按相同下标追加进 `TRAIL_COLORS` 数组末尾——漏加颜色会让新图在 `pickNextTrailIndex()` 里的距离判断里读到 `undefined`
- `images/book/page-01.jpg` ~ `page-37.jpg` —— Coverflow(书本翻页效果)每页一张,**真实内容**:2026-08-19 用 Python `pymupdf` 从桌面 `Yifan_Portfolio.pdf`(37 页)按 `zoom = 85/72` 逐页渲染成 JPEG(约 85dpi,单页 150-300KB,共约 8MB)。**换新版 PDF 时,把新 PDF 重新按这个流程渲染后覆盖 `images/book/` 整个文件夹即可**,如果新 PDF 页数或页面长宽比不同,要同步改 `index.html` 里 `PROJ_PAGE_COUNT` 和 `PROJ_BREAKPOINTS` 的卡片宽高比(详见"项目 Coverflow"一节)
- About 照片等其余占位图:**以后要换真实图,直接用同名文件覆盖 `images/` 里对应的文件即可,不用改 `index.html` 代码**;如果要换文件名或加新图,才需要改代码里的引用路径
- Works 分类网格(`.works-grid`)六张卡片目前**没有图**,只是纯灰色色块(`#dbdbd6`),这是设计上刻意留白,不是漏加占位图
- 详细的图片/文字填充状态清单在 [CONTENT.md](CONTENT.md),换完图或填完文案后可以更新那份文档里的状态

**踩过的坑**:在 Windows + PowerShell 环境下,千万不要用 `Get-Content` / `Set-Content` 不带 `-Encoding` 参数去读写整个 `index.html` 再存回去——PowerShell 5.1 在没有 BOM 时会用系统 ANSI 代码页(中文 Windows 上是 GBK/936)去解码文件,把 UTF-8 多字节字符(页面里的 `·`、编辑器工具栏的中文文案)错误解码成别的字符,再按 UTF-8 写回去就永久损坏了(而且是有损的、字节错位的,不能简单靠一次编码转换逆向恢复,尤其是三字节的中文字符会跟后续字节错位)。改文本内容一律用 `Edit` 工具做字符串级替换,或者在 Node.js 里显式指定 `'utf8'` 编码读写;只有像"提取 base64 图片"这种纯 ASCII 操作用 PowerShell 才是安全的。真出现这种整文件编码损坏,VS Code 的本地历史(`%APPDATA%\Code\User\History\<hash>\entries.json` + 对应的 `.html` 快照)是可用的恢复手段。

## 可视化编辑器(2026-08-22 已移除)

页面曾经内置一个类似 Figma 的所见即所得编辑器(左上角工具栏 `#edToolbar` + 右侧属性面板 `#edPanel` + 选中框 `#selOverlay` + 吸附参考线 `#guideV`/`#guideH`,配合所有带 `class="ed" data-type="..."` 的可编辑元素、撤销重做历史栈、导出/重置按钮),用户明确表示不再需要,已经整体删除——HTML 里的工具栏/面板/覆盖层/参考线 DOM、对应的 CSS、JS 里的选中/拖拽/缩放/吸附/contenteditable/撤销重做/导出/重置逻辑,以及散落在各处内容元素上的 `class="ed"`/`data-type="..."` 标记全部清空,`editMode` 这个变量和所有 `if(editMode)` 判断也一并删掉了。**以后不要再假设页面里存在这个编辑器**,如果本文档其他地方还提到 `class="ed"`、`#edToolbar`、`#edPanel`、编辑模式相关的行为,那是历史遗留的描述,均已失效。如果之后又想要一个可视化编辑器,是全新需求,不是恢复这份旧实现(旧实现仍可在 git 历史里找到)。

## 动效

### 1. 鼠标悬浮图片特效(hero 区域)
鼠标在 hero 区域移动时,会在光标附近弹出缩略图,停留一小段时间后缩小消失。用的是 `class="cursor-trail-img"` 的元素,`spawnTrailImage()` 函数负责生成。图片池是 `images/` 里的 6 张本地图(和 Coverflow 的 `PROJ_ITEMS` 共用同一批文件,见上方"图片资源"一节)。`withinHomeArea()` 负责按 `clientY` 把生成范围限制在 nav 底部到 hero 底部之间。

**踩过的坑**:`.cursor-trail-img` 必须用 `position:absolute`(配合 `spawnTrailImage()` 里把 `window.scrollX/scrollY` 加进 `left/top`),不能用 `position:fixed`。原因:图片存活期约 1.2s(pop-in + 停留 + fade-out),如果用 `fixed`(视口坐标),生成之后无论页面怎么滚动,图片都会继续悬浮在当前视口位置不动,即使 `withinHomeArea()` 只在 hero 区域内生成过——只要生成时机对但生成后用户快速往下滑,图片就会"跟着视口"悬停在 About/Works 等下方区块上方,看起来像是特效泄漏到了 hero 以外。改成 `absolute` + 加滚动偏移量后,图片是钉在文档坐标上的,一旦滚动离开 hero,图片跟着页面内容一起滚走,视觉上才会真正"只出现在首屏"。

### 2. 导航文字悬浮效果
鼠标划过导航链接(HOME/ABOUT/WORKS 等)时,文字会逐字弹跳(`waveNavText()`),同时在光标位置弹出一个扩散波纹(`spawnNavRipple()`)。

## Works 横幅(`.works-hero`)

About 和 Coverflow 之间的整屏过渡区,只是一个纯 CSS 的横向跑马灯标题,没有 JS 逻辑:

- 文案 "WORKS · PRODUCT · AI · AIGC · ARCHITECTURE" 在 `.works-marquee` 里写了两份(两个 `<span>`),靠 `@keyframes worksMarquee` 把整个 flex 容器从 `translateX(0)` 滚动到 `translateX(-50%)` 再无缝循环,视觉上就是文字不停从右往左流动
- 字号用 `clamp(56px, 12vw, 200px)` 做响应式,屏幕越宽字越大,和参考截图里"文字几乎顶满全屏宽度"的比例保持一致
- 遵循 `prefers-reduced-motion` 关闭动画
- 曾经短暂尝试过把这个 section 挪到页面最顶部(Hero 之上),后来按用户要求撤销了——它就是"Works 页面"的开头,应该紧贴在 About 之后 / Coverflow 之前,`id="works"` 也留在它自己身上不动,`z-index:1` 低于顶部 fixed 导航(`z-index:400`),不会盖住导航栏

## 项目 Coverflow(`.proj-coverflow`,2026-08-20 第五次改版为真正的单页翻转书本浏览器)

About 区下方的书本浏览器。**这一节只讲当前(第五版)架构本身**——同一天之前还有四版完全不同的实现(2D 扇形摊开 → 3D 立体书 → issuu 单卡 rotateY → 扁平 filmstrip → 多卡片并排),来龙去脉、每版踩的坑、为什么被推翻,都归档在文末"演变历史"里,不在这里重复;**改这块效果前务必先看那部分**,里面记录了好几条"看起来很像但其实是三种完全不同做法"的判断标准,凭直觉改很容易绕回已经被否掉的旧方案。

**数据结构**:原始图片数组 `PROJ_ITEMS` 由 `for` 循环生成,`PROJ_PAGE_COUNT=37` 控制生成几项,每项指向 `images/book/page-01.jpg`~`page-37.jpg`(37 页 = `Yifan_Portfolio.pdf` 逐页渲染,每页本身已经是一个完整跨页,详见上方"图片资源"一节)。`PROJ_PAIRS` 按 `PROJ_PAIR_SIZE(=2)` 把 `PROJ_ITEMS` 两两分组(`Array.slice`),`PROJ_COUNT = PROJ_PAIRS.length = 19`。37 是奇数,最后一组(`PROJ_PAIRS[18]`)只有 1 个 leaf,是"最后一页配空白衬页"的边界情况,下面多处逻辑都要单独处理它。**换新 PDF 时**:改 `PROJ_PAGE_COUNT`,重新渲染图片覆盖 `images/book/`,如果新 PDF 页面比例不是 √2,要同步改 `PROJ_BREAKPOINTS` 里的 `cardW`/`cardH`(leaf 宽度固定是 `cardW/2`,没有单独字段),否则 `object-fit:cover` 会裁到内容。

**DOM 结构,不是很多卡片排成一队**:`#projSpread` 下只有三个东西——`#projSlotLeft`/`#projSlotRight`(两个静态 `<img>`,永远显示"当前已经翻好的"那一组对页)和 `#projFlip`(一个翻页时才 `.active` 的覆盖层,平时 `display:none`)。**这是和之前版本最根本的架构差异**:之前的版本无论哪一版,DOM 里始终有 19(或 37)张卡片,靠 `transform`/`opacity` 在一条连续状态(`projActive` 浮点数)上滑动/淡出/旋转来模拟"当前页";现在**任意时刻 DOM 里最多只有 2 张真实图 + 1 个临时覆盖层**,`projPairIndex` 是唯一持久状态(整数,不是浮点数),没有翻页动作发生时它就是唯一的真相来源。

**翻页机制(经典的双面翻转卡片技巧)**:`#projFlip` 内部是 `.proj-flip-front`/`.proj-flip-back` 两张图,`backface-visibility:hidden`,`back` 预先转了 `rotateY(180deg)`。翻页时(以点右箭头/向右拖为例,`dir=+1`):`projArmFlip()` 把 front 设成"当前右页"的图、back 设成"目标组左页"的图,把覆盖层摆在右侧位置(`.proj-flip--right`,`transform-origin:0% 50%`,轴心在书脊/左边缘),再从 `rotateY(0deg)` 转到 `rotateY(-180deg)`。转到 90deg 前 front 朝向观众(能看到"当前右页"在翻起来),转过 90deg 后 back 朝向观众(能看到"目标组左页"已经落在原来左页的位置上)——转到底之后,覆盖层的 back 面和真实左槽位应该显示的内容像素级一致,这时候把 `#projSlotLeft` 换成目标组左页图、隐藏覆盖层,视觉上完全无缝,不会有闪烁。同时,`#projSlotRight`(翻起来的那一页背后露出来的新内容)在动画一开始(`projArmFlip` 里)就乐观地换成了"目标组右页",因为它从动画第一帧起就是唯一会被看到的东西。左箭头/向左拖是完全镜像:翻的是左页,覆盖层摆在左侧位置(`.proj-flip--left`,轴心在右边缘),转向 `+180deg`,反过来先乐观换左槽位、最后再commit右槽位。**这个"先乐观换一个槽位、翻完再 commit 另一个槽位"的顺序不能颠倒**——如果两个槽位都在动画开始时就换掉,一旦这次翻页被取消(见下面拖拽段落),没转到底就要复原,复原逻辑会更复杂;现在只有"起手就换的那一个"需要在取消时复原,已经翻完那一半自然就是新内容不用管。
**书本厚度视觉**(2026-08-20 第二版就有,原样保留):`#projSpread` 自己带两层硬边纯色 `box-shadow`(`5px 5px 0 0 #efe4c5` / `10px 10px 0 0 #e0cd9c`,叠在真实的环境阴影前面),读出来像书脊那侧堆着别的纸。**两个槽位之间的缝线**(2026-08-20 第四版):`.proj-spread--pair::before` 画一条 1px 纯黑竖线(`left:50%` + `margin-left:-0.5px` 保证不因为四舍五入偏移半像素),这条线的 z-index 比 `#projFlip` 低,所以翻页动画进行中会被覆盖层盖住,翻完之后覆盖层隐藏,缝线才重新露出来——不用额外写"翻页时隐藏缝线"的逻辑,层级顺序自己就处理了。**只有当前组有两个 leaf 时**才加 `.proj-spread--pair` 这个 class(`projSetSlots()`/`projArmFlip()`/`projSettleFlip()` 提交那一刻都会按 `!!pair.leaves[1]` 重新算一次),最后那组单 leaf 时不画缝线、右槽位整个隐藏(`visibility:hidden`),露出 `#projSpread` 自己的米棕色背景当空白衬页。

**拖拽是实时跟手的,不是"松手才有动画"**:拖动距离直接映射转动角度——`dx` 从 0 到 `dragUnit`(按断点算,桌面 640/平板 420/手机 220)对应 `rotateY` 从 0 到 180deg,`projSetFlipAngle()` 在 `pointermove` 里直接改 `#projFlip` 的内联 `transform`,没有 CSS `transition`(转到哪全靠手指/鼠标当前位置,不能有缓动在中间打架)。松手那一刻才决定 commit 还是 revert:转过 180deg 的一半(`PROJ_FLIP_COMMIT_RATIO=0.5`)或者松手瞬间的甩动速度超过阈值(`PROJ_FLIP_FLICK_VEL=0.5px/ms`,哪怕只拖了一点点也会触发,模拟"快速翻一下"的手感),两者任一成立就 commit——真正的补间动画在这一步才交给 `#projFlip.snapping` 的 CSS `transition`(`var(--proj-snap-ms)`)去把角度动画到 0 或 180。方向约定和之前版本一样:**向右拖 = 翻下一组(右页转开)**,向左拖 = 翻上一组(左页转开),这个约定在 `pointermove` 里按 `dx` 正负直接决定 `dir`,不是靠什么符号反转历史遗留代码。
- **踩过的坑(拖拽中途反悔,换了个方向,松手后有一个槽位显示错误的图)**:最初 `projArmFlip()` 只负责"给新方向设置好 front/back 图 + 乐观换一个槽位",没有考虑到如果拖拽中途方向反过来了(比如先往右拖了一段又反悔往左拖),第一次 `projArmFlip(dir:+1)` 已经乐观换过的右槽位不会在第二次 `projArmFlip(dir:-1)` 里被复原,松手后不管 commit 哪个方向,那个被遗忘的槽位都会停留在错误内容上。用 Playwright 写了一个"先拖右 200px 再反向拖到左 250px 再松手"的用例复现:松手后左槽位正确变成目标页,但右槽位卡在第一次乐观换过去的那张图上,没有跟着复原。修法是新增 `projRevertOptimisticSlot()`,在 `projArmFlip()` 一开始、真正切换 `projFlipDir` 之前,先按*旧*方向把它乐观换过的那个槽位复原成 `projPairIndex` 对应的真实内容,再继续走新方向的乐观换——用同一个 Playwright 用例配合放慢拖拽速度(见下一条)重新验证过,两个槽位在松手后都精确匹配 `projPairIndex`
- **踩过的坑(Playwright 合成的拖拽速度比真实用户快几十倍,会把"应该取消"的用例意外判定成 commit)**:验证"拖拽距离不够应该 revert"时,用 `page.mouse.move` 几步之内挪动 450px 再松手,结果 `Math.abs(projVelX) > PROJ_FLIP_FLICK_VEL` 的甩动速度分支被触发、判定成了 commit,不是我预期的 revert——因为 Playwright 把几百像素的位移压缩在几十毫秒内完成,换算出的瞬时速度远超真实手指/鼠标的甩动速度。这不是代码 bug,是测试手法的问题:把 `page.mouse.move` 拆成 20 步、每步之间 `waitForTimeout(15ms)`(整个拖拽动作耗时接近真实的 300ms)之后,同样的距离就正确落入了"距离不够 + 速度不够快"的 revert 分支。**以后再用 Playwright 验证依赖 pointer 速度的交互(甩动/惯性/flick 判定),必须把动作摊开到接近真实操作的时长,不能几步瞬移完事,不然测出来的"异常行为"可能是测试脚本自己甩出了不现实的速度,不是应用逻辑错了**
- **踩过的坑(和之前版本重复的同一类教训,再次印证):用 Playwright 快速循环点击/读状态时,读的时机要盖过完整的动画+文案延迟**:翻页 commit 之后,`projSettleFlip()` 的 `setTimeout` 要等 `--proj-snap-ms`(620ms)+40ms 缓冲才会真正把 `projPairIndex` 更新并调用 `projSetActiveUI()`,而 `projSetActiveUI()` 内部又有自己的 `PROJ_META_FADE_MS=150ms` 延迟才会真正改 `#projMetaIndex` 的文案(先淡出旧文案再换字)——从点击到文案完全更新,总耗时接近 620+40+150≈810ms。验证"翻一圈 19 次应该回到原位"时最初每次点击只等了 720ms,读到的文案落后于左右槽位图片实际内容整整一步,看起来像是"文案和图片对不上"的 bug,实际上等到 900ms+ 再读就完全一致。这条和上面"扁平 filmstrip 版"记录的 Playwright 截图假象是同一类问题的又一次重演,足以说明这是这个项目里 Playwright 验证动画交互时反复会踩的通用坑,不是某一版实现特有的
- 点击槽位弹出 lightbox(`#projLightbox`)而不是导航:拖动距离 ≤7px(`PROJ_CLICK_THRESHOLD`)算点击。舞台的 `pointerdown` 里用 `e.target.closest('.proj-slot-left')`/`.proj-slot-right` 判断按下的是哪个槽位,存进 `projClickSlot`,松手时如果确认是点击(没有真的拖动)就调 `projHandleSlotClick()`,按 `projPairIndex` 对应的 `pair.leaves[0]`/`[1]` 开灯箱——不需要像旧版那样在很多张卡片里找"点的是哪一张的哪个 leaf",因为现在任意时刻能点的就只有这两个槽位
- **最后一组单 leaf 的边界情况,双向都要处理**:从倒数第二组"往前翻"到最后一组时是正常的 flip(右页翻开露出左页,只是这次目标组没有右页,`projArmFlip` 里 `target.leaves[1]` 判断为空就把右槽位隐藏、不设图);但**从最后一组本身再"往前翻"**(翻到下一圈的第一组)时,当前组根本没有右页可翻——`current.leaves[1]` 不存在,这时不管是离散导航(`projNavBy`)还是拖拽,都直接退化成 `projCrossfadeTo()`(`#projSpread` 整体淡出再淡入,300ms),不勉强做一个"翻不存在的页"的动画。拖拽路径里这个判断在 `pointermove` 里提前拦截(`dir>0 && !current.leaves[1]` 时只记方向、不真的 arm 覆盖层),`projEndDrag` 再按普通的距离/速度阈值决定要不要触发 `projCrossfadeTo`——**这条判断最初漏了甩动速度**(只看了拖拽距离比例),导致从最后一组快速往前甩一下没有反应,补上 `Math.abs(projVelX) > PROJ_FLIP_FLICK_VEL` 之后才和正常 flip 的判定标准一致
- `prefers-reduced-motion` 用户完全不会看到 `rotateY` 转动:`projNavBy()`/拖拽路径开头就判断 `projReducedMotion`,为真时一律走 `projCrossfadeTo()` 的纯透明度淡出淡入,拖拽的 `pointermove` 里也跳过实时角度更新(只在松手时一次性判定)
- 只有横向的滚轮/触控板手势(`|deltaX| > |deltaY|`)才会翻一页(`PROJ_WHEEL_COOLDOWN` 冷却时间);普通鼠标纵向滚轮不拦截,正常向下滚页面。方向键 `ArrowLeft`/`ArrowRight` 复用同一个 `projNavBy()`,和箭头按钮、滚轮走的是同一条离散翻页路径(区别于拖拽的连续跟手路径)
- `projFlipBusy` 是唯一的重入锁:离散导航(箭头/滚轮/键盘)和拖拽共用这一个标志,翻页动画或 crossfade 进行中收到的新导航请求会被直接丢弃,不会排队也不会打断正在播放的动画——快速连点箭头按钮验证过,只有第一下真正生效,不会因为连点而把状态搞乱
### 演变历史(仅作背景参考,不代表当前实现,除非明确要复原某个旧方案否则不要照抄)

这块效果 2026-08-19~08-20 两天内改了五版,一版比一版更接近"真实翻书"的观感,每版否定上一版的原因都不一样,按时间顺序:

1. **2D 扇形摊开**(最早):从舞台下方一个共享支点用 2D `rotate()` 展开,像摊开的一副牌——用户反馈要做成"booklet"后否掉
2. **2D 堆叠**:每远一步做很小幅度 `translate`+`rotate`,层层错开紧贴堆叠——也被否掉,用户要的是"立体书翻开"
3. **3D 立体书(issuu 风格单卡 rotateY)**:`perspective`+`rotateY`+`preserve-3d`,书脊为轴真 3D 旋转 + 梯形透视,一次只显示一张跨页。中间踩过书脊轴心跳变、旋转/透明度缓动曲线不同步导致"瞬间切换"、`rotY` 符号写反导致 `preserve-3d` 深度排序错乱(点击命中乱序)等几轮坑——**这几个坑的教训在当前第五版里仍然适用**:第五版任意时刻最多只有 1 个 3D 旋转元素(`#projFlip`),不是多张卡片同时参与深度排序,所以这些坑不会重现,但换轴心/换缓动曲线时思路是相通的
4. **扁平 filmstrip**:整个去掉 3D,纯 `translateX` 平移 + 分段透明度淡出,一次只有一张跨页(后来改成一组两张跨页)可见——为了满足"每次只看到一组、必须翻页"的要求,牺牲了"翻页"本身的动态感,变成纯粹的滑动+淡出
5. **书本厚度视觉 + 一组两张跨页并排**:在扁平 filmstrip 基础上叠加书本厚度阴影,并把"一张卡"从"一个跨页"改成"两个跨页并排"(`PROJ_PAIRS`)——这两步都还是扁平滑动,没有旋转
6. **当前版本(单页翻转)**:回到 3D `rotateY`,但吸取第 3 版的教训重新设计——单一覆盖层 + 双面翻转卡片技巧,不是多卡片共享书脊。这是本节详细描述的实现

如果以后又要调这块效果,先确认清楚用户要的是这六种里的哪一种(尤其容易混淆的是"扁平滑动"vs"真旋转翻页"),不要凭上次改的记忆想当然地在错误的范式上打补丁。

## Works 分类网格(`.works-grid`,和跑马灯横幅、Coverflow 是并存的第三段,不是替换关系)

Coverflow 下方的静态项目列表,按类目分组,纯 CSS 效果,没有 JS 逻辑:

- 结构是 `.wg-cat`(一个类目)→ `.wg-cat-label`(类目标题,如 "PRODUCT")→ `.wg-cat-row`(两列 grid)→ 若干 `.wg-card`
- 每张 `.wg-card` 内部是 `.wg-image`(占位块或真实封面图,换真实项目时直接改 `background`)在上、`.wg-caption`(标题 + 副标题)在下,`.wg-caption` 是普通文档流元素(`display:flex;flex-direction:column;align-items:flex-start`),`margin-top` 留出和图片的间距,左边缘天然和图片左边缘对齐,不需要额外的水平对齐处理
- **2026-08-22 之前**的版本里标题文字是用 `position:sticky` 叠在图片上方、随滚动钉住直到图片底边追上来才一起滚走(`height:0` + `transform:translateY(28px)` 让它在文档流里不占位置又能视觉下移),后来改成了当前"图片下方、左对齐"的静态布局,不再需要 sticky/height:0 这套技巧——如果以后又要做"文字钉在图片上"的效果,可以参考 git 历史里这版实现,但不代表要复原它
- **历史踩过的坑(仅供参考,当前布局用不到 sticky 了)**:早期做 sticky 版本时,`position:sticky` 一度完全不生效,根因是全局重置里 `html` 和 `body` 都单独设了 `overflow-x:hidden`,两个祖先同时裁剪 x 轴会在 Chromium 里制造出重复的滚动容器,导致 sticky 定位的 containing block 计算错乱,已经把重复的那份删掉了;以后项目里其他地方如果要用新的 sticky 元素,记得留意这一条

## 中英文语言切换(2026-08-24 新增)

导航栏里原本只是占位文字的 LANGUAGE 链接,现在是一个真正生效的站内语言切换开关,覆盖首页(Hero/About/Works 横幅/Coverflow/分类网格)和全部 15 个项目详情页 + Contact 页——不是只做了首页那几段。

- **机制**:凡是需要翻译的元素都带一个 `data-i18n="某个 key"` 属性(全站共 575 个 key,687 处元素——很多 key 会在多处复用,比如 `nav-home`/`nav-lang`/`nav-contact`/`fc-label` 这类导航和页脚文案在每个页面/详情页里各出现一次)。页面末尾新增的一段 `<script>` 里内嵌了一个 `I18N` 字典(`{key: {en:"...", zh:"..."}}`),`applyLang(lang)` 遍历所有 `[data-i18n]` 元素,把 `innerHTML` 设成字典里对应语言的文本。点击 LANGUAGE(选择器是 `[data-i18n="nav-lang"]`)触发 `currentLang` 在 `en`/`zh` 之间切换——**这个链接本身的文案也是通过同一套字典驱动的**,`nav-lang` 这个 key 的 `en` 值是 `"中文"`、`zh` 值是 `"EN"`,即页面显示英文时按钮显示"中文"(邀请切换),显示中文时按钮显示"EN",不是字面翻译"LANGUAGE"这个词
- **每次打开/刷新页面固定从英文开始,不做跨会话记忆**:`currentLang` 初始值硬编码成 `'en'`,**故意没有**接 `localStorage` 之类的持久化——2026-08-24 最初的实现里试过存 `localStorage`(`site-lang`)记住上次选的语言,但用户明确要求"默认一点进来的 setting 是英文",所以改成了每次进页面(包括刷新)都无条件从英文开始,只有当前这一次打开页面内点击 LANGUAGE 切换才在这次浏览里生效,离开页面/刷新就重置。以后如果又想加"记住用户选择"这类跨会话持久化,要先确认这是不是又和这条要求冲突
- **不翻译的部分,是有意为之**:项目标题(`h1.pd-title`)、Works 分类网格卡片标题(`.wg-caption-title`)保持英文不译,当作专有名词/作品名处理(常见的中文作品集排版惯例),只有副标题、正文、分类标签等描述性文字会跟着切换语言。这些元素没有 `data-i18n` 属性,以后如果想让它们也参与翻译,需要额外补 key 和字典条目
- **两处例外(原文不是英文)**:`.proj-coverflow-hint`("拖拽翻页浏览作品集")原本就是中文,所以它的字典是反过来的——`zh` 值是原本就有的中文,`en` 值("Drag to flip through the portfolio")是新补的英文翻译,而不是像其他 key 一样以英文为原文
- **和已有交互的一个坑,已经修掉**:`.project-detail .pd-topbar.nav a:not(.nav-back):not(.nav-contact)` 这个选择器原本会给 HOME/ABOUT/WORKS/LANGUAGE 这几个链接统一绑定"点击就关闭当前项目详情 overlay"(`pdCloseAll`)的逻辑,这对 HOME/ABOUT/WORKS 是对的(它们本来就要离开详情页跳走),但对 LANGUAGE 是错的——切语言应该原地生效,不应该把用户正在看的详情页关掉。已经在选择器里加了 `:not([data-i18n="nav-lang"])` 排除掉,用 Playwright 验证过:详情页打开时点 LANGUAGE,overlay 保持打开、内容原地切换语言,点 HOME 依然会正常关闭 overlay
- **中文标点**:所有译文统一用全角标点(逗号 `，`、句号 `。`、顿号 `、`),第一版翻译时曾经全篇误用了半角逗号 `,`,已经批量替换成全角修正过,以后再补充翻译时注意这一点
- **换新项目/加新文案时怎么接入**:给需要翻译的元素加 `data-i18n="某个新 key"`(项目相关的 key 建议用 `pd-<项目id>-<用途>` 命名,和现有的保持一致,方便去重定位),然后在页面末尾那段 `<script>` 里的 `I18N` 字典对象里补一条 `"某个新 key": {"en":"...", "zh":"..."}`。字典是一整段内嵌 JSON 风格的对象字面量,手改时要注意逗号和引号转义;如果要批量加,更稳妥的做法是照搬这次的流程——用 BeautifulSoup 解析、按规则批量打 `data-i18n` 标记、分批把英文原文导出成 JSON 翻译、再合并注入,而不是手工一条条改 687 处 HTML

## 已知限制

- **页面翻页(Hero/About/Works 横幅/Coverflow/分类网格 这五个整屏区块之间的切换)不再用 CSS `scroll-snap`,而是完全由 JS 驱动**(2026-08-14 起)。这是踩了三轮 CSS-only 方案的坑之后的最终结论,详情见下面三条,**以后不要再把 `scroll-snap-type` 加回 `html`**,除非先读完这三条、确认新方案哪里不够用了再动手:
  1. 最早是 `scroll-snap-type:y mandatory` + `scroll-behavior:smooth` 都挂在 `html` 上。当某个吸附 section 的实际内容高度明显超过 100vh 时(比如 `.works-grid` 三个类目摞起来约 1700px),`mandatory` 会在几乎每次滚动手势结束时都把视口强行拉回最近的吸附点,导致滚到 section 中间时反复"吸回顶部"。修法是把 `.works-grid` 收紧成 `height:100vh;overflow-y:auto` 的内部滚动容器(nested scroll container),对外表现为刚好一屏高的吸附单元——这一层现在依然保留(见下面 `.works-grid` 那条),因为新方案的 JS 分页逻辑也要靠它来判断"内部内容有没有滚到底"。
  2. 光解决了①之后,`scroll-behavior:smooth` 和 `scroll-snap-type:y mandatory` 同时存在还会导致普通鼠标滚轮(离散的一格一格滚动,不是触控板那种连续动量滚动)在整屏切换时卡顿——每一格滚轮事件都会打断/重启浏览器正在跑的 smooth 缓动动画,和 snap 自带的吸附缓动互相打架。去掉 `scroll-behavior:smooth` 能缓解,但引出了③。
  3. 即使去掉 `scroll-behavior:smooth`,只保留纯 `scroll-snap-type:y mandatory`,普通(非动量)鼠标滚轮的单次滚轮事件的位移量通常远小于一屏高度的 50%,达不到 Chromium mandatory 吸附判断"是否前进到下一个吸附点"的阈值,于是每一格都被判定为"没滚够"而弹回原位——表现就是"鼠标停在原地不动、慢慢转滚轮,完全滚不动、上下都不行"。这是 `scroll-snap-type:mandatory` 配合非动量鼠标滚轮的已知通病,不是本项目独有的 bug,纯 CSS 方案在这个输入设备上治不好。
  
  最终方案:`html` 上完全不设置 `scroll-snap-type`(也不设置 `scroll-behavior`),`.hero/.about/.works-hero/.proj-coverflow/.works-grid` 这五个 section 也都去掉了 `scroll-snap-align`,改成在 `document.querySelectorAll('.nav a').forEach(...)` 那段代码之后的 `wheel-driven full-page pager` 区块里,用 JS 监听全局 `wheel` 事件:纵向滚轮手势(`|deltaY|>=|deltaX|`,避免和 coverflow 的横向滚轮切卡逻辑抢事件)一律 `preventDefault()`,通过 `pagerCurrentIndex()`(比较五个 section 的 `getBoundingClientRect()`)算出当前在哪个 section,再用 `target.scrollIntoView({behavior:'smooth', block:'start'})` 精确前进/后退一个 section,`pagerLocked` + `PAGER_COOLDOWN`(850ms)在动画播放期间继续吞掉滚轮事件防止半路被原生滚动打断。`.works-grid` 因为自己是 `overflow-y:auto` 的内部滚动容器,pager 会先检查它的 `scrollTop` 是否已经到顶/到底,没到底之前纵向滚轮就直接放行给原生内部滚动处理,到底之后才会继续前进到下一个 section,再往后滚就是 `.spacer`/`.end-line` 这段没有注册进 pager 的自由滚动尾部内容,不会被拦截。这套方案对触控板的连续动量滚动、Windows 上常见的离散步进鼠标滚轮都是"一次手势正好走一屏",不依赖浏览器自己去猜阈值。点击导航栏 HOME/ABOUT/WORKS 这类内部锚点链接也复用同一套 `scrollIntoView({behavior:'smooth'})`(在 nav click 监听器里,`e.preventDefault()` 之后调用),和滚轮走的是两条独立路径但用同一个 API,行为一致。`pagerEnabled()` 只在桌面宽度(`min-width:761px`)生效,手机端(`max-width:760px`)本来就该让内容自然流动,`.works-grid` 在那个断点下也覆盖回 `height:auto;overflow-y:visible`。`.wg-caption{position:sticky;top:110px}` 的钉住效果不受影响,因为 sticky 依旧相对最近的滚动祖先 `.works-grid` 定位。如果以后想加新的整屏 section,记得同步把它加进 JS 里的 `pagerSections` 数组(现在硬编码在 `wheel-driven full-page pager` 那段的开头),光加 CSS 高度不会自动被 pager 识别到
- `position:fixed` 用得比较多(导航栏、灯箱、项目详情页 overlay),在某些嵌入式 iframe 预览环境里可能显示异常,直接用浏览器打开本地文件是最稳妥的预览方式
- Works 区现在是"跑马灯横幅 + 项目 coverflow"两段(见上两节),但点击 coverflow 中心卡片打开的还是图片 lightbox,不是独立的项目详情页——coverflow 这条路径目前没有真正的 Project Detail 页面/路由,只是占位交互
- `.works-grid` 这条路径**从 2026-08-19 起有了真正的站内项目详情页**:`.project-detail` 是一个 `position:fixed;inset:0;z-index:600` 的全屏 overlay(比 nav 的 400、proj-lightbox 的 500 都高),单栏长文排版类似 Medium 文章(标题/简介/正文分段配图/技术栈表格/结尾 CTA 按钮外链到线上 demo)。`.works-grid` 里的卡片如果要接入详情页,把外层容器从 `<div class="wg-card">` 换成 `<button type="button" class="wg-card" data-project="某id">`,再新建一个 `id="pd-某id"` 的 `.project-detail` 结构;JS 里的 `pdOpen(id)`/`pdCloseAll()`(在 `document.querySelectorAll('.wg-card[data-project]')` 绑定处附近)是通用的,不用为每个新项目重写。第一个案例是 `#pd-eastern-vitality`,可以照抄它的结构。**踩过的坑**:详情页顶部的返回按钮(`.pd-back`)最初放在左上角,和曾经常驻的编辑器工具栏(左上角、`z-index:9999`,2026-08-22 已移除)重叠、被完全挡住点不到——已经把 `.pd-topbar` 改成 `justify-content:flex-end`(按钮放右上角)解决,现在编辑器不在了但布局保留右上角没有改回去;背景图/首图如果和站点的米色调背景(`--bg-a`/`--bg-b`)颜色太接近也会出现"图片其实加载成功了但看起来像没加载"的假象(见 CONTENT.md 里 Eastern Vitality 那条),排查时先用脚本检查 `getComputedStyle` 的 `background-image` 和网络请求的 `Content-Type`,不要只看视觉

## 建议的后续开发方式

- 直接用浏览器打开 `index.html` 可以立即看到效果
- 也可以 `npm install` 一次,然后 `npm run dev` 起本地 live-reload 服务器(`live-server`,详见 README),改完保存自动刷新浏览器;这个依赖只用于本地开发,不影响 `index.html` 单文件零依赖的性质
- 如果要写代码级别的改动(加新 section、调整动效参数、修 bug),就在 VS Code 里用 Claude Code 改
- 每次改完建议先本地预览确认没有破坏现有功能,再决定是否需要更新这份 CLAUDE.md
