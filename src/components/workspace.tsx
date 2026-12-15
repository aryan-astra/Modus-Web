"use client";

import {
  useState,
  useRef,
  useEffect,
  type CSSProperties,
  type SyntheticEvent,
} from "react";
import {
  Archive,
  ArrowDownToLine,
  Check,
  ChevronDown,
  Compass,
  Images,
  Library,
  Pencil,
  Plug,
  SquarePen,
  Trash2,
  Undo2,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TourPointer } from "./tour-pointer";
import { StoreBanner } from "./header";
import { useSequence } from "./use-sequence";
import { WorkspaceActivity } from "./workspace-activity";
import { WorkspaceStory, workspaceSteps } from "./workspace-story";
import "./workspace.css";

const examples = [
  "First Light",
  "Weekend itinerary",
  "Studio notes",
  "Half marathon plan",
  "Poster sketches",
  "Coffee tasting",
];
const tools = [
  [Images, "Images"],
  [Library, "Library"],
  [Plug, "Apps"],
  [Compass, "Explore"],
] as const;

type SelectionResult = "" | "archived" | "confirm-delete" | "deleted";

export function Workspace() {
  const [step, choose] = useState(0);
  const [guided, guide] = useState(false);
  const [compact, toggle] = useState(true);
  const [hidden, fold] = useState(false);
  const [title, rename] = useState(examples[0]);
  const [selected, select] = useState([0, 2]);
  const [result, done] = useState<SelectionResult>("");
  const [editing, edit] = useState(false);
  const [activity, expand] = useState(true);
  const [limits, showLimits] = useState(true);
  const [details, showDetails] = useState(false);
  const [warning, showWarning] = useState(false);
  const [saved, save] = useState(false);
  const [retitled, showRename] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const restoreTitleFocus = useRef(false);
  const focusConfirmation = useRef(false);
  const renameButton = useRef<HTMLButtonElement>(null);
  const current = workspaceSteps[step];
  const { chapter, id } = current;
  const displayTitle = retitled ? "Sunrise run club" : title;
  const batch = chapter === 2;
  const sidebar = chapter === 1 || batch;
  const removed = result === "archived" || result === "deleted";

  const rail = useSequence(workspaceSteps.length, (i) => {
    showStep(Math.max(0, i), i >= 0);
  });

  function showStep(i: number, autoplay: boolean) {
    const action = workspaceSteps[i].id;
    const settled = !autoplay;
    choose(i);
    guide(autoplay);
    expand(action !== "warning" && (action !== "activity" || settled));
    showLimits(action !== "details" && (action !== "limits" || settled));
    showDetails(action === "details" && settled);
    showWarning(action === "warning" && settled);
    toggle(action !== "shortcuts" || settled);
    fold(action === "dates" && settled);
    showRename(action === "rename" && settled);
    select(action === "select" && !settled ? [0] : [0, 2]);
    edit(false);
    done(
      settled && action === "archive"
        ? "archived"
        : settled && action === "delete"
          ? "confirm-delete"
          : "",
    );
    save(action === "save" && settled);
  }

  function demonstrate() {
    if (!guided) return;
    switch (id) {
      case "activity":
        expand(true);
        break;
      case "limits":
        showLimits(true);
        break;
      case "details":
        showDetails(true);
        break;
      case "warning":
        showWarning(true);
        break;
      case "shortcuts":
        toggle(true);
        break;
      case "dates":
        fold(true);
        break;
      case "rename":
        showRename(true);
        break;
      case "select":
        select([0, 2]);
        break;
      case "archive":
        done("archived");
        break;
      case "delete":
        done("confirm-delete");
        break;
      case "history":
        transcript.current?.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
        break;
      case "save":
        save(true);
        break;
    }
  }

  function takeOver(event: SyntheticEvent) {
    if (!(event.target instanceof Element) || !event.target.closest(".desk"))
      return;
    guide(false);
    if (retitled) {
      rename(displayTitle);
      showRename(false);
    }
  }

  useEffect(() => {
    const turns = transcript.current;
    if (turns && id === "history" && guided)
      turns.scrollTop = turns.scrollHeight;
  }, [id, guided]);

  useEffect(() => {
    if (!editing && restoreTitleFocus.current) {
      restoreTitleFocus.current = false;
      renameButton.current?.focus({ preventScroll: true });
    }
  }, [editing]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const area = ref.current!;
    const media = gsap.matchMedia(area);
    media.add("(prefers-reduced-motion: no-preference)", () => {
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
    return () => media.revert();
  }, []);

  return (
    <div ref={rail} className="journey work-rail" id="features">
      <StoreBanner />
      <section
        className="workspace"
        ref={ref}
        data-scene={chapter}
        onPointerDownCapture={takeOver}
        onFocusCapture={takeOver}
        aria-labelledby="workspace-heading"
      >
        <TourPointer
          target={guided ? `[data-tour="${id}"]` : undefined}
          label={guided ? current.title : undefined}
          click={!current.indicate}
          onLand={demonstrate}
        />
        <WorkspaceStory step={step} onChoose={(i) => showStep(i, false)} />
        <div className="theatre">
          <div className="desk" data-side={sidebar}>
            <aside aria-label="Sample chat history">
              <strong>ChatGPT</strong>
              <span>
                <SquarePen size={15} aria-hidden="true" /> New chat
              </span>
              <div className="tools" data-compact={compact || chapter !== 1}>
                {tools.map(([Icon, name], i) => (
                  <span
                    key={name}
                    title={name}
                    aria-label={name}
                    style={{ "--tool": i } as CSSProperties}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <b>{name}</b>
                  </span>
                ))}
              </div>
              {chapter === 1 && (
                <button
                  type="button"
                  className="compact"
                  data-tour="shortcuts"
                  aria-pressed={compact}
                  onClick={() => toggle(!compact)}
                >
                  Compact tools
                </button>
              )}
              {["Today", "Previous 7 days"].map((group, g) => (
                <div key={group}>
                  {chapter === 1 && g === 0 ? (
                    <button
                      type="button"
                      className="group"
                      data-tour="dates"
                      aria-controls="workspace-today"
                      aria-expanded={!hidden}
                      onClick={() => fold(!hidden)}
                    >
                      <ChevronDown size={13} aria-hidden="true" /> {group}
                    </button>
                  ) : (
                    <small>{group}</small>
                  )}
                  <div
                    id={g === 0 ? "workspace-today" : undefined}
                    hidden={g === 0 && hidden}
                  >
                    {examples.map(
                      (name, i) =>
                        Math.floor(i / 3) === g &&
                        (!removed || !selected.includes(i)) &&
                        (batch ? (
                          <label className="workspace-chat-choice" key={name}>
                            <input
                              type="checkbox"
                              disabled={!!result}
                              checked={selected.includes(i)}
                              data-tour={i === 2 ? "select" : undefined}
                              onChange={() =>
                                select(
                                  selected.includes(i)
                                    ? selected.filter((x) => x !== i)
                                    : [...selected, i],
                                )
                              }
                            />
                            <Check size={12} aria-hidden="true" />
                            {i === 0 ? displayTitle : name}
                          </label>
                        ) : (
                          <span key={name}>
                            {i === 0 ? displayTitle : name}
                          </span>
                        )),
                    )}
                  </div>
                </div>
              ))}
            </aside>
            <div className="thread">
              <div className="bar">
                {editing ? (
                  <input
                    aria-label="Chat title"
                    defaultValue={displayTitle}
                    autoFocus
                    maxLength={32}
                    onFocus={(event) => event.target.select()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === "Escape") {
                        restoreTitleFocus.current = true;
                        if (event.key === "Escape")
                          event.currentTarget.value = title;
                        event.currentTarget.blur();
                      }
                    }}
                    onBlur={(event) => {
                      rename(event.target.value.trim() || title);
                      edit(false);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className="workspace-rename"
                    aria-label={`Rename ${displayTitle}`}
                    data-tour="rename"
                    data-guiding={id === "rename"}
                    ref={renameButton}
                    onClick={() => edit(true)}
                  >
                    <span>{displayTitle}</span>
                    <Pencil size={13} aria-hidden="true" />
                  </button>
                )}
                {chapter === 0 && (
                  <WorkspaceActivity
                    key={id}
                    open={activity}
                    limitsOpen={limits}
                    detailsOpen={details}
                    warning={warning}
                    nearLimit={id === "warning"}
                    onOpenChange={expand}
                    onDismissWarning={() => showWarning(false)}
                  />
                )}
              </div>
              <div
                className="turns"
                key={chapter}
                ref={transcript}
                role="region"
                aria-label="Sample conversation"
                tabIndex={0}
                data-tour="history"
              >
                <div className="transcript">
                  <p className="workspace-prompt">
                    Write a launch line for First Light, a sunrise running club.
                  </p>
                  <div className="workspace-reply">
                    <strong>First Light</strong>
                    <p>Catch the city before it wakes.</p>
                  </div>
                  <p className="workspace-prompt">
                    Make it a little more playful.
                  </p>
                  <div className="workspace-reply">
                    <strong>Beat the alarm.</strong>
                    <p>
                      Meet us by the river at 5:30. Bring a friend. We’ll bring
                      the coffee.
                    </p>
                  </div>
                  {chapter === 3 && (
                    <>
                      <p className="workspace-prompt">
                        And a line for the poster?
                      </p>
                      <div className="workspace-reply">
                        <strong>Run first. Brunch next.</strong>
                        <p>Saturday at the east gate. All paces welcome.</p>
                      </div>
                      <p className="workspace-prompt">
                        Give me a shorter version for the signup page.
                      </p>
                      <div className="workspace-reply">
                        <strong>First Light. First mile.</strong>
                        <p>
                          Join us this Saturday for a sunrise run by the river.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
              {chapter === 3 && (
                <button
                  type="button"
                  className="local-save"
                  data-tour="save"
                  aria-pressed={saved}
                  onClick={() => save(!saved)}
                >
                  {saved ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <ArrowDownToLine aria-hidden="true" />
                  )}
                  {saved ? "Transcripts saved locally" : "Save transcripts"}
                </button>
              )}
            </div>
            {batch && (result || selected.length > 0) && (
              <div className="bulk">
                {removed ? (
                  <div className="workspace-bulk-summary">
                    <span role="status">
                      <Check size={15} aria-hidden="true" /> {selected.length}{" "}
                      {result}
                    </span>
                    <button type="button" onClick={() => done("")}>
                      <Undo2 aria-hidden="true" /> Undo
                    </button>
                  </div>
                ) : result === "confirm-delete" ? (
                  <>
                    <div className="workspace-bulk-summary" role="status">
                      <b>
                        Delete {selected.length}{" "}
                        {selected.length === 1 ? "chat" : "chats"}?
                      </b>
                    </div>
                    <div className="workspace-bulk-actions">
                      <button
                        type="button"
                        ref={(button) => {
                          if (button && focusConfirmation.current) {
                            focusConfirmation.current = false;
                            button.focus({ preventScroll: true });
                          }
                        }}
                        onClick={() => done("")}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="delete-chats"
                        onClick={() => done("deleted")}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="workspace-bulk-summary">
                      <b role="status">{selected.length} selected</b>
                      <button
                        type="button"
                        onClick={() => select(examples.map((_, i) => i))}
                      >
                        All shown
                      </button>
                      <button type="button" onClick={() => select([])}>
                        Clear
                      </button>
                    </div>
                    <div className="workspace-bulk-actions">
                      <a href="#exports" data-tour="export">
                        <ArrowDownToLine aria-hidden="true" /> Export
                      </a>
                      <button
                        type="button"
                        data-tour="archive"
                        onClick={() => done("archived")}
                      >
                        <Archive aria-hidden="true" /> Archive
                      </button>
                      <button
                        type="button"
                        className="delete-chats"
                        data-tour="delete"
                        onClick={() => {
                          focusConfirmation.current = true;
                          done("confirm-delete");
                        }}
                      >
                        <Trash2 aria-hidden="true" /> Delete
                      </button>
                    </div>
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
