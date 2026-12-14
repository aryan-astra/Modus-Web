"use client";
import { sampleModel as model } from "./brand";
import { samples } from "./paper-samples";
import { TourPointer } from "./tour-pointer";
import { useSequence } from "./use-sequence";
import { Fragment, useState, type PointerEvent } from "react";
import { Check, Printer } from "lucide-react";

const formats = ["Digest", "Folio", "Blueprint"] as const;
type PdfLayout = (typeof formats)[number];
const title = "First Light";
const date = "2026-12-14";
const printDate = "Dec 14, 2026";
const turns = [
  "Write a launch line for First Light, a sunrise running club.",
  "Catch the city before it wakes.",
  "Make it a little more playful.",
  "Beat the alarm. Meet us by the river at 5:30. Bring a friend. We’ll bring the coffee.",
  "And a line for the poster?",
  "Run first. Brunch next. Saturday at the east gate. All paces welcome.",
];

function Page({ layout }: { layout: PdfLayout }) {
  const { title, turns } = samples[layout];
  return (
    <div className="paper-document">
      <div className="paper-doc-header">
        <div className="paper-imprint">
          <svg aria-hidden="true" viewBox="0 0 128 128">
            <rect x="7" y="7" width="114" height="114" rx="17" fill="#151515" />
            <path
              fill="white"
              d="M26 26h31v22H46v32h11v22H26zM102 26H71v22h11v32H71v22h31zM58 49h12v30H58z"
            />
          </svg>
          Modus
        </div>
        <h3>{title}</h3>
        <div className="paper-meta">
          <span>{printDate}</span>
          <span>{turns.length} messages</span>
          <span>Model: {model}</span>
        </div>
      </div>
      {turns.map((message, index) => (
        <div className="paper-turn" data-prompt={index % 2 === 0} key={index}>
          <div className="paper-speaker">
            {layout === "Blueprint" && (
              <b>{String(index + 1).padStart(2, "0")}</b>
            )}
            {index % 2 ? "ChatGPT" : "You"}
          </div>
          <div className="paper-copy" dir="auto">
            {message}
          </div>
        </div>
      ))}
    </div>
  );
}

function moveMagnifier(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;

  const sheet = event.currentTarget;
  const bounds = sheet.getBoundingClientRect();
  sheet.style.setProperty("--focus-x", `${event.clientX - bounds.left}px`);
  sheet.style.setProperty("--focus-y", `${event.clientY - bounds.top}px`);
  sheet.dataset.magnifying = "true";
}

function closeMagnifier(event: PointerEvent<HTMLElement>) {
  delete event.currentTarget.dataset.magnifying;
}

const files = ["PDF", "Markdown", "Text", "JSON", "Context"];
const messages = turns.map((text, i) => ({
  role: i % 2 ? "assistant" : "user",
  text,
}));
const previews = [
  "",
  `# ${title}\n\nModel: ${model}\nExported: ${date}\nSource: Modus\nMessages: ${messages.length}\n\n` +
    messages
      .map((m) => "## " + m.role.toUpperCase() + "\n\n" + m.text)
      .join("\n\n"),
  `${title.toUpperCase()}\n\nModel:    ${model}\nExported: ${date}\nSource:   Modus\n\n${"-".repeat(72)}\n\n` +
    messages
      .map((m) => "[" + m.role.toUpperCase() + "]\n" + m.text)
      .join("\n\n"),
  JSON.stringify(
    {
      format: "chatgpt-enhanced-export",
      version: 1,
      exportedAt: `${date}T08:00:00.000Z`,
      conversations: [
        { title, model, messageCount: messages.length, messages },
      ],
    },
    null,
    2,
  ),
  `You are receiving a conversation context from Modus. This export contains ${messages.length} messages:\n\n` +
    messages
      .map((m) => (m.role === "user" ? "User: " : "Assistant: ") + m.text)
      .join("\n\n") +
    `\n\n---\nEnd of conversation "${title}". Model: ${model}`,
];

function previewLine(file: number, line: string, index: number) {
  if (file === 3) {
    const property = line.match(/^(\s*)("[^"]+")(: )(.*)$/);
    if (!property) return line;
    const [, indent, key, separator, value] = property;
    return (
      <>
        {indent}
        <span className="preview-key">{key}</span>
        {separator}
        <span className="preview-value">{value}</span>
      </>
    );
  }
  if (index === 0) return <span className="preview-title">{line}</span>;
  const speaker = file === 4 && line.match(/^(User:|Assistant:)(.*)$/);
  if (speaker) {
    return (
      <>
        <span className="preview-key">{speaker[1]}</span>
        {speaker[2]}
      </>
    );
  }
  if (line.startsWith("## ") || line.startsWith("[")) {
    return <span className="preview-key">{line}</span>;
  }
  if (line.startsWith("---"))
    return <span className="preview-rule">{line}</span>;
  return line;
}

function FilePreview({ file }: { file: number }) {
  const lines = previews[file].split("\n");
  return (
    <figure
      className="file-preview"
      data-format={files[file]}
      aria-label={`${files[file]} sample`}
    >
      <pre>
        {lines.map((line, index) => (
          <Fragment key={index}>
            {previewLine(file, line, index)}
            {index < lines.length - 1 && "\n"}
          </Fragment>
        ))}
      </pre>
    </figure>
  );
}

const tour = [
  [".choices button:first-child", "Start with Digest"],
  [".choices button:nth-child(2)", "Switch to Folio"],
  [".choices button:last-child", "Number turns in Blueprint"],
  [".tint i", "Print in black and white"],
  [".file-types button:nth-child(2)", "Keep Markdown headings"],
  [".file-types button:nth-child(3)", "Save as plain text"],
  [".file-types button:nth-child(4)", "Read structured messages"],
  [".file-types button:nth-child(5)", "Carry context into another chat"],
] as const;
export function Papers() {
  const [chosen, set] = useState(0);
  const [mono, tint] = useState(false);
  const [file, format] = useState(0);
  const [beat, guide] = useState(-1);
  const rail = useSequence(tour.length, (i) => {
    guide(i);
    if (i < 0) {
      set(0);
      tint(false);
    }
    if (i < 4) format(0);
    if (i === 3) set(2);
  });
  function choose(i: number) {
    if (i < 3) set(i);
    tint(i === 3);
    format(Math.max(0, i - 3));
  }
  const stop = () => guide(-1);
  return (
    <div className="journey paper-rail" id="exports" ref={rail}>
      <section
        className="papers"
        data-choice={chosen}
        onClickCapture={stop}
        onFocusCapture={stop}
      >
        <TourPointer
          target={tour[beat]?.[0]}
          label={tour[beat]?.[1]}
          onLand={() => {
            if (beat >= 0) choose(beat);
          }}
        />
        {file === 0 ? (
          <div className="sheets" data-mono={mono}>
            {formats.map((layout, i) => (
              <article
                className="sheet"
                key={layout}
                data-style={layout}
                data-place={(i - chosen + 3) % 3}
                aria-hidden={i !== chosen}
                aria-label={layout + " sample"}
                onPointerEnter={i === chosen ? moveMagnifier : undefined}
                onPointerMove={i === chosen ? moveMagnifier : undefined}
                onPointerLeave={closeMagnifier}
                onPointerCancel={closeMagnifier}
              >
                <Page layout={layout} />
                {i === chosen && (
                  <div className="paper-magnifier" aria-hidden="true">
                    <div className="paper-lens">
                      <Page layout={layout} />
                    </div>
                    <div className="paper-lens-rim" />
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <FilePreview key={file} file={file} />
        )}
        <div className="paper-info">
          <h2>
            From chat <br />
            to <em>page.</em>
          </h2>
          <div className="file-types" role="group" aria-label="Export format">
            {files.map((name, i) => (
              <button
                key={name}
                aria-pressed={file === i}
                onClick={() => format(i)}
              >
                {name}
              </button>
            ))}
          </div>
          {file === 0 ? (
            <>
              <div
                className="choices"
                role="group"
                aria-label="Sample PDF layout"
              >
                {formats.map((format, i) => (
                  <button
                    key={format}
                    aria-pressed={chosen === i}
                    onClick={() => set(i)}
                  >
                    {format}
                  </button>
                ))}
              </div>
              <button
                className="tint"
                role="checkbox"
                aria-checked={mono}
                onClick={() => tint(!mono)}
              >
                <i>{mono && <Check size={14} />}</i>Black and white
              </button>
            </>
          ) : (
            <p>
              {
                [
                  "",
                  "Headings keep each speaker’s turn separate in a Markdown editor.",
                  "A simple transcript you can open in any text editor.",
                  "Message roles and text, ready for another app to read.",
                  "Bring a single conversation into another chat with a context package.",
                ][file]
              }
            </p>
          )}
          <div className="paper-actions">
            {file === 0 ? (
              <button className="pill" onClick={() => window.print()}>
                <Printer size={17} />
                Print sample
              </button>
            ) : (
              <a
                className="pill"
                href={
                  "data:text/plain;charset=utf-8," +
                  encodeURIComponent(previews[file])
                }
                download={title + "." + ["", "md", "txt", "json", "txt"][file]}
              >
                Save sample
              </a>
            )}
            <a className="guide" href="/docs#export">
              Export guide
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
