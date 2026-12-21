/**
 * 3D 留声机黑胶唱片曲目配置（开源示例版）
 *
 * 使用您自己的 MP3 音乐：
 * 1. 将 `.mp3` 文件放入 `public/audio/` 目录（例如 `public/audio/my-song.mp3`）
 * 2. 将下方对应条目的 `src` 修改为 `'./audio/my-song.mp3'`
 * 3. 当 `src` 为空字符串时，会自动使用内置的 Web Audio 八音盒旋律演示播放（无需任何外部音频文件）
 */
export const VINYL_TRACKS = [
  {
    id: 'track-01',
    title: 'Silent Night',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 0,
    labelColor: '#3b5998',
    labelAccent: '#d6e6ff',
    sleeveBg: 'linear-gradient(145deg, #1b2c52, #0d1832)',
  },
  {
    id: 'track-02',
    title: 'Jingle Bells',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 1,
    labelColor: '#247ba0',
    labelAccent: '#d4f3ff',
    sleeveBg: 'linear-gradient(145deg, #164761, #0a2538)',
  },
  {
    id: 'track-03',
    title: 'We Wish You',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 2,
    labelColor: '#a66224',
    labelAccent: '#ffe8c8',
    sleeveBg: 'linear-gradient(145deg, #523015, #2b180a)',
  },
  {
    id: 'track-04',
    title: 'Winter Aurora',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 3,
    labelColor: '#a8223a',
    labelAccent: '#ffdbe3',
    sleeveBg: 'linear-gradient(145deg, #5c1424, #2e0912)',
  },
  {
    id: 'track-05',
    title: 'Starlight Waltz',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 4,
    labelColor: '#c48d1c',
    labelAccent: '#fff2be',
    sleeveBg: 'linear-gradient(145deg, #5e4410, #302207)',
  },
  {
    id: 'track-06',
    title: 'Snowfall Chimes',
    artist: 'Music Box Demo',
    src: '',
    melodyIndex: 5,
    labelColor: '#6d4c9c',
    labelAccent: '#eadcff',
    sleeveBg: 'linear-gradient(145deg, #3a2459, #1c102e)',
  },
];
