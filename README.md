# Aurora Christmas Tree — 可交互 3D 极光圣诞树

一个基于 **Three.js + Vite + GLSL 自定义着色器** 构建的 3D 可交互极光圣诞树网页项目。  
支持 360° 拖拽旋转圣诞树、拍立得照片挂饰、实体双信封礼盒（拖出破封拆信）、散落礼盒相片叠、3D 双页翻页精装相册，以及带可互动唱针与黑胶唱片叠的 **3D 复古黄铜留声机**。

> 本仓库为**纯净开源模板版**：内置轻量矢量冬日插画占位图与 Web Audio 八音盒演示旋律，零个人隐私与版权音频文件，克隆后可直接运行体验，也可在几分钟内替换为您自己的照片、文案与音乐并部署上线。

---

## 效果预览

### 1. 深蓝极光主场景 · 3D 留声机与地面礼盒相册
![主场景全景](./docs/preview-main.png)

### 2. 实体丝绒礼盒 · 可选中拖出破封的双火漆信封
![双火漆信封礼盒](./docs/preview-envelopes.png)

### 3. 3D 烫金精装双页翻页相册
![3D翻页精装相册](./docs/preview-album.png)

---

## 核心特性

- **电影级开场演进动画（固定镜头）**
  1. 深蓝渐变夜空、星海与 3 层 GLSL FBM 极光缓动，中央底部银白色 3D 六角星呼吸闪烁，少量星尘漂浮；
  2. 星光起飞，拖出由细变亮的银白粒子光带沿螺旋轨迹向右上方盘旋，星尘沿路散开；
  3. 8,300+ 粒子沿螺旋线逐层聚拢长成锥形圣诞树，白色霓虹灯带螺旋缠绕树身，树顶六角星芒绽放；
  4. 金色铃铛、红绿金圆球、雪花挂饰依次点亮闪烁，树底湖面环形光纹向外扩散，雪花飘落，底部浮现流光花体字 **Merry Christmas**。
- **360° 拖拽旋转 & 树上 12 张拍立得相片**
  - 按住鼠标或手指左右拖动可带惯性 360° 旋转圣诞树（地面礼盒、相册与留声机保持静止）；
  - 树身四周三层均匀悬挂 12 张拍立得相片，仅点击正面可见相片时放大展示拍立得卡片，支持左右切换与原图无裁剪展示。
- **实体丝绒礼盒与可拖出拆封的双火漆信封**
  - 地面左前方深蓝金丝带特别礼盒内嵌两封实体火漆信封，点选抬起后向外拖出即可实时破封掀盖，展示对应信件内的照片或短视频。
- **地面散落礼盒（点击拆开相片叠）与两本 3D 翻页精装相册**
  - 6 个散落礼盒点击可拆开实体相片叠（支持点击叠层选图、扇形/网格「展开挑选」与 `.mp4` 视频播放）；
  - 2 本烫金精装相册（酒红 / 墨绿）支持真实 3D 双页前后翻页动画及顶部一键切换。
- **实体 3D 复古黄铜留声机 & 黑胶唱片叠**
  - 点击 3D 留声机可抬起 / 放下黄铜长唱针实现暂停与继续播放（播放时黑胶旋转、黄铜喇叭口飘出金色音符）；
  - 点击旁边的一叠 6 张实体黑胶唱片可挑选曲目，放完一首自动换碟连播下一首。
- **宽屏两侧虚化滚动代码与冬日日志**
  - 桌面宽屏下左右边缘呈现柔和虚化的 GLSL 着色器源码与运行日志，移动端自动隐藏保持画面纯粹。

---

## 目录结构

```text
aurora-christmas-tree-public/
├── index.html                  # 页面入口、花体标题与各交互弹窗结构
├── vite.config.js              # Vite 构建配置（已启用相对路径 base: './'）
├── public/
│   ├── photos/                 # 放置您的照片 (.jpg/.png/.webp) 或短视频 (.mp4)
│   └── audio/                  # 放置您的背景音乐 (.mp3)
└── src/
    ├── main.js                 # Three.js 场景组装、Bloom 后处理、射线拾取与旋转交互
    ├── styles.css              # 拍立得、丝绒信封盒、3D 翻页相册与黑胶挑选器样式
    ├── config/
    │   ├── photos.js           # 【核心配置】树上 12 张、双信封、6 个礼盒、2 本相册的数据
    │   └── tracks.js           # 【核心配置】3D 留声机 6 张黑胶唱片曲目与 MP3 路径
    ├── audio/
    │   └── vinylEngine.js      # 音频播放引擎（支持 MP3 + 无文件时自动回退内置八音盒）
    ├── scene/
    │   ├── constants.js        # 圣诞树尺寸、螺旋曲线与开场时间轴参数
    │   ├── skyAndAurora.js     # 深蓝夜空、星海与 FBM 极光着色器
    │   ├── lake.js             # 湖面倒影与扩散环形光纹着色器
    │   ├── heroStar.js         # 银白色 3D 六角星与星芒光晕
    │   ├── spiralTrail.js      # 起飞银白粒子光带与散开星尘
    │   ├── christmasTree.js    # 粒子圣诞树与白色霓虹螺旋灯带
    │   ├── ornaments.js        # 金色铃铛、红绿金圆球与雪花挂饰
    │   ├── snow.js             # 3D 飘落雪花粒子
    │   ├── polaroids.js        # 树身 360° 悬挂的 12 张 3D 迷你拍立得
    │   ├── giftsAndAlbum.js    # 地面散落礼盒、特别信封盒与两本烫金相册 3D 建模
    │   └── gramophone3d.js     # 实体 3D 黄铜留声机（可动唱针）与黑胶唱片叠建模
    └── ui/
        ├── polaroidOverlay.js      # 树上相片拍立得放大预览
        ├── envelopeGiftOverlay.js  # 实体丝绒礼盒与可拖出拆封的双火漆信封
        ├── giftStackOverlay.js     # 礼盒相片叠 / 网格选图器（兼容图片与 MP4 视频）
        ├── albumOverlay.js         # 双相册 3D 前后翻页书
        ├── vinylStackOverlay.js    # 6 张黑胶唱片封套挑选器
        └── ambientCodeBackdrop.js  # 两侧虚化滚动源码与冬日日志
```

---

## 快速开始

环境要求：Node.js `>= 18`

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 构建生产静态文件（输出至 dist/）
npm run build
```

---

## 个性化定制指南

### 1. 替换照片与文案
1. 将您的照片（支持 `.jpg` / `.jpeg` / `.png` / `.webp`，建议长边压缩至 `1440px` 以兼顾清晰度与加载速度）或短视频（`.mp4`）放入 `public/photos/` 目录；
2. 打开 `src/config/photos.js`，按需修改以下 4 个导出配置：
   - `TREE_PHOTOS`：圣诞树上 360° 悬挂的 12 张相片；
   - `SPECIAL_ENVELOPE_GIFT`：特别丝绒礼盒标题及其内部两封信封的标题与相片；
   - `GIFT_BOXES`：地面 6 个独立礼盒的名称与各自包含的一叠相片；
   - `ALBUMS`：两本 3D 翻页相册的封面名称、配色主题（`'crimson'` 酒红 / `'emerald'` 墨绿）与逐页内容。
   - 若某张照片不需要日期或文案，将 `date` 或 `caption` 设为 `""` 即可自动缺省隐藏。

### 2. 替换留声机音乐（MP3）
1. 将您的 `.mp3` 音乐文件放入 `public/audio/` 目录（例如 `public/audio/song-01.mp3`）；
2. 打开 `src/config/tracks.js`，修改 `title`（歌名）、`artist`（歌手）并将 `src` 填写为 `'./audio/song-01.mp3'`；
3. 如未放入 `.mp3`（`src: ''`），留声机会自动使用内置的 Web Audio 八音盒旋律演示，确保开箱即可互动。

### 3. 自定义祝福语与两侧滚动日志
- **底部花体祝福语**：修改 `index.html` 中的 `<h1 class="merry-title">Merry Christmas</h1>`；
- **两侧虚化滚动代码 / 日志**：修改 `src/ui/ambientCodeBackdrop.js`。

---

## 上线部署

项目已配置 `base: './'`，可直接将 `dist/` 部署到任意静态托管平台：

- **Vercel / Netlify / Cloudflare Pages**：关联 GitHub 仓库，Build Command 填 `npm run build`，Output Directory 填 `dist`。
- **GitHub Pages**：运行 `npm run build` 后将 `dist/` 目录发布至 `gh-pages` 分支，或配置 GitHub Actions 自动构建部署。
- **自有服务器 (Nginx)**：直接将 `dist/` 内静态文件拷贝至网站根目录即可。

---

## License

[MIT](./LICENSE)
