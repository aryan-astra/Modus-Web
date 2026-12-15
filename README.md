<div align="center">

<h1>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/modus-readme-banner.webp">
    <img src="assets/modus-readme-banner.gif" width="900" alt="Modus Web">
  </picture>
</h1>

<p><strong>Modus Web · Try the ChatGPT extension before you install it.</strong></p>

<p>
  <a href="https://github.com/aryan-astra/Modus/releases/latest"><img alt="Latest Modus extension release" src="https://img.shields.io/github/v/release/aryan-astra/Modus?style=flat-square&amp;label=extension&amp;color=5163a8"></a>
  <a href="https://github.com/aryan-astra/Modus-Web/commits/main"><img alt="Last website commit" src="https://img.shields.io/github/last-commit/aryan-astra/Modus-Web?style=flat-square&amp;label=last%20commit&amp;color=416b61"></a>
  <a href="https://github.com/aryan-astra/Modus-Web/stargazers"><img alt="Modus Web stars" src="https://img.shields.io/github/stars/aryan-astra/Modus-Web?style=flat-square&amp;label=stars&amp;color=96703c"></a>
  <a href="#license"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-606670?style=flat-square"></a>
</p>

<p><a href="https://github.com/aryan-astra/Modus"><strong>Modus extension</strong></a> · <a href="#run-locally">Run locally</a> · <a href="#explore-the-site">Explore the site</a> · <a href="#deployment">Deployment</a></p>

</div>

Scroll through the assembly of the Modus logo, inspect a reply, then print a sample conversation in **Digest**, **Folio**, or **Blueprint**. The demos use fictional chats and reset when you reload the page. You can try them without signing in to ChatGPT.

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

The Next.js App Router serves the pages. The [studio](src/components/studio) projects the HTML directory onto the white center of a Three.js tile. GSAP links the camera and guided pointer to scrolling. The pointer only changes sample data. Visitors can also choose a demo directly. Browsers without WebGL show a vector logo, and the system’s reduced motion setting skips the long scroll sequences.

The header reads [`/api/release`](src/app/api/release/route.ts) on load, when the tab becomes visible and every five minutes while visible. The route caches the latest stable release and GitHub star count for four minutes. If no version is available, the header still links to Releases.

The new product scenes use HTML, CSS, SVG and procedural graphics. The old popup image belongs to the archived guide. The homepage uses self-hosted fonts. Keep the sample settings and guide aligned with the extension before publishing.

## Deployment

Set `SITE_URL` to the public origin, including `https://`, before building for a custom domain. The site uses it to create absolute links to the [First Boot preview](public/modus-social.png) for Open Graph and X. Without an override, the build uses Cloudflare Pages’ `CF_PAGES_URL`, Netlify’s `URL` on Netlify, or `http://localhost:3000` locally.

The existing Netlify project builds the website repository’s `main` branch with `npm run build` and publishes `.next`. Pushing to that branch can trigger a production deployment. The download links point to the [latest public release](https://github.com/aryan-astra/Modus/releases/latest).

## License

[MIT](https://opensource.org/licenses/MIT).
