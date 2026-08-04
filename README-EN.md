# Wagi Dog for the web

A browser companion rendered from the same Wagi Dog `8×9` spritesheet used by the desktop pet. It preserves the desktop state rows, frame counts, and timing.

Run `npm install && npm run build`, serve this directory, then open `index.html`.

```js
new WebPet({
  chat: { responder: async (message) => `Wag! I heard: ${message}` }
});
```

Deploy `dist/webPet.min.js`, `dist/web-pet.css`, and `dist/web-pet/wagi-dog.webp` together. Use `spriteUrl` to host the atlas elsewhere.

MIT
