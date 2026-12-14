type Step = {
  id: string;
  chapter: number;
  title: string;
  copy: string;
  indicate?: boolean;
};

const chapters = ["Activity", "Sidebar", "Selection", "History"];

export const workspaceSteps: Step[] = [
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
    indicate: true,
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
    indicate: true,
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
    indicate: true,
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
    indicate: true,
  },
];

export function WorkspaceStory({
  step,
  onChoose,
}: {
  step: number;
  onChoose: (step: number) => void;
}) {
  const chapter = workspaceSteps[step].chapter;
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
            aria-pressed={chapter === i}
            onClick={() =>
              onChoose(workspaceSteps.findIndex((entry) => entry.chapter === i))
            }
          >
            {name}
          </button>
        ))}
      </div>
      <div className="workspace-stories">
        {workspaceSteps.map((entry, i) => (
          <div
            className="workspace-story-frame"
            key={entry.id}
            aria-hidden={step !== i}
            data-position={i === step ? "current" : i < step ? "past" : "next"}
          >
            <h3>{entry.title}</h3>
            <p>{entry.copy}</p>
          </div>
        ))}
      </div>
      <div
        className="workspace-steps"
        role="group"
        aria-label={`${chapters[chapter]} demos`}
      >
        {workspaceSteps.map(
          (entry, i) =>
            entry.chapter === chapter && (
              <button
                key={entry.id}
                type="button"
                aria-label={entry.title}
                title={entry.title}
                aria-current={step === i ? "step" : undefined}
                onClick={() => onChoose(i)}
              />
            ),
        )}
      </div>
    </div>
  );
}
