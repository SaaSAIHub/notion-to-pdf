[English](README.md) · 简体中文 · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — 添加到 Chrome](docs/images/zh-CN-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=zh-CN)

[↓ 添加到 Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=zh-CN)

# Notion to PDF — 把 Notion 页面保存为 PDF

把会议记录、项目方案或旅行计划存成 PDF，离线也能随时查看。直接在 Notion 页面上导出，保存前还能在 Chrome 打印预览里检查分页。

**本地导出 · 无需订阅 · 桌面版 Chrome 120 及以上 · 9 种界面语言**

![京都的春天 — PDF](docs/images/zh-CN-workspace.webp)

*这是用虚构的旅行笔记导出的 PDF。行程表和待办事项都保留了，Notion 工具栏不会出现在文档里。*

## 让 Notion 文档更适合打印与阅读

- **避免图片被切割** · 尽量让每张图片完整显示在同一页。特别高的图片可能会缩小。
- **导出时展开折叠内容** · 自动展开支持的折叠块和嵌套内容，读取后恢复原状。
- **打印缩放** · 提供 50%–100% 的预设缩放档位。进入浏览器打印预览后，还可以调整纸张大小、方向和页码范围。

## 如何免费将 Notion 页面导出为 PDF

1. 从 [Chrome 应用商店](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=zh-CN) 安装扩展，刷新已打开的 Notion 标签页。
2. 将文档以完整页面打开，点击扩展图标调整打印选项。
3. 点击右上角的 **导出 PDF**，保持标签页打开。如果出现内容缺失提示，请先核对。
4. 在浏览器打印预览中选择“另存为 PDF”，检查排版并保存文件。

![京都的春天 — 导出 PDF](docs/images/zh-CN-export.webp)

*示例页面右上角的红圈标出了扩展的导出按钮。*

## 设置一次，下次沿用

![打印选项 — 选择语言](docs/images/zh-CN-settings.webp)

语言和打印选项会自动保存在本机。切换界面语言不会改变文档原文。 扩展通过 Chrome 的 `storage` 权限保存偏好。界面语言默认跟随浏览器，也可以手动选择。

**默认设置** · 避免图片被切割 (开启) · 导出时展开折叠内容 (关闭) · 打印缩放 (100%)

## 导出小贴士

- 如果内容未完整读取，会在打印前提示。数据库、受保护图片和外部嵌入仍可能存在限制。
- Chrome 的打印缩放会叠加到扩展设置上。如果只想使用扩展的缩放比例，请将 Chrome 打印缩放设为 100%。

## 本地导出与隐私

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

扩展在浏览器内处理正文，不会将文档上传至转换服务。加载页面和图片时，浏览器仍可能访问原始网站。 [查看扩展隐私政策](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## 需要翻译导出的 PDF？

点击扩展中的 [PDFTranslator.org](https://pdftranslator.org/zh) 链接会打开独立的翻译服务，链接中不含文档内容。是否上传保存好的 PDF 由你决定。

## 从源码构建

Node.js 22+ · npm

```sh
npm ci
npm run build
```

在 `chrome://extensions` 打开**开发者模式**，点击**加载已解压的扩展程序**并选择 `dist` 目录。运行以下命令即可测试扩展并生成 ZIP 安装包。

```sh
npx playwright install chromium
npm run check
npm run zip
```

[更新日志](CHANGELOG.md)
