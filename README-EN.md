# Wagi Dog for the web

A browser companion rendered from the same Wagi Dog `8×9` spritesheet used by the desktop pet. It preserves the desktop state rows, frame counts, and timing.

Run `npm install && npm run build`, serve this directory, then open `index.html`.

```js
new WebPet({
  chat: { responder: async (message) => `Wag! I heard: ${message}` }
});
```

## Load via jsDelivr

The public GitHub repository can be consumed directly as a browser library, without first publishing to npm. In production, replace `@master` with a Git tag or commit SHA to pin the version.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/btwiuse/wagi-web-pet@master/dist/web-pet.css">
<script src="https://cdn.jsdelivr.net/gh/btwiuse/wagi-web-pet@master/dist/webPet.min.js"></script>
<script>
  new WebPet();
</script>
```

The atlas is resolved relative to the script automatically, so keep the two URLs on the same version.

Deploy `dist/webPet.min.js`, `dist/web-pet.css`, and `dist/web-pet/wagi-dog.webp` together. Use `spriteUrl` to host the atlas elsewhere.

MIT
