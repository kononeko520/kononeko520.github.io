import { defineConfig } from 'astro/config';
import rehypeSlug from 'rehype-slug';

export default defineConfig({
  // 部署到 GitHub Pages 后改成你的地址，例如：
  //   用户主页仓库（仓库名 <用户名>.github.io）：site: 'https://<用户名>.github.io'
  //   普通仓库：还要加 base: '/<仓库名>'，并把站内链接改成带 base 的写法
  site: 'https://example.github.io',
  output: 'static',
  markdown: {
    // 给标题加 id，文章目录才能跳转
    rehypePlugins: [rehypeSlug],
  },
  build: {
    // 生成 /post/xxx/ 这种目录式 URL
    format: 'directory',
  },
});
