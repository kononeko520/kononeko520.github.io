export type BangumiStatus = 'wish' | 'done';

export interface BangumiItem {
  title: string;
  cover: string;
  status: BangumiStatus;
  type: string;
  episodes: number;
  followers: string;
  score: number;
  myScore?: number;
  desc: string;
  /** Bangumi 条目页 */
  url: string;
}

export const STATUS_LABEL: Record<BangumiStatus, string> = {
  wish: '想看',
  done: '看过',
};

export const BANGUMI: BangumiItem[] = [
  {
    title: '学园孤岛',
    cover: '/covers/bangumi-106693.jpg',
    status: 'done',
    type: '动画',
    episodes: 12,
    followers: '4万',
    score: 7.5,
    myScore: 7,
    desc: '出生于灵媒师家族的女高中生·小桃<绫濑桃>，与她同年级的超自然爱好者·厄卡伦<高仓健>。小桃在厄卡伦遭到班上同学欺凌时保护了他，两人以此为契机开始有了交流。「相信幽灵存在但否定外星人存在」的小桃，和「相信外星人存在但否定幽灵存在」的厄卡伦……',
    url: 'https://bgm.tv/subject/106693',
  },
  {
    title: '药屋少女的呢喃',
    cover: '/covers/bangumi-420628.jpg',
    status: 'done',
    type: '动画',
    episodes: 24,
    followers: '3.1万',
    score: 7.5,
    myScore: 8,
    desc: '大陆的中央有个大国，在那个国家的后宫之中有一位少女，其名为「猫猫」。她以前在花街做药师，现在在后宫做事。某天，她得知皇子们都皆早夭，而现在的两个皇子都因为生病而逐渐衰弱。于是，在好奇心的驱使下，她开始调查事情的真相，就好像在说世上不可能存在诅咒。',
    url: 'https://bgm.tv/subject/420628',
  },
  {
    title: '超元气三姐妹',
    cover: '/covers/bangumi-5658.jpg',
    status: 'done',
    type: '动画',
    episodes: 14,
    followers: '6.5千',
    score: 7.4,
    myScore: 7,
    desc: '描述三位性格迥异的小学六年级三胞胎姐妹——粗暴的宫下三叶、腹黑的高桥美咲、以及天然呆的宫下双叶——与周围的人们之间发生的搞笑日常。',
    url: 'https://bgm.tv/subject/5658',
  },
  {
    title: '孤独摇滚！',
    cover: '/covers/bangumi-328609.jpg',
    status: 'wish',
    type: '动画',
    episodes: 12,
    followers: '8.2万',
    score: 8.3,
    desc: '绰号「小孤独」的后藤一里，是一个极度怕生的吉他手。为了摆脱孤独，她决定组建乐队，于是和伊地知虹夏、山田凉、喜多郁代一起开始了「结束乐队」的日常。',
    url: 'https://bgm.tv/subject/328609',
  },
];
