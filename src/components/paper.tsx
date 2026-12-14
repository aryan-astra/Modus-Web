"use client";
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

export function Papers() {
  const [chosen, set] = useState(0);
  const rail = useSequence(formats.length, set);
  const [mono, tint] = useState(false);
  return (
    <div className="journey paper-rail" id="exports" ref={rail}>
      <section className="papers" data-choice={chosen}>
        <div className="sheets" data-mono={mono}>
          {formats.map((format, i) => (
            <article
              className="sheet"
              key={format}
              data-style={format}
              data-place={(i - chosen + 3) % 3}
              aria-hidden={i !== chosen}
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
          <p>
            Choose a layout for your PDF, or save the chat as Markdown, plain
            text, JSON or a context package.
          </p>
          <div className="choices" role="group" aria-label="Sample PDF layout">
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
          <div className="paper-actions">
            <button className="pill" onClick={() => window.print()}>
              <Printer size={17} />
              Print sample
            </button>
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
