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
| `/privacy` | Read how the extension handles messages, local copies, removal and release checks. |
| `/terms` | Review account actions, export limitations, updates and the extension license. |
| `/og` | Browse the archived ChatGPT++ 3.5.0 homepage, with its own [guide](src/app/og/docs/page.tsx) and privacy page. |

## Design and development

The Next.js App Router serves the pages. The studio in `src/components/studio` projects the HTML directory onto the white center of a Three.js tile and animates the code in the footer. GSAP links the camera and guided pointer to scrolling. The pointer only changes sample data. It never dispatches browser clicks. Visitors can also choose a demo directly. A vector mark covers browsers without WebGL. The system’s reduced motion setting skips the long scroll sequences.

The header reads `/api/release` on load, when the tab becomes visible and every five minutes while visible. The route caches GitHub’s latest stable release for four minutes. If no version is available, the header still links to Releases.

The new product scenes use HTML, CSS, SVG and procedural graphics. The old popup image belongs to the archived guide. The homepage uses self-hosted fonts. Keep the sample settings and guide aligned with the extension before publishing.

## Deployment

The existing Netlify project builds the website repository’s `main` branch with `npm run build` and publishes `.next`. Pushing to that branch can trigger a production deployment. The download links point to the [latest public release](https://github.com/aryan-astra/Modus/releases/latest).

## License

[MIT](https://opensource.org/licenses/MIT).
