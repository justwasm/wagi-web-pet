# Wagi Dog for the web

把 Codex 的 Wagi Dog 桌面宠物带到浏览器。它是一个零构建、ESM 优先的静态库，直接使用桌面宠物的 `8×9` WebP 图集：相同的 9 个状态、帧数和每帧持续时间，而不是用 CSS 重画一只近似的小动物。

## Demo

```bash
npx serve .
```

打开 `index.html`。不需要安装依赖或执行构建；可以拖动小狗、点击互动、右键开启聊天，或使用悬浮出的 `chat` / `wave` 控件。

## PWA 与分享卡片

`index.html` 已包含 favicon、Apple touch icon、`site.webmanifest`、主题色与 Open Graph / Twitter 元数据。以 HTTPS 静态托管后，浏览器可将 Wagi Dog 安装为独立窗口应用；本项目刻意不包含 service worker，因此安装后不提供离线缓存。

## 使用

```html
<link rel="stylesheet" href="/web-pet.css">
<script type="module">
  import WebPet from "/index.js";

  const wagi = new WebPet({
    chat: {
      responder: async (message) => `Wag! I heard: ${message}`
    }
  });
</script>
```

## 通过 jsDelivr 引入

这个公开 GitHub 仓库可直接作为浏览器库使用，无需先发布到 npm。生产环境请将 `@master` 换成具体的 Git tag 或 commit SHA，以固定版本。

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/justwasm/wagi-web-pet@master/web-pet.css">
<script type="module">
  import WebPet from "https://cdn.jsdelivr.net/gh/justwasm/wagi-web-pet@master/index.js";

  new WebPet();
</script>
```

图集会通过 ESM 的 `import.meta.url` 相对模块自动加载，因此上述两个 URL 保持同一个版本即可。

`wagi-dog.webp` 是图集资源，须与模块一起部署。若资产位于其他位置，传入 `spriteUrl`。

```js
new WebPet({
  spriteUrl: "/assets/wagi-dog.webp",
  scale: 0.82,
  action: { randomMove: true, randomSay: false },
  chat: { responder: async (message) => fetchReply(message) }
});
```

## 互动与状态

- 拖拽：根据移动方向播放 `running-left` 或 `running-right`。
- 点击 / 触摸：播放 `jumping`。
- 悬浮：播放 `waving`；右键直接打开聊天。
- 对话：等待输入时为 `waiting`，回复生成中为 `running`，作答时为 `review`，失败时为 `failed`。
- 随机漫步：也使用真实的左右行走行，而不是缩放或位移动画。

## 图集契约

`wagi-dog.webp` 是 `1536×1872` RGBA WebP：8 列 × 9 行，单格 `192×208`。状态顺序与 Codex 桌面宠物一致：`idle`、`running-right`、`running-left`、`waving`、`jumping`、`failed`、`waiting`、`running`、`review`。

MIT
