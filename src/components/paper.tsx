"use client";
import { TourPointer } from "./tour-pointer";
import { useSequence } from "./use-sequence";
import { useState } from "react";
import { ArrowUpRight, Check, Printer } from "lucide-react";
import { Mark } from "./brand";

const formats = ["Digest", "Folio", "Blueprint"];
const turns = [
  "Write a launch line for First Light, a sunrise running club.",
  "Catch the city before it wakes.",
  "Make it a little more playful.",
  "Beat the alarm. Meet us by the river at 5:30. Bring a friend. We’ll bring the coffee.",
  "And a line for the poster?",
  "Run first. Brunch next. Saturday at the east gate. All paces welcome.",
];

function Page({ format }: { format: string }) {
  return (
    <>
      <div className="imprint">
        <Mark size={16} /> Modus
      </div>
      <h3>First Light</h3>
      <div className="dateline">Dec 14, 2026　 6 messages　 Model: GPT-6</div>
      {turns.map((text, i) => (
        <div className="row" key={i}>
          <b>
            {format === "Blueprint" && <span>0{i + 1} </span>}
            {i % 2 ? "ChatGPT" : "You"}
          </b>
          <div>{text}</div>
        </div>
      ))}
    </>
  );
}

const files = ["PDF", "Markdown", "Text", "JSON", "Context"];
const messages = turns.map((text, i) => ({
  role: i % 2 ? "assistant" : "user",
  text,
}));
const previews = [
  "",
  "# First Light\n\nModel: GPT-6\nExported: 2026-12-14\nSource: Modus\nMessages: 6\n\n" +
    messages
      .map((m) => "## " + m.role.toUpperCase() + "\n\n" + m.text)
      .join("\n\n"),
  "FIRST LIGHT\n\nModel:    GPT-6\nExported: 2026-12-14\nSource:   Modus\n\n" +
    messages
      .map((m) => "[" + m.role.toUpperCase() + "]\n" + m.text)
      .join("\n\n"),
  JSON.stringify(
    {
      format: "chatgpt-enhanced-export",
      version: 1,
      exportedAt: "2026-12-14T08:00:00Z",
      conversations: [{ title: "First Light", model: "GPT-6", messages }],
    },
    null,
    2,
  ),
  "You are receiving a conversation context from ChatGPT Enhanced. This export contains 6 messages:\n\n" +
    messages
      .map((m) => (m.role === "user" ? "User: " : "Assistant: ") + m.text)
      .join("\n\n") +
    '\n\n---\nEnd of conversation "First Light". Model: GPT-6',
];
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
        onKeyDownCapture={stop}
      >
        <TourPointer
          target={tour[beat]?.[0]}
          label={tour[beat]?.[1]}
          onLand={() => choose(beat)}
        />
        <div className="sheets" data-mono={mono} data-code={file !== 0}>
          {file !== 0 && (
            <pre
              key={file}
              className="file-preview"
              tabIndex={0}
              aria-label={files[file] + " sample"}
            >
              {previews[file]}
            </pre>
          )}
          {formats.map((format, i) => (
            <article
              className="sheet"
              key={format}
              data-style={format}
              data-place={(i - chosen + 3) % 3}
              aria-hidden={file !== 0 || i !== chosen}
              aria-label={format + " sample"}
            >
              <Page format={format} />
            </article>
          ))}
        </div>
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
                download={
                  "First Light." + ["", "md", "txt", "json", "txt"][file]
                }
              >
                Save sample
              </a>
            )}
            <a className="guide" href="/docs#export">
              Export guide
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
