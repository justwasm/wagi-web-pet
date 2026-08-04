# Wagi Dog for the web

A zero-build, ESM-first browser companion rendered from the same Wagi Dog `8×9` spritesheet used by the desktop pet. It preserves the desktop state rows, frame counts, and timing.

Run `npx serve .`, then open `index.html`. No install or build step is required.

## PWA and sharing metadata

`index.html` includes a favicon, Apple touch icon, `site.webmanifest`, theme color, and Open Graph / Twitter metadata. When statically hosted over HTTPS, browsers can install Wagi Dog as a standalone app. This project intentionally has no service worker, so installation does not add offline caching.

```html
<link rel="stylesheet" href="/web-pet.css">
<script type="module">
import WebPet from "/index.js";

new WebPet({
  chat: { responder: async (message) => `Wag! I heard: ${message}` }
});
</script>
```

## Load via jsDelivr

The public GitHub repository can be consumed directly as a browser library, without first publishing to npm. In production, replace `@master` with a Git tag or commit SHA to pin the version.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/justwasm/wagi-web-pet@master/web-pet.css">
<script type="module">
  import WebPet from "https://cdn.jsdelivr.net/gh/justwasm/wagi-web-pet@master/index.js";

  new WebPet();
</script>
```

The atlas is resolved relative to the module through `import.meta.url`, so keep the two URLs on the same version.

Deploy `index.js`, `web-pet.js`, `web-pet.css`, and `wagi-dog.webp` together. Use `spriteUrl` to host the atlas elsewhere.

MIT
