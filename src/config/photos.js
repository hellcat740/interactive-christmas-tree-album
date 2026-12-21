/**
 * 圣诞树、礼盒（含双信封礼盒）与翻页相册照片数据配置（开源示例版）
 *
 * 自定义方法：
 * 1. 将您自己的照片（.jpg / .png / .webp）或短视频（.mp4）放入 `public/photos/` 目录
 * 2. 替换下方 `TREE_PHOTOS`、`SPECIAL_ENVELOPE_GIFT`、`GIFT_BOXES`、`ALBUMS` 中的 `src`、`caption` 与 `date`
 * 3. `caption` 或 `date` 留空字符串 `""` 时会自动缺省隐藏
 */

export const TREE_PHOTOS = [
  // 上层（3 张，间隔 120°）
  { id: 'tree-01', type: 'image', src: './photos/demo-01.svg', caption: '极光下的第一场初雪', date: '2026.12.18', height: 0.72, angleDeg: 0, tiltDeg: -5 },
  { id: 'tree-02', type: 'image', src: './photos/demo-02.svg', caption: '冬夜窗边的热可可', date: '2026.12.19', height: 0.70, angleDeg: 120, tiltDeg: 5 },
  { id: 'tree-03', type: 'image', src: './photos/demo-03.svg', caption: '枝头轻响的金色铃铛', date: '2026.12.20', height: 0.71, angleDeg: 240, tiltDeg: -4 },
  // 中层（4 张，间隔 90°）
  { id: 'tree-04', type: 'image', src: './photos/demo-04.svg', caption: '雪林深处的暖光木屋', date: '2026.12.21', height: 0.50, angleDeg: 45, tiltDeg: 4 },
  { id: 'tree-05', type: 'image', src: './photos/demo-05.svg', caption: '壁炉旁的圣诞礼盒', date: '2026.12.22', height: 0.48, angleDeg: 135, tiltDeg: -5 },
  { id: 'tree-06', type: 'image', src: './photos/demo-06.svg', caption: '湖畔升起的六角星芒', date: '2026.12.23', height: 0.51, angleDeg: 225, tiltDeg: 5 },
  { id: 'tree-07', type: 'image', src: './photos/demo-01.svg', caption: '漫过山巅的北极光', date: '2026.12.24', height: 0.49, angleDeg: 315, tiltDeg: -4 },
  // 下层（5 张，间隔 72°）
  { id: 'tree-08', type: 'image', src: './photos/demo-02.svg', caption: '零下夜空与温暖灯光', date: '2026.12.24', height: 0.26, angleDeg: 18, tiltDeg: 4 },
  { id: 'tree-09', type: 'image', src: './photos/demo-03.svg', caption: '冬日平安夜序曲', date: '2026.12.24', height: 0.28, angleDeg: 90, tiltDeg: -5 },
  { id: 'tree-10', type: 'image', src: './photos/demo-04.svg', caption: '踩雪归来的温暖灯火', date: '2026.12.25', height: 0.25, angleDeg: 162, tiltDeg: 5 },
  { id: 'tree-11', type: 'image', src: './photos/demo-05.svg', caption: '拆开节日的第一份惊喜', date: '2026.12.25', height: 0.28, angleDeg: 234, tiltDeg: -4 },
  { id: 'tree-12', type: 'image', src: './photos/demo-06.svg', caption: '愿星光常伴每个冬夜', date: '2026.12.25', height: 0.26, angleDeg: 306, tiltDeg: 4 },
];

export const SPECIAL_ENVELOPE_GIFT = {
  id: 'gift-letters',
  title: '冬日来信',
  envelopes: [
    {
      id: 'envelope-01',
      title: '雪夜寄语',
      items: [
        { id: 'env1-01', type: 'image', src: './photos/demo-01.svg', caption: '抬头望见极光漫过雪山', date: '2026.12.20' },
        { id: 'env1-02', type: 'image', src: './photos/demo-04.svg', caption: '木屋里亮起橘色暖灯', date: '2026.12.22' },
        { id: 'env1-03', type: 'image', src: './photos/demo-06.svg', caption: '把心愿折进星光里', date: '2026.12.24' },
      ],
    },
    {
      id: 'envelope-02',
      title: '星光备忘',
      items: [
        { id: 'env2-01', type: 'image', src: './photos/demo-02.svg', caption: '窗边热可可的香气', date: '2026.12.21' },
        { id: 'env2-02', type: 'image', src: './photos/demo-03.svg', caption: '微风摇响金色铃铛', date: '2026.12.23' },
        { id: 'env2-03', type: 'image', src: './photos/demo-05.svg', caption: '圣诞夜的仪式感', date: '2026.12.25' },
      ],
    },
  ],
};

export const GIFT_BOXES = [
  {
    id: 'gift-aurora',
    title: '极光之旅',
    items: [
      { id: 'g1-01', type: 'image', src: './photos/demo-01.svg', caption: '冰蓝夜空下的翡翠极光', date: '2026.12.18' },
      { id: 'g1-02', type: 'image', src: './photos/demo-06.svg', caption: '湖面倒映的星河光环', date: '2026.12.19' },
      { id: 'g1-03', type: 'image', src: './photos/demo-04.svg', caption: '雪山脚下的静谧夜晚', date: '2026.12.20' },
    ],
  },
  {
    id: 'gift-cocoa',
    title: '冬日暖饮',
    items: [
      { id: 'g2-01', type: 'image', src: './photos/demo-02.svg', caption: '热可可与窗外繁星', date: '2026.12.20' },
      { id: 'g2-02', type: 'image', src: './photos/demo-05.svg', caption: '壁炉边拆开的礼盒', date: '2026.12.21' },
    ],
  },
  {
    id: 'gift-cabin',
    title: '雪林木屋',
    items: [
      { id: 'g3-01', type: 'image', src: './photos/demo-04.svg', caption: '大雪覆盖的尖顶木屋', date: '2026.12.21' },
      { id: 'g3-02', type: 'image', src: './photos/demo-01.svg', caption: '推开木门就是满天极光', date: '2026.12.22' },
    ],
  },
  {
    id: 'gift-bells',
    title: '金色铃铛',
    items: [
      { id: 'g4-01', type: 'image', src: './photos/demo-03.svg', caption: '枝头清脆的节日铃声', date: '2026.12.23' },
      { id: 'g4-02', type: 'image', src: './photos/demo-06.svg', caption: '点亮树顶六角星芒', date: '2026.12.24' },
    ],
  },
  {
    id: 'gift-fireplace',
    title: '平安夜礼盒',
    items: [
      { id: 'g5-01', type: 'image', src: './photos/demo-05.svg', caption: '系好丝带的冬日惊喜', date: '2026.12.24' },
      { id: 'g5-02', type: 'image', src: './photos/demo-02.svg', caption: '守候午夜钟声敲响', date: '2026.12.25' },
    ],
  },
  {
    id: 'gift-starlight',
    title: '湖畔星芒',
    items: [
      { id: 'g6-01', type: 'image', src: './photos/demo-06.svg', caption: '湖面缓缓扩散的环形光纹', date: '2026.12.25' },
      { id: 'g6-02', type: 'image', src: './photos/demo-03.svg', caption: '致敬最温暖的圣诞夜', date: '2026.12.25' },
    ],
  },
];

export const ALBUMS = [
  {
    id: 'album-winter-story',
    title: '冬日故事',
    subtitle: 'WINTER STORY',
    theme: 'crimson',
    pages: [
      { type: 'image', src: './photos/demo-01.svg', caption: '深蓝夜空下，极光像丝带一样缓缓流过山巅。', date: '2026.12.18' },
      { type: 'image', src: './photos/demo-02.svg', caption: '窗外是零下的星光，手心里是一杯刚冲好的热可可。', date: '2026.12.20' },
      { type: 'image', src: './photos/demo-04.svg', caption: '踩着松软的新雪走近森林，远远看见温暖的灯火。', date: '2026.12.22' },
      { type: 'image', src: './photos/demo-03.svg', caption: '挂上最后一只金色铃铛，整棵圣诞树仿佛醒了过来。', date: '2026.12.24' },
      { type: 'image', src: './photos/demo-05.svg', caption: '系好缎带，把这一年的感谢与祝福都藏进礼物里。', date: '2026.12.25' },
      { type: 'image', src: './photos/demo-06.svg', caption: 'Merry Christmas，愿星光与温暖常伴左右。', date: '2026.12.25' },
    ],
  },
  {
    id: 'album-warm-moments',
    title: '温暖瞬间',
    subtitle: 'WARM MOMENTS',
    theme: 'emerald',
    pages: [
      { type: 'image', src: './photos/demo-04.svg', caption: '冬夜森林里的木屋灯光，总能治愈一整年的疲惫。', date: '2026.12.19' },
      { type: 'image', src: './photos/demo-06.svg', caption: '倒映在湖面的环形光纹，把今晚的愿望轻轻荡开。', date: '2026.12.21' },
      { type: 'image', src: './photos/demo-02.svg', caption: '平淡冬日里的一点甜，便是最珍贵的幸福。', date: '2026.12.23' },
      { type: 'image', src: './photos/demo-01.svg', caption: '雪花飘落的夜晚，愿所有美好如期而至。', date: '2026.12.25' },
    ],
  },
];
