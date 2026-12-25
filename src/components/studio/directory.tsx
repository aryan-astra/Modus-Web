import { useId, useState } from "react";
import { cells } from "../bloom-mark";
import { repo, download } from "../brand";
import { CoffeeLink } from "../coffee-link";
import { Release, UserCount } from "../header";

// One extra scanline above the screen makes the downward roll seamless.
const raster = Array.from({ length: 16 }, (_, i) => `M15 ${11 + i * 1.25}h25`).join("");

function Terminal() {
  const id = useId();
  return (
    <svg
      className="terminal"
      viewBox="0 0 72 60"
      shapeRendering="crispEdges"
      fill="#161616"
      aria-hidden="true"
    >
      <path d="M7 5h3V3h38v2h4v2h3v28h-3v3h-6v2h9v10H7v-2H5v-8h8v-2H7z" />
      <path fill="#cac9bf" d="M9 5h37v31H9zM7 41h45v7H7z" />
      <path fill="#ffffef" d="M9 5h37v2H11v28H9zM7 41h45v2H7z" />
      <path
        fill="#777770"
        d="M47 6h3v2h3v26h-3v2h-3zM15 37h29v3H15zM49 42h4v6h-4z"
      />
      <path d="M13 9h29v22H13zM31 44h13v2H31zM36 33h5v1h-5z" />
      <path fill="#393c4a" d="M15 11h25v18H15z" />
      <defs>
        <radialGradient id={`${id}-glass`} r="67%">
          <stop stopColor="#215f93" />
          <stop offset=".72" stopColor="#10346b" />
          <stop offset="1" stopColor="#060e21" />
        </radialGradient>
        <linearGradient id={`${id}-beam`} x2="0" y2="1">
          <stop stopColor="#71cbff" stopOpacity="0" />
          <stop offset=".74" stopColor="#71cbff" stopOpacity=".34" />
          <stop offset=".82" stopColor="#d3faff" stopOpacity=".65" />
          <stop offset="1" stopColor="#71cbff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-screen`}>
          <rect x="15" y="12" width="25" height="17" rx="2" />
        </clipPath>
      </defs>
      <rect x="15" y="12" width="25" height="17" rx="2" fill={`url(#${id}-glass)`} />
      <path
        fill="#fafaff"
        d="M20 13h6v4h-2v6h2v4h-6zM35 13h-6v4h2v6h-2v4h6zM27 17h1v6h-1z"
      />
      <g className="crt-bloom" fill="#448bff">
        {cells.map(({ x, y, order }) => (
          <rect
            key={x + y * 8}
            x={19.5 + x * 2}
            y={13 + y * 1.75}
            width="1.85"
            height="1.6"
            style={{ animationDelay: `${order * 0.12}s` }}
          />
        ))}
      </g>
      <g clipPath={`url(#${id}-screen)`} shapeRendering="geometricPrecision">
        <path className="crt-raster" d={raster} stroke="#02091c" strokeWidth=".55" opacity=".51" />
        <path className="crt-static" stroke="#a2ecff" strokeWidth=".32" opacity=".38"
          d="M15 13h8m9 0h4M22 15h17M15 19h4m1 0h8M33 20h7M16 23h5m4 0h12M28 27h11" />
        <rect className="crt-sweep" x="15" y="6" width="25" height="6" fill={`url(#${id}-beam)`} />
      </g>
      <path fill="#21ad44" d="M12 44h3v2h-3z" />
      <path d="M5 51h42v2h3v5H1v-5h4zM55 43h7v2h2v6h3v2h2v5H57v-5h2v-2h3v-6h-7z" />
      <path fill="#c5c4b9" d="M6 52h40v2h2v2H3v-2h3zM60 53h6v2h1v2h-8v-2h1z" />
      <path fill="#686864" d="M7 53h36v1H7zM16 55h19v1H16zM62 53h1v2h-1z" />
      <path
        fill="#0000ee"
        d="M61 8h2v4h3v2h-3v4h-2v-4h-3v-2h3zM65 22h2v2h-2zM1 27h3v3H1z"
      />
    </svg>
  );
}
const entries = [
  [
    "Feature tour",
    "#features",
    "Inspect a reply, tidy the sidebar and select chats.",
  ],
  ["Export samples", "#exports", "Try three layouts for your conversations."],
  ["Installation", "/docs", "Set up the extension in your browser."],
  ["Source code", repo, "Browse the project on GitHub."],
];
type Props = { downloads: number | null };

function DirectoryPage({ downloads, source }: Props & { source: boolean }) {
  return (
    <div className="rendered" inert={source}>
      <div className="index-head">
        <Terminal />
        <div>
          <h1 id={source ? undefined : "title"}>Modus</h1>
          <p>A browser extension for ChatGPT</p>
        </div>
      </div>
      <hr />
      <div className="index-strip">
        <span>
          Latest version: <Release />
        </span>
        <UserCount downloads={downloads} />
        <span>
          <a href={download}>Download</a> &nbsp;|&nbsp;{" "}
          <a href="/privacy">Privacy</a>
        </span>
      </div>
      <hr />
      <h2>Contents</h2>
      <ul>
        {entries.map(([name, link, description]) => (
          <li key={link}>
            <a href={link}>
              <b>{name}</b> <span>&mdash; {description}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SourceLink({ href, name }: { href: string; name: string }) {
  return (
    <a className="source-link" href={href} aria-label={name}>
      {"<a "}<i>href</i>=<q>{href}</q>{">"}<b>{name}</b>{"</a>"}
    </a>
  );
}

// A readable view of the directory markup, without framework hydration data.
function Blueprint({ downloads }: Props) {
  return (
    <div className="blueprint">
      <div>{"<!doctype html>"}</div>
      <div>{'<html lang="en">'}</div>
      <div>{"<body>"}</div>
      <div className="indent source-title">
        {"<h1 "}<i>id</i>=<q>title</q>{">"}<h1 id="title">Modus</h1>{"</h1>"}
      </div>
      <div className="indent">
        {"<p>"}<b>A browser extension for ChatGPT</b>{"</p>"}
      </div>
      <div className="indent">
        {"<span>"}<Release />{"</span>"}
        {downloads !== null && <>{" <span>"}<UserCount downloads={downloads} />{"</span>"}</>}
      </div>
      <div className="indent"><SourceLink href={download} name="Download" /></div>
      <div className="indent"><SourceLink href="/privacy" name="Privacy" /></div>
      <div className="indent">{"<h2>"}<b>Contents</b>{"</h2>"}</div>
      <div className="indent">{"<ul>"}</div>
      {entries.map(([name, link]) => (
        <div key={link} className="entry">
          {"<li>"}<SourceLink href={link} name={name} />{"</li>"}
        </div>
      ))}
      <div className="indent">{"</ul>"}</div>
      <div>{"</body>"}</div>
      <div>{"</html>"}</div>
    </div>
  );
}

export function Directory({ downloads }: Props) {
  const [source, setSource] = useState(false);
  return (
    <div className="directory" data-source={source}>
      <div className="index-page">
        <div className="index-sheet">
          <DirectoryPage downloads={downloads} source={source} />
          {source && <Blueprint downloads={downloads} />}
        </div>
        <hr />
        <div className="index-bottom">
          <a className="tour-link" href="#features">
            <svg width="16" height="20" viewBox="0 0 8 10" fill="currentColor"
              shapeRendering="crispEdges" aria-hidden="true">
              <path d="M3 0h2v6h1V5h1V4h1v3H7v1H6v1H5v1H3V9H2V8H1V7H0V4h1v1h1v1h1z" />
            </svg>
            <span>Scroll down for the tour</span>
          </a>
          <div className="stamps">
            <button
              type="button"
              aria-label="HTML blueprint"
              aria-pressed={source}
              title={source ? "Return to the page" : "View HTML blueprint"}
              onClick={() => setSource(!source)}
            >
              <b aria-hidden="true">&lt;/&gt;</b> HTML
            </button>
            <a href={repo} aria-label="Modus open source repository">
              <b aria-hidden="true">★</b> OPEN
              <br />
              SOURCE
            </a>
            <CoffeeLink retro />
          </div>
        </div>
      </div>
    </div>
  );
}
