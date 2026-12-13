export const SITE = {
  title: '虚有年',
  author: '夜之眷属',
  bio: '胡思乱想',
  avatar: '/images/avatar.png',
  description: '虚有年 —— 一个用 Astro 搭的静态博客',
  nav: [
    { name: '首页', url: '/' },
    { name: '归档', url: '/archives/' },
    { name: '标签', url: '/tags/' },
    { name: '番剧', url: '/bangumi/' },
    { name: '友链', url: '/friends/' },
  ],
  // 社交链接留空则不显示
  social: [],
  friends: [
    { name: '示例友链 A', url: 'https://example.com', desc: '一个有趣的朋友', avatar: '' },
    { name: '示例友链 B', url: 'https://example.org', desc: '另一个站点', avatar: '' },
  ],
};
