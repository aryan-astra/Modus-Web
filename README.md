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

<p><a href="https://meetmodus.pages.dev"><strong>Take the tour</strong></a> · <a href="https://github.com/aryan-astra/Modus">Modus extension</a> · <a href="#run-locally">Run locally</a> · <a href="#explore-the-site">Explore the site</a> · <a href="#deployment">Deployment</a></p>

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
| `/` | Explore chat features, try the PDF layouts and install Modus for Firefox or Microsoft Edge. |
| `/docs` | Install, try the settings panel, export chats and update the extension. |
| `/privacy` | Read how the extension handles messages, local copies, removal and release checks. |
| `/terms` | Review account actions, export limitations, updates and the extension license. |
| `/og` | Browse the archived ChatGPT++ 3.5.0 homepage, with its own [guide](src/app/og/docs/page.tsx) and privacy page. |

## Design and development

The Next.js App Router serves the pages. The [studio](src/components/studio) projects the HTML directory onto the white center of a Three.js tile. GSAP links the camera to scrolling. Browsers without WebGL show a vector logo, and the system’s reduced motion setting skips the long scroll sequences.

In **Inside Modus**, choose the little black cat or the duck. Move the pointer or tap to lead it around, drag the yarn to throw it, or press Escape to return the toy. Sound is off by default. The animation pauses offscreen and respects reduced motion. The [browser implementation](src/components/cat) uses original Canvas 2D drawings and motion inspired by [Cat Cursor](https://github.com/brocketdesign/cat-cursor).

The site reads [`/api/release`](src/app/api/release/route.ts) on load, when the tab becomes visible and every five minutes while visible. The route reports the latest stable version, GitHub stars and ZIP downloads across releases. The header still links to Releases if GitHub is unavailable.

The banner after the 3D intro and the installation guide link to each store once its [public listing](src/lib/stores.ts) matches Modus. While both are pending, the counter shows GitHub downloads. Estimated reach adds available Firefox average daily users and Edge active installs to those downloads. The sources overlap and include repeat downloads. No individual installations are tracked. The Edge storefront endpoint can change independently of the publishing API.

Run `node --test tests/stores.test.mjs` with Node 24 or later to check listing availability and count aggregation.

The new product scenes use HTML, CSS, SVG and procedural graphics. The old popup image belongs to the archived guide. The homepage uses self-hosted fonts. Keep the sample settings and guide aligned with the extension before publishing.

## Deployment

Cloudflare Pages builds `main` from this repository with `npm run build:pages` and publishes `out` at [meetmodus.pages.dev](https://meetmodus.pages.dev). The [Pages Functions](functions/api) serve live release and supporter counts alongside the static pages. Local development uses the same handlers through Next.js.

The old `themodus.netlify.app` address [redirects](netlify.toml) to the same path on Cloudflare. For a custom domain, set `SITE_URL` to its public origin before building. The site uses it to create absolute Open Graph and X links to the [First Boot preview](public/modus-social.png).

## Support Modus

[Sponsor on GitHub](https://github.com/sponsors/aryan-astra) · [🌸 Buy me a blossom](https://buymeacoffee.com/ryanlovescaffeine)

## License

[MIT](https://opensource.org/licenses/MIT).
