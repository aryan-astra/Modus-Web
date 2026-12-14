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
import { TourPointer } from "./tour-pointer";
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
    "Offscreen replies wait until you scroll back. Turn on Save transcripts to keep a local copy of chats you open.",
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

const tour = [
  [0, ".activity-button", "Open chat activity"],
  [0, ".meter div:nth-of-type(2)", "See reported context usage"],
  [0, ".meter button span", "Warn at 90%"],
  [1, ".compact", "Fit the tools into one row"],
  [1, ".group", "Fold today’s chats"],
  [1, ".bar button", "Rename from the title"],
  [2, "aside label:nth-of-type(3) input", "Select a second chat"],
  [2, ".archive-chats", "Archive the selection"],
  [2, ".delete-chats", "Delete selected chats"],
  [3, ".transcript strong", "Bring earlier replies into view"],
  [3, ".local-save", "Save transcripts on this device"],
  [2, ".bulk a", "Export both conversations"],
] as const;
function Meter({
  warning,
  setWarning,
}: {
  warning: boolean;
  setWarning: (on: boolean) => void;
}) {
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
  const [warning, setWarning] = useState(false);
  const [saved, save] = useState(false);
  const [beat, guide] = useState(-1);
  const [retitled, showRename] = useState(false);
  const displayTitle = retitled ? "Run club" : title;
  const ref = useRef<HTMLElement>(null);
  const rail = useSequence(tour.length, (i) => {
    switchTo(tour[i]?.[0] ?? 0);
    guide(i);
    expand(i > 0);
    toggle(i !== 3);
    setWarning(false);
    showRename(false);
    select(i === 6 ? [0] : [0, 2]);
    save(false);
  });
  function demonstrate() {
    switch (beat) {
      case 0:
        expand(true);
        break;
      case 2:
        setWarning(true);
        break;
      case 3:
        toggle(true);
        break;
      case 4:
        fold(true);
        break;
      case 5:
        showRename(true);
        break;
      case 6:
        select([0, 2]);
        break;
      case 7:
        done("archived");
        break;
      case 8:
        done("deleted");
        break;
      case 10:
        save(true);
        break;
    }
  }
  function takeOver() {
    if (beat < 0) return;
    guide(-1);
    if (retitled) {
      rename(displayTitle);
      showRename(false);
    }
  }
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
        onClickCapture={takeOver}
        onKeyDownCapture={takeOver}
        aria-label="Interactive sample conversations"
      >
        <TourPointer
          target={tour[beat]?.[1]}
          label={tour[beat]?.[2]}
          click={beat !== 1 && beat !== 9}
          onLand={demonstrate}
        />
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
                            {i === 0 ? displayTitle : name}
                          </label>
                        ) : (
                          <span key={name}>
                            {i === 0 ? displayTitle : name}
                          </span>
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
                    {displayTitle}
                    <Pencil size={14} />
                  </button>
                )}
                {!sidebar && (
                  <button
                    className="activity-button"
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
              {chapter === 0 && activity && (
                <Meter warning={warning} setWarning={setWarning} />
              )}
              {chapter === 3 && (
                <button
                  className="local-save"
                  aria-pressed={saved}
                  onClick={() => save(!saved)}
                >
                  {saved ? <Check /> : <ArrowDownToLine />}
                  {saved ? "Transcripts saved locally" : "Save transcripts"}
                </button>
              )}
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
                        <button
                          className="archive-chats"
                          onClick={() => done("archived")}
                        >
                          <Archive />
                          Archive
                        </button>
                        <button
                          className="delete-chats"
                          onClick={() => done("deleted")}
                        >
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
