import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const chapters = ["Activity", "Sidebar", "Selection", "History"];

export const workspaceSteps = [
  {
    id: "activity",
    chapter: 0,
    title: "Open Chat Activity",
    copy: "The model badge opens a snapshot of your latest reply.",
  },
  {
    id: "context",
    chapter: 0,
    title: "Read the context ring",
    copy: "See how much of the reported context window your input used.",
  },
  {
    id: "limits",
    chapter: 0,
    title: "Check your limits",
    copy: "See reported upload and message limits with their reset times.",
  },
  {
    id: "details",
    chapter: 0,
    title: "Inspect the details",
    copy: "Find the model defaults, reply status, and other details ChatGPT reports.",
  },
  {
    id: "warning",
    chapter: 0,
    title: "Get a warning at 90%",
    copy: "When enabled, Modus alerts you once reported input uses 90% of the context window.",
  },
  {
    id: "shortcuts",
    chapter: 1,
    title: "Put tools in one row",
    copy: "Make room for your chats with a compact strip of sidebar shortcuts.",
  },
  {
    id: "dates",
    chapter: 1,
    title: "Fold chats by date",
    copy: "Collapse the date groups you aren’t using.",
  },
  {
    id: "rename",
    chapter: 1,
    title: "Rename from the title",
    copy: "Edit the conversation name right where you see it.",
  },
  {
    id: "select",
    chapter: 2,
    title: "Select a few chats",
    copy: "Check individual conversations or select every chat shown.",
  },
  {
    id: "archive",
    chapter: 2,
    title: "Archive together",
    copy: "Move the selected chats out of your sidebar in one pass.",
  },
  {
    id: "delete",
    chapter: 2,
    title: "Delete a selection",
    copy: "Review the number of selected chats before confirming deletion.",
  },
  {
    id: "history",
    chapter: 3,
    title: "Lighten long chats",
    copy: "Offscreen replies can wait to render until you scroll them into view.",
  },
  {
    id: "save",
    chapter: 3,
    title: "Save transcripts locally",
    copy: "Keep copies of chats you open so you can export them later.",
  },
  {
    id: "export",
    chapter: 2,
    title: "Export your selection",
    copy: "Take the selected conversations with you in a portable format.",
  },
] as const;

export type WorkspaceStep = (typeof workspaceSteps)[number];

export function WorkspaceStory({
  step,
  onChoose,
  tools,
}: {
  step: WorkspaceStep;
  onChoose: (step: WorkspaceStep) => void;
  tools?: ReactNode;
}) {
  const steps = workspaceSteps.filter((entry) => entry.chapter === step.chapter);
  const index = steps.indexOf(step);

  function advance(direction: number) {
    onChoose(steps[(index + direction + steps.length) % steps.length]);
  }

  return (
    <div className="workspace-story">
      <h2 id="workspace-heading">
        Inside <em>Modus.</em>
      </h2>
      <div className="workspace-chapters" role="group" aria-label="Demo topics">
        {chapters.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={step.chapter === i}
            onClick={() => onChoose(workspaceSteps.find((entry) => entry.chapter === i)!)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="workspace-stories" aria-live="polite" aria-atomic="true">
        {workspaceSteps.map((entry) => (
          <div
            className="workspace-story-frame"
            key={entry.id}
            aria-hidden={step !== entry}
          >
            <h3>{entry.title}</h3>
            <p>{entry.copy}</p>
          </div>
        ))}
      </div>
      <div
        className="workspace-steps"
        role="group"
        aria-label={`${chapters[step.chapter]} demos`}
      >
        <button type="button" aria-label="Previous step" onClick={() => advance(-1)}>
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        {steps.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="workspace-dot"
            aria-label={entry.title}
            title={entry.title}
            aria-current={step === entry ? "step" : undefined}
            onClick={() => onChoose(entry)}
          />
        ))}
        <button type="button" aria-label="Next step" onClick={() => advance(1)}>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
      {tools && <div className="workspace-tools">{tools}</div>}
    </div>
  );
}
