import { useId, useRef, useState, type CSSProperties } from "react";
import { ArrowDownToLine, ChevronDown, X } from "lucide-react";
import type { WorkspaceStep } from "./workspace-story";
import { sampleModel as model } from "./brand";
import "./workspace-activity.css";

function UsageRing({
  percent,
  detail,
}: {
  percent: number;
  detail: string;
}) {
  return (
    <span
      className="activity-ring"
      role="img"
      aria-label={detail}
      tabIndex={0}
      style={{ "--usage": `${percent}%` } as CSSProperties}
    >
      <span aria-hidden="true">{percent}%</span>
      <span className="activity-tooltip" aria-hidden="true">
        {detail}
      </span>
    </span>
  );
}

export function WorkspaceActivity({
  id,
  download,
}: {
  id: WorkspaceStep["id"];
  download: string;
}) {
  const nearLimit = id === "warning";
  const [open, setOpen] = useState(!nearLimit);
  const [warning, setWarning] = useState(nearLimit);
  const panelId = useId();
  const headingId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const percent = nearLimit ? 92 : 32;
  const counts = `${nearLimit ? "117,760" : "40,960"} input · 612 output · 128,000 window`;

  function closeAndRestoreFocus() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="workspace-activity"
      data-reading={id}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          closeAndRestoreFocus();
        }
      }}
    >
      <button
        className="activity-button"
        type="button"
        aria-label={`Chat activity, response model ${model}`}
        aria-expanded={open}
        aria-controls={panelId}
        ref={trigger}
        onClick={() => {
          setOpen(!open);
          setWarning(false);
        }}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        >
          <path d="M4 17v-4m5 4V7m6 10v-7m5 7V4" />
        </svg>
        <span>{model}</span>
        <ChevronDown
          className="activity-chevron"
          aria-hidden="true"
          size={13}
        />
      </button>
      <div
        className="activity-panel"
        role="region"
        aria-labelledby={headingId}
        id={panelId}
        hidden={!open}
      >
        <div className="activity-heading">
          <strong id={headingId}>Activity</strong>
          <button
            type="button"
            aria-label="Close chat activity"
            onClick={closeAndRestoreFocus}
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <div className="activity-reading">
          <UsageRing
            percent={percent}
            detail={`Context: ${percent}% used · ${counts}`}
          />
          <div>
            <strong>{model}</strong>
            <p>{counts}</p>
            {nearLimit && <p>Context warning: at least 90% used.</p>}
          </div>
        </div>
        <details open={id === "limits" || id === "activity"}>
          <summary>
            Limits <ChevronDown aria-hidden="true" size={14} />
          </summary>
          <div className="activity-reading activity-quota">
            <UsageRing
              percent={20}
              detail="Uploads: 20% used · 16 remaining · 4 used · 20 total · Resets 4:30 PM"
            />
            <div>
              <strong>Uploads</strong>
              <p>Resets 4:30 PM</p>
            </div>
          </div>
          <div className="activity-reading activity-quota">
            <UsageRing
              percent={36}
              detail="Messages: 36% used · 32 remaining · 18 used · 50 total · Resets 6:00 PM"
            />
            <div>
              <strong>Messages</strong>
              <p>Resets 6:00 PM</p>
            </div>
          </div>
        </details>
        <details open={id === "details"}>
          <summary>
            Details <span>Plus</span>
            <ChevronDown aria-hidden="true" size={14} />
          </summary>
          <dl>
            <div>
              <dt>Plan</dt>
              <dd>Plus</dd>
            </div>
            <div>
              <dt>Account default</dt>
              <dd>{model}</dd>
            </div>
            <div>
              <dt>Conversation default</dt>
              <dd>{model}</dd>
            </div>
            <div>
              <dt>Reply status</dt>
              <dd>Complete</dd>
            </div>
            <div>
              <dt>Page responses observed</dt>
              <dd>2</dd>
            </div>
          </dl>
        </details>
        <div className="activity-footer">
          <a href={download} download="Modus sample.txt">
            <ArrowDownToLine aria-hidden="true" size={14} /> Export chat
          </a>
        </div>
      </div>
      {warning && !open && (
        <div className="activity-panel activity-warning">
          <span role="status">
            This reply used at least 90% of the reported context window.
          </span>
          <button
            type="button"
            aria-label="Dismiss context warning"
            onClick={() => setWarning(false)}
          >
            <X aria-hidden="true" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
