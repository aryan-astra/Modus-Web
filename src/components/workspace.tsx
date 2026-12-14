"use client";
import { useState, useRef, useEffect } from "react";
import {
  Archive,
  ArrowDownToLine,
  ArrowRight,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  Compass,
  Images,
  Library,
  Minus,
  Pencil,
  Plug,
  Plus,
  SquarePen,
  Trash2,
  Undo2,
} from "lucide-react";
import { useSequence } from "./use-sequence";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const chapters = [
  [
    "Inspect a reply",
    "See which model answered, how much context you’ve used and when limits reset. Modus can warn you at 90% if ChatGPT reports the window size.",
  ],
  [
    "Tidy the sidebar",
    "Fit your tools into one row. Group chats by date, then rename a conversation right from its title.",
  ],
  [
    "Select in bulk",
    "Check the conversations you want to keep or clear. Export, archive or delete the selection in one pass.",
  ],
  [
    "Lighten long chats",
    "Your browser can skip drawing messages offscreen. Scroll back up and the earlier replies come into view.",
  ],
];
const shortNames = ["Activity", "Sidebar", "Selection", "History"];
const examples = [
  "First Light",
  "Weekend itinerary",
  "Studio notes",
  "Half marathon plan",
  "Poster sketches",
  "Coffee tasting",
];
const icons = [Images, Library, Plug, Compass];

function Meter() {
  const [warning, setWarning] = useState(false);
  return (
    <div className="meter">
      <b>
        <ChartNoAxesColumn size={18} /> Chat activity
      </b>
      <div>
        Response model <strong>GPT-6</strong>
      </div>
      <div>
        <i />
        Context usage <strong>32%</strong>
      </div>
      <small>40,960 of 128,000 tokens</small>
      <div>
        Usage resets <strong>4:30 PM</strong>
      </div>
      <button
        role="switch"
        aria-checked={warning}
        onClick={() => setWarning(!warning)}
      >
        Warn at 90% <span />
      </button>
    </div>
  );
}

export function Workspace() {
  const [chapter, choose] = useState(0);
  const [compact, toggle] = useState(true);
  const [hidden, fold] = useState(false);
  const [title, rename] = useState(examples[0]);
  const [selected, select] = useState([0, 2]);
  const [result, done] = useState("");
  const [editing, edit] = useState(false);
  const [activity, expand] = useState(true);
  const ref = useRef<HTMLElement>(null);
  const rail = useSequence(chapters.length, (i) => {
    switchTo(i);
    if (i === 1) toggle(false);
    else toggle(true);
  });
  useEffect(() => {
    if (chapter !== 1 || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = window.setTimeout(() => toggle(true), 1250);
    return () => clearTimeout(timer);
  }, [chapter]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const area = ref.current!;
    const ctx = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        if (document.documentElement.hasAttribute("data-quiet")) return;
        gsap.from(".desk", {
          rotationY: -30,
          rotationX: 12,
          z: -330,
          y: 100,
          ease: "power2.out",
          scrollTrigger: {
            trigger: area.parentElement!,
            start: "top 92%",
            end: "top 16%",
            scrub: 1.05,
          },
        });
      });
    }, area);
    return () => ctx.revert();
  }, []);
  function switchTo(i: number) {
    choose(i);
    expand(true);
    edit(false);
    done("");
    fold(false);
  }
  const batch = chapter === 2;
  const sidebar = chapter === 1 || batch;
  return (
    <div ref={rail} className="journey work-rail" id="features">
      <section
        className="workspace"
        ref={ref}
        data-scene={chapter}
        aria-label="Interactive sample conversations"
      >
        <div className="chapter">
          <h2>
            Inside <em>Modus.</em>
          </h2>
          <div className="mobile-story">
            <div role="group" aria-label="Feature">
              {shortNames.map((n, i) => (
                <button
                  key={n}
                  aria-pressed={chapter === i}
                  onClick={() => switchTo(i)}
                >
                  {n}
                </button>
              ))}
            </div>
            <p key={chapter}>{chapters[chapter][1]}</p>
          </div>
          {chapters.map(([name, copy], i) => (
            <div className="feature" data-on={chapter === i} key={name}>
              <button
                aria-expanded={chapter === i}
                aria-controls={"feature-" + i}
                onClick={() => switchTo(i)}
              >
                {name}
                {chapter === i ? <Minus /> : <Plus />}
              </button>
              <div id={"feature-" + i} aria-hidden={chapter !== i}>
                <p>{copy}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="theatre">
          <div className="desk" data-side={sidebar}>
            <aside>
              <strong>ChatGPT</strong>
              <span>
                <SquarePen size={15} />
                New chat
              </span>
              <div className="tools" data-compact={compact || chapter !== 1}>
                {icons.map((Icon, i) => (
                  <span key={i} style={{ "--tool": i } as React.CSSProperties}>
                    <Icon size={17} />
                    <b>{["Images", "Library", "Apps", "Explore"][i]}</b>
                  </span>
                ))}
              </div>
              {chapter === 1 && (
                <button className="compact" onClick={() => toggle(!compact)}>
                  {compact ? "Expand tools" : "Compact tools"}
                  <ArrowRight size={13} />
                </button>
              )}
              {["Today", "Previous 7 days"].map((group, g) => (
                <div key={g}>
                  {chapter === 1 && g === 0 ? (
                    <button
                      className="group"
                      aria-expanded={!hidden}
                      onClick={() => fold(!hidden)}
                    >
                      <ChevronDown size={13} />
                      {group}
                    </button>
                  ) : (
                    <small>{group}</small>
                  )}
                  {!(g === 0 && hidden) &&
                    examples.map(
                      (name, i) =>
                        Math.floor(i / 3) === g &&
                        (!result || !selected.includes(i)) &&
                        (batch ? (
                          <label key={name}>
                            <input
                              type="checkbox"
                              disabled={!!result}
                              checked={selected.includes(i)}
                              onChange={() =>
                                select(
                                  selected.includes(i)
                                    ? selected.filter((x) => x !== i)
                                    : [...selected, i],
                                )
                              }
                            />
                            {i === 0 ? title : name}
                          </label>
                        ) : (
                          <span key={name}>{i === 0 ? title : name}</span>
                        )),
                    )}
                </div>
              ))}
            </aside>
            <div className="thread">
              <div className="bar">
                {editing ? (
                  <input
                    aria-label="Chat title"
                    defaultValue={title}
                    autoFocus
                    maxLength={24}
                    onFocus={(e) => e.target.select()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                      if (e.key === "Escape") {
                        e.currentTarget.value = title;
                        edit(false);
                      }
                    }}
                    onBlur={(e) => {
                      rename(e.target.value.trim() || title);
                      edit(false);
                    }}
                  />
                ) : (
                  <button
                    aria-label="Rename sample conversation"
                    onClick={() => edit(true)}
                  >
                    {title}
                    <Pencil size={14} />
                  </button>
                )}
                {!sidebar && (
                  <button
                    aria-expanded={chapter === 0 && activity}
                    onClick={() => {
                      if (chapter !== 0) switchTo(0);
                      else expand(!activity);
                    }}
                  >
                    <ChartNoAxesColumn size={16} /> Activity
                    <ChevronDown size={13} />
                  </button>
                )}
              </div>
              <div className="turns" key={chapter}>
                <div className="transcript">
                  <p>
                    Write a launch line for First Light, a sunrise running club.
                  </p>
                  <strong>First Light</strong>
                  <p>Catch the city before it wakes.</p>
                  <p>Make it a little more playful.</p>
                  <strong>Beat the alarm.</strong>
                  <p>
                    Meet us by the river at 5:30. Bring a friend. We’ll bring
                    the coffee.
                  </p>
                  {chapter === 3 && (
                    <>
                      <p>And a line for the poster?</p>
                      <strong>Run first. Brunch next.</strong>
                      <p>Saturday at the east gate. All paces welcome.</p>
                    </>
                  )}
                </div>
              </div>
              {chapter === 0 && activity && <Meter />}
            </div>
            {batch && (
              <div className="bulk" aria-live="polite">
                {result ? (
                  <>
                    <span>
                      <Check size={15} />
                      {selected.length} {result}
                    </span>
                    <button onClick={() => done("")}>
                      <Undo2 />
                      Undo
                    </button>
                  </>
                ) : (
                  <>
                    <b>{selected.length} selected</b>
                    {selected.length > 0 && (
                      <>
                        <a href="#exports">
                          <ArrowDownToLine />
                          Export
                        </a>
                        <button onClick={() => done("archived")}>
                          <Archive />
                          Archive
                        </button>
                        <button onClick={() => done("deleted")}>
                          <Trash2 />
                          Delete
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
