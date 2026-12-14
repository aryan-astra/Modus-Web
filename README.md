# Modus website

The interactive home and installation guide for [Modus](https://github.com/aryan-astra/Modus), a browser extension for ChatGPT. This repository contains the site only. Its examples run on fictional conversations and keep changes in memory for the current page.

## Run locally

Install Node.js and npm, then run these commands from the website repository.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check a production build, run `npm run lint`, `npm run build`, and `npm start`.

## Explore the site

| Route | Contents |
| --- | --- |
| `/` | Scroll through the Modus mark, try chat controls, print a sample and explore how the extension works. |
| `/docs` | Install, try the settings panel, export chats and update the extension. |
| `/privacy` | Read how the extension handles data, storage and release checks. |
| `/OG` | Browse the archived ChatGPT++ 3.5.0 homepage, with its own [guide](src/app/OG/docs/page.tsx) and privacy page. |

## Design and development

The Next.js App Router serves the pages. The studio in `src/components/studio` draws the filament field with Canvas and builds the tile from Three.js geometry. GSAP links the camera and layered graphics to scrolling. A vector mark covers browsers without WebGL. The pause control and system motion preference both provide a shorter path through the site.

The new product scenes use HTML, CSS, SVG and procedural graphics. The old popup image belongs to the archived guide. The homepage uses self-hosted fonts. Keep the sample settings and guide aligned with the extension before publishing.

## Deployment

The existing Netlify project builds the website repository’s `main` branch with `npm run build` and publishes `.next`. Pushing to that branch can trigger a production deployment. The download links point to the [latest public release](https://github.com/aryan-astra/Modus/releases/latest).

## License

[MIT](https://opensource.org/licenses/MIT).
