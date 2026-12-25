"use client";

import { useRef, useState, type ReactNode } from "react";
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
import { WorkspaceActivity } from "./workspace-activity";
import { WorkspaceStory, workspaceSteps, type WorkspaceStep } from "./workspace-story";
import "./workspace.css";

const shortcuts = [
  [Images, "Images"],
  [Library, "Library"],
  [Plug, "Apps"],
  [Compass, "Explore"],
] as const;

const conversation = [
  ["Write a launch line for First Light, a sunrise running club.", "First Light", "Catch the city before it wakes."],
  ["Make it a little more playful.", "Beat the alarm.", "Meet us by the river at 5:30. Bring a friend. We’ll bring the coffee."],
  ["And a line for the poster?", "Run first. Brunch next.", "Saturday at the east gate. All paces welcome."],
  ["Give me a shorter version for the signup page.", "First Light. First mile.", "Join us this Saturday for a sunrise run by the river."],
];
const examples = [
  ["First Light", conversation.map(([prompt, heading, body]) => `You: ${prompt}\nChatGPT: ${heading} ${body}`).join("\n\n")],
  ["Weekend itinerary", "You: Where should we start?\nChatGPT: Take the morning ferry, then walk to the market."],
  ["Studio notes", "You: What should we record first?\nChatGPT: Start with the sound of footsteps on the bridge."],
  ["Half marathon plan", "You: Plan a recovery day.\nChatGPT: Keep it easy with a short walk."],
  ["Poster sketches", "You: Suggest a poster layout.\nChatGPT: Place the route map inside the rising sun."],
  ["Coffee tasting", "You: Summarize my tasting notes.\nChatGPT: Orange zest, almond and a sweet finish."],
];

function transcript(chats: number[], title: string) {
  const text = chats.map((i) => `${i === 0 ? title : examples[i][0]}\n\n${examples[i][1]}`);
  const plain = text.join("\n\n");
  return "data:text/plain;charset=utf-8," + encodeURIComponent(plain.toWellFormed?.() ?? plain);
}

function ChatTitle({ title, rename }: { title: string; rename: (name: string) => void }) {
  const [editing, edit] = useState(false);
  const restoreFocus = useRef(false);

  return editing ? (
    <input
      aria-label="Chat title"
      defaultValue={title}
      autoFocus
      maxLength={32}
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === "Escape") {
          restoreFocus.current = true;
          if (event.key === "Escape") event.currentTarget.value = title;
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
      aria-label={`Rename ${title}`}
      ref={(button) => {
        if (button && restoreFocus.current) {
          restoreFocus.current = false;
          button.focus({ preventScroll: true });
        }
      }}
      onClick={() => edit(true)}
    >
      <span>{title}</span>
      <Pencil size={13} aria-hidden="true" />
    </button>
  );
}

type Result = "" | "archived" | "confirm-delete" | "deleted";

function Selection({ id, title }: { id: WorkspaceStep["id"]; title: string }) {
  const [selected, select] = useState([0, 2]);
  const [result, setResult] = useState<Result>(
    id === "archive" ? "archived" : id === "delete" ? "confirm-delete" : "",
  );
  const removed = result === "archived" || result === "deleted";
  const count = selected.length;
  const focusAction = useRef(false);

  function change(next: Result) {
    focusAction.current = true;
    setResult(next);
  }

  return (
    <>
      <div className="workspace-list">
        {examples.map(([name], i) =>
          removed && selected.includes(i) ? null : (
            <label className="workspace-chat-choice" key={name}>
              <input
                type="checkbox"
                disabled={!!result}
                checked={selected.includes(i)}
                onChange={(event) =>
                  select(event.target.checked ? [...selected, i] : selected.filter((n) => n !== i))
                }
              />
              <span>{i === 0 ? title : name}</span>
            </label>
          ),
        )}
        {removed && count === examples.length && <small>No chats shown</small>}
      </div>
      <div
        key={result}
        className="bulk"
        ref={(bar) => {
          if (bar && focusAction.current) {
            focusAction.current = false;
            bar.querySelector("button")?.focus({ preventScroll: true });
          }
        }}
      >
        {removed ? (
          <div className="workspace-bulk-summary">
            <span role="status"><Check size={14} aria-hidden="true" /> {count} {result}</span>
            <button type="button" onClick={() => change("")}>
              <Undo2 aria-hidden="true" /> Undo
            </button>
          </div>
        ) : result === "confirm-delete" ? (
          <>
            <b role="status">Delete {count} {count === 1 ? "chat" : "chats"}?</b>
            <div className="workspace-bulk-actions">
              <button type="button" onClick={() => change("")}>Cancel</button>
              <button type="button" className="delete-chats" onClick={() => change("deleted")}>
                Delete
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="workspace-bulk-summary">
              <span role="status">{count} selected</span>
              <button type="button" onClick={() => select(examples.map((_, i) => i))}>
                All shown
              </button>
              <button type="button" disabled={!count} onClick={() => select([])}>Clear</button>
            </div>
            {count > 0 && (
              <div className="workspace-bulk-actions">
                <a href={transcript(selected, title)} download="Modus selection.txt">
                  <ArrowDownToLine aria-hidden="true" /> Export
                </a>
                <button type="button" onClick={() => change("archived")}>
                  <Archive aria-hidden="true" /> Archive
                </button>
                <button type="button" className="delete-chats" onClick={() => change("confirm-delete")}>
                  <Trash2 aria-hidden="true" /> Delete
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function Sidebar({ step, title }: { step: WorkspaceStep; title: string }) {
  const [compact, toggle] = useState(true);
  const batch = step.chapter === 2;
  return (
    <aside aria-label="Sample chat history">
      <strong>ChatGPT</strong>
      {batch ? (
        <Selection id={step.id} title={title} />
      ) : (
        <div className="workspace-list">
          <span><SquarePen size={15} aria-hidden="true" /> New chat</span>
          <div className="workspace-shortcuts" data-compact={compact}>
            {shortcuts.map(([Icon, name]) => (
              <span key={name} title={name}>
                <Icon size={17} aria-hidden="true" />
                <span className={compact ? "sr-only" : undefined}>{name}</span>
              </span>
            ))}
          </div>
          {step.chapter === 1 && (
            <button
              type="button"
              className="workspace-compact"
              aria-pressed={compact}
              onClick={() => toggle(!compact)}
            >
              Compact tools
            </button>
          )}
          {["Today", "Previous 7 days"].map((group, g) => (
            <details key={group} open={g !== 0 || step.id !== "dates"}>
              <summary><ChevronDown size={13} aria-hidden="true" /> {group}</summary>
              {examples.slice(3 * g, 3 * g + 3).map(([name], i) => (
                <div key={name}>{g === 0 && i === 0 ? title : name}</div>
              ))}
            </details>
          ))}
        </div>
      )}
    </aside>
  );
}

function Desk({ step }: { step: WorkspaceStep }) {
  const { chapter, id } = step;
  const [title, rename] = useState(id === "rename" ? "Sunrise run club" : examples[0][0]);
  const history = chapter === 3;
  return (
    <div className="desk" data-side={chapter === 1 || chapter === 2} data-step={id}>
      <Sidebar step={step} title={title} />
      <div className="thread">
        <div className="workspace-bar">
          <ChatTitle title={title} rename={rename} />
          {chapter === 0 && <WorkspaceActivity id={id} download={transcript([0], title)} />}
        </div>
        <div className="turns" role="region" aria-label="Sample conversation" tabIndex={0}>
          {conversation.slice(0, history ? 4 : 2).map(([prompt, heading, body]) => (
            <div key={prompt}>
              <p className="workspace-prompt">{prompt}</p>
              <div className="workspace-reply">
                <strong>{heading}</strong>
                <p>{body}</p>
              </div>
            </div>
          ))}
        </div>
        {history && (
          <a className="local-save" href={transcript([0], title)} download="First Light.txt">
            <ArrowDownToLine size={16} aria-hidden="true" /> Save transcripts
          </a>
        )}
      </div>
    </div>
  );
}

export function Workspace({ tools }: { tools?: ReactNode }) {
  const [{ step, revision }, choose] = useState<{ step: WorkspaceStep; revision: number }>({
    step: workspaceSteps[0],
    revision: 0,
  });

  return (
    <div className="workspace">
      <WorkspaceStory
        step={step}
        onChoose={(next) => choose({ step: next, revision: revision + 1 })}
        tools={tools}
      />
      <div className="theatre">
        <Desk key={revision} step={step} />
      </div>
    </div>
  );
}
