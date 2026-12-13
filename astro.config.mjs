import { defineConfig } from 'astro/config';
import rehypeSlug from 'rehype-slug';

// 把 Markdown 里的表格包一层可横向滚动的容器，避免手机上撑破页面
function rehypeWrapTable() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'] },
            children: [child],
          };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}

export default defineConfig({
  // 部署到 GitHub Pages 后改成你的地址，例如：
  //   用户主页仓库（仓库名 <用户名>.github.io）：site: 'https://<用户名>.github.io'
  //   普通仓库：还要加 base: '/<仓库名>'，并把站内链接改成带 base 的写法
  site: 'https://blog.heimao.ing',
  output: 'static',
  markdown: {
    // 给标题加 id（文章目录跳转）+ 表格包滚动容器
    rehypePlugins: [rehypeSlug, rehypeWrapTable],
  },
  build: {
    // 生成 /post/xxx/ 这种目录式 URL
    format: 'directory',
  },
});
