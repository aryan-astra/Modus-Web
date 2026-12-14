"use client";
import { useState, useRef, useEffect } from "react";
import {
  Archive,
  ArrowDownToLine,
  ArrowRight,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  CircleDashed,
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
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const chapters = [
  [
    "Inspect a reply",
    "Open Activity to see which model answered. Check reported tokens, limits and reset times. Turn on a warning at 90% when ChatGPT reports the context size.",
  ],
  [
    "Tidy the sidebar",
    "Collapse your tools into one row and group chats by date. Use the pencil to rename a conversation right from the header.",
  ],
  [
    "Select in bulk",
    "Pick several chats to export, archive or delete together. Try it here with the sample conversations.",
  ],
  [
    "Lighten long chats",
    "Modus lets the browser defer work on older turns outside the viewport. Scroll back and the messages are still there.",
  ],
];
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
            trigger: area,
            start: "top 92%",
            end: "top 8%",
            scrub: 0.45,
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
    <section className="workspace" id="features" ref={ref}>
      <div className="chapter">
        <h2>
          Inside <em>Modus.</em>
        </h2>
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
            <div className="tools" data-compact={compact}>
              {icons.map((Icon, i) => (
                <span key={i}>
                  <Icon size={17} />
                  {!compact && ["Images", "Library", "Apps", "Explore"][i]}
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
              {chapter === 3 && (
                <>
                  <small>
                    <CircleDashed size={15} /> Scroll through earlier replies
                  </small>
                  <div className="ghosts" aria-hidden="true">
                    {[1, 2, 3].map((i) => (
                      <div key={i} />
                    ))}
                  </div>
                </>
              )}
              <p>
                Write a launch line for First Light, a sunrise running club.
              </p>
              <strong>First Light</strong>
              <p>Catch the city before it wakes.</p>
              <p>Make it a little more playful.</p>
              <strong>Beat the alarm.</strong>
              <p>
                Meet us by the river at 5:30. Bring a friend. We’ll bring the
                coffee.
              </p>
              {chapter === 3 && (
                <>
                  <p>And a line for the poster?</p>
                  <strong>Run first. Brunch next.</strong>
                  <p>Saturday at the east gate. All paces welcome.</p>
                </>
              )}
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
        <div className="caption">
          <span /> Interactive example ·{" "}
          {
            [
              "Try the context warning",
              "Edit the title or collapse Today",
              "Choose any sample chats",
              "Scroll inside the conversation",
            ][chapter]
          }
        </div>
      </div>
    </section>
  );
}
