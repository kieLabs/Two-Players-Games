# Gamerkie

A lightweight Next.js arcade for [Gamerkie.com](https://gamerkie.com) with 50 two-player game modes. Each game supports local two-player play and a built-in AI opponent. Support: [support@gamerkie.com](mailto:support@gamerkie.com).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use the game filters or search to find a mode, then choose **VS AI** or **2 Players**.

## Deploy to GitHub Pages

The `main` branch workflow builds and deploys the static export to [GitHub Pages](https://kielabs.github.io/Two-Players-Games/). The custom domain `gamerkie.com` is prepared in the exported files but is not attached yet; set it under **Settings → Pages → Custom domain** and configure its DNS if you want to use it instead.

## Included game modes

The collection has five rule sets: line-up, gravity drop, reverse-line (making a line loses), Reversi, and Nim. Board dimensions, line lengths, heap sizes, and take limits provide 50 selectable variants. Game state and AI run in the browser; no account, game server, third-party game assets, or external font request is required.